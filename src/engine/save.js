// Autosave to this browser. Storage can be missing or throw, so everything is guarded.
const KEY = 'form7b-save-v1'

export function saveGame(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // not fatal
  }
}

export function loadGame() {
  try {
    const s = localStorage.getItem(KEY)
    return s ? JSON.parse(s) : null
  } catch {
    return null
  }
}

export function clearGame() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // not fatal
  }
}
