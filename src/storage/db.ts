import type { ProgressState } from '../types/user';

const DB_NAME = 'mr_quant_db';
const DB_VERSION = 1;
const STORE_NAME = 'state';
const PROGRESS_KEY = 'user_progress';
const FALLBACK_KEY = 'mr_quant_progress_fallback';

export function emptyProgress(): ProgressState {
  return {
    completed: [],
    saved: [],
    completedTimestamps: {},
    completedTombstones: {},
    savedTimestamps: {},
    savedTombstones: {},
    recent: [],
    observationDrafts: {},
    updatedAt: 0
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function loadProgress(): Promise<ProgressState> {
  try {
    const db = await openDatabase();
    return await new Promise<ProgressState>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(PROGRESS_KEY);
      req.onsuccess = () => {
        db.close();
        if (req.result) {
          resolve(normalizeProgress(req.result as Partial<ProgressState>));
        } else {
          resolve(loadFallbackProgress());
        }
      };
      req.onerror = () => {
        db.close();
        resolve(loadFallbackProgress());
      };
    });
  } catch {
    return loadFallbackProgress();
  }
}

export async function saveProgress(state: ProgressState): Promise<void> {
  const normalized = normalizeProgress(state);
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore fallback error
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(normalized, PROGRESS_KEY);
      req.onsuccess = () => {
        db.close();
        resolve();
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    // Fallback already persisted to localStorage
  }
}

function loadFallbackProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return emptyProgress();
    return normalizeProgress(JSON.parse(raw) as Partial<ProgressState>);
  } catch {
    return emptyProgress();
  }
}

export function normalizeProgress(raw: Partial<ProgressState>): ProgressState {
  return {
    completed: Array.isArray(raw.completed) ? Array.from(new Set(raw.completed)) : [],
    saved: Array.isArray(raw.saved) ? Array.from(new Set(raw.saved)) : [],
    completedTimestamps:
      raw.completedTimestamps && typeof raw.completedTimestamps === 'object' ? raw.completedTimestamps : {},
    completedTombstones:
      raw.completedTombstones && typeof raw.completedTombstones === 'object' ? raw.completedTombstones : {},
    savedTimestamps:
      raw.savedTimestamps && typeof raw.savedTimestamps === 'object' ? raw.savedTimestamps : {},
    savedTombstones:
      raw.savedTombstones && typeof raw.savedTombstones === 'object' ? raw.savedTombstones : {},
    recent: Array.isArray(raw.recent) ? raw.recent.slice(0, 20) : [],
    observationDrafts: raw.observationDrafts && typeof raw.observationDrafts === 'object' ? raw.observationDrafts : {},
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now()
  };
}
