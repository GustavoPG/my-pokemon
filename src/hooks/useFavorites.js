import { useState, useCallback } from 'react';
import { getFavorites, saveFavorites } from '../utils/storage';

export default function useFavorites() {
  const [favorites, setFavorites] = useState(() => getFavorites());

  const toggle = useCallback((id) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      saveFavorites(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);

  return { favorites, toggle, isFavorite };
}
