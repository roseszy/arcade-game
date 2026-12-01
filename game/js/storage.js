// storage.js — one job: the persistent best score in localStorage.
// The game never depends on it existing (private mode, hosted pages).
const KEY = 'lantern-karang-senja-best';

export function loadBestScore() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const value = raw === null ? 0 : parseInt(raw, 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch (err) {
    return 0;
  }
}

export function saveBestScore(score) {
  try {
    const best = loadBestScore();
    if (score > best) {
      window.localStorage.setItem(KEY, String(score));
      return true;
    }
  } catch (err) {
    // Storage unavailable: the game plays on without a saved best.
  }
  return false;
}
