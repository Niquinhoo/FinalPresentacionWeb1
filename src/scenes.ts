import { pickInstance } from './routing.ts'

export type NodeKind = 'browser' | 'cluster' | 'db' | 'box'
export type Tone = 'mint' | 'yellow' | 'coral'
export type SceneNode = { id: string; label: string; sub?: string; kind: NodeKind; tone?: Tone; pos: [number, number, number] }
export type Hop = { from: string; to: string; say: string; tone?: Tone }
export type Route = { id: string; label: string; hops: Hop[] | ((attempt: number) => Hop[]) }
export type Scene = { nodes: SceneNode[]; routes: Route[] }
export type Slide = {
  id: string
  label: string
  title: string
  scene: Scene
  code?: { file: string; code: string }
  /** teoría que acompaña a la escena, del lado opuesto */
  points: Point[]
  source?: string
}
export type Point = { title: string; text: string }

const node = (id: string, label: string, kind: NodeKind, x: number, y: number, z: number, sub?: string, tone?: Tone): SceneNode =>
  ({ id, label, kind, pos: [x, y, z], sub, tone })
const pt = (title: string, text: string): Point => ({ title, text })
const hop = (from: string, to: string, say: string, tone?: Tone): Hop => ({ from, to, say, tone })

const INSTANCES = ['A', 'B', 'C']

function serverlessGet(attempt: number): Hop[] {
  const i = pickInstance(attempt, INSTANCES.length)
  const found = i === 0
  const name = INSTANCES[i]
  return [
    hop('web', 'edge', `GET #${attempt + 1} llega a Vercel`),
    hop('edge', `i${i}`, `Atiende la instancia ${name}`, found ? 'mint' : 'coral'),
    hop(`i${i}`, `t${i}`, `Lee su propio /tmp`, found ? 'mint' : 'coral'),
    hop(`t${i}`, 'web', found ? 'El producto aparece' : 'El producto no está', found ? 'mint' : 'coral'),
  ]
}

export const slides: Slide[] = [
  {
    id: 'inicio',
    points: [
      pt('Cliente', 'React dibuja la interfaz y pide datos.'), pt('Servidor', 'Express recibe, valida y decide.'), pt('Persistencia', 'SQLite guarda la fuente de verdad.'),
    ],
    label: 'Inicio',
    title: 'Seguí el dato.',
    scene: {
      nodes: [
        node('react', 'React', 'browser', -5, 0, 1, 'representa'),
        node('express', 'Express', 'cluster', 0, 0, -1, 'valida', 'yellow'),
        node('db', 'SQLite', 'db', 5, 0, 1, 'persiste'),
      ],
      routes: [{
        id: 'main', label: 'Recorrido',
        hops: [
          hop('react', 'express', 'Request'), hop('express', 'db', 'SQL', 'yellow'),
          hop('db', 'express', 'Filas', 'yellow'), hop('express', 'react', 'JSON'),
        ],
      }],
    },
  },
  {
    id: 'sistema',
    points: [
      pt('Dos procesos', 'Frontend y backend corren separados y no comparten memoria.'),
      pt('HTTP como contrato', 'Sólo se comunican con pedidos y respuestas JSON.'),
      pt('Sesión por cookie', 'El navegador la reenvía en cada pedido; el servidor recuerda al usuario.'),
      pt('Base aislada', 'Sólo el servidor abre database.db; el cliente nunca la ve.'),
    ],
    label: 'Sistema',
    title: 'Dos aplicaciones, un sistema.',
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -6, 0, 0, 'reactfinal'),
        node('api', 'Node.js', 'cluster', 1, 0, 0, 'Web-1', 'yellow'),
        node('db', 'database.db', 'db', 6.5, 0, 0, 'SQLite', 'yellow'),
      ],
      routes: [{
        id: 'main', label: 'Ida y vuelta',
        hops: [
          hop('web', 'api', 'HTTP + JSON + cookie de sesión'), hop('api', 'db', 'Sólo el servidor toca la base', 'yellow'),
          hop('db', 'api', 'Filas', 'yellow'), hop('api', 'web', 'Respuesta JSON'),
        ],
      }],
    },
    source: 'reactfinal/src/utils/api.ts:1-3,35-61 | Web-1/app.js:35-42,65-76 | Web-1/db/database.js:7-20',
  },
  {
    id: 'jsx',
    points: [
      pt('Declarativo', 'Describís cómo se ve la UI para un estado; React decide cómo llegar ahí.'),
      pt('JSX es JavaScript', 'Vite lo compila a llamadas que crean elementos: objetos livianos.'),
      pt('Árbol virtual', 'React compara el árbol nuevo con el anterior y toca sólo lo distinto.'),
      pt('createRoot + StrictMode', 'main.tsx monta <App />; en desarrollo StrictMode corre efectos dos veces.'),
      pt('lazy + Suspense', 'Cada página se descarga recién cuando se visita.'),
    ],
    label: 'JSX',
    title: 'JSX se compila a objetos.',
    scene: {
      nodes: [
        node('jsx', '<Card />', 'box', -7, 0, 0, 'JSX'), node('vite', 'Vite', 'cluster', -2.5, 0, 2.5, 'compila', 'yellow'),
        node('el', 'createElement', 'box', 2, 0, 0, '{ type, props }'), node('vdom', 'Árbol virtual', 'box', 6, 0, -3, 'diff'),
        node('dom', 'DOM', 'browser', 7, 0, 3),
      ],
      routes: [
        {
          id: 'build', label: 'Primer render',
          hops: [
            hop('jsx', 'vite', 'Escribís JSX'), hop('vite', 'el', 'Se transforma en JavaScript', 'yellow'),
            hop('el', 'vdom', 'Elementos = objetos'), hop('vdom', 'dom', 'React crea los nodos reales'),
          ],
        },
        {
          id: 'diff', label: 'Actualización',
          hops: [
            hop('el', 'vdom', 'setState → nuevo árbol, se compara con el anterior', 'yellow'),
            hop('vdom', 'dom', 'Aplica sólo la diferencia'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/main.tsx · App.tsx:55-57',
      code: `createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

const Home = lazy(() => import('./pages/Home/Home'));
const ProductsList = lazy(() => import('./pages/Products/ProductsList/ProductsList'));`,
    },
  },
  {
    id: 'componentes',
    points: [
      pt('Componente', 'Función que recibe props y devuelve JSX.'),
      pt('Props hacia abajo', 'El padre configura al hijo; el hijo no las modifica.'),
      pt('Eventos hacia arriba', 'El padre pasa una función; el hijo la llama.'),
      pt('Composición', 'children permite anidar sin que Card sepa qué contiene.'),
      pt('Atomic Design', 'atoms → molecules → organisms → pages; los layouts hacen de templates.'),
      pt('Listas con key', 'key={product.id} le dice a React qué fila es cuál.'),
    ],
    label: 'Componentes',
    title: 'Props entran, JSX sale.',
    scene: {
      nodes: [
        node('page', 'ProductsList', 'cluster', -6, 0, -2, 'page', 'yellow'), node('org', 'Tabla', 'box', -1.5, 0, 2, 'organism'),
        node('mol', 'Card', 'box', 3, 0, -2, 'molecule'), node('atom', 'Button', 'box', 7, 0, 2, 'atom'),
      ],
      routes: [
        {
          id: 'props', label: 'Props',
          hops: [
            hop('page', 'org', 'products={filtered}'), hop('org', 'mol', "variant='outlined' + children"),
            hop('mol', 'atom', 'onClick={() => remove(id)}'),
          ],
        },
        {
          id: 'event', label: 'Evento',
          hops: [
            hop('atom', 'mol', 'El usuario hace click', 'yellow'), hop('mol', 'page', 'Llama a la función del padre', 'yellow'),
            hop('page', 'org', 'El padre cambia su estado y re-renderiza'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/components/atoms/Card/Card.tsx:22-45',
      code: `export default function Card({
  variant = 'outlined',
  noPadding = false,
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}`,
    },
  },
  {
    id: 'react',
    points: [
      pt('UI = f(estado)', 'La vista es una función del estado, no se edita a mano.'),
      pt('Evento → handler', 'La interacción ejecuta una función del componente.'),
      pt('setState', 'Cambiar el estado agenda un nuevo render.'),
      pt('Reconciliación', 'React compara y toca sólo lo que cambió del DOM.'),
    ],
    label: 'React',
    title: 'Interacción → nueva vista.',
    scene: {
      nodes: [
        node('event', 'evento', 'box', -5, 0, 0), node('handler', 'handler', 'box', -2, 0, 3),
        node('state', 'setState', 'box', 3, 0, 2.5, undefined, 'yellow'), node('render', 'render', 'box', 4.5, 0, -2),
        node('dom', 'DOM', 'browser', -1, 0, -3),
      ],
      routes: [{
        id: 'main', label: 'Ciclo',
        hops: [
          hop('event', 'handler', 'El usuario actúa'), hop('handler', 'state', 'El handler cambia el estado'),
          hop('state', 'render', 'React vuelve a renderizar', 'yellow'), hop('render', 'dom', 'Se actualiza el DOM'),
          hop('dom', 'event', 'Lista para otra interacción'),
        ],
      }],
    },
    code: {
      file: 'ProductsList.tsx:106-112',
      code: `const data = await apiFetch<Product[]>('/products');
if (Array.isArray(data)) {
  const normalized = data.map(p => ({
    ...p,
    status: normalizeStatus(p.status)
  }));
  setProducts(normalized);`,
    },
  },
  {
    id: 'estado',
    points: [
      pt('Memoria del componente', 'useState guarda un valor entre renders; una variable común se pierde.'),
      pt('set agenda un render', 'No cambia el valor al instante: React vuelve a llamar al componente.'),
      pt('Inmutable', 'setProducts(prev => prev.filter(...)) crea un array nuevo.'),
      pt('Derivado no se guarda', 'filteredProducts se calcula en cada render a partir del estado.'),
      pt('Formulario controlado', 'value + onChange: el input muestra lo que dice el estado.'),
    ],
    label: 'useState',
    title: 'useState: memoria entre renders.',
    scene: {
      nodes: [
        node('click', 'Borrar', 'box', -7, 0, 0, 'evento'), node('state', 'useState', 'db', -2, 0, 3, 'products[]', 'yellow'),
        node('render', 'render', 'box', 3, 0, 0, 'ProductsList()'), node('derived', 'filteredProducts', 'box', 3, 0, -4.5, 'cálculo'),
        node('dom', 'DOM', 'browser', 8, 0, 1),
      ],
      routes: [
        {
          id: 'update', label: 'Actualizar',
          hops: [
            hop('click', 'state', 'setProducts(prev => prev.filter(...))'), hop('state', 'render', 'Nuevo array → React re-renderiza', 'yellow'),
            hop('render', 'dom', 'La fila desaparece'),
          ],
        },
        {
          id: 'derived', label: 'Estado derivado',
          hops: [
            hop('state', 'render', 'products + searchTerm', 'yellow'), hop('render', 'derived', 'Filtra en el render, sin otro useState'),
            hop('derived', 'dom', 'Se muestra la lista filtrada'),
          ],
        },
      ],
    },
    code: {
      file: 'ProductsList.tsx:90-93,144,152-162',
      code: `const [products, setProducts] = useState<Product[]>([]);
const [searchTerm, setSearchTerm] = useState<string>('');

setProducts(prev => prev.filter(p => p.id !== id));

const filteredProducts = products.filter(product =>
  product.title.toLowerCase().includes(term));`,
    },
  },
  {
    id: 'estilos',
    points: [
      pt('CSS global', 'Un .css importado aplica a toda la app, no sólo al componente.'),
      pt('Tokens', 'index.css define variables --md-sys-color-*; los componentes las usan.'),
      pt('Tema', 'useTheme cambia data-theme y todas las variables se recalculan.'),
      pt('Layout', 'Flexbox, Grid y media queries; inline sólo en casos puntuales.'),
      pt('No usado', 'CSS Modules (renombra clases) ni Sass (variables y anidado precompilado).'),
    ],
    label: 'Estilos',
    title: 'CSS global con tokens.',
    scene: {
      nodes: [
        node('theme', 'useTheme', 'box', -7, 0, 0, 'data-theme'), node('tokens', 'index.css', 'db', -2.5, 0, 0, '--md-sys-color-*', 'yellow'),
        node('btn', 'Button.css', 'box', 2.5, 0, -3.5), node('card', 'Card.css', 'box', 2.5, 0, 3.5),
        node('dom', 'DOM', 'browser', 7.5, 0, 0),
      ],
      routes: [
        {
          id: 'tokens', label: 'Tokens',
          hops: [
            hop('tokens', 'btn', 'var(--md-sys-color-primary)', 'yellow'), hop('tokens', 'card', 'Mismas variables', 'yellow'),
            hop('btn', 'dom', 'Clases globales'),
          ],
        },
        {
          id: 'theme', label: 'Cambiar tema',
          hops: [
            hop('theme', 'tokens', "data-theme='dark'"), hop('tokens', 'card', 'Las variables cambian de valor', 'yellow'),
            hop('card', 'dom', 'Todo se repinta sin tocar componentes'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/index.css:13-18 · useTheme.ts:20',
      code: `--md-sys-color-primary: #0b57d0;
--md-sys-color-on-primary: #ffffff;
--md-sys-color-primary-container: #d3e3fd;

document.documentElement.setAttribute('data-theme', theme);`,
    },
  },
  {
    id: 'hooks',
    points: [
      pt('Qué es un hook', 'Función use* que conecta el componente con React.'),
      pt('Regla 1', 'Sólo en el nivel superior: nunca dentro de if ni for.'),
      pt('Regla 2', 'Sólo en componentes o en otros hooks (custom hooks).'),
      pt('Por qué', 'React identifica cada hook por su orden de llamada en cada render.'),
      pt('El mapa', 'useState, useEffect, useRef, useMemo, useCallback, useContext.'),
      pt('Custom hooks', 'useAppState, useTheme, useRipple: reutilizan lógica, no comparten estado.'),
    ],
    label: 'Hooks',
    title: 'Hooks: React recuerda por orden.',
    scene: {
      nodes: [
        node('comp', 'Componente', 'cluster', 0, 0, 0, 'cada render', 'yellow'),
        node('ref', 'useRef', 'db', -6.5, 0, -3, 'valor sin re-render'), node('memo', 'useMemo', 'db', 6.5, 0, -3, 'cálculo cacheado'),
        node('cb', 'useCallback', 'db', -6.5, 0, 3.5, 'función estable'), node('custom', 'useTheme', 'box', 6.5, 0, 3.5, 'custom hook'),
      ],
      routes: [
        {
          id: 'order', label: 'Orden fijo',
          hops: [
            hop('comp', 'ref', 'Hook 1: React busca la celda 1'), hop('ref', 'memo', 'Hook 2: celda 2'),
            hop('memo', 'cb', 'Hook 3: celda 3'), hop('cb', 'custom', 'Hook 4: mismo orden en cada render', 'yellow'),
          ],
        },
        {
          id: 'broken', label: 'Hook en un if',
          hops: [
            hop('comp', 'ref', 'Render 1: el if es true, se llama useRef'),
            hop('comp', 'memo', 'Render 2: el if es false, useMemo recibe la celda de useRef', 'coral'),
          ],
        },
        {
          id: 'ref', label: 'useRef',
          hops: [
            hop('comp', 'ref', 'Lee el total anterior'), hop('ref', 'comp', 'Si subió, abre el preview'),
            hop('comp', 'ref', 'ref.current = total: sin re-render', 'yellow'),
          ],
        },
        {
          id: 'memo', label: 'useMemo / useCallback',
          hops: [
            hop('comp', 'memo', 'Mismas deps → no recalcula'), hop('comp', 'cb', 'Misma función → el efecto no se repite', 'yellow'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/App.tsx:185-198',
      code: `const prevTotalItemsRef = useRef(cart.summary.totalItems);

useEffect(() => {
  if (cart.summary.totalItems > prevTotalItemsRef.current) {
    setShowCartPreview(true);
    const timer = setTimeout(() => setShowCartPreview(false), 3000);
    prevTotalItemsRef.current = cart.summary.totalItems;
    return () => clearTimeout(timer);
  }
  prevTotalItemsRef.current = cart.summary.totalItems;
}, [cart.summary.totalItems]);`,
    },
  },
  {
    id: 'efectos',
    points: [
      pt('Después del render', 'useEffect sincroniza con lo externo: red, timers, eventos.'),
      pt('Dependencias', '[] corre al montar; [query] cada vez que query cambia.'),
      pt('Cleanup', 'La función devuelta limpia antes del próximo efecto o al desmontar.'),
      pt('Debounce', 'Cada tecla cancela el timer anterior; busca 1 s después de la última.'),
      pt('Límite', 'Sin AbortController, una respuesta lenta puede pisar a la nueva.'),
    ],
    label: 'useEffect',
    title: 'El cleanup cancela lo viejo.',
    scene: {
      nodes: [
        node('input', 'Buscador', 'browser', -7.5, 0, 0, 'query'), node('effect', 'useEffect', 'box', -2.5, 0, 2.5, '[trimmedQuery]', 'yellow'),
        node('timer', 'setTimeout', 'box', 2, 0, -2, '1000 ms'), node('api', 'GET /products?q', 'cluster', 7, 0, 1, undefined, 'yellow'),
      ],
      routes: [
        {
          id: 'typing', label: 'Escribe rápido',
          hops: [
            hop('input', 'effect', "Tecla: 'pa'"), hop('effect', 'timer', 'Programa la búsqueda', 'yellow'),
            hop('input', 'effect', "Tecla: 'pan' antes de 1 s"), hop('effect', 'timer', 'Cleanup: clearTimeout del anterior', 'coral'),
          ],
        },
        {
          id: 'stop', label: 'Deja de escribir',
          hops: [
            hop('effect', 'timer', 'Nuevo timer de 1 s', 'yellow'), hop('timer', 'api', 'Pasó 1 s: un solo pedido'),
            hop('api', 'input', 'setSearchResults → render', 'yellow'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/App.tsx:205-221',
      code: `useEffect(() => {
  if (!trimmedQuery) return;
  const timer = setTimeout(async () => {
    const data = await apiFetch<Product[]>(\`/products?q=\${encodeURIComponent(trimmedQuery)}\`);
    setSearchResults(data.slice(0, 5));
  }, 1000);
  return () => clearTimeout(timer);
}, [trimmedQuery]);`,
    },
  },
  {
    id: 'contexto',
    points: [
      pt('Prop drilling', 'Pasar cart por niveles que no lo usan, sólo para que llegue abajo.'),
      pt('createContext + Provider', 'StoreProvider publica cart, user y refresh.'),
      pt('useContext', 'Cualquier descendiente lo lee directo con useAppState().'),
      pt('Re-render', 'Cuando cambia el valor, se actualizan todos los consumidores.'),
      pt('Promise.all', 'refresh pide carrito y usuario en paralelo.'),
    ],
    label: 'Contexto',
    title: 'Context evita el prop drilling.',
    scene: {
      nodes: [
        node('prov', 'StoreProvider', 'cluster', -6.5, 0, 0, 'cart · user · refresh', 'yellow'),
        node('layout', 'Layout', 'box', -1.5, 0, -3.5), node('header', 'Header', 'box', 3, 0, -3.5),
        node('preview', 'CartPreview', 'box', 7, 0, 0, 'useAppState()'), node('view', 'ProductView', 'box', 1, 0, 3.5, 'Agregar'),
      ],
      routes: [
        {
          id: 'drill', label: 'Sin contexto',
          hops: [
            hop('prov', 'layout', 'cart como prop', 'coral'), hop('layout', 'header', 'Lo pasa sin usarlo', 'coral'),
            hop('header', 'preview', 'Recién acá se usa', 'coral'),
          ],
        },
        {
          id: 'ctx', label: 'useContext',
          hops: [hop('prov', 'preview', 'Lee el contexto directo', 'yellow')],
        },
        {
          id: 'refresh', label: 'refresh()',
          hops: [
            hop('view', 'prov', 'Tras POST /cart/items llama refresh()'),
            hop('prov', 'preview', 'Promise.all: /cart + /auth/me → nuevo cart → re-render', 'yellow'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/App.tsx:135-155',
      code: `const refresh = useCallback(async () => {
  const [nextCart, nextUser] = await Promise.all([
    apiFetch<CartDetail>('/cart'),
    apiFetch<User | null>('/auth/me'),
  ]);
  setCart(nextCart);
  setUser(nextUser);
}, []);

return <AppStateContext.Provider value={{ cart, user, setCart, refresh }}>{children}</AppStateContext.Provider>;`,
    },
  },
  {
    id: 'mvcs',
    points: [
      pt('Vista (React)', 'apiFetch arma método, URL, headers y body; la cookie viaja con credentials.'),
      pt('Middleware', 'express.json, cookie-session y cors: next() deja pasar, res corta.'),
      pt('Router', 'Método + URI eligen el controller.'),
      pt('Controller', 'Traduce HTTP: valida el body y decide el status.'),
      pt('Service', 'Regla de negocio y SQL parametrizado con ?.'),
      pt('Modelo (SQLite)', 'Fuente de verdad; sólo el service la toca.'),
    ],
    label: 'MVCS',
    title: 'Una petición cruza todas las capas.',
    scene: {
      nodes: [
        // serpiente: la ida recorre la fila de atrás y el servidor vuelve por la de adelante
        node('web', 'Componente', 'browser', -7, 0, -6, 'vista · apiFetch'), node('mw', 'Middleware', 'box', 0, 0, -6, 'json · session · cors'),
        node('router', 'router', 'box', 7, 0, -6, 'método + URI', 'yellow'),
        node('ctrl', 'controller', 'box', 7, 0, 6, 'valida', 'yellow'), node('svc', 'service', 'cluster', 0, 0, 6, 'regla + SQL', 'yellow'),
        node('db', 'SQLite', 'db', -7, 0, 6, 'modelo', 'yellow'),
      ],
      routes: [
        {
          id: 'get', label: 'GET /products',
          hops: [
            hop('web', 'mw', "apiFetch('/products'): GET + cookie (credentials: 'include')"),
            hop('mw', 'router', 'Sesión y origen OK → next()'), hop('router', 'ctrl', 'GET /products → getAll', 'yellow'),
            hop('ctrl', 'svc', 'Pide la lista', 'yellow'), hop('svc', 'db', 'SELECT', 'yellow'),
            hop('db', 'svc', 'Filas + status derivado del stock', 'yellow'), hop('svc', 'ctrl', 'Array de productos', 'yellow'),
            hop('ctrl', 'web', 'res.json() 200 → setProducts → render'),
          ],
        },
        {
          id: 'post', label: 'POST /products',
          hops: [
            hop('web', 'mw', 'Guardar producto: POST + body JSON'),
            hop('mw', 'router', 'express.json → req.body'), hop('router', 'ctrl', 'create', 'yellow'),
            hop('ctrl', 'svc', 'Body válido', 'yellow'), hop('svc', 'db', 'INSERT … VALUES (?, ?, …)', 'yellow'),
            hop('svc', 'ctrl', 'Producto creado', 'yellow'), hop('ctrl', 'web', '201 Created'),
          ],
        },
        {
          id: 'bad', label: '400',
          hops: [
            hop('web', 'mw', 'POST de un producto sin precio'), hop('mw', 'router', 'next()'),
            hop('router', 'ctrl', 'create', 'yellow'), hop('ctrl', 'web', '400: el controller corta, no llega al service', 'coral'),
          ],
        },
        {
          id: 'big', label: '413',
          hops: [
            hop('web', 'mw', 'POST con imagen como data URL (> 100 kB)'),
            hop('mw', 'web', '413: express.json corta antes del router', 'coral'),
          ],
        },
        {
          id: 'missing', label: '404',
          hops: [
            hop('web', 'mw', "apiFetch('/products/999')"), hop('mw', 'router', 'next()'),
            hop('router', 'ctrl', 'getById', 'yellow'), hop('ctrl', 'svc', 'Buscar id 999', 'yellow'), hop('svc', 'db', 'SELECT … WHERE id = ?', 'yellow'),
            hop('db', 'svc', 'Sin filas', 'yellow'), hop('svc', 'ctrl', 'undefined', 'yellow'),
            hop('ctrl', 'web', '404: fetch NO rechaza; apiFetch ve !ok y lanza', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'api.ts:45-49 · app.js:34-42,70-76 · api.router.js:17 · productsService.js:27-30',
      code: `// Vista: reactfinal/src/utils/api.ts
const response = await fetch(\`\${API_BASE_URL}\${endpoint}\`, { ...options, headers, credentials: 'include' });

// Middleware: Web-1/app.js
app.use(express.json());
app.use(cookieSession({ name: 'pediloo.session', httpOnly: true, ... }));
app.use('/api', cors({ origin: ..., credentials: true }), apiRouter);

// Router → Controller: routes/api.router.js
router.post('/products', productsApiController.create);

// Service → Modelo: productsService.js
db.prepare(\`INSERT INTO products (title, description, price, src, category, isTopSeller, stock)
  VALUES (?, ?, ?, ?, ?, ?, ?)\`).run(...);`,
    },
    source: 'reactfinal/src/utils/api.ts:35-61 | Web-1/app.js:33-49,65-76 | api.router.js:16-20 | productsApiController.js:4-38,73-108 | productsService.js:5-9,26-41',
  },
  {
    id: 'rest',
    points: [
      pt('Recurso', 'La URI nombra la cosa: /api/products.'),
      pt('Verbo', 'El método dice la acción: GET lee, POST crea, PUT actualiza, DELETE borra.'),
      pt('Status', '2xx éxito, 4xx error del cliente, 404 recurso inexistente.'),
      pt('Validar dos veces', 'El cliente valida para el usuario; el servidor, por seguridad.'),
    ],
    label: 'REST',
    title: 'Método + URI = contrato.',
    scene: {
      nodes: [
        node('web', 'Cliente', 'browser', -6, 0, 0, 'valida para dar feedback'),
        node('ctrl', 'controller', 'box', 0, 0, 0, 'vuelve a validar', 'yellow'),
        node('svc', 'service', 'cluster', 6, 0, 0, 'reglas', 'yellow'),
      ],
      routes: [
        { id: 'get', label: 'GET', hops: [hop('web', 'ctrl', 'GET /api/products'), hop('ctrl', 'svc', 'Leer'), hop('svc', 'web', '200')] },
        { id: 'post', label: 'POST', hops: [hop('web', 'ctrl', 'POST /api/products'), hop('ctrl', 'svc', 'Crear'), hop('svc', 'web', '201 Created')] },
        { id: 'put', label: 'PUT', hops: [hop('web', 'ctrl', 'PUT /api/products/:id'), hop('ctrl', 'svc', 'Actualizar'), hop('svc', 'web', '200, o 404 si no existe')] },
        { id: 'delete', label: 'DELETE', hops: [hop('web', 'ctrl', 'DELETE /api/products/:id'), hop('ctrl', 'svc', 'Eliminar'), hop('svc', 'web', '200, o 404 si no existe')] },
        { id: 'bad', label: '400', hops: [hop('web', 'ctrl', 'Body inválido', 'coral'), hop('ctrl', 'web', '400: no llega al service', 'coral')] },
      ],
    },
  },
  {
    id: 'rutas',
    points: [
      pt('SPA', 'Cambiar de URL no recarga: React Router elige qué componente mostrar.'),
      pt('Dos layouts', '/admin/* → AdminLayout; /* → Layout de la tienda.'),
      pt('Rutas dinámicas', '/products/:id + useParams; sin id, ProductView crea.'),
      pt('Navegar', 'Link, NavLink, Navigate y useNavigate tras guardar.'),
      pt('404 y hosting', "Ruta '*' → NotFound; vercel.json sirve index.html al recargar."),
      pt('Falta', 'Guard que proteja /admin.'),
    ],
    label: 'Rutas',
    title: 'La URL elige la vista.',
    scene: {
      nodes: [
        node('url', 'URL', 'browser', -7.5, 0, 0), node('router', 'BrowserRouter', 'box', -3, 0, 0, '<Routes>', 'yellow'),
        node('admin', 'AdminLayout', 'cluster', 1.5, 0, -3.5, '/admin/*'), node('store', 'Layout', 'cluster', 1.5, 0, 3.5, '/*'),
        node('view', 'ProductView', 'box', 6.5, 0, -3.5, ':id'), node('nf', 'NotFound', 'box', 6.5, 0, 1, '*', 'coral'),
      ],
      routes: [
        {
          id: 'edit', label: '/admin/products/7',
          hops: [
            hop('url', 'router', 'Cambia la URL, sin recarga'), hop('router', 'admin', 'Coincide /admin/*', 'yellow'),
            hop('admin', 'view', 'useParams() → id = 7'),
          ],
        },
        { id: 'store', label: '/cart', hops: [hop('url', 'router', 'Click en Link'), hop('router', 'store', 'Coincide /*', 'yellow')] },
        {
          id: 'nf', label: '/admin/xyz',
          hops: [hop('url', 'router', 'URL desconocida'), hop('router', 'admin', 'Coincide /admin/*', 'yellow'), hop('admin', 'nf', "Cae en '*'", 'coral')],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/App.tsx:1902-1944',
      code: `<Routes>
  <Route path="/admin/*" element={<AdminLayout />} />
  <Route path="/*" element={<Layout />} />
</Routes>

// dentro de AdminLayout
<Route path="products/:id" element={<ProductView />} />
<Route path="*" element={<NotFound />} />`,
    },
  },
  {
    id: 'compra',
    points: [
      pt('Transacción', 'Varias escrituras se confirman juntas o ninguna.'),
      pt('Atomicidad', 'Si una línea falla, rollback deshace la orden completa.'),
      pt('Condición en el UPDATE', 'WHERE stock >= ? evita vender lo que no hay.'),
      pt('Precio del servidor', 'Se relee de la base; el cliente no lo dicta.'),
    ],
    label: 'Compra',
    title: 'Se confirma todo o nada.',
    scene: {
      nodes: [
        node('cart', 'Sesión', 'browser', -6, 0, 0, '{ productId, quantity }'),
        node('svc', 'ordersService', 'cluster', 0, 0, 0, 'transacción'),
        node('db', 'SQLite', 'db', 6, 0, 0, 'precio + stock', 'yellow'),
      ],
      routes: [
        {
          id: 'ok', label: 'Hay stock',
          hops: [
            hop('cart', 'svc', 'Comprar'), hop('svc', 'db', 'Crear orden y releer precio + stock'),
            hop('db', 'svc', 'Descontar stock e insertar líneas'), hop('svc', 'cart', 'Commit → se vacía el carrito'),
          ],
        },
        {
          id: 'fail', label: 'Sin stock',
          hops: [
            hop('cart', 'svc', 'Comprar'), hop('svc', 'db', 'UPDATE … WHERE stock >= ?'),
            hop('db', 'svc', '0 filas cambiadas', 'coral'), hop('svc', 'cart', '409 → rollback de todo', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'ordersService.js:73-82',
      code: `const reduceStock = db.prepare(\`
  UPDATE products SET stock = stock - ?
  WHERE id = ? AND stock >= ?
\`);

for (const item of detail.items) {
  const stockResult = reduceStock.run(item.quantity, item.productId, item.quantity);
  if (stockResult.changes !== 1) {`,
    },
    source: 'cartService.js:11-50,57-108 | ordersService.js:40-91. Agregar al carrito no baja stock.',
  },
  {
    id: 'infraestructura',
    points: [
      pt('En local funciona', 'Un solo proceso y db/database.db en disco: los datos quedan.'),
      pt('En Vercel va a /tmp', 'El disco del deploy es de sólo lectura; /tmp es lo único escribible.'),
      pt('/tmp es efímero', 'Cada instancia tiene el suyo; no se comparte y se borra al reciclarla.'),
      pt('Reinicio = datos originales', 'Instancia nueva: /tmp vacío, corren schema + seed y se pierde lo guardado.'),
      pt('Solución', 'Base externa compartida; no es un error de SQLite.'),
    ],
    label: 'Infraestructura',
    title: 'En local guarda. En Vercel, olvida.',
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -8, 0, 0), node('edge', 'Vercel', 'box', -4, 0, 0, 'ruteo simulado'),
        ...INSTANCES.map((name, i) => node(`i${i}`, `Instancia ${name}`, 'cluster', 2.5, 0, (i - 1) * 6, undefined, 'yellow')),
        ...INSTANCES.map((name, i) => node(`t${i}`, `/tmp ${name}`, 'db', 8.5, 0, (i - 1) * 6, 'efímero', 'coral')),
      ],
      routes: [
        {
          id: 'post', label: '1 · POST',
          hops: [
            hop('web', 'edge', 'Crear producto'), hop('edge', 'i0', 'Atiende la instancia A'),
            hop('i0', 't0', 'Guarda en /tmp de A'), hop('t0', 'web', '201 Created'),
          ],
        },
        { id: 'get', label: '2 · GET', hops: serverlessGet },
        {
          id: 'reset', label: '3 · Reinicio',
          hops: [
            hop('web', 'edge', 'Pedido tras un rato sin uso'), hop('edge', 'i0', 'Vercel levanta una instancia A nueva', 'coral'),
            hop('i0', 't0', '/tmp vacío → schema + seed', 'coral'), hop('t0', 'web', 'Vuelven los datos originales', 'coral'),
          ],
        },
      ],
    },
    source: 'Web-1/db/database.js:7-20 | Web-1/db/bootstrap.js | Web-1/app.js:9,32-44 | reactfinal/src/utils/api.ts:35-61 | ProductsList.tsx:102-128',
  },
  {
    id: 'seguridad',
    points: [
      pt('Autenticación', 'Quién sos: scrypt con sal y timingSafeEqual.'),
      pt('Autorización', 'Qué podés hacer: faltan guards de sesión y rol.'),
      pt('Cookie firmada', 'Detecta alteraciones, pero no cifra el contenido.'),
      pt('Deuda pendiente', 'Secret con fallback, SQLite en /tmp, categoría sin FK.'),
    ],
    label: 'Seguridad',
    title: 'Autentica. Todavía no autoriza.',
    scene: {
      nodes: [
        node('web', 'Cualquier cliente', 'browser', -6, 0, 0),
        node('auth', 'Login', 'box', 0, 0, -3, 'scrypt + sal'),
        node('crud', 'CRUD', 'cluster', 1, 0, 3, 'sin guards', 'coral'),
        node('db', 'SQLite', 'db', 6.5, 0, 0, undefined, 'yellow'),
      ],
      routes: [
        {
          id: 'login', label: 'Login',
          hops: [
            hop('web', 'auth', 'Credenciales'), hop('auth', 'db', 'Compara hash con timingSafeEqual'),
            hop('db', 'auth', 'publicUser omite el hash'), hop('auth', 'web', 'Cookie firmada y httpOnly (no cifrada)'),
          ],
        },
        {
          id: 'open', label: 'Sin permiso',
          hops: [
            hop('web', 'crud', 'Pedido sin sesión', 'coral'), hop('crud', 'db', 'Nadie pregunta el rol', 'coral'),
            hop('db', 'web', 'La operación se ejecuta', 'coral'),
          ],
        },
      ],
    },
    source: 'usersService.js:4-40,82-128 | authApiController.js:3-22 | api.router.js:16-49',
  },
  {
    id: 'cierre',
    points: [
      pt('Crear', 'POST inserta un producto con stock 2.'),
      pt('Limitar', 'Pedir una tercera unidad responde 409.'),
      pt('Confirmar', 'La compra descuenta stock en una transacción.'),
      pt('Síntesis', 'React representa, Express valida, SQLite persiste.'),
    ],
    label: 'Demo',
    title: 'Una operación prueba todo.',
    scene: {
      nodes: [
        node('web', 'React', 'browser', -6, 0, 0), node('api', 'Express', 'cluster', 0, 0, 0, undefined, 'yellow'),
        node('db', 'SQLite', 'db', 6, 0, 0, undefined, 'yellow'),
      ],
      routes: [
        { id: 'create', label: '1 · Crear', hops: [hop('web', 'api', 'Producto con stock 2'), hop('api', 'db', 'INSERT'), hop('db', 'web', 'POST 201')] },
        { id: 'add', label: '2 · Agregar', hops: [hop('web', 'api', 'Dos unidades al carrito'), hop('api', 'web', 'Quedan en la sesión')] },
        { id: 'exceed', label: '3 · Exceder', hops: [hop('web', 'api', 'Intentar una tercera'), hop('api', 'web', '409', 'coral')] },
        { id: 'buy', label: '4 · Comprar', hops: [hop('web', 'api', 'Confirmar'), hop('api', 'db', 'Descuento en transacción'), hop('db', 'web', 'POST 201')] },
        { id: 'check', label: '5 · Releer', hops: [hop('web', 'api', 'Consultar'), hop('api', 'db', 'Stock y status'), hop('db', 'web', 'Persistido')] },
      ],
    },
    code: {
      file: 'Prueba integrada · 1 aprobada, 0 fallas',
      code: `cd F:\\Escritorio\\Web-1
npm test`,
    },
  },
]
