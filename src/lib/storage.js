const META_KEY = 'bkeeper_meta'
const API_KEY  = 'bkeeper_apikey'

export function getApiKey()      { return localStorage.getItem(API_KEY) || '' }
export function setApiKey(k)     { localStorage.setItem(API_KEY, k.trim()) }
export function clearApiKey()    { localStorage.removeItem(API_KEY) }

export function getAllMeta() {
  try { return JSON.parse(localStorage.getItem(META_KEY) || '{}') }
  catch { return {} }
}

export function getPhotoMeta(id) { return getAllMeta()[id] || null }

export function setPhotoMeta(id, patch) {
  const all = getAllMeta()
  all[id] = { ...(all[id] || {}), ...patch }
  localStorage.setItem(META_KEY, JSON.stringify(all))
}

export function clearAllMeta() { localStorage.removeItem(META_KEY) }

export function getKeptPhotos() {
  return Object.entries(getAllMeta())
    .filter(([, m]) => m.decision === 'keep')
    .map(([id, m]) => ({ id, ...m }))
}
