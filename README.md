# Maze Solver

Carve a random maze, then watch depth-first search, breadth-first search and A* find the way out.

**Try it:** https://himeshahuja.github.io/maze-solver/

## What you can do

- **New maze:** watch the generator carve it, from 8 × 8 up to 40 × 40.
- **Solve:** pick DFS, BFS or A* and watch the cells it searches fill in, then the path it found.
- **Compare all:** runs all three on the same maze and tables how many cells each searched. Click a row to replay it.
- **Speed:** from one step a frame to eighty.

## How it works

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

- `src/maze/maze.ts`: the maze and its generator
- `src/maze/solvers.ts`: DFS, BFS and A*, each a generator that yields once per cell searched
- `src/maze/draw.ts`: draws the maze, the search and the path on a canvas
- `src/App.tsx`: the controls and the animation loop

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages.
