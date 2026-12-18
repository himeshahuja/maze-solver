<p align="center">
  <img src="public/favicon.svg" alt="" width="72">
</p>

<h1 align="center">Maze Solver</h1>

<p align="center">Carve a random maze, then watch depth-first search, breadth-first search and A* find the way out.</p>

<p align="center">
  <a href="https://himeshahuja.github.io/maze-solver/"><img src="https://img.shields.io/badge/live_demo-open-CDEB3B?style=flat-square&labelColor=1F3D2B" alt="Live demo"></a>
  <img src="https://img.shields.io/badge/React-1F3D2B?style=flat-square" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-1F3D2B?style=flat-square" alt="TypeScript">
  <img src="https://img.shields.io/badge/Canvas-1F3D2B?style=flat-square" alt="Canvas">
  <img src="https://img.shields.io/badge/tests-3_passing-3A6B4A?style=flat-square" alt="3 tests passing">
</p>

<p align="center">
  <img src="docs/demo.gif" alt="A 16 by 16 maze is carved, then breadth-first search and A* each solve it, washing the cells they search in moss and tracing the path in spark; the comparison table shows A* searched the fewest cells" width="100%">
</p>

## Usage

- **New maze:** watch the generator carve it, from 8 × 8 up to 40 × 40.
- **Solve:** pick DFS, BFS or A* and watch the cells it searches fill in, then the path it found.
- **Compare all:** runs all three on the same maze and tables how many cells each searched. Click a row to replay it.
- **Speed:** from one step a frame to eighty.

The start is the forest circle in the top-left corner and the goal is the ink square in the bottom-right. Cells a solver has searched are washed in moss (darker for the frontier still waiting to be searched), and the path it found is the spark line. In the comparison table, the fewest cells searched is set in forest.

## Implementation

The maze is a recursive backtracker: walk to a random unvisited neighbour, knocking down the wall between, and back up when there's none. That reaches every cell exactly once, so the maze is a tree with exactly one path between any two cells.

Because there's only one path, all three solvers find the same one. What differs is how much of the maze they search first:

- **DFS** follows one corridor as far as it goes before backing up.
- **BFS** spreads out evenly from the start.
- **A\*** searches cells in order of steps so far plus Manhattan distance to the goal, so it leans toward the exit.

## Development

```sh
npm install
npm run dev     # local dev server
npm test        # maze and solver tests
npm run build   # production build in dist/
```

| Path | What it does |
| --- | --- |
| `src/maze/maze.ts` | The maze and its generator |
| `src/maze/solvers.ts` | DFS, BFS and A*, each a generator that yields once per cell searched |
| `src/maze/draw.ts` | Draws the maze, the search and the path on a canvas |
| `src/App.tsx` | The controls and the animation loop |
| `src/design/` | Cardstock & Forest tokens and components (see `DESIGN.md`) |
| `tests/` | Maze and solver tests (Vitest) |

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages.
