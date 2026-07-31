import { getTypeColor, TYPE_NAMES_ES } from '../utils/typeColors';

export default function TypeBadge({ type, size = 'md' }) {
  return (
    <span className={`type-badge type-badge--${size}`} style={{ '--type-color': getTypeColor(type) }}>
      {TYPE_NAMES_ES[type] ?? type}
    </span>
  );
}
