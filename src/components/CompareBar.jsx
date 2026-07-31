import { officialArt } from '../utils/api';

export default function CompareBar({ pokemon, onRemove, onCompare, onClear }) {
  if (pokemon.length === 0) return null;

  return (
    <div className="compare-bar">
      <div className="compare-bar__slots">
        {pokemon.map(p => (
          <div key={p.id} className="compare-bar__slot">
            <img
              className="compare-bar__img"
              src={officialArt(p.id)}
              alt={p.name}
              onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`; }}
            />
            <span className="compare-bar__name">{p.name}</span>
            <button className="compare-bar__remove" onClick={() => onRemove(p.id)} aria-label="Quitar">✕</button>
          </div>
        ))}
        {pokemon.length < 2 && (
          <div className="compare-bar__slot compare-bar__slot--empty">
            <span className="compare-bar__plus">+</span>
            <span className="compare-bar__hint">Elige otro</span>
          </div>
        )}
      </div>
      <div className="compare-bar__actions">
        <button className="btn-primary" onClick={onCompare} disabled={pokemon.length < 2}>
          Comparar
        </button>
        <button className="btn-ghost-sm" onClick={onClear}>Limpiar</button>
      </div>
    </div>
  );
}
