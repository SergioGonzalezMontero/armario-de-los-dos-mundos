import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Rutas relativas: el juego funciona igual en la raíz de un dominio o en una subcarpeta.
  base: './',
  // Three.js pesa más que el límite por defecto y se carga aparte, después de la portada.
  build: { chunkSizeWarningLimit: 900 },
  test: { include: ['tests/unit/**/*.test.js'] },
});
