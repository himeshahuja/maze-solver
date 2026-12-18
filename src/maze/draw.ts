import { type Maze, N, E, S, W } from './maze';

export interface View {
  maze: Maze;
  /** 0 untouched, 1 frontier, 2 searched. */
  searched: Uint8Array;
  path: number[];
  /** How much of the path to draw, 0 to 1. */
  pathT: number;
  cell: number;
}

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function draw(ctx: CanvasRenderingContext2D, { maze, searched, path, pathT, cell }: View) {
  const { n, walls, carved, head } = maze;
  const size = cell * n + 2;
  ctx.clearRect(0, 0, size, size);
  const floor = css('--floor');
  const carve = css('--carve');
  const searchedCol = css('--searched');
  const frontierCol = css('--frontier');

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };

  ctx.save();
  ctx.translate(1, 1);
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * cell;
    const y = Math.floor(i / n) * cell;
    ctx.fillStyle = carved[i] ? floor : carve;
    ctx.fillRect(x, y, cell, cell);
    if (searched[i]) {
      ctx.fillStyle = searched[i] === 2 ? searchedCol : frontierCol;
      ctx.fillRect(x, y, cell, cell);
    }
  }

  // Start (a circle) and goal (a square): told apart by shape as well as colour.
  const pad = Math.max(2, cell * 0.22);
  ctx.fillStyle = css('--start');
  ctx.beginPath();
  ctx.arc(cell / 2, cell / 2, cell / 2 - pad, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = css('--end');
  roundRect((n - 1) * cell + pad, (n - 1) * cell + pad, cell - 2 * pad, cell - 2 * pad, 2);

  if (head >= 0) {
    ctx.fillStyle = css('--head');
    roundRect((head % n) * cell + pad, Math.floor(head / n) * cell + pad, cell - 2 * pad, cell - 2 * pad, 2);
  }

  // Walls.
  ctx.beginPath();
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * cell;
    const y = Math.floor(i / n) * cell;
    if (walls[i] & N) { ctx.moveTo(x, y); ctx.lineTo(x + cell, y); }
    if (walls[i] & W) { ctx.moveTo(x, y); ctx.lineTo(x, y + cell); }
    if (i % n === n - 1 && walls[i] & E) { ctx.moveTo(x + cell, y); ctx.lineTo(x + cell, y + cell); }
    if (i >= n * (n - 1) && walls[i] & S) { ctx.moveTo(x, y + cell); ctx.lineTo(x + cell, y + cell); }
  }
  ctx.strokeStyle = css('--wall');
  ctx.lineWidth = Math.max(1, cell * 0.08);
  ctx.lineCap = 'square';
  ctx.stroke();

  // Solution path.
  if (path.length > 1) {
    const segs = Math.max(1, Math.floor(pathT * (path.length - 1)));
    const cx = (i: number) => (i % n) * cell + cell / 2;
    const cy = (i: number) => Math.floor(i / n) * cell + cell / 2;
    ctx.beginPath();
    ctx.moveTo(cx(path[0]), cy(path[0]));
    for (let k = 1; k <= segs; k++) ctx.lineTo(cx(path[k]), cy(path[k]));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // An ink casing under the spark line, so it holds up on any floor.
    const w = Math.max(2, cell * 0.24);
    ctx.strokeStyle = css('--wall');
    ctx.lineWidth = w + 3;
    ctx.stroke();
    ctx.strokeStyle = css('--path');
    ctx.lineWidth = w;
    ctx.stroke();
  }
  ctx.restore();
}
