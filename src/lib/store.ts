import { isPriorityId, type PriorityId } from './priorities.ts';

const KEY = 'ninepm.priority.v1';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function browserStore(): KeyValueStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Load the saved priority. Returns null when nothing valid is stored. */
export function loadPriority(store: KeyValueStore | null = browserStore()): PriorityId | null {
  if (!store) return null;
  try {
    const raw = store.getItem(KEY);
    return isPriorityId(raw) ? raw : null;
  } catch {
    return null;
  }
}

/** Save the priority (null clears it). Storage failures never break the page. */
export function savePriority(
  priority: PriorityId | null,
  store: KeyValueStore | null = browserStore(),
): void {
  if (!store) return;
  try {
    if (priority === null) store.removeItem(KEY);
    else store.setItem(KEY, priority);
  } catch {
    /* storage is optional: the control still works for this page view */
  }
}

export const PRIORITY_STORAGE_KEY = KEY;
