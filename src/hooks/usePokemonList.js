import { useState, useEffect, useRef, useCallback } from 'react';
import { getAllPokemon, getPokemon, getType, getIdFromUrl } from '../utils/api';
import { GENERATIONS } from '../utils/generations';

const PAGE = 24;

export default function usePokemonList({ favoriteIds = [], favoritesOnly = false } = {}) {
  const [master, setMaster] = useState([]);
  const [filtered, setFiltered] = useState(null); // null = not computed yet
  const [cards, setCards] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [gen, setGen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const page = useRef(0);
  const requestId = useRef(0); // bumps on every new filtered list; stale fetches are discarded
  const loadingMoreRef = useRef(false);

  // Serialize favorites for stable dependency comparison
  const favKey = favoritesOnly ? [...favoriteIds].sort().join(',') : '';

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setLoading(true);
    getAllPokemon()
      .then(d => { if (!cancelled) setMaster(d.results); })
      .catch(() => {
        if (cancelled) return;
        setError('No se pudo conectar con la PokéAPI.');
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [reloadKey]);

  useEffect(() => {
    if (!master.length) return;
    let cancelled = false;
    (async () => {
      let list = master;

      if (gen !== null) {
        const g = GENERATIONS.find(g => g.id === gen);
        if (g) list = list.filter(p => {
          const id = getIdFromUrl(p.url);
          return id >= g.range[0] && id <= g.range[1];
        });
      }

      if (type) {
        try {
          const td = await getType(type);
          const names = new Set(td.pokemon.map(p => p.pokemon.name));
          list = list.filter(p => names.has(p.name));
        } catch {
          if (cancelled) return;
          setError('No se pudo cargar el filtro de tipo.');
          setLoading(false);
          return;
        }
      }

      if (search.trim()) {
        const q = search.toLowerCase().trim();
        list = list.filter(p =>
          p.name.includes(q) || String(getIdFromUrl(p.url)).includes(q)
        );
      }

      if (favoritesOnly) {
        const favSet = new Set(favoriteIds);
        list = list.filter(p => favSet.has(getIdFromUrl(p.url)));
      }

      // A newer filter change started while we awaited getType: drop this result
      if (cancelled) return;
      setError(null);
      setFiltered(list);
    })();
    return () => { cancelled = true; };
  }, [master, search, type, gen, favoritesOnly, favKey]); // eslint-disable-line

  const fetchSlice = useCallback(async (list, p, replace, id) => {
    const slice = list.slice(p * PAGE, p * PAGE + PAGE);
    const results = await Promise.allSettled(slice.map(pk => getPokemon(pk.name)));
    if (id !== requestId.current) return; // superseded by a newer filter

    const data = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    if (slice.length && !data.length) {
      setError('No se pudieron cargar los Pokémon.');
    } else {
      setCards(prev => replace ? data : [...prev, ...data]);
      setHasMore((p + 1) * PAGE < list.length);
    }
    setLoading(false);
    setLoadingMore(false);
    loadingMoreRef.current = false;
  }, []);

  useEffect(() => {
    if (filtered === null) return;
    const id = ++requestId.current;
    page.current = 0;
    loadingMoreRef.current = false;
    setLoadingMore(false);
    if (!filtered.length) {
      setCards([]);
      setHasMore(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchSlice(filtered, 0, true, id);
  }, [filtered, fetchSlice]);

  const loadMore = useCallback(() => {
    if (loadingMoreRef.current || !hasMore || !filtered) return;
    loadingMoreRef.current = true;
    const next = page.current + 1;
    page.current = next;
    setLoadingMore(true);
    fetchSlice(filtered, next, false, requestId.current);
  }, [hasMore, filtered, fetchSlice]);

  const retry = useCallback(() => {
    setError(null);
    if (!master.length) {
      setReloadKey(k => k + 1);
    } else {
      // Re-run the filter pipeline with a fresh array reference
      setMaster(m => [...m]);
    }
  }, [master.length]);

  return {
    cards, loading, hasMore, loadingMore, loadMore,
    error, retry,
    search, setSearch, type, setType, gen, setGen,
  };
}
