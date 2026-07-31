import { useState, useEffect } from 'react';
import { getSpecies, getEvolutionChain, officialArt, parseChain } from '../utils/api';
import { getTypeColor } from '../utils/typeColors';
import TypeBadge from './TypeBadge';

const STAT_LABELS = {
  hp: 'HP',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Velocidad',
};

const STAT_COLORS = {
  hp: '#FF6B6B',
  attack: '#FF9F45',
  defense: '#FFD93D',
  'special-attack': '#6BCB77',
  'special-defense': '#4D96FF',
  speed: '#C77DFF',
};

export default function PokemonModal({ pokemon, onClose }) {
  const [species, setSpecies] = useState(null);
  const [chain, setChain] = useState([]);

  const types = pokemon.types.map(t => t.type.name);
  const color = getTypeColor(types[0]);
  const num = String(pokemon.id).padStart(3, '0');

  useEffect(() => {
    getSpecies(pokemon.id).then(s => {
      setSpecies(s);
      getEvolutionChain(s.evolution_chain.url).then(e => {
        setChain(parseChain(e.chain));
      });
    });
  }, [pokemon.id]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const description = species?.flavor_text_entries
    .find(e => e.language.name === 'es')?.flavor_text
    .replace(/[\f\n]/g, ' ')
    || species?.flavor_text_entries
    .find(e => e.language.name === 'en')?.flavor_text
    .replace(/[\f\n]/g, ' ')
    || '';

  const abilities = pokemon.abilities
    .filter(a => !a.is_hidden)
    .map(a => a.ability.name)
    .join(', ');

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Cerrar">✕</button>

        <div className="modal__header" style={{ '--mc': color }}>
          <div className="modal__pokeball-bg" />
          <span className="modal__num">#{num}</span>
          <img
            className="modal__img"
            src={officialArt(pokemon.id)}
            alt={pokemon.name}
            onError={(e) => {
              e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
            }}
          />
        </div>

        <div className="modal__body">
          <div className="modal__title-row">
            <h2 className="modal__name">{pokemon.name}</h2>
            <div className="modal__types">
              {types.map(t => <TypeBadge key={t} type={t} />)}
            </div>
          </div>

          {description && <p className="modal__desc">{description}</p>}

          <div className="modal__metrics">
            <div className="modal__metric">
              <span className="modal__metric-val">{(pokemon.height / 10).toFixed(1)} m</span>
              <span className="modal__metric-label">Altura</span>
            </div>
            <div className="modal__metric-sep" />
            <div className="modal__metric">
              <span className="modal__metric-val">{(pokemon.weight / 10).toFixed(1)} kg</span>
              <span className="modal__metric-label">Peso</span>
            </div>
            <div className="modal__metric-sep" />
            <div className="modal__metric">
              <span className="modal__metric-val">{abilities}</span>
              <span className="modal__metric-label">Habilidad</span>
            </div>
          </div>

          <h3 className="modal__section-title">Estadísticas</h3>
          <div className="modal__stats">
            {pokemon.stats.map(s => {
              const name = s.stat.name;
              const val = s.base_stat;
              return (
                <div key={name} className="stat-row">
                  <span className="stat-row__name">{STAT_LABELS[name] ?? name}</span>
                  <span className="stat-row__val">{val}</span>
                  <div className="stat-row__bar-bg">
                    <div
                      className="stat-row__bar"
                      style={{
                        '--w': `${Math.min((val / 255) * 100, 100)}%`,
                        '--c': STAT_COLORS[name] ?? color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {chain.length > 1 && (
            <>
              <h3 className="modal__section-title">Cadena evolutiva</h3>
              <div className="modal__evo">
                {chain.map((evo, i) => (
                  <div key={evo.id} className="evo-item">
                    {i > 0 && (
                      <div className="evo-arrow">
                        <span>▶</span>
                        {evo.minLevel && <small>Nv. {evo.minLevel}</small>}
                      </div>
                    )}
                    <div className="evo-step">
                      <img
                        className="evo-step__img"
                        src={officialArt(evo.id)}
                        alt={evo.name}
                        onError={(e) => {
                          e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${evo.id}.png`;
                        }}
                      />
                      <span className="evo-step__name">{evo.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
