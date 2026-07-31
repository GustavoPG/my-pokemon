import { officialArt } from '../utils/api';
import { getTypeColor } from '../utils/typeColors';
import TypeBadge from './TypeBadge';

export default function PokemonCard({ pokemon, onClick }) {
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
      <span className="poke-card__number">#{num}</span>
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
