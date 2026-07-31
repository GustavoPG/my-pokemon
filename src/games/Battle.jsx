import { useState, useEffect, useRef, useCallback } from 'react';
import { getAllPokemon, getPokemon, officialArt, getIdFromUrl } from '../utils/api';
import { TYPE_NAMES_ES, getTypeColor } from '../utils/typeColors';
import { getEffectiveness } from '../utils/typeChart';
import TypeBadge from '../components/TypeBadge';

// ─── Battle math ────────────────────────────────────────────

const LEVEL = 50;

function calcMaxHP(base) {
  return Math.floor((2 * base * LEVEL) / 100) + LEVEL + 10;
}

function calcStat(base) {
  return Math.floor((2 * base * LEVEL) / 100) + 5;
}

function createMoveset(pokemon) {
  const types = pokemon.types.map(t => t.type.name);
  const moves = types.map(type => ({
    name: `${TYPE_NAMES_ES[type] ?? type} Poderoso`,
    type,
    power: 65,
    category: 'special',
  }));
  if (moves.length < 3) {
    moves.push({ name: 'Placaje', type: 'normal', power: 40, category: 'physical' });
  }
  if (moves.length < 4) {
    moves.push({ name: 'Hiperrayo', type: 'normal', power: 90, category: 'special' });
  }
  return moves;
}

function enrichPokemon(pokemon) {
  const stat = (name) => pokemon.stats.find(s => s.stat.name === name)?.base_stat ?? 50;
  const maxHP = calcMaxHP(stat('hp'));
  return {
    ...pokemon,
    currentHP: maxHP,
    maxHP,
    atk: calcStat(stat('attack')),
    def: calcStat(stat('defense')),
    spAtk: calcStat(stat('special-attack')),
    spDef: calcStat(stat('special-defense')),
    moves: createMoveset(pokemon),
  };
}

function calcDamage(attacker, move, defender) {
  const isSpecial = move.category === 'special';
  const atkStat = isSpecial ? attacker.spAtk : attacker.atk;
  const defStat = isSpecial ? defender.spDef : defender.def;
  const base = ((2 * LEVEL / 5 + 2) * move.power * atkStat / defStat / 50) + 2;
  const stab = attacker.types.map(t => t.type.name).includes(move.type) ? 1.5 : 1;
  const defTypes = defender.types.map(t => t.type.name);
  const eff = getEffectiveness(move.type, defTypes);
  const rng = 0.85 + Math.random() * 0.15;
  return { damage: Math.max(1, Math.floor(base * stab * eff * rng)), eff };
}

function getBestMove(attacker, defender) {
  const defTypes = defender.types.map(t => t.type.name);
  return attacker.moves.reduce((best, m) => {
    const eff = getEffectiveness(m.type, defTypes);
    const stab = attacker.types.map(t => t.type.name).includes(m.type) ? 1.5 : 1;
    const bestEff = getEffectiveness(best.type, defTypes);
    const bestStab = attacker.types.map(t => t.type.name).includes(best.type) ? 1.5 : 1;
    return (m.power * eff * stab) > (best.power * bestEff * bestStab) ? m : best;
  }, attacker.moves[0]);
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

function hpColor(pct) {
  if (pct > 50) return '#4CAF50';
  if (pct > 20) return '#FF9800';
  return '#F44336';
}

// ─── Team Builder ────────────────────────────────────────────

function TeamBuilder({ onBack, onStart }) {
  const [master, setMaster] = useState([]);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAllPokemon().then(d =>
      setMaster(d.results.filter(p => getIdFromUrl(p.url) <= 898))
    );
  }, []);

  useEffect(() => {
    if (!search.trim()) { setResults([]); return; }
    const q = search.toLowerCase();
    setResults(
      master.filter(p => p.name.includes(q) || String(getIdFromUrl(p.url)).includes(q)).slice(0, 10)
    );
  }, [search, master]);

  const addToTeam = async (entry) => {
    const id = getIdFromUrl(entry.url);
    if (team.length >= 6 || team.find(p => p.id === id)) return;
    const data = await getPokemon(entry.name);
    setTeam(prev => [...prev, data]);
    setSearch('');
    setResults([]);
  };

  const removeFromTeam = (id) => setTeam(prev => prev.filter(p => p.id !== id));

  const handleStart = async () => {
    if (team.length === 0 || loading) return;
    setLoading(true);
    const teamIds = new Set(team.map(p => p.id));
    const pool = master.filter(p => !teamIds.has(getIdFromUrl(p.url)));
    const rivalPicks = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
    const rivalData = await Promise.all(rivalPicks.map(p => getPokemon(p.name)));
    onStart(team.map(enrichPokemon), rivalData.map(enrichPokemon));
  };

  return (
    <div className="game-screen">
      <div className="game-top-bar">
        <button className="btn-ghost-sm" onClick={onBack}>← Menú</button>
        <span className="game-round-label">Elige tu equipo</span>
        <span className="game-score-label">{team.length}/6</span>
      </div>

      <div className="team-builder">
        <div className="tb-search-wrap">
          <input
            className="search-bar__input"
            type="text"
            placeholder="Buscar Pokémon por nombre o número..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoComplete="off"
          />
          {results.length > 0 && (
            <div className="tb-results">
              {results.map(r => {
                const id = getIdFromUrl(r.url);
                const inTeam = !!team.find(p => p.id === id);
                return (
                  <button
                    key={id}
                    className={`tb-result-item${inTeam ? ' tb-result-item--taken' : ''}`}
                    onClick={() => !inTeam && addToTeam(r)}
                    disabled={inTeam || team.length >= 6}
                  >
                    <img
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                      alt={r.name}
                      width={36}
                      height={36}
                    />
                    <span className="tb-result-name">{r.name}</span>
                    <span className="tb-result-num">#{String(id).padStart(3, '0')}</span>
                    {inTeam && <span className="tb-in-team">✓ En equipo</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="tb-slots">
          {Array.from({ length: 6 }).map((_, i) => {
            const p = team[i];
            return (
              <div key={i} className={`tb-slot${p ? ' tb-slot--filled' : ''}`}>
                {p ? (
                  <>
                    <img className="tb-slot__img" src={officialArt(p.id)} alt={p.name}
                      onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`; }}
                    />
                    <span className="tb-slot__name">{p.name}</span>
                    <div className="tb-slot__types">
                      {p.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} size="sm" />)}
                    </div>
                    <button className="tb-slot__remove" onClick={() => removeFromTeam(p.id)} aria-label="Quitar">✕</button>
                  </>
                ) : (
                  <span className="tb-slot__empty">?</span>
                )}
              </div>
            );
          })}
        </div>

        <button
          className="btn-primary"
          onClick={handleStart}
          disabled={team.length === 0 || loading}
        >
          {loading ? 'Preparando batalla...' : '⚔️ ¡A batallar!'}
        </button>
        <p className="tb-hint">Puedes elegir entre 1 y 6 Pokémon. El rival tendrá {Math.max(1, team.length)} Pokémon aleatorios.</p>
      </div>
    </div>
  );
}

// ─── Battle Arena ────────────────────────────────────────────

function BattleArena({ playerTeam: initP, rivalTeam: initR, onBack }) {
  const [pTeam, setPTeam] = useState(initP);
  const [rTeam, setRTeam] = useState(initR);
  const [pActive, setPActive] = useState(0);
  const [rActive, setRActive] = useState(0);
  const [log, setLog] = useState(['¡La batalla ha comenzado!']);
  const [winner, setWinner] = useState(null);
  const [mustSwitch, setMustSwitch] = useState(false);
  const [showSwitch, setShowSwitch] = useState(false);
  const busyRef = useRef(false);

  const addLog = useCallback((msg) => setLog(prev => [msg, ...prev].slice(0, 8)), []);

  const doAttack = async (moveIdx) => {
    if (busyRef.current || mustSwitch) return;
    busyRef.current = true;

    // Take snapshot of current state for this turn
    const pt = pTeam;
    const rt = rTeam;
    const pa = pActive;
    const ra = rActive;
    const pMon = pt[pa];
    const rMon = rt[ra];
    const move = pMon.moves[moveIdx];

    // Player attacks rival
    const { damage: pDmg, eff: pEff } = calcDamage(pMon, move, rMon);
    addLog(`${pMon.name} usó ${move.name}!`);
    if (pEff === 0) addLog('¡No tiene efecto!');
    else if (pEff >= 2) addLog('¡Es súper efectivo!');
    else if (pEff < 1) addLog('No es muy efectivo...');

    await delay(700);

    const newRivHP = Math.max(0, rMon.currentHP - pDmg);
    const rt2 = rt.map((p, i) => i === ra ? { ...p, currentHP: newRivHP } : p);
    setRTeam(rt2);

    await delay(500);

    let ra2 = ra;
    let rt3 = rt2;

    if (newRivHP === 0) {
      addLog(`¡${rMon.name} se debilitó!`);
      await delay(500);
      const next = rt2.findIndex(p => p.currentHP > 0);
      if (next === -1) { setWinner('player'); busyRef.current = false; return; }
      ra2 = next;
      rt3 = rt2;
      setRActive(next);
      addLog(`¡El rival envía a ${rt2[next].name}!`);
      await delay(600);
    }

    // Rival attacks player
    const rMonNow = rt3[ra2];
    const pMonNow = pt[pa];
    const rMove = getBestMove(rMonNow, pMonNow);
    const { damage: rDmg, eff: rEff } = calcDamage(rMonNow, rMove, pMonNow);

    addLog(`${rMonNow.name} usó ${rMove.name}!`);
    if (rEff === 0) addLog('¡No tiene efecto!');
    else if (rEff >= 2) addLog('¡Es súper efectivo!');
    else if (rEff < 1 && rEff > 0) addLog('No es muy efectivo...');

    await delay(700);

    const newPHP = Math.max(0, pMonNow.currentHP - rDmg);
    const pt2 = pt.map((p, i) => i === pa ? { ...p, currentHP: newPHP } : p);
    setPTeam(pt2);

    await delay(500);

    if (newPHP === 0) {
      addLog(`¡${pMonNow.name} se debilitó!`);
      const next = pt2.findIndex(p => p.currentHP > 0);
      if (next === -1) { setWinner('rival'); busyRef.current = false; return; }
      setMustSwitch(true);
    }

    busyRef.current = false;
  };

  const switchPokemon = (idx) => {
    if (pTeam[idx].currentHP === 0 || idx === pActive) return;
    setPActive(idx);
    addLog(`¡Adelante, ${pTeam[idx].name}!`);
    setMustSwitch(false);
    setShowSwitch(false);
  };

  if (winner) {
    return (
      <div className="game-screen">
        <div className="game-center">
          <div className="game-icon">{winner === 'player' ? '🏆' : '💀'}</div>
          <h1 className="game-title">{winner === 'player' ? '¡Ganaste!' : '¡Perdiste!'}</h1>
          <p className="game-subtitle">
            {winner === 'player' ? '¡Eres un maestro Pokémon!' : 'Sigue entrenando y vuelve a intentarlo.'}
          </p>
          <button className="btn-primary" onClick={onBack}>← Volver</button>
        </div>
      </div>
    );
  }

  const pMon = pTeam[pActive];
  const rMon = rTeam[rActive];
  const pPct = (pMon.currentHP / pMon.maxHP) * 100;
  const rPct = (rMon.currentHP / rMon.maxHP) * 100;
  const isShowingSwitch = showSwitch || mustSwitch;

  return (
    <div className="game-screen battle-screen">
      {/* Rival */}
      <div className="battle-side battle-side--rival">
        <div className="battle-info-box">
          <div className="battle-info-top">
            <span className="battle-mon-name">{rMon.name}</span>
            <div className="battle-team-dots">
              {rTeam.map((p, i) => (
                <span
                  key={i}
                  className={`team-dot${p.currentHP === 0 ? ' team-dot--fainted' : i === rActive ? ' team-dot--active' : ''}`}
                />
              ))}
            </div>
          </div>
          <div className="battle-hp-row">
            <div className="battle-hp-bar-bg">
              <div className="battle-hp-bar" style={{ '--w': `${rPct}%`, '--c': hpColor(rPct) }} />
            </div>
            <span className="battle-hp-text">{rMon.currentHP}/{rMon.maxHP}</span>
          </div>
          <div className="battle-types">
            {rMon.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} size="sm" />)}
          </div>
        </div>
        <img
          className="battle-sprite battle-sprite--rival"
          src={officialArt(rMon.id)}
          alt={rMon.name}
          onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${rMon.id}.png`; }}
        />
      </div>

      {/* Log */}
      <div className="battle-log">
        {[...log].slice(0, 3).map((msg, i) => (
          <p key={i} className={`battle-log__line${i === 0 ? ' battle-log__line--latest' : ''}`}>{msg}</p>
        ))}
      </div>

      {/* Player */}
      <div className="battle-side battle-side--player">
        <img
          className="battle-sprite battle-sprite--player"
          src={officialArt(pMon.id)}
          alt={pMon.name}
          onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pMon.id}.png`; }}
        />
        <div className="battle-info-box">
          <div className="battle-info-top">
            <span className="battle-mon-name">{pMon.name}</span>
            <div className="battle-team-dots">
              {pTeam.map((p, i) => (
                <span
                  key={i}
                  className={`team-dot${p.currentHP === 0 ? ' team-dot--fainted' : i === pActive ? ' team-dot--active' : ''}`}
                />
              ))}
            </div>
          </div>
          <div className="battle-hp-row">
            <div className="battle-hp-bar-bg">
              <div className="battle-hp-bar" style={{ '--w': `${pPct}%`, '--c': hpColor(pPct) }} />
            </div>
            <span className="battle-hp-text">{pMon.currentHP}/{pMon.maxHP}</span>
          </div>
          <div className="battle-types">
            {pMon.types.map(t => <TypeBadge key={t.type.name} type={t.type.name} size="sm" />)}
          </div>
        </div>
      </div>

      {/* Actions */}
      {!isShowingSwitch ? (
        <div className="battle-actions">
          <div className="battle-moves">
            {pMon.moves.map((move, i) => {
              const eff = getEffectiveness(move.type, rMon.types.map(t => t.type.name));
              const effIcon = eff === 0 ? '🚫' : eff >= 2 ? '🔥' : eff < 1 ? '❄️' : '';
              return (
                <button
                  key={i}
                  className="battle-move"
                  style={{ '--mc': getTypeColor(move.type) }}
                  onClick={() => doAttack(i)}
                  disabled={busyRef.current}
                >
                  <span className="battle-move__name">{move.name}</span>
                  <span className="battle-move__footer">
                    <span className="battle-move__type">{TYPE_NAMES_ES[move.type] ?? move.type}</span>
                    {effIcon && <span className="battle-move__eff">{effIcon}</span>}
                  </span>
                </button>
              );
            })}
          </div>
          {pTeam.filter(p => p.currentHP > 0).length > 1 && (
            <button className="btn-secondary" onClick={() => setShowSwitch(true)} disabled={busyRef.current}>
              Cambiar Pokémon
            </button>
          )}
        </div>
      ) : (
        <div className="switch-panel">
          <p className="switch-panel__title">
            {mustSwitch ? `¡${pMon.name} se debilitó! Elige el siguiente:` : 'Elige un Pokémon:'}
          </p>
          <div className="switch-grid">
            {pTeam.map((p, i) => (
              <button
                key={i}
                className={`switch-slot${p.currentHP === 0 ? ' switch-slot--fainted' : i === pActive ? ' switch-slot--active' : ''}`}
                onClick={() => switchPokemon(i)}
                disabled={p.currentHP === 0 || i === pActive}
              >
                <img
                  className="switch-slot__img"
                  src={officialArt(p.id)}
                  alt={p.name}
                  onError={(e) => { e.target.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`; }}
                />
                <span className="switch-slot__name">{p.name}</span>
                <span className="switch-slot__hp">{p.currentHP}/{p.maxHP}</span>
              </button>
            ))}
          </div>
          {!mustSwitch && (
            <button className="btn-ghost" onClick={() => setShowSwitch(false)}>Cancelar</button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main export ─────────────────────────────────────────────

export default function Battle({ onBack }) {
  const [phase, setPhase] = useState('building');
  const [teams, setTeams] = useState(null);

  if (phase === 'building') {
    return (
      <TeamBuilder
        onBack={onBack}
        onStart={(playerTeam, rivalTeam) => {
          setTeams({ playerTeam, rivalTeam });
          setPhase('battle');
        }}
      />
    );
  }

  return (
    <BattleArena
      key={JSON.stringify(teams.playerTeam.map(p => p.id))}
      playerTeam={teams.playerTeam}
      rivalTeam={teams.rivalTeam}
      onBack={() => setPhase('building')}
    />
  );
}
