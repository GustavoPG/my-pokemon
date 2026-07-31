import { useEffect } from 'react';
import { officialArt } from '../utils/api';
import { getTypeColor } from '../utils/typeColors';
import TypeBadge from './TypeBadge';

const STAT_KEYS = ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'];
const STAT_FULL  = { hp: 'HP', attack: 'Ataque', defense: 'Defensa', 'special-attack': 'Sp. Atk', 'special-defense': 'Sp. Def', speed: 'Velocidad' };
const STAT_SHORT = { hp: 'HP', attack: 'ATQ', defense: 'DEF', 'special-attack': 'SpA', 'special-defense': 'SpD', speed: 'VEL' };

const CX = 125;
const RADIUS = 90;

function pt(index, ratio) {
  const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
  return {
    x: CX + RADIUS * ratio * Math.cos(angle),
    y: CX + RADIUS * ratio * Math.sin(angle),
  };
}

function poly(pokemon) {
  return STAT_KEYS.map((key, i) => {
    const val = pokemon.stats.find(s => s.stat.name === key)?.base_stat ?? 0;
    const p = pt(i, Math.max(val / 255, 0.03));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');
}

function getStat(pokemon, key) {
  return pokemon.stats.find(s => s.stat.name === key)?.base_stat ?? 0;
}

function RadarChart({ p1, p2 }) {
  const c1 = getTypeColor(p1.types[0].type.name);
  const c2 = getTypeColor(p2.types[0].type.name);
  const levels = [0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox="0 0 250 250" className="radar-svg">
      {/* Grid */}
      {levels.map(l => (
        <polygon
          key={l}
          points={STAT_KEYS.map((_, i) => { const p = pt(i, l); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ')}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth="1"
        />
      ))}
      {/* Axes */}
      {STAT_KEYS.map((_, i) => {
        const p = pt(i, 1);
        return <line key={i} x1={CX} y1={CX} x2={p.x.toFixed(1)} y2={p.y.toFixed(1)} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />;
      })}
      {/* P1 */}
      <polygon points={poly(p1)} fill={c1} fillOpacity="0.18" stroke={c1} strokeWidth="2" strokeLinejoin="round" />
      {/* P2 */}
      <polygon points={poly(p2)} fill={c2} fillOpacity="0.18" stroke={c2} strokeWidth="2" strokeLinejoin="round" />
      {/* Labels */}
      {STAT_KEYS.map((key, i) => {
        const lp = pt(i, 1.32);
        return (
          <text key={i} x={lp.x.toFixed(1)} y={lp.y.toFixed(1)} textAnchor="middle" dominantBaseline="middle"
            fontSize="9" fill="rgba(255,255,255,0.45)" fontFamily="system-ui,sans-serif">
            {STAT_SHORT[key]}
          </text>
        );
      })}
    </svg>
  );
}

export default function CompareModal({ pokemon, onClose }) {
  const [p1, p2] = pokemon;

  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const c1 = getTypeColor(p1.types[0].type.name);
  const c2 = getTypeColor(p2.types[0].type.name);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="compare-modal" onClick={e => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose}>✕</button>

        {/* Pokemon headers */}
        <div className="compare-header">
          <div className="compare-mon" style={{ '--cc': c1 }}>
            <img className="compare-mon__img" src={officialArt(p1.id)} alt={p1.name}
              onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p1.id}.png`; }} />
            <h3 className="compare-mon__name">{p1.name}</h3>
            <div className="compare-mon__types">
              {p1.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} size="sm" />)}
            </div>
          </div>

          <span className="compare-vs">VS</span>

          <div className="compare-mon" style={{ '--cc': c2 }}>
            <img className="compare-mon__img" src={officialArt(p2.id)} alt={p2.name}
              onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p2.id}.png`; }} />
            <h3 className="compare-mon__name">{p2.name}</h3>
            <div className="compare-mon__types">
              {p2.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} size="sm" />)}
            </div>
          </div>
        </div>

        {/* Radar chart */}
        <div className="compare-radar-wrap">
          <RadarChart p1={p1} p2={p2} />
          <div className="radar-legend">
            <span className="radar-legend__dot" style={{ background: c1 }} />{p1.name}
            <span className="radar-legend__dot" style={{ background: c2, marginLeft: 16 }} />{p2.name}
          </div>
        </div>

        {/* Stats table */}
        <div className="compare-stats">
          {STAT_KEYS.map(key => {
            const v1 = getStat(p1, key);
            const v2 = getStat(p2, key);
            const max = Math.max(v1, v2, 80);
            return (
              <div key={key} className="cmp-row">
                <span className={`cmp-val${v1 > v2 ? ' cmp-val--win' : v1 < v2 ? ' cmp-val--lose' : ''}`}>{v1}</span>
                <div className="cmp-bars">
                  <div className="cmp-bar-bg cmp-bar-bg--left">
                    <div className="cmp-bar cmp-bar--left" style={{ '--w': `${(v1 / max) * 100}%`, '--c': c1 }} />
                  </div>
                  <span className="cmp-label">{STAT_FULL[key]}</span>
                  <div className="cmp-bar-bg cmp-bar-bg--right">
                    <div className="cmp-bar cmp-bar--right" style={{ '--w': `${(v2 / max) * 100}%`, '--c': c2 }} />
                  </div>
                </div>
                <span className={`cmp-val${v2 > v1 ? ' cmp-val--win' : v2 < v1 ? ' cmp-val--lose' : ''}`}>{v2}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
