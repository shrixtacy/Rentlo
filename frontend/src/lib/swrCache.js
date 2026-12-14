// Lightweight in-memory Stale-While-Revalidate (SWR) cache
// Eliminates loading skeletons on tab switches while keeping data live-synced in background.
const store = new Map();

export function getCached(key) {
  const entry = store.get(key);
  return entry ? entry.data : null;
}

export function setCached(key, data) {
  store.set(key, { data, updatedAt: Date.now() });
}

export function clearCached(key) {
  if (key) store.delete(key);
  else store.clear();
}
