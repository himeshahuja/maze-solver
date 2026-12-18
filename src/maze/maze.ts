// A square maze stored as wall bits on each cell, cells indexed row-major.
export const N = 1, E = 2, S = 4, W = 8;
export const DIRS: readonly [bit: number, dr: number, dc: number, opposite: number][] = [
  [N, -1, 0, S], [E, 0, 1, W], [S, 1, 0, N], [W, 0, -1, E],
];

export class Maze {
  readonly walls: Uint8Array;
  /** Cells the generator has reached. */
  readonly carved: Uint8Array;
  /** The cell the generator is standing on, or -1 once it's done. */
  head = -1;

  constructor(readonly n: number) {
    this.walls = new Uint8Array(n * n).fill(N | E | S | W);
    this.carved = new Uint8Array(n * n);
  }

  get goal() { return this.n * this.n - 1; }

  /** Recursive backtracker, one step per yield, same as the original Python version. */
  *generate(rand: () => number = Math.random): Generator<void, void> {
    const { n, walls, carved } = this;
    const stack = [0];
    carved[0] = 1;
    while (stack.length) {
      const cur = stack[stack.length - 1];
      this.head = cur;
      const r = Math.floor(cur / n);
      const c = cur % n;
      const options = DIRS.filter(([, dr, dc]) => {
        const rr = r + dr, cc = c + dc;
        return rr >= 0 && rr < n && cc >= 0 && cc < n && !carved[rr * n + cc];
      });
      if (options.length) {
        const [bit, dr, dc, opposite] = options[Math.floor(rand() * options.length)];
        const next = (r + dr) * n + (c + dc);
        walls[cur] &= ~bit;
        walls[next] &= ~opposite;
        carved[next] = 1;
        stack.push(next);
      } else {
        stack.pop();
      }
      yield;
    }
    this.head = -1;
  }

  /** Neighbours reachable from cell i without crossing a wall. */
  open(i: number): number[] {
    const { n } = this;
    const r = Math.floor(i / n);
    const c = i % n;
    const out: number[] = [];
    for (const [bit, dr, dc] of DIRS) if (!(this.walls[i] & bit)) out.push((r + dr) * n + (c + dc));
    return out;
  }
}
