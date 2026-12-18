import type { Maze } from './maze';

/** 1 marks a cell on the frontier, 2 a cell that has been searched. */
export type Mark = (cell: number, state: 1 | 2) => void;
/** Yields once per cell searched; returns the path from start to goal, or [] if there is none. */
export type Solver = (maze: Maze, mark: Mark) => Generator<void, number[]>;

export type AlgoKey = 'dfs' | 'bfs' | 'astar';
export const ALGOS: Record<AlgoKey, { name: string; full: string }> = {
  dfs: { name: 'DFS', full: 'Depth-first search' },
  bfs: { name: 'BFS', full: 'Breadth-first search' },
  astar: { name: 'A*', full: 'A* (Manhattan)' },
};
export const ALGO_KEYS = Object.keys(ALGOS) as AlgoKey[];

function trace(prev: Int32Array, end: number): number[] {
  const p: number[] = [];
  for (let v = end; v !== -1; v = prev[v]) p.push(v);
  return p.reverse();
}

function* dfs(maze: Maze, mark: Mark): Generator<void, number[]> {
  const size = maze.n * maze.n;
  const prev = new Int32Array(size).fill(-1);
  const seen = new Uint8Array(size);
  const stack = [0];
  while (stack.length) {
    const u = stack.pop()!;
    if (seen[u]) continue;
    seen[u] = 1;
    mark(u, 2);
    yield;
    if (u === maze.goal) return trace(prev, u);
    for (const v of maze.open(u)) if (!seen[v]) { prev[v] = u; stack.push(v); mark(v, 1); }
  }
  return [];
}

function* bfs(maze: Maze, mark: Mark): Generator<void, number[]> {
  const size = maze.n * maze.n;
  const prev = new Int32Array(size).fill(-1);
  const seen = new Uint8Array(size);
  const queue = [0];
  seen[0] = 1;
  for (let h = 0; h < queue.length; h++) {
    const u = queue[h];
    mark(u, 2);
    yield;
    if (u === maze.goal) return trace(prev, u);
    for (const v of maze.open(u)) if (!seen[v]) { seen[v] = 1; prev[v] = u; queue.push(v); mark(v, 1); }
  }
  return [];
}

/** A binary min-heap of [priority, cell] pairs. */
class Heap {
  private items: [number, number][] = [];
  get size() { return this.items.length; }
  push(item: [number, number]) {
    const heap = this.items;
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  }
  pop(): number {
    const heap = this.items;
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top[1];
  }
}

function* astar(maze: Maze, mark: Mark): Generator<void, number[]> {
  const { n } = maze;
  const size = n * n;
  const h = (i: number) => (n - 1 - Math.floor(i / n)) + (n - 1 - (i % n));
  const g = new Float64Array(size).fill(Infinity);
  const prev = new Int32Array(size).fill(-1);
  const done = new Uint8Array(size);
  const heap = new Heap();
  heap.push([h(0), 0]);
  g[0] = 0;
  while (heap.size) {
    const u = heap.pop();
    if (done[u]) continue;
    done[u] = 1;
    mark(u, 2);
    yield;
    if (u === maze.goal) return trace(prev, u);
    for (const v of maze.open(u)) {
      if (g[u] + 1 < g[v]) { g[v] = g[u] + 1; prev[v] = u; heap.push([g[v] + h(v), v]); mark(v, 1); }
    }
  }
  return [];
}

export const SOLVERS: Record<AlgoKey, Solver> = { dfs, bfs, astar };

export interface Result { searched: number; length: number }

/** Runs a solver to completion without drawing, for the comparison table. */
export function measure(maze: Maze, key: AlgoKey): Result {
  let count = 0;
  const gen = SOLVERS[key](maze, () => {});
  let r = gen.next();
  while (!r.done) { count++; r = gen.next(); }
  return { searched: count, length: Math.max(0, r.value.length - 1) };
}
