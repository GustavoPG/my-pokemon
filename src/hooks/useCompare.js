import { useState, useCallback } from 'react';

export default function useCompare() {
  const [compare, setCompare] = useState([]);

  const toggle = useCallback((pokemon) => {
    setCompare(prev => {
      if (prev.find(p => p.id === pokemon.id)) return prev.filter(p => p.id !== pokemon.id);
      if (prev.length >= 2) return prev;
      return [...prev, pokemon];
    });
  }, []);

  const isInCompare = useCallback((id) => compare.some(p => p.id === id), [compare]);

  const clear = useCallback(() => setCompare([]), []);

  return { compare, toggle, isInCompare, clear };
}
