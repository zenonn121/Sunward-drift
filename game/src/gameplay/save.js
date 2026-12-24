// localStorage save and load for journey progress.

const KEY = 'sunward-drift-save-v2';

export function hasSave() {
  try { return Boolean(localStorage.getItem(KEY)); } catch { return false; }
}

export function writeSave(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

export function readSave() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
