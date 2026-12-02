import { defineConfig } from 'vite';

// index.html (à la racine) est le point d'entrée : Vite le sert en dev
// et le compile dans dist/ avec `npm run build`.
export default defineConfig({
  root: '.',
  // Chemins relatifs : le site fonctionne sur https://bengoug.github.io/Ze-Ri/
  base: './',
  build: { outDir: 'dist' },
  optimizeDeps: {
    // Paquets CommonJS : Vite les pré-convertit en modules ES pour le navigateur.
    include: ['@openfate/bazi-engine', 'lunar-javascript'],
  },
});
