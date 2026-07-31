import { useState, useEffect, useRef } from 'react';
import { getAllPokemon, getPokemon, officialArt, getIdFromUrl, playCry } from '../utils/api';
import { getHighScore, saveHighScore } from '../utils/storage';

const TIMER = 15;
const ROUNDS = 10;
const GAME_ID = 'whos-that';

export default function WhosThat({ onBack }) {
  const [phase, setPhase] = useState('idle');
  const [master, setMaster] = useState([]);
  const [current, setCurrent] = useState(null);
  const [guess, setGuess] = useState('');
  const [timeLeft, setTimeLeft] = useState(TIMER);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState(null);
  const [prevBest, setPrevBest] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const usedIds = useRef(new Set());
  const inputRef = useRef(null);

  useEffect(() => {
    getAllPokemon().then(d =>
      setMaster(d.results.filter(p => getIdFromUrl(p.url) <= 898))
    );
  }, []);

  // Countdown using timeLeft as dep to avoid stale closure
  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft === 0) { doReveal('timeout'); return; }
    const t = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

  useEffect(() => {
    if (phase === 'playing') inputRef.current?.focus();
  }, [phase]);

  // Play cry when revealed
  useEffect(() => {
    if (phase === 'revealed' && current) playCry(current);
  }, [phase]);

  const startRound = async () => {
    setPhase('loading');
    const available = master.filter(p => !usedIds.current.has(getIdFromUrl(p.url)));
    const pick = available[Math.floor(Math.random() * available.length)];
    const id = getIdFromUrl(pick.url);
    const data = await getPokemon(id);
    usedIds.current.add(id);
    setCurrent(data);
    setGuess('');
    setResult(null);
    setTimeLeft(TIMER);
    setPhase('playing');
  };

  const doReveal = (res) => {
    setResult(res);
    setPhase('revealed');
    if (res === 'correct') {
      setScore(s => s + Math.ceil(timeLeft * 10));
    }
  };

  const handleGuess = (e) => {
    const val = e.target.value;
    setGuess(val);
    if (current && val.trim().toLowerCase() === current.name.toLowerCase()) {
      doReveal('correct');
    }
  };

  const next = () => {
    const nextRound = round + 1;
    setRound(nextRound);
    if (nextRound >= ROUNDS) {
      endGame();
    } else {
      startRound();
    }
  };

  const endGame = () => {
    // score state is updated by the time the user clicks "next" (it's a committed render)
    setPhase('calc'); // temp phase to compute final score
  };

  // We need the final score. Use useEffect to catch when phase = 'calc'
  useEffect(() => {
    if (phase !== 'calc') return;
    const prev = getHighScore(GAME_ID);
    setPrevBest(prev);
    // score here is the latest state value
    const isNew = saveHighScore(GAME_ID, score);
    setIsNewRecord(isNew);
    setPhase('done');
  }, [phase]); // eslint-disable-line

  const restart = () => {
    usedIds.current = new Set();
    setScore(0);
    setRound(0);
    setIsNewRecord(false);
    setPhase('idle');
  };

  // ── SCREENS ──

  if (phase === 'idle') {
    const best = getHighScore(GAME_ID);
    return (
      <div className="game-screen">
        <div className="game-center">
          <div className="game-icon">🎯</div>
          <h1 className="game-title">¿Quién es ese Pokémon?</h1>
          <p className="game-subtitle">
            Adivina el Pokémon por su silueta.<br />
            {TIMER} segundos por ronda · más rápido = más puntos
          </p>
          {best > 0 && <p className="idle-best">🏆 Mejor marca: <strong>{best} pts</strong></p>}
          <button className="btn-primary" onClick={() => { setRound(0); setScore(0); startRound(); }}>
            Empezar
          </button>
          <button className="btn-ghost" onClick={onBack}>← Volver al menú</button>
        </div>
      </div>
    );
  }

  if (phase === 'loading' || phase === 'calc') return (
    <div className="game-screen">
      <div className="game-center">
        <div className="silhouette-placeholder" />
        <p style={{ color: 'var(--text-muted)' }}>Cargando...</p>
      </div>
    </div>
  );

  if (phase === 'done') {
    const stars = score >= 1200 ? '⭐⭐⭐' : score >= 700 ? '⭐⭐' : '⭐';
    return (
      <div className="game-screen">
        <div className="game-center">
          <div className="game-icon">{isNewRecord ? '🎉' : '🏆'}</div>
          <h1 className="game-title">¡Terminaste!</h1>
          {isNewRecord && <p className="new-record-badge">¡Nuevo récord!</p>}
          <p className="game-result-score">{score} pts</p>
          <p className="game-subtitle">{stars} — {ROUNDS} rondas completadas</p>
          {!isNewRecord && prevBest > 0 && (
            <p className="prev-best">Tu récord: {prevBest} pts</p>
          )}
          <button className="btn-primary" onClick={restart}>Jugar de nuevo</button>
          <button className="btn-ghost" onClick={onBack}>← Menú de juegos</button>
        </div>
      </div>
    );
  }

  const timerPct = (timeLeft / TIMER) * 100;
  const isUrgent = timeLeft <= 5;

  return (
    <div className="game-screen">
      <div className="game-top-bar">
        <button className="btn-ghost-sm" onClick={onBack}>← Menú</button>
        <span className="game-round-label">Ronda {round + 1}/{ROUNDS}</span>
        <span className="game-score-label">⭐ {score}</span>
      </div>

      <div className="whos-that-container">
        <div className="timer-wrap">
          <div className="timer-bar-bg">
            <div className={`timer-bar${isUrgent ? ' timer-bar--urgent' : ''}`} style={{ '--pct': `${timerPct}%` }} />
          </div>
          <span className={`timer-text${isUrgent ? ' timer-text--urgent' : ''}`}>{timeLeft}s</span>
        </div>

        <div className="silhouette-wrap">
          <img
            className={`silhouette-img${phase === 'revealed' ? ' silhouette-img--revealed' : ''}`}
            src={officialArt(current.id)}
            alt={phase === 'revealed' ? current.name : '???'}
            onError={(e) => {
              e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${current.id}.png`;
            }}
          />
        </div>

        {phase === 'revealed' && (
          <div className={`reveal-banner${result === 'correct' ? ' reveal-banner--correct' : ' reveal-banner--wrong'}`}>
            <span>{result === 'correct' ? `¡Correcto! +${Math.ceil(timeLeft * 10)} pts` : '¡Tiempo!'}</span>
            <strong className="reveal-name">{current.name}</strong>
          </div>
        )}

        {phase === 'playing' && (
          <div className="guess-area">
            <input
              ref={inputRef}
              className="guess-input"
              type="text"
              placeholder="Escribe el nombre en inglés..."
              value={guess}
              onChange={handleGuess}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <button className="btn-secondary" onClick={() => doReveal('timeout')}>
              Revelar
            </button>
          </div>
        )}

        {phase === 'revealed' && (
          <button className="btn-primary" onClick={next}>
            {round + 1 >= ROUNDS ? 'Ver resultados' : 'Siguiente →'}
          </button>
        )}
      </div>
    </div>
  );
}
