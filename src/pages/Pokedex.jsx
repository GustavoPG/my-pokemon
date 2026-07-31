import { useState } from 'react';
import usePokemonList from '../hooks/usePokemonList';
import SearchBar from '../components/SearchBar';
import TypeFilter from '../components/TypeFilter';
import PokemonCard from '../components/PokemonCard';
import PokemonModal from '../components/PokemonModal';

export default function Pokedex() {
  const { cards, loading, hasMore, loadingMore, loadMore, setSearch, type, setType } = usePokemonList();
  const [selected, setSelected] = useState(null);

  return (
    <div className="pokedex">
      <div className="pokedex__controls">
        <SearchBar onChange={setSearch} />
        <TypeFilter active={type} onSelect={setType} />
      </div>

      {loading ? (
        <div className="poke-grid">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="card-skeleton" />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron Pokémon</p>
        </div>
      ) : (
        <>
          <div className="poke-grid">
            {cards.map(p => (
              <PokemonCard key={p.id} pokemon={p} onClick={setSelected} />
            ))}
          </div>
          {hasMore && (
            <button className="load-more" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Cargando...' : 'Cargar más Pokémon'}
            </button>
          )}
        </>
      )}

      {selected && (
        <PokemonModal pokemon={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
