import type { ProgressState } from '../types/user';
import { emptyProgress, normalizeProgress } from '../storage/db';
import { ensureValidSession, refreshAuthSession, type AuthSession } from './authService';

function getSupabaseCreds(): { url?: string; anonKey?: string } {
  const override = (globalThis as any).__MR_QUANT_TEST_SUPABASE__;
  if (override) return override;
  return {
    url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  };
}

function mergeTrackedSet(
  localItems: string[],
  remoteItems: string[],
  localAdded: Record<string, number> = {},
  remoteAdded: Record<string, number> = {},
  localRemoved: Record<string, number> = {},
  remoteRemoved: Record<string, number> = {},
  localUpdatedAt = 0,
  remoteUpdatedAt = 0
): {
  items: string[];
  added: Record<string, number>;
  removed: Record<string, number>;
} {
  const allUids = new Set<string>([
    ...localItems,
    ...remoteItems,
    ...Object.keys(localAdded),
    ...Object.keys(remoteAdded),
    ...Object.keys(localRemoved),
    ...Object.keys(remoteRemoved)
  ]);

  const items: string[] = [];
  const added: Record<string, number> = {};
  const removed: Record<string, number> = {};

  for (const uid of allUids) {
    const localAddTs = localAdded[uid] ?? (localItems.includes(uid) ? localUpdatedAt || 1 : 0);
    const remoteAddTs = remoteAdded[uid] ?? (remoteItems.includes(uid) ? remoteUpdatedAt || 1 : 0);
    const addTs = Math.max(localAddTs, remoteAddTs);
    const delTs = Math.max(localRemoved[uid] ?? 0, remoteRemoved[uid] ?? 0);

    if (delTs > addTs) {
      removed[uid] = delTs;
    } else if (addTs > 0 || localItems.includes(uid) || remoteItems.includes(uid)) {
      items.push(uid);
      added[uid] = addTs || Date.now();
    }
  }

  return { items, added, removed };
}

/**
 * Conflict-safe merge of local guest/offline progress and remote cloud progress.
 * Uses per-item timestamps and tombstones so removed bookmarks/completions
 * stay removed across syncs while preserving unconflicting guest additions.
 */
export function mergeProgressStates(local: ProgressState, remote: ProgressState): ProgressState {
  const completedMerge = mergeTrackedSet(
    local.completed,
    remote.completed,
    local.completedTimestamps,
    remote.completedTimestamps,
    local.completedTombstones,
    remote.completedTombstones,
    local.updatedAt,
    remote.updatedAt
  );

  const savedMerge = mergeTrackedSet(
    local.saved,
    remote.saved,
    local.savedTimestamps,
    remote.savedTimestamps,
    local.savedTombstones,
    remote.savedTombstones,
    local.updatedAt,
    remote.updatedAt
  );

  const recentMap = new Map<string, number>();
  for (const r of [...remote.recent, ...local.recent]) {
    const prev = recentMap.get(r.uid) ?? 0;
    if (r.accessedAt > prev) {
      recentMap.set(r.uid, r.accessedAt);
    }
  }
  const recent = Array.from(recentMap.entries())
    .map(([uid, accessedAt]) => ({ uid, accessedAt }))
    .sort((a, b) => b.accessedAt - a.accessedAt)
    .slice(0, 20);

  const observationDrafts =
    local.updatedAt >= remote.updatedAt
      ? { ...remote.observationDrafts, ...local.observationDrafts }
      : { ...local.observationDrafts, ...remote.observationDrafts };

  return normalizeProgress({
    completed: completedMerge.items,
    completedTimestamps: completedMerge.added,
    completedTombstones: completedMerge.removed,
    saved: savedMerge.items,
    savedTimestamps: savedMerge.added,
    savedTombstones: savedMerge.removed,
    recent,
    observationDrafts,
    updatedAt: Math.max(local.updatedAt, remote.updatedAt, Date.now())
  });
}

async function fetchWithSessionRefresh(
  session: AuthSession,
  url: string,
  init: RequestInit,
  onSessionRefreshed?: (next: AuthSession) => void
): Promise<{ res: Response; session: AuthSession }> {
  let active = await ensureValidSession(session);
  if (active !== session) {
    onSessionRefreshed?.(active);
  }

  const { anonKey: SUPABASE_ANON_KEY } = getSupabaseCreds();
  const makeHeaders = (token: string) => ({
    ...(init.headers as Record<string, string> | undefined),
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY || '',
    Authorization: `Bearer ${token}`
  });

  let res = await fetch(url, { ...init, headers: makeHeaders(active.accessToken) });
  if (res.status === 401 && active.refreshToken) {
    active = await refreshAuthSession(active);
    onSessionRefreshed?.(active);
    res = await fetch(url, { ...init, headers: makeHeaders(active.accessToken) });
  }
  return { res, session: active };
}

export async function syncProgressWithCloud(
  session: AuthSession,
  localState: ProgressState,
  onSessionRefreshed?: (next: AuthSession) => void
): Promise<ProgressState> {
  const { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY } = getSupabaseCreds();
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return localState;
  }

  const getUrl = `${SUPABASE_URL}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(session.user.id)}&select=payload,updated_at`;
  const { res: getRes, session: activeSession } = await fetchWithSessionRefresh(
    session,
    getUrl,
    { method: 'GET' },
    onSessionRefreshed
  );

  let remoteState = emptyProgress();
  if (getRes.ok) {
    const rows = (await getRes.json()) as Array<{ payload?: Partial<ProgressState>; updated_at?: string }>;
    if (rows.length > 0 && rows[0].payload) {
      remoteState = normalizeProgress(rows[0].payload);
    }
  } else if (getRes.status === 401) {
    throw new Error('Authentication session expired. Please sign in again.');
  }

  const merged = mergeProgressStates(localState, remoteState);

  const { res: upsertRes } = await fetchWithSessionRefresh(
    activeSession,
    `${SUPABASE_URL}/rest/v1/user_progress`,
    {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        user_id: activeSession.user.id,
        payload: merged,
        updated_at: new Date(merged.updatedAt).toISOString()
      })
    },
    onSessionRefreshed
  );

  if (!upsertRes.ok) {
    throw new Error('Failed to synchronize progress with cloud database.');
  }

  return merged;
}
