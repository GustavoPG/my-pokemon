import { TYPE_COLORS, TYPE_NAMES_ES } from '../utils/typeColors';

const TYPES = Object.keys(TYPE_COLORS);

export default function TypeFilter({ active, onSelect }) {
  return (
    <div className="type-filter">
      <button
        className={`type-chip${!active ? ' active' : ''}`}
        onClick={() => onSelect('')}
      >
        Todos
      </button>
      {TYPES.map(t => (
        <button
          key={t}
          className={`type-chip${active === t ? ' active' : ''}`}
          style={{ '--tc': TYPE_COLORS[t] }}
          onClick={() => onSelect(active === t ? '' : t)}
        >
          {TYPE_NAMES_ES[t]}
        </button>
      ))}
    </div>
  );
}
