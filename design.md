# Sistema visual de la presentación Pediloo

## Trabajo de comunicación

Al terminar la defensa, los profesores deben poder reconstruir el recorrido de un dato porque cada diapositiva conecta teoría, código real y una consecuencia observable.

## Lectura de diseño

Presentación técnica para docentes, con una estética sobria, alto contraste y evidencia legible. Se preserva la marca Pediloo y se reemplaza la estructura tipo dashboard por composiciones más planas.

## Diales

- `DESIGN_VARIANCE: 4`: estructura estable con pequeñas diferencias entre diapositivas.
- `MOTION_INTENSITY: 6`: escenas 3D (Three.js) y recorridos animados (anime.js) que explican el viaje del dato.
- `VISUAL_DENSITY: 4`: diecisiete diapositivas, con una sola idea principal por pantalla.

## Narrativa y tiempos

El orden sigue las unidades de la teoría (T1 → T7) y deja para el final lo propio del proyecto. Cada tema aparece una sola vez.

| # | Unidad | Diapositiva | Idea | Tiempo |
|---|---|---|---|---|
| 1-2 | Proyecto | Inicio · Sistema | Dos procesos unidos por HTTP | 1:00 |
| 3 | T1 | JSX | JSX se compila a objetos; React compara árboles | 0:35 |
| 4 | T2 | Componentes | Props bajan, eventos suben; Atomic Design | 0:45 |
| 5 | T3 | Ciclo React | Evento → handler → setState → render | 0:35 |
| 6 | T3 | useState | Memoria entre renders, inmutabilidad, derivado | 0:40 |
| 7 | T4 | Estilos | CSS global, tokens y tema | 0:30 |
| 8 | T5 | Hooks | Qué es un hook, reglas, orden; useRef, useMemo, useCallback | 0:45 |
| 9 | T5 | useEffect | Dependencias y cleanup (debounce) | 0:50 |
| 10 | T5 | Contexto | Provider frente a prop drilling | 0:40 |
| 11 | T6 | MVCS | Vista → middleware → router → controller → service → SQLite | 1:30 |
| 12 | T6 | REST | Método + URI = contrato | 0:40 |
| 13 | T7 | Rutas | La URL elige la vista | 0:40 |
| 14 | Proyecto | Compra | Transacción: todo o nada | 1:00 |
| 15 | Proyecto | Infraestructura | En local guarda; en Vercel, olvida | 1:00 |
| 16 | Proyecto | Seguridad | Autentica, todavía no autoriza | 0:45 |
| 17 | Proyecto | Demo | Una operación prueba todo | 1:10 |

Tiempo disponible: 15 minutos. Estimado: unos 13, con 2 de margen para la demo en vivo o una pregunta. Si la demo se alarga, recortar primero Estilos (7), JSX (3, fusionable con el ciclo) y Rutas (13). La guía de estudio conserva el detalle retirado.

## Identidad visual

- Logo real: `public/brand/logoheader.png`.
- Display y cuerpo: Space Grotesk Variable.
- Código y rutas: JetBrains Mono Variable.
- Tema único oscuro.
- Acento principal: verde Pediloo.
- Amarillo: frontera o persistencia, sin competir con el acento.
- Coral: únicamente errores, conflictos y riesgos.
- Escenas 3D isométricas (cámara ortográfica): cuerpos pastel (menta, amarillo, coral) con contorno oscuro sobre baldosa; los tonos saturados quedan para LEDs, flechas y paquetes.
- Radio único de 12 px para superficies; botones circulares sólo por función de navegación.

## Composición

- Ancho máximo de contenido: 1180 px.
- Títulos directos, de una o dos líneas.
- Sin párrafos: título corto, una frase por paso y notas de pocas palabras.
- Cada diapositiva es una escena 3D: nodos, clusters y flechas numeradas clicables.
- Pantalla dividida: la escena 3D a un lado y los puntos de teoría (`points`) al otro; el lado alterna en cada diapositiva. En móvil se apilan, con la escena arriba.
- Código y fuentes ocultos tras el botón "Ver código", con archivo y líneas.
- Tablas largas y listas exhaustivas quedan en la guía de estudio, no en la presentación.
- La portada usa el logo real y una secuencia tipográfica. No simula una interfaz de producto.

## Movimiento y accesibilidad

- Flechas, espacio, Page Up/Down, Home y End conservan su comportamiento.
- La transición entre diapositivas dura 220 ms y comunica cambio de estado.
- `prefers-reduced-motion` elimina desplazamientos.
- Todos los botones mantienen foco visible y nombres accesibles.
- Los paneles de código permiten desplazamiento horizontal en pantallas pequeñas.

## Verificación requerida

- `npm run lint`.
- `npm run build`.
- Revisión visual de las diez diapositivas en 1366x768 y 1920x1080.
- Revisión móvil a 390x844.
- Cero overflow, títulos cortados o errores de consola.
- Contador final `17 / 17` y navegación completa por teclado.
