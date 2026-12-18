import { useCallback, useEffect, useRef, useState } from 'react';
import { Maze } from './maze/maze';
import { type AlgoKey, type Result, ALGOS, ALGO_KEYS, SOLVERS, measure } from './maze/solvers';
import { type View, draw } from './maze/draw';
import { Button, Paper } from './design';

const SIZES = [8, 16, 24, 32, 40];
const SPEEDS = [1, 2, 3, 5, 8, 14, 30, 80]; // steps per frame

interface Job {
  gen: Generator<void, number[] | void>;
  onStep?: () => void;
  onDone?: (result: number[] | void) => void;
}

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<View>({ maze: new Maze(16), searched: new Uint8Array(256), path: [], pathT: 1, cell: 20 });
  const job = useRef<Job | null>(null);
  const speedRef = useRef(4);

  const [size, setSize] = useState(16);
  const [algo, setAlgo] = useState<AlgoKey>('astar');
  const [speed, setSpeed] = useState(4);
  const [ready, setReady] = useState(false);
  const [visited, setVisited] = useState(0);
  const [length, setLength] = useState<number | null>(null);
  const [status, setStatus] = useState('');
  const [results, setResults] = useState<Map<AlgoKey, Result>>(new Map());
  const [active, setActive] = useState<AlgoKey | null>(null);
  speedRef.current = speed;

  const sizeCanvas = useCallback(() => {
    const c = canvas.current!;
    const { n } = view.current.maze;
    const stageWidth = c.parentElement!.clientWidth - 30;
    const avail = Math.min(stageWidth, window.innerHeight - 200, 680);
    const cell = Math.max(8, Math.floor(avail / n));
    view.current.cell = cell;
    const px = cell * n + 2;
    const dpr = window.devicePixelRatio || 1;
    c.width = px * dpr;
    c.height = px * dpr;
    c.style.width = `${px}px`;
    c.style.height = `${px}px`;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const newMaze = useCallback((n: number) => {
    const maze = new Maze(n);
    view.current = { ...view.current, maze, searched: new Uint8Array(n * n), path: [], pathT: 1 };
    setReady(false);
    setResults(new Map());
    setActive(null);
    setVisited(0);
    setLength(null);
    setStatus('Carving…');
    sizeCanvas();
    job.current = { gen: maze.generate(), onDone: () => { setReady(true); setStatus(''); } };
  }, [sizeCanvas]);

  const solve = useCallback((key: AlgoKey) => {
    const v = view.current;
    const { maze } = v;
    setAlgo(key);
    v.searched = new Uint8Array(maze.n * maze.n);
    v.path = [];
    const searched = v.searched;
    let count = 0;
    const gen = SOLVERS[key](maze, (i, state) => {
      if (state === 2) count++;
      if (searched[i] < state) searched[i] = state;
    });
    setStatus(`Running ${ALGOS[key].full}…`);
    setLength(null);
    job.current = {
      gen,
      onStep: () => setVisited(count),
      onDone: (result) => {
        const path = result || [];
        v.path = path;
        v.pathT = 0;
        setVisited(count);
        setLength(path.length - 1);
        setResults((r) => new Map(r).set(key, { searched: count, length: path.length - 1 }));
        setActive(key);
        setStatus(`${ALGOS[key].full} searched ${count} of ${maze.n * maze.n} cells.`);
      },
    };
  }, []);

  const compareAll = useCallback(() => {
    const out = new Map<AlgoKey, Result>();
    for (const key of ALGO_KEYS) out.set(key, measure(view.current.maze, key));
    setResults(out);
    setActive(null);
    setStatus('');
  }, []);

  // One loop runs the current job a few steps a frame and redraws.
  useEffect(() => {
    newMaze(16);
    const ctx = canvas.current!.getContext('2d')!;
    let raf = 0;
    const frame = () => {
      const j = job.current;
      if (j) {
        const steps = SPEEDS[speedRef.current - 1];
        for (let i = 0; i < steps && job.current === j; i++) {
          const r = j.gen.next();
          if (r.done) {
            job.current = null;
            j.onDone?.(r.value);
          }
        }
        if (job.current === j) j.onStep?.();
      }
      const v = view.current;
      if (v.pathT < 1) v.pathT = Math.min(1, v.pathT + 1 / 30);
      draw(ctx, v);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', sizeCanvas);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', sizeCanvas);
    };
  }, [newMaze, sizeCanvas]);

  const values = [...results.values()];
  const best = Math.min(...values.map((r) => r.searched));
  const shortest = Math.min(...values.map((r) => r.length));

  return (
    <Paper>
      <header className="bar">
        <div>
          <p className="label"><span className="label__mark" />Graph search</p>
          <h1>Maze Solver</h1>
          <p className="sub">Carve a random maze, then watch depth-first search, breadth-first search and A* find the way out.</p>
        </div>
        <a className="code-link" href="https://github.com/himeshahuja/maze-solver" target="_blank" rel="noreferrer">Code</a>
      </header>

      <main className="layout">
        <div className="stage"><canvas ref={canvas} role="img" aria-label="The maze, the cells searched so far, and the path found" /></div>

        <aside>
          <div className="group">
            <span className="label">Maze</span>
            <div className="row">
              <span className="select">
                <select className="field__input" aria-label="Maze size" value={size} onChange={(e) => { const n = +e.target.value; setSize(n); newMaze(n); }}>
                  {SIZES.map((s) => <option key={s} value={s}>{s} × {s}</option>)}
                </select>
              </span>
              <Button type="button" variant="secondary" onClick={() => newMaze(size)}>New maze</Button>
            </div>
          </div>

          <div className="group">
            <span className="label">Solver</span>
            <div className="segmented" role="group" aria-label="Algorithm">
              {ALGO_KEYS.map((key) => (
                <button key={key} type="button" aria-pressed={algo === key} onClick={() => setAlgo(key)}>{ALGOS[key].name}</button>
              ))}
            </div>
            <div className="row">
              <Button type="button" disabled={!ready} onClick={() => solve(algo)}>Solve</Button>
              <Button type="button" variant="secondary" disabled={!ready} onClick={compareAll}>Compare all</Button>
            </div>
          </div>

          <div className="group">
            <span className="label">Speed</span>
            <input type="range" min="1" max="8" value={speed} aria-label="Animation speed" onChange={(e) => setSpeed(+e.target.value)} />
          </div>

          <div className="stats">
            <div className="stat"><div className="v">{visited.toLocaleString()}</div><div className="k">cells searched</div></div>
            <div className="stat"><div className="v">{length == null ? '–' : length.toLocaleString()}</div><div className="k">path length</div></div>
          </div>
          <p className="status">{status}</p>

          {results.size > 0 && (
            <table>
              <thead><tr><th>Algorithm</th><th>Searched</th><th>Path</th></tr></thead>
              <tbody>
                {ALGO_KEYS.filter((k) => results.has(k)).map((key) => {
                  const r = results.get(key)!;
                  return (
                    <tr key={key} className={key === active ? 'is-current' : undefined} onClick={() => solve(key)}>
                      <td>{ALGOS[key].name}</td>
                      <td className={r.searched === best ? 'best' : ''}>{r.searched}</td>
                      <td className={r.length === shortest ? '' : 'worse'}>{r.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </aside>
      </main>
    </Paper>
  );
}
