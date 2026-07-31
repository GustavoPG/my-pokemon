import { useState } from 'react';
import WhosThat from '../games/WhosThat';
import TypeQuiz from '../games/TypeQuiz';
import Battle from '../games/Battle';

const GAMES = [
  {
    id: 'who',
    title: '¿Quién es ese Pokémon?',
    desc: 'Adivina el Pokémon por su silueta antes de que se acabe el tiempo.',
    icon: '🎯',
    color: '#F7637A',
    cta: 'Jugar',
  },
  {
    id: 'types',
    title: 'Quiz de Tipos',
    desc: 'Pon a prueba tu conocimiento sobre ventajas y debilidades de tipos.',
    icon: '⚡',
    color: '#F5CF00',
    cta: 'Jugar',
  },
  {
    id: 'battle',
    title: 'Batalla Pokémon',
    desc: 'Arma tu equipo y desafía a un rival generado aleatoriamente.',
    icon: '⚔️',
    color: '#E8554E',
    cta: 'Batallar',
  },
];

export default function Games() {
  const [activeGame, setActiveGame] = useState(null);

  if (activeGame === 'who') return <WhosThat onBack={() => setActiveGame(null)} />;
  if (activeGame === 'types') return <TypeQuiz onBack={() => setActiveGame(null)} />;
  if (activeGame === 'battle') return <Battle onBack={() => setActiveGame(null)} />;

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
            <button className="game-card__play-btn" onClick={() => setActiveGame(g.id)}>
              {g.cta} →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
