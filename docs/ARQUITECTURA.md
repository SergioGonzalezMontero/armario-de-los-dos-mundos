# Arquitectura

## Un fotograma, de principio a fin

```mermaid
flowchart LR
  I[input/*] -->|rellena input| S
  L[app.js: loop] --> S[gameplay/step.js<br>pasos fijos de 1/120 s]
  S -->|modifica| E[(core/state.js)]
  E --> A[animation/pose.js]
  A --> R[render/postprocess.js]
  E --> U[ui/*]
```

1. `loop` recibe el fotograma del navegador y acumula el tiempo transcurrido.
2. `advanceFrame` ejecuta tantos pasos de simulación de 1/120 s como quepan.
3. `stepSimulation` aplica las reglas en un orden fijo: entrada, física, interacción, enemigos y peligros.
4. `animateFrame` coloca modelos, cámara e indicadores según el estado.
5. `renderFrame` dibuja la escena y aplica los efectos.

## Dos mundos en uno

- **Imagen.** Hay tres grupos en la escena: luz, tinieblas y compartido. Cambiar de mundo alterna la visibilidad de los dos primeros.
- **Color.** `dualColors` guarda cada color con sus dos versiones. `setBlend` las interpola con un solo número de 0 a 1.
- **Colisiones.** Cada caja puede pertenecer a un mundo. `isSolidActive` descarta las del otro.

Así, un puente de la luz desaparece de la vista y de la física a la vez.

## Decisiones técnicas

| Decisión                                          | Motivo                                                                                 | Coste                                                |
| ------------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Paso fijo de simulación                           | El salto alcanza lo mismo a 30 y a 144 fotogramas por segundo                          | Varios pasos por fotograma                           |
| Colisiones propias con cajas alineadas a los ejes | El nivel son cajas; un motor físico sería peso y complejidad de más                    | No hay rampas ni cajas giradas                       |
| Resolver cada eje por separado                    | Permite deslizarse por las paredes                                                     | El orden de los ejes influye en las esquinas         |
| Estado compartido en un solo objeto               | Se ve y se guarda la partida desde un sitio                                            | Cualquier módulo puede modificarlo                   |
| Aleatoriedad con semilla para el nivel            | El escenario sale idéntico siempre                                                     | El orden de creación pasa a ser importante           |
| Mallas instanciadas y mallas unidas               | Miles de briznas en pocas llamadas de dibujo                                           | Las piezas unidas no se mueven por separado          |
| Reservas fijas de flechas, chispas y orbes        | Evita crear objetos en plena partida                                                   | Hay un máximo simultáneo                             |
| Three.js fijado en 0.147                          | Los materiales modifican los sombreadores internos y el aspecto depende de esa versión | Actualizar exige revisar luces, color y sombreadores |

## Enemigos

Cada enemigo es una máquina de estados:

```mermaid
stateDiagram-v2
  [*] --> Vigila
  Vigila --> Prepara: te ve y elige ataque (wind)
  Prepara --> Ataca: acaba el aviso (act)
  Ataca --> Recupera: acaba el golpe (rec)
  Ataca --> Prepara: ataque encadenado
  Recupera --> Vigila
```

La duración de cada etapa está en `ATTACK_TIMINGS`, así que el equilibrio del combate se ajusta sin tocar la lógica. El jefe usa la misma máquina, con tres fases que aceleran los tiempos y amplían los ataques posibles.

## Pruebas

- **Unitarias:** choques, aleatoriedad, fórmulas del personaje y coherencia de los datos.
- **En navegador:** empezar, pausar, guardar y continuar una partida.

El combate y la física del personaje todavía no tienen pruebas propias.

## Qué mejoraría

- **Separar reglas e interfaz.** Hoy `gameplay/` llama directamente a `ui/` y `audio/`. Un sistema de eventos permitiría probar las reglas sin navegador.
- **Nombrar los campos cortos.** Algunas piezas del escenario usan `hx`, `w` o `g`. TypeScript ayudaría a documentarlas.
- **Editar el nivel como datos.** `world/level.js` es código; un formato de datos facilitaría crear más niveles.
- **Buscar solo cajas cercanas.** La física recorre todas las cajas. Con este nivel basta; con uno mayor haría falta una rejilla espacial.
