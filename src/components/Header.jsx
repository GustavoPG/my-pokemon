export default function Header({ page, onNavigate }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="header__logo">
          <span className="header__ball" aria-hidden="true">◉</span>
          <span className="header__title">PokéDex</span>
        </div>
        <nav className="header__nav">
          <button
            className={`header__link${page === 'pokedex' ? ' active' : ''}`}
            onClick={() => onNavigate('pokedex')}
          >
            Pokédex
          </button>
          <button
            className={`header__link${page === 'games' ? ' active' : ''}`}
            onClick={() => onNavigate('games')}
          >
            Juegos
          </button>
        </nav>
      </div>
    </header>
  );
}
