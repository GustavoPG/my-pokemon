import { GENERATIONS } from '../utils/generations';

export default function GenFilter({ active, onSelect }) {
  return (
    <div className="type-filter">
      <button
        className={`type-chip${!active ? ' active' : ''}`}
        onClick={() => onSelect(null)}
      >
        Todas
      </button>
      {GENERATIONS.map(g => (
        <button
          key={g.id}
          className={`type-chip gen-chip${active === g.id ? ' active' : ''}`}
          style={{ '--tc': g.color }}
          onClick={() => onSelect(active === g.id ? null : g.id)}
          title={g.short}
        >
          {g.label}
        </button>
      ))}
    </div>
  );
}
