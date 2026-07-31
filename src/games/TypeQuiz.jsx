import { useState, useEffect } from 'react';
import { TYPE_COLORS, TYPE_NAMES_ES, getTypeColor } from '../utils/typeColors';
import { CHART } from '../utils/typeChart';
import { getHighScore, saveHighScore } from '../utils/storage';

const TYPES = Object.keys(TYPE_COLORS);
const TOTAL_Q = 10;
const TIMER = 12;
const GAME_ID = 'type-quiz';

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

function makeSEQuestion() {
  let defType, attackers, tries = 0;
  do {
    defType = rand(TYPES);
    attackers = TYPES.filter(t => (CHART[t]?.[defType] ?? 1) >= 2);
    tries++;
  } while (attackers.length === 0 && tries < 30);
  if (attackers.length === 0) return null;
  const correct = rand(attackers);
  const wrongs = shuffle(TYPES.filter(t => (CHART[t]?.[defType] ?? 1) < 2)).slice(0, 3);
  return { pre: '¿Qué tipo es', em: 'SÚPER EFECTIVO', post: 'contra', highlight: defType, options: shuffle([correct, ...wrongs]), correct };
}

function makeNVEQuestion() {
  let defType, nve, tries = 0;
  do {
    defType = rand(TYPES);
    nve = TYPES.filter(t => { const e = CHART[t]?.[defType] ?? 1; return e > 0 && e < 1; });
    tries++;
  } while (nve.length === 0 && tries < 30);
  if (nve.length === 0) return null;
  const correct = rand(nve);
  const wrongs = shuffle(TYPES.filter(t => (CHART[t]?.[defType] ?? 1) >= 1)).slice(0, 3);
  return { pre: '¿Qué tipo es', em: 'POCO EFECTIVO', post: 'contra', highlight: defType, options: shuffle([correct, ...wrongs]), correct };
}

function makeImmunityQuestion() {
  let atkType, immune, tries = 0;
  do {
    atkType = rand(TYPES);
    immune = TYPES.filter(t => (CHART[atkType]?.[t] ?? 1) === 0);
    tries++;
  } while (immune.length === 0 && tries < 30);
  if (immune.length === 0) return null;
  const correct = rand(immune);
  const wrongs = shuffle(TYPES.filter(t => (CHART[atkType]?.[t] ?? 1) !== 0)).slice(0, 3);
  return { pre: '¿Qué tipo es', em: 'INMUNE', post: 'a los ataques de', highlight: atkType, options: shuffle([correct, ...wrongs]), correct };
}

function generateQuestion() {
  const makers = [makeSEQuestion, makeSEQuestion, makeNVEQuestion, makeImmunityQuestion];
  for (let i = 0; i < 10; i++) {
    const q = rand(makers)();
    if (q) return q;
  }
  return makeSEQuestion();
}

export default function TypeQuiz({ onBack }) {
  const [phase, setPhase] = useState('idle');
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIMER);
  const [prevBest, setPrevBest] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const q = questions[qIndex];

  useEffect(() => {
    if (phase !== 'playing' || selected !== null) return;
    if (timeLeft === 0) { setSelected('__timeout__'); return; }
    const t = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, selected]);

  const start = () => {
    setQuestions(Array.from({ length: TOTAL_Q }, generateQuestion));
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setCorrectCount(0);
    setTimeLeft(TIMER);
    setIsNewRecord(false);
    setPhase('playing');
  };

  const pick = (opt) => {
    if (selected !== null) return;
    setSelected(opt);
    if (opt === q.correct) {
      setCorrectCount(c => c + 1);
      setScore(s => s + Math.ceil(timeLeft * 15));
    }
  };

  const next = () => {
    const ni = qIndex + 1;
    if (ni >= TOTAL_Q) {
      setPhase('calc');
    } else {
      setQIndex(ni);
      setSelected(null);
      setTimeLeft(TIMER);
    }
  };

  useEffect(() => {
    if (phase !== 'calc') return;
    const prev = getHighScore(GAME_ID);
    setPrevBest(prev);
    const isNew = saveHighScore(GAME_ID, score);
    setIsNewRecord(isNew);
    setPhase('done');
  }, [phase]); // eslint-disable-line

  if (phase === 'idle') {
    const best = getHighScore(GAME_ID);
    return (
      <div className="game-screen">
        <div className="game-center">
          <div className="game-icon">⚡</div>
          <h1 className="game-title">Quiz de Tipos</h1>
          <p className="game-subtitle">
            Demuestra tu conocimiento sobre ventajas y debilidades.<br />
            {TOTAL_Q} preguntas · {TIMER} segundos cada una
          </p>
          {best > 0 && <p className="idle-best">🏆 Mejor marca: <strong>{best} pts</strong></p>}
          <button className="btn-primary" onClick={start}>Empezar Quiz</button>
          <button className="btn-ghost" onClick={onBack}>← Volver al menú</button>
        </div>
      </div>
    );
  }

  if (phase === 'calc') return (
    <div className="game-screen">
      <div className="game-center">
        <p style={{ color: 'var(--text-muted)' }}>Calculando...</p>
      </div>
    </div>
  );

  if (phase === 'done') {
    const pct = Math.round((correctCount / TOTAL_Q) * 100);
    const icon = pct >= 80 ? '🏆' : pct >= 60 ? '🌟' : pct >= 40 ? '👍' : '📚';
    return (
      <div className="game-screen">
        <div className="game-center">
          <div className="game-icon">{isNewRecord ? '🎉' : icon}</div>
          <h1 className="game-title">Quiz terminado</h1>
          {isNewRecord && <p className="new-record-badge">¡Nuevo récord!</p>}
          <p className="game-result-score">{score} pts</p>
          <p className="game-subtitle">{correctCount}/{TOTAL_Q} correctas · {pct}% de acierto</p>
          {!isNewRecord && prevBest > 0 && <p className="prev-best">Tu récord: {prevBest} pts</p>}
          <button className="btn-primary" onClick={start}>Jugar de nuevo</button>
          <button className="btn-ghost" onClick={onBack}>← Menú de juegos</button>
        </div>
      </div>
    );
  }

  const timerPct = (timeLeft / TIMER) * 100;
  const isUrgent = timeLeft <= 4;

  return (
    <div className="game-screen">
      <div className="game-top-bar">
        <button className="btn-ghost-sm" onClick={onBack}>← Menú</button>
        <span className="game-round-label">{qIndex + 1}/{TOTAL_Q}</span>
        <span className="game-score-label">⭐ {score}</span>
      </div>

      <div className="quiz-container">
        <div className="timer-wrap">
          <div className="timer-bar-bg">
            <div className={`timer-bar${isUrgent ? ' timer-bar--urgent' : ''}`} style={{ '--pct': `${timerPct}%` }} />
          </div>
          <span className={`timer-text${isUrgent ? ' timer-text--urgent' : ''}`}>{timeLeft}s</span>
        </div>

        <div className="quiz-question">
          <p className="quiz-q-text">
            {q.pre}{' '}
            <span className="quiz-em">{q.em}</span>{' '}
            {q.post}{' '}
            <span className="quiz-type-pill" style={{ '--tc': getTypeColor(q.highlight) }}>
              {TYPE_NAMES_ES[q.highlight] ?? q.highlight}
            </span>
            ?
          </p>
        </div>

        <div className="quiz-options">
          {q.options.map(opt => {
            let cls = 'quiz-opt';
            if (selected !== null) {
              if (opt === q.correct) cls += ' quiz-opt--correct';
              else if (opt === selected) cls += ' quiz-opt--wrong';
              else cls += ' quiz-opt--dim';
            }
            return (
              <button key={opt} className={cls} style={{ '--oc': getTypeColor(opt) }}
                onClick={() => pick(opt)} disabled={selected !== null}>
                <span className="quiz-opt__color-bar" />
                {TYPE_NAMES_ES[opt] ?? opt}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className={`quiz-feedback${selected === q.correct ? ' quiz-feedback--correct' : ' quiz-feedback--wrong'}`}>
            {selected === '__timeout__' ? <>¡Tiempo! Era <strong>{TYPE_NAMES_ES[q.correct]}</strong></>
              : selected === q.correct ? <>¡Correcto! +{Math.ceil(timeLeft * 15)} pts</>
              : <>Incorrecto. Era <strong>{TYPE_NAMES_ES[q.correct]}</strong></>}
          </div>
        )}

        {selected !== null && (
          <button className="btn-primary" style={{ marginTop: 8 }} onClick={next}>
            {qIndex + 1 >= TOTAL_Q ? 'Ver resultados' : 'Siguiente →'}
          </button>
        )}
      </div>
    </div>
  );
}
