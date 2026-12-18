import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://himeshahuja.github.io/maze-solver/
export default defineConfig({
  base: '/maze-solver/',
  plugins: [react()],
});
