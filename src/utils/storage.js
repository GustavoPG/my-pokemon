// ─── Highscores ───────────────────────────────────────────────

export function getHighScore(game) {
  return parseInt(localStorage.getItem(`hs_${game}`) ?? '0', 10);
}

export function saveHighScore(game, score) {
  const prev = getHighScore(game);
  if (score > prev) {
    localStorage.setItem(`hs_${game}`, String(score));
    return true; // New record
  }
  return false;
}

// ─── Favorites ────────────────────────────────────────────────

const FAV_KEY = 'poke_favorites';

export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveFavorites(ids) {
  localStorage.setItem(FAV_KEY, JSON.stringify(ids));
}
