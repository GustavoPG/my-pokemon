import { useState, useEffect, useRef, useCallback } from 'react';
import { getAllPokemon, getPokemon, getType, getIdFromUrl } from '../utils/api';
import { GENERATIONS } from '../utils/generations';

const PAGE = 24;

export default function usePokemonList({ favoriteIds = [], favoritesOnly = false } = {}) {
  const [master, setMaster] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [cards, setCards] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [gen, setGen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const page = useRef(0);
  const busy = useRef(false);
  const listRef = useRef([]);

  // Serialize favorites for stable dependency comparison
  const favKey = favoritesOnly ? [...favoriteIds].sort().join(',') : '';

  useEffect(() => {
    getAllPokemon().then(d => setMaster(d.results));
  }, []);

  useEffect(() => {
    if (!master.length) return;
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
        const td = await getType(type);
        const names = new Set(td.pokemon.map(p => p.pokemon.name));
        list = list.filter(p => names.has(p.name));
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

      listRef.current = list;
      setFiltered(list);
    })();
  }, [master, search, type, gen, favoritesOnly, favKey]); // eslint-disable-line

  useEffect(() => {
    if (!filtered.length && master.length) {
      setCards([]);
      setLoading(false);
      setHasMore(false);
      return;
    }
    if (!filtered.length) return;
    page.current = 0;
    setLoading(true);
    fetchSlice(0, true);
  }, [filtered]);

  async function fetchSlice(p, replace) {
    if (busy.current) return;
    busy.current = true;
    const list = listRef.current;
    const slice = list.slice(p * PAGE, p * PAGE + PAGE);
    try {
      const data = await Promise.all(slice.map(pk => getPokemon(pk.name)));
      setCards(prev => replace ? data : [...prev, ...data]);
      setHasMore((p + 1) * PAGE < list.length);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      busy.current = false;
    }
  }

  const loadMore = useCallback(() => {
    if (busy.current || !hasMore) return;
    const next = page.current + 1;
    page.current = next;
    setLoadingMore(true);
    fetchSlice(next, false);
  }, [hasMore]);

  return { cards, loading, hasMore, loadingMore, loadMore, search, setSearch, type, setType, gen, setGen };
}
