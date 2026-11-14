import { useState } from 'react';
import usePokemonList from '../hooks/usePokemonList';
import useFavorites from '../hooks/useFavorites';
import useCompare from '../hooks/useCompare';
import SearchBar from '../components/SearchBar';
import TypeFilter from '../components/TypeFilter';
import GenFilter from '../components/GenFilter';
import PokemonCard from '../components/PokemonCard';
import PokemonModal from '../components/PokemonModal';
import CompareBar from '../components/CompareBar';
import CompareModal from '../components/CompareModal';

export default function Pokedex() {
  const { favorites, toggle: toggleFav, isFavorite } = useFavorites();
  const { compare, toggle: toggleCompare, isInCompare, clear: clearCompare } = useCompare();
  const [favOnly, setFavOnly] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [selected, setSelected] = useState(null);

  const {
    cards, loading, hasMore, loadingMore, loadMore, error, retry,
    setSearch, type, setType, gen, setGen,
  } = usePokemonList({ favoriteIds: favorites, favoritesOnly: favOnly });

  return (
    <div className="pokedex">
      {/* Controls */}
      <div className="pokedex__controls">
        <div className="pokedex__search-row">
          <SearchBar onChange={setSearch} />
          <button
            className={`fav-filter-btn${favOnly ? ' fav-filter-btn--active' : ''}`}
            onClick={() => setFavOnly(v => !v)}
            title="Mostrar solo favoritos"
          >
            <svg viewBox="0 0 24 24" fill={favOnly ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" width="16" height="16">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            Favoritos
            {favorites.length > 0 && (
              <span className="fav-filter-count">{favorites.length}</span>
            )}
          </button>
        </div>
        <TypeFilter active={type} onSelect={setType} />
        <GenFilter active={gen} onSelect={setGen} />
      </div>

      {/* Grid */}
      {error ? (
        <div className="empty-state">
          <p>{error}</p>
          <button className="load-more" onClick={retry}>Reintentar</button>
        </div>
      ) : loading ? (
        <div className="poke-grid">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="card-skeleton" />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <div className="empty-state">
          {favOnly ? (
            <p>No tienes favoritos aún.<br /><span style={{ fontSize: '14px' }}>Pulsa el corazón en cualquier Pokémon.</span></p>
          ) : (
            <p>No se encontraron Pokémon</p>
          )}
        </div>
      ) : (
        <>
          <div className="poke-grid">
            {cards.map(p => (
              <PokemonCard
                key={p.id}
                pokemon={p}
                onClick={setSelected}
                isFavorite={isFavorite(p.id)}
                onToggleFavorite={() => toggleFav(p.id)}
                isInCompare={isInCompare(p.id)}
                onToggleCompare={() => toggleCompare(p)}
              />
            ))}
          </div>
          {hasMore && (
            <button className="load-more" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Cargando...' : 'Cargar más Pokémon'}
            </button>
          )}
        </>
      )}

      {/* Detail modal */}
      {selected && (
        <PokemonModal
          pokemon={selected}
          onClose={() => setSelected(null)}
          isFavorite={isFavorite(selected.id)}
          onToggleFavorite={() => toggleFav(selected.id)}
        />
      )}

      {/* Compare bar (sticky bottom) */}
      <CompareBar
        pokemon={compare}
        onRemove={(id) => toggleCompare({ id })}
        onCompare={() => setShowCompare(true)}
        onClear={clearCompare}
      />

      {/* Compare modal */}
      {showCompare && compare.length === 2 && (
        <CompareModal
          pokemon={compare}
          onClose={() => setShowCompare(false)}
        />
      )}
    </div>
  );
}
