import { useRef, useCallback } from 'react';

export default function SearchBar({ onChange }) {
  const timer = useRef(null);

  const handle = useCallback((e) => {
    clearTimeout(timer.current);
    const v = e.target.value;
    timer.current = setTimeout(() => onChange(v), 300);
  }, [onChange]);

  return (
    <div className="search-bar">
      <svg className="search-bar__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <input
        className="search-bar__input"
        type="text"
        placeholder="Buscar Pokémon por nombre o número..."
        onChange={handle}
      />
    </div>
  );
}
