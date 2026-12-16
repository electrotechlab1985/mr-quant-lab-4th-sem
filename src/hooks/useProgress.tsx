import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ProgressState, SyncStatus } from '../types/user';
import { emptyProgress, loadProgress, saveProgress } from '../storage/db';
import { syncProgressWithCloud } from '../services/syncService';
import { useAuth } from './useAuth';
import { useOnlineStatus } from './useOnlineStatus';

interface ProgressContextValue {
  progress: ProgressState;
  loaded: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  toggleComplete: (uid: string) => void;
  toggleSaved: (uid: string) => void;
  recordAccess: (uid: string) => void;
  saveObservationDraft: (uid: string, rows: string[][]) => void;
  resetLocalProgress: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<ProgressState>(() => emptyProgress());
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local-only');
  const [syncError, setSyncError] = useState<string | null>(null);
  const { session, authConfig, updateSession } = useAuth();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    let active = true;
    loadProgress().then((state) => {
      if (active) {
        setProgress(state);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((updater: (prev: ProgressState) => ProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      void saveProgress(next);
      return next;
    });
  }, []);

  const syncNow = useCallback(async () => {
    if (!session || !authConfig.configured) {
      setSyncStatus('local-only');
      return;
    }
    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const merged = await syncProgressWithCloud(session, progress, updateSession);
      setProgress(merged);
      await saveProgress(merged);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Sync failed');
    }
  }, [session, authConfig.configured, isOnline, progress]);

  useEffect(() => {
    if (!loaded) return;
    if (!session || !authConfig.configured) {
      setSyncStatus('local-only');
      return;
    }
    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }
    void syncNow();
  }, [loaded, session?.user.id, authConfig.configured, isOnline]);

  const toggleComplete = useCallback(
    (uid: string) => {
      persist((prev) => {
        const now = Date.now();
        const exists = prev.completed.includes(uid);
        const completed = exists
          ? prev.completed.filter((id) => id !== uid)
          : [...prev.completed, uid];
        const completedTimestamps = { ...(prev.completedTimestamps || {}) };
        const completedTombstones = { ...(prev.completedTombstones || {}) };
        if (exists) {
          delete completedTimestamps[uid];
          completedTombstones[uid] = now;
        } else {
          completedTimestamps[uid] = now;
          delete completedTombstones[uid];
        }
        return {
          ...prev,
          completed,
          completedTimestamps,
          completedTombstones,
          updatedAt: now
        };
      });
    },
    [persist]
  );

  const toggleSaved = useCallback(
    (uid: string) => {
      persist((prev) => {
        const now = Date.now();
        const exists = prev.saved.includes(uid);
        const saved = exists ? prev.saved.filter((id) => id !== uid) : [...prev.saved, uid];
        const savedTimestamps = { ...(prev.savedTimestamps || {}) };
        const savedTombstones = { ...(prev.savedTombstones || {}) };
        if (exists) {
          delete savedTimestamps[uid];
          savedTombstones[uid] = now;
        } else {
          savedTimestamps[uid] = now;
          delete savedTombstones[uid];
        }
        return {
          ...prev,
          saved,
          savedTimestamps,
          savedTombstones,
          updatedAt: now
        };
      });
    },
    [persist]
  );

  const recordAccess = useCallback(
    (uid: string) => {
      persist((prev) => {
        const filtered = prev.recent.filter((r) => r.uid !== uid);
        const recent = [{ uid, accessedAt: Date.now() }, ...filtered].slice(0, 20);
        return { ...prev, recent, updatedAt: Date.now() };
      });
    },
    [persist]
  );

  const saveObservationDraft = useCallback(
    (uid: string, rows: string[][]) => {
      persist((prev) => ({
        ...prev,
        observationDrafts: { ...prev.observationDrafts, [uid]: rows },
        updatedAt: Date.now()
      }));
    },
    [persist]
  );

  const resetLocalProgress = useCallback(async () => {
    const clean = emptyProgress();
    setProgress(clean);
    await saveProgress(clean);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        loaded,
        syncStatus,
        syncError,
        toggleComplete,
        toggleSaved,
        recordAccess,
        saveObservationDraft,
        resetLocalProgress,
        syncNow
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
