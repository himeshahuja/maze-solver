import { describe, expect, it } from 'vitest';
import { Maze } from '../src/maze/maze';
import { ALGO_KEYS, measure } from '../src/maze/solvers';

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function carve(n: number, seed: number) {
  const maze = new Maze(n);
  for (const _ of maze.generate(rng(seed))) { /* run to the end */ }
  return maze;
}

describe('maze', () => {
  it('reaches every cell and is a perfect maze', () => {
    const maze = carve(16, 1);
    expect(maze.carved.every((c) => c === 1)).toBe(true);
    // A spanning tree on n² cells has n² − 1 passages.
    let passages = 0;
    for (let i = 0; i < 256; i++) passages += maze.open(i).length;
    expect(passages / 2).toBe(255);
  });

  it('keeps walls consistent from both sides', () => {
    const maze = carve(12, 4);
    for (let i = 0; i < 144; i++) for (const j of maze.open(i)) expect(maze.open(j)).toContain(i);
  });
});

describe('solvers', () => {
  it('all find a path; BFS and A* find the shortest', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const maze = carve(20, seed);
      const r = Object.fromEntries(ALGO_KEYS.map((k) => [k, measure(maze, k)]));
      // In a perfect maze there is only one path, so every solver finds it.
      expect(r.dfs.length).toBe(r.bfs.length);
      expect(r.astar.length).toBe(r.bfs.length);
      expect(r.bfs.length).toBeGreaterThanOrEqual(38);
      expect(r.astar.searched).toBeLessThanOrEqual(r.bfs.searched);
    }
  });
});
