const GAMES = [
  {
    id: 'who',
    title: '¿Quién es ese Pokémon?',
    desc: 'Adivina el Pokémon por su silueta antes de que se acabe el tiempo. Pon a prueba tu memoria.',
    icon: '🎯',
    color: '#F7637A',
  },
  {
    id: 'types',
    title: 'Quiz de Tipos',
    desc: 'Pon a prueba tu conocimiento sobre ventajas y debilidades de tipos Pokémon.',
    icon: '⚡',
    color: '#F5CF00',
  },
  {
    id: 'battle',
    title: 'Batalla Pokémon',
    desc: 'Arma tu equipo de 6 y desafía rivales generados aleatoriamente con el sistema de tipos.',
    icon: '⚔️',
    color: '#E8554E',
  },
];

export default function Games() {
  return (
    <div className="games-page">
      <div className="games-page__header">
        <h1 className="games-page__title">Juegos & Actividades</h1>
        <p className="games-page__subtitle">Pon a prueba tu conocimiento Pokémon</p>
      </div>
      <div className="games-grid">
        {GAMES.map(g => (
          <div key={g.id} className="game-card" style={{ '--gc': g.color }}>
            <span className="game-card__icon" aria-hidden="true">{g.icon}</span>
            <h2 className="game-card__title">{g.title}</h2>
            <p className="game-card__desc">{g.desc}</p>
            <span className="game-card__badge">Próximamente</span>
          </div>
        ))}
      </div>
    </div>
  );
}
