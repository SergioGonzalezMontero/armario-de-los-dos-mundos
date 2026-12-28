# El armario de los dos mundos

**[Jugar en el navegador](https://sergiogonzalezmontero.github.io/armario-de-los-dos-mundos/)**

Juego de acción, aventura y puzles en 3D para el navegador. Un mismo lugar existe en dos versiones, la luz y las tinieblas, y se cruza de una a otra a través de armarios. En las tinieblas hay caminos que en la luz no existen, pero la oscuridad roba la cordura.

![Cuatro escenas: la puerta en la luz y en las tinieblas, el jefe final y el lago](docs/img/capturas.jpg)

Todo se genera por código: modelos, texturas, nivel y sonido. No hay ni un archivo de arte o audio.

## Ponerlo en marcha

Hace falta Node.js 22.13 o posterior.

```bash
npm install
npm run dev
```

| Orden              | Qué hace                         |
| ------------------ | -------------------------------- |
| `npm run dev`      | Servidor de desarrollo           |
| `npm run build`    | Versión final en `dist/`         |
| `npm test`         | Pruebas unitarias (Vitest)       |
| `npm run test:e2e` | Prueba en navegador (Playwright) |
| `npm run lint`     | Análisis estático (ESLint)       |

La primera vez, la prueba en navegador necesita `npx playwright install chromium`.

## Controles

| Tecla             | Acción                      | Tecla  | Acción           |
| ----------------- | --------------------------- | ------ | ---------------- |
| WASD              | Moverse                     | E      | Cambiar de arma  |
| Ratón             | Mirar                       | F      | Frasco de vida   |
| Clic o J          | Atacar                      | Q      | Invisibilidad    |
| Clic derecho      | Apuntar con el arco         | V      | Primera persona  |
| Espacio           | Saltar; mantener para volar | Tab    | Equipo y mejoras |
| Mayús             | Esquivar                    | Escape | Pausa            |
| Botón central o T | Fijar enemigo               | C      | Centrar cámara   |

En pantallas táctiles aparecen una palanca y botones.

## Cómo está organizado

```text
src/
├── main.js        comprueba WebGL y carga el juego
├── app.js         bucle principal
├── core/          estado, matemáticas, aleatoriedad con semilla
├── data/          enemigos, equipo y habilidades, sin lógica
├── gameplay/      reglas: física, combate, cordura, guardado
├── enemies/       modelos y comportamiento de los enemigos
├── world/         construcción del nivel
├── entities/      modelo del personaje
├── render/        escena, materiales, cámara y efectos
├── animation/     posturas y movimiento visual
├── input/         teclado, ratón y táctil
├── audio/         sonido sintetizado
├── ui/            indicadores, paneles y menús
└── styles/        hojas de estilo
```

[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) explica cómo encajan las piezas, las decisiones técnicas y lo que queda por mejorar.

## De un archivo a un proyecto

El juego nació como un único HTML de 957 líneas, que se conserva en el primer commit. El segundo lo separa en módulos sin cambiar cómo se juega.

## Licencia

Todos los derechos reservados. El código se puede consultar, pero no copiar ni usar con fines comerciales sin permiso. Los detalles están en [LICENSE](LICENSE).
