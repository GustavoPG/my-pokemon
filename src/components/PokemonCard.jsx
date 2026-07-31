import { officialArt } from '../utils/api';
import { getTypeColor } from '../utils/typeColors';
import TypeBadge from './TypeBadge';

export default function PokemonCard({ pokemon, onClick, isFavorite, onToggleFavorite, isInCompare, onToggleCompare }) {
  const id = pokemon.id;
  const types = pokemon.types.map(t => t.type.name);
  const num = String(id).padStart(3, '0');

  return (
    <button
      className="poke-card"
      onClick={() => onClick(pokemon)}
      style={{ '--card-color': getTypeColor(types[0]) }}
    >
      <div className="poke-card__bg" />
      <div className="poke-card__top">
        <span className="poke-card__number">#{num}</span>
        <div className="poke-card__actions">
          <button
            className={`card-action-btn${isFavorite ? ' card-action-btn--fav-active' : ''}`}
            onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(); }}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            title={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          >
            <svg viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
          <button
            className={`card-action-btn${isInCompare ? ' card-action-btn--cmp-active' : ''}`}
            onClick={(e) => { e.stopPropagation(); onToggleCompare?.(); }}
            aria-label={isInCompare ? 'Quitar de comparación' : 'Añadir a comparación'}
            title={isInCompare ? 'Quitar de comparación' : 'Comparar'}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          </button>
        </div>
      </div>
      <img
        className="poke-card__img"
        src={officialArt(id)}
        alt={pokemon.name}
        loading="lazy"
        onError={(e) => {
          e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
        }}
      />
      <div className="poke-card__info">
        <h3 className="poke-card__name">{pokemon.name}</h3>
        <div className="poke-card__types">
          {types.map(t => <TypeBadge key={t} type={t} size="sm" />)}
        </div>
      </div>
    </button>
  );
}
