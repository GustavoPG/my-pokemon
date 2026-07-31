const BASE = 'https://pokeapi.co/api/v2';
const cache = new Map();

async function get(url) {
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.json();
  cache.set(url, data);
  return data;
}

export const getAllPokemon = () => get(`${BASE}/pokemon?limit=10000`);
export const getPokemon = (id) => get(`${BASE}/pokemon/${id}`);
export const getSpecies = (id) => get(`${BASE}/pokemon-species/${id}`);
export const getEvolutionChain = (url) => get(url);
export const getType = (name) => get(`${BASE}/type/${name}`);

export const getIdFromUrl = (url) => {
  const m = url.match(/\/(\d+)\/$/);
  return m ? parseInt(m[1]) : 0;
};

export const officialArt = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export function playCry(pokemon) {
  const url = pokemon?.cries?.latest ?? pokemon?.cries?.legacy;
  if (!url) return;
  try {
    const audio = new Audio(url);
    audio.volume = 0.4;
    audio.play().catch(() => {});
  } catch {}
}

export const parseChain = (chain) => {
  const result = [];
  let node = chain;
  let evolutionLevel = null;
  while (node) {
    result.push({
      id: getIdFromUrl(node.species.url),
      name: node.species.name,
      minLevel: evolutionLevel,
    });
    if (node.evolves_to.length > 0) {
      evolutionLevel = node.evolves_to[0].evolution_details[0]?.min_level ?? null;
    }
    node = node.evolves_to[0] ?? null;
  }
  return result;
};
