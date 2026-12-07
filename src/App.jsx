import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Play, Pause, Home, Volume2, VolumeX, RotateCcw, Lock, Sparkles } from 'lucide-react';
import { worlds, map, explore, rotate, nav, puzzleHint, recipe } from './games/engines.js';

const STORAGE_KEY = 'coral-alembic-v2';
const emptyProgress = { unlocked: 1, done: [], best: 0, runs: [] };
const readProgress = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && Array.isArray(saved.done) && Array.isArray(saved.runs)
      ? { ...emptyProgress, ...saved }
      : emptyProgress;
  } catch { return emptyProgress; }
};
const playTone = (frequency = 440) => {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.13);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + 0.13);
    oscillator.onended = () => context.close();
  } catch { /* Audio is optional when unavailable or blocked by the browser. */ }
};

export default function App() {
  const [progress, setProgress] = useState(readProgress);
  const [page, setPage] = useState('home');
  const [level, setLevel] = useState(1);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState(null);
  const [sound, setSound] = useState(true);
  const [score, setScore] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [difficulty, setDifficulty] = useState('standard');

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }, [progress]);
  useEffect(() => {
    if (page !== 'game' || paused || result) return undefined;
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [page, paused, result]);

  const start = nextLevel => {
    setRunKey(value => value + 1);
    setLevel(nextLevel);
    setSeconds(0); setScore(0); setResult(null); setPaused(false); setPage('game');
  };
  const finish = baseScore => {
    if (result) return;
    const multiplier = difficulty === 'relaxed' ? 0.8 : difficulty === 'expert' ? 1.5 : 1;
    const total = Math.round(baseScore * multiplier) + Math.max(0, 300 - seconds * 2);
    const run = { level, score: total, time: seconds, difficulty, date: new Date().toISOString() };
    setScore(total);
    setResult({ score: total, time: seconds });
    setProgress(old => ({
      ...old,
      unlocked: Math.max(old.unlocked, Math.min(4, level + 1)),
      done: [...new Set([...old.done, level])],
      best: Math.max(old.best, total),
      runs: [run, ...old.runs].slice(0, 20)
    }));
  };
  const back = () => { setPage('home'); setResult(null); setPaused(false); setSeconds(0); };

  return <div className="app">
    <header>
      <button className="brand" onClick={back}><b>✦</b>CORAL <em>ALEMBIC</em><small>THE SUNKEN CHRONICLES</small></button>
      <div className="head-right"><span>● PROGRESS SAVED LOCALLY</span>
        <button className="sound" aria-label={sound ? 'Mute sound' : 'Enable sound'} onClick={() => { setSound(value => !value); if (!sound) playTone(660); }}>
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
    </header>

    {page === 'home' ? <>
      <section className="hero"><div>
        <label>✦ FOUR WORLDS. ONE DEEP-SEA QUEST.</label>
        <h1>Discover what<br/><i>lies beneath.</i></h1>
        <p>Four distinct adventures await in the luminous depths. Explore, solve, navigate and create your way to the heart of the Alembic.</p>
        <button className="primary" onClick={() => start(Math.min(progress.unlocked, 4))}><Play size={15}/> CONTINUE ADVENTURE <ArrowRight size={15}/></button>
        <div className="stats"><b>{progress.done.length}/4<small>WORLDS RESTORED</small></b><b>{progress.best}<small>PERSONAL BEST</small></b></div>
      </div><div className="orb"><span>✧</span><i/><i/></div></section>

      <div className="section-title">
        <div><label>CHOOSE YOUR EXPEDITION</label><h2>Four paths into the deep</h2></div>
        <label className="difficulty-picker">RUN DIFFICULTY
          <select value={difficulty} onChange={event => setDifficulty(event.target.value)}>
            <option value="relaxed">RELAXED · 0.8× SCORE</option>
            <option value="standard">STANDARD · 1× SCORE</option>
            <option value="expert">EXPERT · 1.5× SCORE</option>
          </select>
        </label>
      </div>
      <section className="cards">{worlds.map(world => <article key={world.id}>
        <div className="art"><span>{world.icon}</span><small>{progress.done.includes(world.id) ? '✓ RESTORED' : world.id > progress.unlocked ? 'LOCKED' : 'AVAILABLE'}</small></div>
        <label>{world.type}</label><h3>{world.title}</h3><p>{world.desc}</p>
        <div className="card-bottom"><small>DIFFICULTY · {world.difficulty.toUpperCase()}</small>
          <button disabled={world.id > progress.unlocked} onClick={() => start(world.id)}>
            {world.id > progress.unlocked ? <Lock size={13}/> : progress.done.includes(world.id) ? 'REPLAY' : 'PLAY'} <ArrowRight size={13}/>
          </button>
        </div>
      </article>)}</section>
      <section className="summary">
        <div><label>YOUR EXPEDITION</label><h3>Explorer statistics</h3><p>{progress.done.length} worlds cleared · {progress.runs.length} recorded runs · best score {progress.best}</p></div>
        <div><label>COMPETITIVE PRACTICE</label><h3>Recent run history</h3><p>{progress.runs.length ? progress.runs.slice(0, 5).map(run => 'W' + run.level + ' · ' + run.score + ' pts · ' + run.time + 's · ' + run.difficulty.toUpperCase()).join(' / ') : 'Complete a world to record your first run.'}</p></div>
      </section>
      <footer>CORAL ALEMBIC · VERSION 2.1.0 · LOCAL PROGRESS</footer>
    </> : <main className="play">
      <div className="play-head">
        <button onClick={back}><Home size={15}/> HOME</button>
        <div><label>WORLD {String(level).padStart(2, '0')} · {worlds[level - 1].type}</label><h2>{worlds[level - 1].title}</h2></div>
        <strong>✧ {score}　◷ {seconds}s</strong>
        <button className="sound" aria-label={paused ? 'Resume game' : 'Pause game'} onClick={() => setPaused(value => !value)}>{paused ? <Play/> : <Pause/>}</button>
      </div>
      <div className="stage">
        {paused && !result && <div className="overlay"><h2>Expedition paused</h2><p>Timer and gameplay controls are paused.</p><button className="primary" onClick={() => setPaused(false)}>RESUME</button></div>}
        {level === 1 ? <Explorer key={runKey} finish={finish} score={setScore} paused={paused || !!result} sfx={sound ? playTone : null}/> :
         level === 2 ? <Puzzle key={runKey} finish={finish} score={setScore} paused={paused || !!result} sfx={sound ? playTone : null}/> :
         level === 3 ? <Navigator key={runKey} finish={finish} score={setScore} paused={paused || !!result} sfx={sound ? playTone : null}/> :
         <Alchemy key={runKey} finish={finish} score={setScore} paused={paused || !!result} sfx={sound ? playTone : null}/>}
        {result && <div className="overlay"><Sparkles size={35}/><label>WORLD RESTORED</label><h2>{level === 4 ? 'The Alembic awakens.' : 'A new current begins.'}</h2><p>Score {result.score} · Time {result.time}s · {difficulty.toUpperCase()}</p>
          <button className="primary" onClick={back}>RETURN TO EXPEDITION</button>{level < 4 && <button onClick={() => start(level + 1)}>NEXT WORLD →</button>}
        </div>}
      </div>
      <div className="play-foot"><span>BEST {progress.best}</span><button onClick={() => start(level)}><RotateCcw size={13}/> RESTART WORLD</button></div>
    </main>}
  </div>;
}

function Explorer({ finish, score, paused, sfx }) {
  const [state, setState] = useState({ x: 0, y: 0, pearls: new Set(), moves: 0 });
  const move = (dx, dy) => {
    if (paused) return;
    setState(old => {
      const next = explore(old, dx, dy);
      if (next === old) return old;
      if (next.pearls.size > old.pearls.size) sfx?.(880);
      score(next.pearls.size * 150);
      if (next.won) { sfx?.(990); window.setTimeout(() => finish(900), 80); }
      return next;
    });
  };
  useEffect(() => {
    const handler = event => {
      const directions = { ArrowLeft: [-1,0], a: [-1,0], ArrowRight: [1,0], d: [1,0], ArrowUp: [0,-1], w: [0,-1], ArrowDown: [0,1], s: [0,1] };
      const direction = directions[event.key];
      if (direction && !paused) { event.preventDefault(); move(...direction); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [paused, state]);
  return <div className="game-content"><label>REEF EXPLORATION</label><h3>Collect 3 pearls, then reach the exit.</h3>
    <div className="map">{map.map((row, y) => row.split('').map((cell, x) => <button key={x + '-' + y} disabled={paused} className={cell === '#' ? 'rock' : ''} onClick={() => { if (Math.abs(state.x-x) + Math.abs(state.y-y) === 1) move(x-state.x, y-state.y); }}>
      {state.x === x && state.y === y ? '◉' : cell === '*' && !state.pearls.has(x+','+y) ? '✧' : cell === 'E' ? '⌂' : cell === '#' ? '▰' : ''}
    </button>))}</div>
    <div className="controls"><button disabled={paused} onClick={() => move(-1,0)}><ArrowLeft/></button><button disabled={paused} onClick={() => move(0,-1)}><ArrowUp/></button><button disabled={paused} onClick={() => move(0,1)}><ArrowUp className="down"/></button><button disabled={paused} onClick={() => move(1,0)}><ArrowRight/></button></div>
    <p>PEARLS {state.pearls.size}/3 · MOVES {state.moves}</p>
  </div>;
}

function Puzzle({ finish, score, paused, sfx }) {
  const [state, setState] = useState({ tiles: [0,1,2,3,0,1,2,3,0], turns: 0 });
  const tap = index => {
    if (paused) return;
    setState(old => {
      const next = rotate(old, index);
      sfx?.(560); score(next.turns * 20);
      if (next.won) { sfx?.(990); window.setTimeout(() => finish(900), 80); }
      return next;
    });
  };
  const hint = puzzleHint(state);
  return <div className="game-content"><label>ENERGY NETWORK</label><h3>Rotate tiles to complete each horizontal current.</h3>
    <div className="puzzle">{state.tiles.map((value, index) => <button key={index} disabled={paused || state.won} onClick={() => tap(index)}><span>{['╵','╶','╷','╴'][value]}</span></button>)}</div>
    <p>ROTATIONS {state.turns} · CONNECT THE NETWORK</p>
    <button className="hint" disabled={paused || hint < 0} onClick={() => tap(hint)}>HINT: ROTATE ONE MISALIGNED TILE</button>
  </div>;
}

function Navigator({ finish, score, paused, sfx }) {
  const [state, setState] = useState({ lane: 1, step: 0, energy: 0, hit: false, won: false });
  const [auto, setAuto] = useState(false);
  const act = direction => {
    if (paused) return;
    setState(old => {
      if (old.hit || old.won) return old;
      const next = nav(old, direction);
      sfx?.(next.hit ? 180 : next.energy > old.energy ? 900 : 430);
      score(next.energy * 100);
      if (next.won) window.setTimeout(() => finish(500 + next.energy * 100), 80);
      return next;
    });
  };
  useEffect(() => {
    if (!auto || paused || state.hit || state.won) return undefined;
    const timer = window.setInterval(() => {
      const nextStep = state.step + 1;
      const hazard = (nextStep * 7 + 1) % 11;
      const safeDirection = hazard < 3 && hazard === state.lane ? (state.lane === 0 ? 1 : -1) : 0;
      act(safeDirection);
    }, 550);
    return () => window.clearInterval(timer);
  }, [auto, paused, state]);
  useEffect(() => {
    const handler = event => { if (event.key === 'ArrowLeft' || event.key === 'a') act(-1); if (event.key === 'ArrowRight' || event.key === 'd') act(1); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [paused, state]);
  return <div className="game-content"><label>CURRENT RUNNER</label><h3>Navigate 24 checkpoints. Dodge hazards, collect energy.</h3>
    <div className="lanes">{[0,1,2].map(lane => <div key={lane} className="lane">{Array.from({length:8}, (_, offset) => { const step = state.step + offset + 1; const hazard = (step * 7 + 1) % 11; const energyLane = (step * 5 + 2) % 7; return <span key={offset}>{hazard < 3 && hazard === lane ? '◆' : energyLane < 3 && energyLane === lane ? '✦' : ''}</span>; })}</div>)}<b style={{left:(state.lane*33.3+16.5)+'%'}}>◀</b></div>
    <p>CHECKPOINT {state.step}/24 · ENERGY {state.energy} {state.hit ? '· COLLISION' : ''}</p>
    <div className="controls"><button disabled={paused || state.hit || state.won} onClick={() => act(-1)}><ArrowLeft/></button><button disabled={paused || state.hit || state.won} onClick={() => act(1)}><ArrowRight/></button><button className="hint" disabled={paused || state.hit || state.won} onClick={() => setAuto(value => !value)}>{auto ? 'STOP' : 'AUTO NAVIGATE'}</button>
      {state.hit && <button className="hint" onClick={() => { setState({lane:1,step:0,energy:0,hit:false,won:false}); setAuto(false); score(0); }}>RETRY</button>}
    </div>
  </div>;
}

function Alchemy({ finish, score, paused, sfx }) {
  const [sequence, setSequence] = useState([]);
  const [bad, setBad] = useState(false);
  const [hint, setHint] = useState(0);
  const elements = [['TIDE','≈'],['EMBER','✹'],['GROVE','❋'],['PEARL','✧']];
  const add = value => {
    if (paused || sequence.length === 4) return;
    const next = [...sequence, value];
    sfx?.(next.length === 4 ? 760 : 520);
    setSequence(next);
    if (next.length === 4) {
      if (next.every((item, index) => item === recipe[index])) { score(1000); window.setTimeout(() => finish(1000), 150); }
      else { setBad(true); window.setTimeout(() => { setSequence([]); setBad(false); }, 850); }
    }
  };
  return <div className="game-content"><label>THE ALEMBIC CORE</label><h3>Discover the four-element recipe in the correct order.</h3>
    <div className="cauldron">{sequence.length ? sequence.map((value, index) => <span key={index}>{elements.find(element => element[0] === value)[1]}</span>) : '✧'}</div>
    <div className="elements">{elements.map(([name, symbol]) => <button key={name} disabled={paused || sequence.length === 4} onClick={() => add(name)}><b>{symbol}</b>{name}</button>)}</div>
    <p>{bad ? 'UNSTABLE MIXTURE — TRY AGAIN' : 'INGREDIENTS ' + sequence.length + '/4'} · {sequence.join(' → ')}</p>
    <button className="hint" disabled={paused || hint === 4} onClick={() => setHint(value => Math.min(4, value + 1))}>REVEAL NEXT CLUE</button>
    <button className="hint" disabled={paused} onClick={() => { setSequence([]); setHint(0); setBad(false); }}>CLEAR SEQUENCE</button>
    {hint > 0 && <p>CLUE {hint}/4: POSITION {hint} IS {recipe[hint - 1]}</p>}
  </div>;
}
