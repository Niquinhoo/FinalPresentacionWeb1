// Genera la composición HyperFrames, las paradas del reproductor y el guion desde una sola lista.
import assert from 'node:assert'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const deck = join(here, '..')
const front = join(deck, '..', 'reactfinal')
const back = join(deck, '..', 'Web-1')

// El código se lee del proyecto real: el video no puede mostrar una versión inventada.
function code(root, file, from, to) {
  const lines = readFileSync(join(root, file), 'utf8').split(/\r?\n/).slice(from - 1, to)
  assert(lines.length === to - from + 1 && lines.some((l) => l.trim()), `rango vacío: ${file}:${from}-${to}`)
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length))
  return { label: `${file}:${from}-${to}`, lines: lines.map((l) => l.slice(indent)) }
}

// Cada punto es una parada: [título en pantalla, explicación en pantalla, qué decir]
const stations = [
  { id: 'inicio', chapter: 'Inicio', title: 'Pediloo', concept: 'React representa. Express valida. SQLite persiste.', cover: true,
    note: 'Presentarte. Anticipar que vas a seguir un dato desde la pantalla hasta la base.' },
  { id: 'problema', chapter: 'Contexto', title: 'Qué problema resuelve', concept: 'Un e-commerce gastronómico con tienda y panel de administración.',
    points: [
      ['Tienda', 'Catálogo, búsqueda, carrito y compra', 'El cliente navega y compra.'],
      ['Administración', 'Productos, categorías, pedidos, usuarios y finanzas', 'El negocio gestiona sin tocar la base.'],
      ['Dos proyectos', 'reactfinal y Web-1', 'Frontend y backend son procesos separados.'],
    ] },
  { id: 'arquitectura', chapter: 'Arquitectura', title: 'El recorrido de un dato', concept: 'Se comunican solo por HTTP.',
    flow: true,
    points: [
      ['React', 'pantalla y estado', 'React nunca abre la base.'],
      ['HTTP + JSON', 'con cookie', 'Esta es la frontera entre los dos procesos.'],
      ['Express', 'router y controller', 'Valida todo lo que entra.'],
      ['Services', 'reglas y SQL', 'Acá vive la lógica de negocio.'],
      ['SQLite', 'persistencia', 'Fuente de verdad de los datos del negocio.'],
    ] },
  { id: 't1', chapter: 'T1 · React', title: 'Un punto de montaje', concept: 'UI declarativa: describo la pantalla para cada estado.',
    code: code(front, 'src/main.tsx', 6, 10),
    points: [
      ['createRoot', 'Monta el árbol en #root', 'JSX se compila a llamadas que crean elementos.'],
      ['StrictMode', 'Detecta efectos impuros en desarrollo', 'Por eso un efecto puede correr dos veces en desarrollo.'],
      ['Vite', 'Sirve en desarrollo y genera el build', 'npm run build valida tipos y después empaqueta.'],
    ] },
  { id: 't2', chapter: 'T2 · Componentes', title: 'Props entran, JSX sale', concept: 'Composición y Atomic Design.',
    code: code(front, 'src/components/atoms/Card/Card.tsx', 22, 29),
    points: [
      ['Props con valor por defecto', "variant = 'outlined'", 'Las props son de solo lectura.'],
      ['children', 'El padre decide el contenido', 'Composición en vez de herencia.'],
      ['Atomic Design', 'atoms, molecules, organisms, pages', 'Los layouts hacen de templates. Varias páginas de la tienda siguen dentro de App.tsx.'],
    ] },
  { id: 't3', chapter: 'T3 · Estado', title: 'Estado mínimo, resto derivado', concept: 'Un evento cambia estado; React vuelve a renderizar.',
    code: code(front, 'src/pages/Products/ProductsList/ProductsList.tsx', 152, 162),
    points: [
      ['searchTerm es estado', 'Lo cambia onChange', 'El input es controlado: value viene del estado.'],
      ['La lista filtrada no', 'Se calcula en cada render', 'Guardarla duplicaría información y podría desincronizarse.'],
      ['key={product.id}', 'Identidad estable en la lista', 'El índice fallaría al borrar o filtrar.'],
    ] },
  { id: 't4', chapter: 'T4 · Estilos', title: 'CSS con tokens', concept: 'CSS nativo, un archivo por componente.',
    code: code(front, 'src/index.css', 12, 19),
    points: [
      ['Variables', 'Un solo lugar para los colores', 'El tema oscuro redefine las mismas variables con data-theme.'],
      ['Flexbox, Grid, media queries', 'Layout adaptable', 'Hover y foco se resuelven en CSS, sin estado.'],
      ['Sin Modules ni Sass', 'Los .css siguen siendo globales', 'Las colisiones se evitan con nombres específicos.'],
    ] },
  { id: 't5a', chapter: 'T5 · useEffect', title: 'Buscar sin saturar la API', concept: 'Efecto, dependencia y limpieza en un solo lugar.',
    code: code(front, 'src/App.tsx', 205, 221),
    points: [
      ['[trimmedQuery]', 'Corre cuando cambia la búsqueda', 'Sin dependencias correctas habría loops o datos viejos.'],
      ['setTimeout', 'Espera un segundo', 'Es un debounce.'],
      ['clearTimeout', 'Cancela la espera anterior', 'No aborta un fetch ya enviado; para eso haría falta AbortController.'],
    ] },
  { id: 't5b', chapter: 'T5 · Hooks', title: 'Compartir sin prop drilling', concept: 'useCallback, Promise.all y Context.',
    code: code(front, 'src/App.tsx', 141, 148),
    points: [
      ['useContext', 'Carrito y usuario para todo el árbol', 'AppStateContext lo consume useAppState, un hook propio.'],
      ['useRef y useMemo', 'Recordar sin renderizar; cachear cálculos', 'Ejemplos: foco del buscador y estadísticas en Finances.'],
      ['useReducer', 'No se usa', 'Convendría si hubiera muchas transiciones relacionadas.'],
    ] },
  { id: 't7', chapter: 'T7 · Routing', title: 'La URL elige la vista', concept: 'BrowserRouter, Routes y Route.',
    code: code(front, 'src/App.tsx', 1902, 1917),
    points: [
      ['products/:id', 'useParams lee el id', 'ProductView crea o edita según exista id.'],
      ['path="*"', 'Página no encontrada', 'vercel.json sirve index.html para las recargas directas.'],
      ['Sin Outlet ni guard', 'Dos layouts con rutas anidadas', 'La teoría muestra createBrowserRouter; acá se usa la API declarativa. /admin no está protegido.'],
    ] },
  { id: 't6', chapter: 'T6 · Peticiones', title: 'Un solo helper HTTP', concept: 'apiFetch transforma una intención en una request.',
    code: code(front, 'src/utils/api.ts', 45, 60),
    points: [
      ["credentials: 'include'", 'La cookie viaja', 'React no necesita leerla.'],
      ['response.ok', 'fetch no falla ante un 404', 'El helper convierte el error HTTP en excepción.'],
      ['URL base', 'localhost en desarrollo, /api en producción', 'En Vercel un rewrite reenvía /api al backend.'],
    ] },
  { id: 'rest', chapter: 'API REST', title: 'Método y URI son el contrato', concept: 'Router, controller, service.',
    code: code(back, 'routes/api.router.js', 16, 20),
    points: [
      ['Verbos', 'GET, POST, PUT, DELETE', 'El recurso está en la URI y la intención en el método.'],
      ['Status', '200, 201, 400, 401, 404, 409', '400 dato inválido, 401 login incorrecto, 409 conflicto.'],
      ['Doble validación', 'Frontend ayuda, backend protege', 'Cualquiera puede llamar la API sin React.'],
    ] },
  { id: 'compra', chapter: 'Compra', title: 'Todo o nada', concept: 'Transacción con descuento de stock condicionado.',
    code: code(back, 'services/ordersService.js', 73, 84),
    points: [
      ['stock >= ?', 'Comprueba y descuenta juntos', 'Evita la carrera entre leer y escribir.'],
      ['throw 409', 'La transacción revierte', 'No queda un pedido a medias.'],
      ['Precio desde la base', 'El carrito no guarda precios', 'El cliente no decide cuánto paga.'],
    ] },
  { id: 'sesion', chapter: 'Sesión', title: 'La sesión viaja en la cookie', concept: 'cookie-session no guarda nada en el servidor.',
    code: code(back, 'app.js', 35, 42),
    points: [
      ['userId y carrito', 'Van dentro de la cookie', 'No es un identificador: es el contenido completo.'],
      ['Firmada', 'No se puede alterar', 'Pero no está cifrada: se decodifica en base64.'],
      ['httpOnly', 'JavaScript no la lee', 'El usuario sí puede verla en las herramientas del navegador.'],
    ] },
  { id: 'infra', chapter: 'Infraestructura', title: 'SQLite en serverless', concept: 'Cada instancia puede tener su propia base.',
    code: code(back, 'db/database.js', 7, 12),
    points: [
      ['Local', 'Un archivo compartido', 'Un POST y el GET siguiente ven lo mismo.'],
      ['Vercel', '/tmp por instancia y efímero', 'Otra instancia puede no ver el dato.'],
      ['Salida', 'Base externa compartida', 'No es lentitud de SQLite.'],
    ] },
  { id: 'limites', chapter: 'Seguridad', title: 'Resuelto y pendiente', concept: 'Hay autenticación; falta autorización.',
    points: [
      ['Contraseñas', 'Sal, scrypt y timingSafeEqual', 'La respuesta pública omite el hash.'],
      ['Sin permisos', '/api/users responde sin login', 'Faltan guards de sesión y rol.'],
      ['Imágenes grandes', 'Error 413', 'La imagen viaja como data URL y supera el límite de express.json.'],
      ['Carrito', 'delta permite superar el stock', 'La compra igual lo rechaza con 409.'],
    ] },
  { id: 'demo', chapter: 'Demo', title: 'Una operación, todo el sistema', concept: 'Crear, comprar y releer.', flow: true,
    points: [
      ['Crear', 'producto con stock 2', 'POST 201.'],
      ['Agregar', 'dos unidades', 'El stock todavía no baja.'],
      ['Exceder', 'una tercera: 409', 'El conflicto es con el estado actual.'],
      ['Comprar', 'POST /orders', 'Transacción.'],
      ['Releer', 'stock 0', 'Persistencia comprobada.'],
    ] },
  { id: 'cierre', chapter: 'Cierre', title: 'Conclusiones', concept: 'React representa. Express valida. SQLite persiste.',
    points: [
      ['Aprendido', 'La teoría T1 a T7 aplicada en un sistema', 'Nombrar el concepto que más te sirvió.'],
      ['Próximo paso', 'Autorización y base compartida', 'Cerrar con lo que harías antes de producción.'],
    ] },
]

const W = 1920, H = 1080, COLS = 5, GAP_X = 2080, GAP_Y = 1240
// Orden en serpentina: cada viaje de cámara va a una estación vecina.
const place = (i) => {
  const row = Math.floor(i / COLS), col = row % 2 ? COLS - 1 - (i % COLS) : i % COLS
  return { x: col * GAP_X, y: row * GAP_Y }
}
const worldW = (COLS - 1) * GAP_X + W
const worldH = (Math.ceil(stations.length / COLS) - 1) * GAP_Y + H
const mapScale = Math.min(W / worldW, H / worldH) * 0.94
const mapView = { x: (W - worldW * mapScale) / 2, y: (H - worldH * mapScale) / 2, scale: mapScale }

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const tweens = []
const cues = []
let t = 0
const stop = (chapter, title, note) => { cues.push({ t: +t.toFixed(3), chapter, title, note }); t += 0.2 }
const travel = (view) => {
  tweens.push(`tl.to('#world',${JSON.stringify({ ...view, duration: 1.4, ease: 'power2.inOut' })},${t.toFixed(3)})`)
  t += 1.4
}
const reveal = (selector) => {
  tweens.push(`tl.fromTo('${selector}',{opacity:0,y:28},{opacity:1,y:0,duration:0.6,ease:'power2.out'},${t.toFixed(3)})`)
  t += 0.6
}

const sections = stations.map((s, i) => {
  const { x, y } = place(i)
  const view = { x: -x, y: -y, scale: 1 }
  if (i === 0) {
    reveal(`#${s.id} .cover`)
    stop(s.chapter, s.title, s.note)
    travel(mapView)
    stop('Agenda', 'Mapa de la exposición', 'Recorrer el mapa: contexto, arquitectura, teoría aplicada, compra, límites y demo.')
  } else {
    travel(view)
    if (s.code) reveal(`#${s.id} .code`)
    stop(s.chapter, s.title, s.concept)
    s.points.forEach(([title, , note], p) => {
      reveal(`#${s.id} .p${p}`)
      stop(s.chapter, title, note)
    })
  }

  let body = ''
  if (s.cover) body = `<div class="cover"><img src="assets/logo.png" alt="Pediloo"><p>${esc(s.concept)}</p></div>`
  else {
    const points = s.points.map(([a, b], p) => `<li class="p${p}"><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')
    let panel = ''
    if (s.code) {
      // Las líneas de más de 72 caracteres se parten, para no achicar todo el bloque.
      const columns = Math.min(72, Math.max(...s.code.lines.map((l) => l.length)))
      const rows = s.code.lines.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / (columns - 6))), 0)
      const size = Math.min(34, Math.floor(1050 / (columns * 0.6)), Math.floor(600 / (rows * 1.5)))
      assert(size >= 18, `${s.id}: código ilegible (${size}px); acortar el rango`)
      panel = `<figure class="code"><figcaption>${esc(s.code.label)}</figcaption><pre style="font-size:${size}px">${esc(s.code.lines.join('\n'))}</pre></figure>`
    }
    const kind = s.flow ? 'flow' : s.code ? 'split' : 'cards'
    body = `<header><p class="chapter">${esc(s.chapter)}</p><h1>${esc(s.title)}</h1><p class="concept">${esc(s.concept)}</p></header><div class="body ${kind}">${panel}<ul>${points}</ul></div>`
  }
  return `<section id="${s.id}" style="left:${x}px;top:${y}px">${body}</section>`
})

travel(mapView)
stop('Preguntas', '¿Preguntas?', 'Volver al mapa. Para responder, saltar al tema con el menú (tecla M).')
const duration = +(t + 0.3).toFixed(3)

assert(cues.every((c, i) => i === 0 || c.t > cues[i - 1].t), 'las paradas deben avanzar en el tiempo')
assert(cues.at(-1).t < duration, 'la última parada debe estar dentro del video')

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=${W}, height=${H}">
<script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:Grotesk;src:url(assets/grotesk.woff2);font-weight:300 700}
@font-face{font-family:Mono;src:url(assets/mono.woff2);font-weight:100 800}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;background:#0b0f0d;color:#eef5f0;font-family:Grotesk}
#root{position:relative;width:${W}px;height:${H}px;overflow:hidden}
#world{position:absolute;left:0;top:0;transform-origin:0 0;width:${worldW}px;height:${worldH}px}
section{position:absolute;width:${W}px;height:${H}px;padding:80px 100px;background:#121915;border:3px solid #24332b;border-radius:28px;overflow:hidden}
.chapter{color:#4ade80;font-size:32px;font-weight:600}
h1{font-size:76px;line-height:1.1;margin:8px 0 12px}
.concept{font-size:40px;color:#a9bbb0}
.body{margin-top:56px}
ul{list-style:none;display:flex;flex-direction:column;gap:24px}
li{background:#1a251f;border-radius:12px;padding:26px 30px;border-left:6px solid #4ade80}
li strong{display:block;font-size:40px;margin-bottom:6px}
li span{display:block;font-size:32px;color:#bccbc1;line-height:1.35}
.split{display:grid;grid-template-columns:1110px 1fr;gap:40px;align-items:start}
.cards ul{display:grid;grid-template-columns:1fr 1fr}
.flow ul{flex-direction:row;margin-top:120px}
.flow li{flex:1;min-height:300px;border-left:0;border-top:8px solid #facc15}
.code{background:#080b09;border:2px solid #2c3d33;border-radius:12px;overflow:hidden}
figcaption{font:26px Mono;color:#facc15;padding:20px 28px;border-bottom:2px solid #2c3d33}
pre{font-family:Mono;font-variant-ligatures:none;line-height:1.5;padding:26px 28px;white-space:pre-wrap;overflow-wrap:anywhere}
.cover{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:50px}
.cover img{width:820px}
.cover p{font-size:52px}
</style></head><body>
<div id="root" data-composition-id="root" data-width="${W}" data-height="${H}" data-start="0" data-duration="${duration}">
<div id="world">
${sections.join('\n')}
</div></div>
<script>
const tl = gsap.timeline({ paused: true })
tl.set('#world', { x: 0, y: 0, scale: 1 }, 0)
${tweens.join('\n')}
tl.set({}, {}, ${duration})
window.__timelines = window.__timelines || {}
window.__timelines.root = tl
</script></body></html>`

const assets = join(here, 'video', 'assets')
mkdirSync(assets, { recursive: true })
copyFileSync(join(front, 'node_modules/gsap/dist/gsap.min.js'), join(assets, 'gsap.min.js'))
copyFileSync(join(deck, 'public/brand/logoheader.png'), join(assets, 'logo.png'))
for (const [pkg, name] of [['space-grotesk', 'grotesk'], ['jetbrains-mono', 'mono']]) {
  copyFileSync(join(deck, `node_modules/@fontsource-variable/${pkg}/files/${pkg}-latin-wght-normal.woff2`), join(assets, `${name}.woff2`))
}
writeFileSync(join(here, 'video', 'index.html'), html)
writeFileSync(join(here, 'cues.js'), `window.CUES = ${JSON.stringify(cues, null, 1)}\n`)
writeFileSync(join(here, 'GUION.md'), `# Guion por paradas\n\n${cues.map((c, i) => `${i + 1}. **${c.chapter} · ${c.title}**: ${c.note}`).join('\n')}\n`)
console.log(`${stations.length} estaciones, ${cues.length} paradas, ${duration}s de video`)
