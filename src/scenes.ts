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
      pt('React representa', 'Dibuja la pantalla a partir del estado.'),
      pt('Express valida', 'Recibe la request, la revisa capa por capa y decide.'),
      pt('SQLite persiste', 'Guarda la fuente de verdad.'),
    ],
    label: 'Inicio',
    title: 'React representa, Express valida, SQLite persiste.',
    scene: {
      nodes: [
        node('react', 'React', 'browser', -5, 0, 1, 'representa'),
        node('express', 'Express', 'cluster', 0, 0, -1, 'valida', 'yellow'),
        node('db', 'SQLite', 'db', 5, 0, 1, 'persiste'),
      ],
      routes: [{
        id: 'main', label: 'Recorrido',
        hops: [
          hop('react', 'express', 'Request HTTP'), hop('express', 'db', 'SQL parametrizado', 'yellow'),
          hop('db', 'express', 'Filas', 'yellow'), hop('express', 'react', 'JSON → nuevo render'),
        ],
      }],
    },
  },
  {
    id: 'http',
    points: [
      pt('Pregunta y respuesta', 'El cliente pide; el servidor nunca inicia la conversación.'),
      pt('Método + URI', 'Qué acción (POST) sobre qué recurso (/api/orders).'),
      pt('Headers + Body', 'Metadatos (Content-Type, cookie) y los datos en JSON.'),
      pt('Status por familias', '2xx éxito · 4xx error del cliente · 5xx error del servidor.'),
      pt('Los de Pediloo', '200, 201, 204 · 400, 401, 404, 409 · 500.'),
      pt('fetch es asíncrono', 'Devuelve una promesa; la página sigue respondiendo.'),
    ],
    label: 'HTTP',
    title: 'HTTP: cinco piezas y un status.',
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -5, 0, 0, 'fetch'),
        node('api', 'Express', 'cluster', 5, 0, 0, 'Web-1', 'yellow'),
      ],
      routes: [
        { id: 'created', label: '201', hops: [hop('web', 'api', 'POST /api/orders · JSON del pedido'), hop('api', 'web', '201 Created')] },
        { id: 'ok', label: '200', hops: [hop('web', 'api', 'GET /api/products'), hop('api', 'web', '200 OK + lista')] },
        { id: 'nobody', label: '204', hops: [hop('web', 'api', 'Cerrar sesión'), hop('api', 'web', '204 No Content: éxito sin cuerpo')] },
        { id: 'bad', label: '400', hops: [hop('web', 'api', 'Precio negativo'), hop('api', 'web', '400 Bad Request', 'coral')] },
        { id: 'login', label: '401', hops: [hop('web', 'api', 'Login con contraseña incorrecta'), hop('api', 'web', '401 Unauthorized', 'coral')] },
        { id: 'missing', label: '404', hops: [hop('web', 'api', 'GET /api/products/999'), hop('api', 'web', '404 Not Found', 'coral')] },
        { id: 'conflict', label: '409', hops: [hop('web', 'api', 'Comprar sin stock'), hop('api', 'web', '409 Conflict', 'coral')] },
      ],
    },
    code: {
      file: 'Anatomía de una petición',
      code: `POST /api/orders HTTP/1.1          ← método + URI
Content-Type: application/json     ← headers
Cookie: pediloo.session=...

{ "coupon": "DESCUENTO10" }        ← body

HTTP/1.1 201 Created               ← status`,
    },
  },
  {
    id: 'react-vs-html',
    points: [
      pt('HTML simple', 'El servidor arma la página; cada navegación la recarga entera.'),
      pt('React (SPA)', 'Se descarga una vez; después solo viaja JSON.'),
      pt('UI = f(estado)', 'Cambia el carrito → React actualiza solo esa parte.'),
      pt('Componentes', 'Atomic Design: atoms, molecules, organisms, pages.'),
      pt('Sin recargar', 'El Kanban actualiza antes de la respuesta y revierte si falla.'),
      pt('Contracara', 'Necesita JavaScript; la validación que cuenta está en el servidor.'),
    ],
    label: 'React vs HTML',
    title: 'HTML viaja entero; React pide JSON.',
    scene: {
      nodes: [
        node('html', 'Tienda EJS', 'browser', -6, 0, -3.5, 'HTML del servidor'),
        node('spa', 'reactfinal', 'browser', -6, 0, 3.5, 'SPA'),
        node('api', 'Express', 'cluster', 4, 0, 0, 'Web-1', 'yellow'),
      ],
      routes: [
        {
          id: 'html', label: 'HTML simple',
          hops: [
            hop('html', 'api', 'Clic en un link: GET /products'), hop('api', 'html', 'HTML completo: se recarga la página', 'yellow'),
            hop('html', 'api', 'Otro clic: otra página entera'), hop('api', 'html', 'Plantilla + parciales EJS', 'yellow'),
          ],
        },
        {
          id: 'spa', label: 'React',
          hops: [
            hop('spa', 'api', 'Primera carga: la app JS'), hop('api', 'spa', 'Se descarga una sola vez', 'yellow'),
            hop('spa', 'api', 'apiFetch(/products)'), hop('api', 'spa', 'Solo JSON → cambia lo necesario', 'yellow'),
          ],
        },
      ],
    },
    source: 'Pediloo tiene las dos: la tienda EJS anterior en Web-1 y la tienda + dashboard en reactfinal',
  },
  {
    id: 'middleware',
    points: [
      pt('Qué es', 'Función (req, res, next) entre la llegada y el controller.'),
      pt('next() o responder', 'Pasa al siguiente eslabón o corta la cadena.'),
      pt('Orden en app.js', 'urlencoded/json → cookieSession → CORS (/api) → router → EJS → 404 + errores.'),
      pt('El orden es lógica', 'Sin express.json antes, no hay req.body; sin sesión, no hay req.session.'),
      pt('Manejador de errores', 'Último: JSON roto → 400; ruta /api desconocida → 404 en JSON.'),
      pt('Falta', 'Un middleware de autorización que exija login o rol admin.'),
    ],
    label: 'Middleware',
    title: 'Middleware: el orden importa.',
    scene: {
      nodes: [
        node('web', 'Request', 'browser', -8, 0, 0),
        node('json', 'express.json', 'box', -4, 0, -3.5, 'req.body'),
        node('sess', 'cookieSession', 'box', 0, 0, 2, 'req.session'),
        node('cors', 'cors', 'box', 4, 0, -3.5, 'solo /api'),
        node('router', 'apiRouter', 'cluster', 8, 0, 1, 'controllers', 'yellow'),
        node('err', 'Errores', 'box', -2, 0, 7, '404 · 400 JSON', 'coral'),
      ],
      routes: [
        {
          id: 'ok', label: 'Cadena',
          hops: [
            hop('web', 'json', 'Llega POST /api/products'), hop('json', 'sess', 'Body → req.body · next()'),
            hop('sess', 'cors', 'Cookie → req.session · next()'), hop('cors', 'router', 'Origen permitido · next()', 'yellow'),
          ],
        },
        {
          id: 'broken', label: 'JSON roto',
          hops: [
            hop('web', 'json', 'Body mal formado'), hop('json', 'err', 'Error de parseo → manejador', 'coral'),
            hop('err', 'web', "400 { error: 'JSON inválido' }", 'coral'),
          ],
        },
        {
          id: 'unknown', label: 'Ruta desconocida',
          hops: [
            hop('web', 'json', 'GET /api/xyz'), hop('json', 'sess', 'next()'), hop('sess', 'cors', 'next()'),
            hop('cors', 'router', 'Ninguna ruta coincide', 'yellow'), hop('router', 'err', 'Fallback', 'coral'),
            hop('err', 'web', '404 en JSON, antes del fallback HTML', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'Web-1/app.js',
      code: `app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieSession({ name: 'pediloo.session', httpOnly: true, sameSite, secure }));
app.use('/api', cors({ origin: ..., credentials: true }), apiRouter);
// rutas EJS → fallback 404 → manejador global de errores`,
    },
  },
  {
    id: 'mvc',
    points: [
      pt('Modelo', 'Services + SQLite: datos y reglas.'),
      pt('Vista', 'React; en la API la "vista" es el JSON que React dibuja.'),
      pt('Controlador', 'Controllers apoyados por el router.'),
      pt('Router', 'Tabla ejecutable: método + URI → controller, sin SQL.'),
      pt('Service sin req/res', 'Solo recibe valores de JavaScript.'),
      pt('DRY', 'La API y la tienda EJS reutilizan los mismos services.'),
    ],
    label: 'MVC',
    title: 'Cada capa conoce solo lo suyo.',
    scene: {
      nodes: [
        node('web', 'Vista', 'browser', -8, 0, -5, 'React / JSON'),
        node('router', 'Router', 'box', 0, 0, -5, 'api.router.js', 'yellow'),
        node('ctrl', 'Controller', 'box', 8, 0, -5, 'req · res', 'yellow'),
        node('ejs', 'Controller EJS', 'box', -8, 0, 5, 'tienda anterior'),
        node('svc', 'Service', 'cluster', 0, 0, 5, 'productsService', 'yellow'),
        node('db', 'SQLite', 'db', 8, 0, 5, 'database.js', 'yellow'),
      ],
      routes: [
        {
          id: 'api', label: 'API',
          hops: [
            hop('web', 'router', 'GET /api/products'), hop('router', 'ctrl', 'Elige getAll', 'yellow'),
            hop('ctrl', 'svc', 'Pide la lista (sin req ni res)', 'yellow'), hop('svc', 'db', 'SELECT', 'yellow'),
            hop('db', 'svc', 'Filas', 'yellow'), hop('svc', 'ctrl', 'Array de productos', 'yellow'), hop('ctrl', 'web', 'res.json() 200'),
          ],
        },
        {
          id: 'dry', label: 'Reutilización',
          hops: [
            hop('ejs', 'svc', 'La tienda EJS llama al mismo service'), hop('svc', 'db', 'Misma consulta, sin copiar', 'yellow'),
            hop('db', 'svc', 'Filas', 'yellow'), hop('svc', 'ejs', 'Renderiza la plantilla'),
          ],
        },
      ],
    },
    code: {
      file: 'Web-1/routes/api.router.js',
      code: `router.get('/products', productsApiController.getAll);
router.post('/products', productsApiController.create);
router.put('/products/:id', productsApiController.update);
router.delete('/products/:id', productsApiController.remove);`,
    },
  },
  {
    id: 'validacion',
    points: [
      pt('Navegador', 'Obligatorios y formato: feedback rápido, se puede saltear.'),
      pt('Controller → 400', 'Forma y tipos: price ≥ 0, stock entero, categoría existente, ID válido.'),
      pt('Service → 404 / 409', 'Dominio: email repetido, categoría en uso, último admin, stock.'),
      pt('SQLite', 'SQL parametrizado y transacciones: completo o nada.'),
      pt('Los ? del SQL', "'; DROP TABLE products; -- se guarda como texto, no se ejecuta."),
      pt('De vuelta', 'status se deriva del stock; isTopSeller → booleano; sin password_hash.'),
    ],
    label: 'Validación',
    title: 'Cuatro controles, cuatro respuestas.',
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -8, 0, 0, 'UX'),
        node('ctrl', 'Controller', 'box', -2.5, 0, -2.5, 'forma · 400', 'yellow'),
        node('svc', 'Service', 'cluster', 2.5, 0, 2.5, 'dominio · 409', 'yellow'),
        node('db', 'SQLite', 'db', 8, 0, 0, '? · transacción', 'yellow'),
      ],
      routes: [
        {
          id: 'ok', label: 'POST válido',
          hops: [
            hop('web', 'ctrl', 'POST /api/products'), hop('ctrl', 'svc', 'Normaliza y busca la categoría', 'yellow'),
            hop('svc', 'db', 'INSERT parametrizado', 'yellow'), hop('db', 'svc', 'Relee con lastInsertRowid', 'yellow'),
            hop('svc', 'web', '201 Created + producto final'),
          ],
        },
        { id: 'shape', label: '400', hops: [hop('web', 'ctrl', 'Categoría inexistente'), hop('ctrl', 'web', '400 Bad Request', 'coral')] },
        {
          id: 'rule', label: '409',
          hops: [hop('web', 'ctrl', 'Borrar categoría en uso'), hop('ctrl', 'svc', 'Forma OK', 'yellow'), hop('svc', 'web', '409 Conflict', 'coral')],
        },
        {
          id: 'inject', label: 'Inyección',
          hops: [
            hop('web', 'ctrl', "title: '; DROP TABLE products; --"), hop('ctrl', 'svc', 'Es un string válido', 'yellow'),
            hop('svc', 'db', 'Viaja como valor del ?, no como SQL', 'yellow'), hop('db', 'web', 'Se guarda como texto'),
          ],
        },
      ],
    },
    code: {
      file: 'productsService.js',
      code: `db.prepare(\`INSERT INTO products (title, description, price, src, category, isTopSeller, stock)
  VALUES (?, ?, ?, ?, ?, ?, ?)\`).run(...);

// status no se guarda: Sin Stock (0) · Stock Bajo (≤ 12) · Activo`,
    },
  },
  {
    id: 'rest',
    points: [
      pt('Recurso', 'La URI es un sustantivo: /api/products, /api/products/:id.'),
      pt('Verbo', 'GET lee · POST crea · PUT reemplaza · DELETE elimina.'),
      pt('Idempotente', 'Repetir deja el mismo estado final: GET, PUT, DELETE.'),
      pt('Excepción', 'PUT /api/cart/items/:id aplica un delta: repetirlo sigue sumando.'),
      pt('Sin PATCH', 'No hay actualizaciones parciales.'),
      pt('Stateless', 'La sesión viaja en la cookie: API estilo REST con sesión por cookie.'),
    ],
    label: 'REST',
    title: 'Sustantivo en la URI, verbo en el método.',
    scene: {
      nodes: [
        node('web', 'Cliente', 'browser', -6, 0, 0),
        node('api', 'API', 'cluster', 0, 0, 0, '/api/products', 'yellow'),
        node('db', 'SQLite', 'db', 6, 0, 0, undefined, 'yellow'),
      ],
      routes: [
        { id: 'get', label: 'GET', hops: [hop('web', 'api', 'GET /api/products'), hop('api', 'db', 'Lee sin modificar', 'yellow'), hop('db', 'web', '200')] },
        { id: 'post', label: 'POST', hops: [hop('web', 'api', 'POST /api/orders'), hop('api', 'db', 'Crea: no idempotente', 'yellow'), hop('db', 'web', '201')] },
        { id: 'put', label: 'PUT', hops: [hop('web', 'api', 'PUT /api/products/:id'), hop('api', 'db', 'Exige title, price y category', 'yellow'), hop('db', 'web', '200')] },
        {
          id: 'delete', label: 'DELETE ×2',
          hops: [
            hop('web', 'api', 'DELETE /api/products/7'), hop('api', 'db', 'Elimina', 'yellow'), hop('db', 'web', '200'),
            hop('web', 'api', 'Mismo DELETE otra vez'), hop('api', 'web', '404, pero el estado final es el mismo', 'coral'),
          ],
        },
        {
          id: 'cart', label: 'PUT carrito',
          hops: [
            hop('web', 'api', 'PUT /api/cart/items/3 · delta +1'), hop('api', 'web', 'Cantidad 1'),
            hop('web', 'api', 'Repetir el mismo PUT'), hop('api', 'web', 'Cantidad 2: no es idempotente', 'coral'),
          ],
        },
      ],
    },
  },
  {
    id: 'acid',
    points: [
      pt('Atomicidad', 'Cabecera, líneas y stock en una transacción: todo o nada.'),
      pt('Consistencia', 'WHERE stock >= ?: el stock nunca queda negativo.'),
      pt('Aislamiento', 'Una escritura a la vez: la segunda compra ve stock 0 y falla.'),
      pt('Durabilidad', 'Tras el COMMIT el cambio queda en el archivo.'),
      pt('Carrito después', 'Se vacía recién tras el COMMIT: si falla, el usuario lo conserva.'),
      pt('Precio histórico', 'order_items.price guarda el precio de ese momento.'),
    ],
    label: 'ACID',
    title: 'La compra no queda a medias.',
    scene: {
      nodes: [
        node('a', 'Cliente A', 'browser', -7, 0, -3.5, 'carrito'),
        node('b', 'Cliente B', 'browser', -7, 0, 3.5, 'carrito'),
        node('svc', 'ordersService', 'cluster', 0, 0, 0, 'transacción'),
        node('db', 'SQLite', 'db', 7, 0, 0, 'orders · items · stock', 'yellow'),
      ],
      routes: [
        {
          id: 'ok', label: 'Hay stock',
          hops: [
            hop('a', 'svc', 'Comprar: reconstruye carrito y calcula total'), hop('svc', 'db', 'BEGIN · INSERT orders', 'yellow'),
            hop('db', 'svc', 'Por línea: descuenta stock + INSERT order_items', 'yellow'), hop('svc', 'a', 'COMMIT → recién ahí se vacía el carrito'),
          ],
        },
        {
          id: 'fail', label: 'Sin stock',
          hops: [
            hop('a', 'svc', 'Comprar'), hop('svc', 'db', 'UPDATE … WHERE stock >= ?', 'yellow'),
            hop('db', 'svc', 'changes = 0', 'coral'), hop('svc', 'a', '409 → rollback de cabecera, líneas y stock', 'coral'),
          ],
        },
        {
          id: 'race', label: 'Última unidad',
          hops: [
            hop('a', 'svc', 'A compra la última'), hop('svc', 'db', 'Stock 1 → 0 · COMMIT', 'yellow'),
            hop('b', 'svc', 'B compra la misma'), hop('svc', 'db', 'Ve stock 0: 0 filas', 'coral'), hop('svc', 'b', '409, B conserva su carrito', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'ordersService.js',
      code: `const reduceStock = db.prepare(\`
  UPDATE products SET stock = stock - ?
  WHERE id = ? AND stock >= ?
\`);

for (const item of detail.items) {
  const stockResult = reduceStock.run(item.quantity, item.productId, item.quantity);
  if (stockResult.changes !== 1) {   // → 409 y rollback`,
    },
    source: 'También hay transacción al renombrar una categoría: products.category es texto, no FK',
  },
  {
    id: 'sesion',
    points: [
      pt('HTTP no recuerda', 'Cada request lleva la cookie para saber quién es.'),
      pt('Login', 'scrypt con sal de 16 bytes + timingSafeEqual; si coincide, req.session.userId.'),
      pt('cookie-session', 'Toda la sesión dentro de la cookie: firmada, no cifrada.'),
      pt('Carrito', 'Solo productId y quantity; precio y stock se releen de SQLite.'),
      pt('CORS', 'Solo /api, localhost:5173 y pediloo-front.vercel.app, con credentials.'),
      pt('CORS no autentica', 'Es una política del navegador; curl la ignora.'),
    ],
    label: 'Sesión',
    title: 'La sesión viaja en la cookie.',
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -6, 0, -3, 'cookie firmada'),
        node('evil', 'Otro origen', 'browser', -6, 0, 4, 'no permitido', 'coral'),
        node('api', 'Express', 'cluster', 1, 0, 0, 'cookie-session · cors', 'yellow'),
        node('db', 'SQLite', 'db', 7, 0, 0, 'precio · stock', 'yellow'),
      ],
      routes: [
        {
          id: 'login', label: 'Login',
          hops: [
            hop('web', 'api', 'POST /api/auth/login'), hop('api', 'db', 'Busca por email · scrypt + timingSafeEqual', 'yellow'),
            hop('db', 'api', 'Coincide (si no, 401)', 'yellow'), hop('api', 'web', 'req.session.userId → Set-Cookie httpOnly'),
          ],
        },
        {
          id: 'cart', label: 'Carrito',
          hops: [
            hop('web', 'api', 'Cookie: [{ productId, quantity }]'), hop('api', 'db', 'Relee precio y stock', 'yellow'),
            hop('db', 'api', 'Valores actuales', 'yellow'), hop('api', 'web', 'Nadie cambia un precio editando la cookie'),
          ],
        },
        {
          id: 'cors', label: 'CORS',
          hops: [
            hop('evil', 'api', 'fetch desde un origen no listado', 'coral'),
            hop('api', 'evil', 'Sin permiso CORS: el navegador no deja leer la respuesta', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'Web-1/app.js (simplificado)',
      code: `app.use(cookieSession({ name: 'pediloo.session', httpOnly: true, sameSite, secure }));
// producción: sameSite 'none' + secure · local: 'lax'

app.use('/api', cors({
  origin: ['http://localhost:5173', 'https://pediloo-front.vercel.app'],
  credentials: true,
}), apiRouter);`,
    },
  },
  {
    id: 'recorrido',
    points: [
      pt('1 · ProductView', 'Clic en Guardar: apiFetch arma POST /api/products con credentials.'),
      pt('2 · app.js', 'express.json → req.body; cookieSession → req.session; cors en /api.'),
      pt('3 · api.router.js', "router.post('/products') elige productsApiController.create."),
      pt('4 · Controller', 'Valida price, stock y categoría; si falla, 400 sin tocar el service.'),
      pt('5 · productsService', 'INSERT con ?, relee con lastInsertRowid y deriva status.'),
      pt('6 · Vuelta', '201 + JSON → React actualiza el estado y re-renderiza.'),
    ],
    label: 'Aplicado: código',
    title: 'La teoría, en el código de Pediloo.',
    code: {
      file: 'api.ts · app.js · api.router.js · productsService.js',
      code: `// reactfinal/src/utils/api.ts
const response = await fetch(\`\${API_BASE_URL}\${endpoint}\`, { ...options, headers, credentials: 'include' });

// Web-1/app.js
app.use(express.json());
app.use('/api', cors({ origin: ..., credentials: true }), apiRouter);

// Web-1/routes/api.router.js
router.post('/products', productsApiController.create);

// Web-1/services/productsService.js
db.prepare(\`INSERT INTO products (...) VALUES (?, ?, ?, ?, ?, ?, ?)\`).run(...);`,
    },
    scene: {
      nodes: [
        node('web', 'React', 'browser', -7, 0, -6, 'evento · apiFetch'), node('mw', 'Middleware', 'box', 0, 0, -6, 'json · session · cors'),
        node('router', 'Router', 'box', 7, 0, -6, 'método + URI', 'yellow'),
        node('ctrl', 'Controller', 'box', 7, 0, 6, 'interpreta HTTP', 'yellow'), node('svc', 'Service', 'cluster', 0, 0, 6, 'reglas + SQL', 'yellow'),
        node('db', 'SQLite', 'db', -7, 0, 6, 'persiste', 'yellow'),
      ],
      routes: [
        {
          id: 'ok', label: 'Crear producto',
          hops: [
            hop('web', 'mw', 'Clic en Guardar → POST /api/products + JSON + cookie'),
            hop('mw', 'router', 'express.json → req.body · next()'), hop('router', 'ctrl', 'POST /products → create', 'yellow'),
            hop('ctrl', 'svc', 'Body válido', 'yellow'), hop('svc', 'db', 'INSERT con ?', 'yellow'),
            hop('db', 'svc', 'lastInsertRowid', 'yellow'), hop('svc', 'ctrl', 'Producto final', 'yellow'),
            hop('ctrl', 'web', '201 Created → setState → render'),
          ],
        },
        {
          id: 'json', label: 'JSON roto',
          hops: [hop('web', 'mw', 'Body mal formado'), hop('mw', 'web', "400 { error: 'JSON inválido' }", 'coral')],
        },
        {
          id: 'shape', label: 'Precio negativo',
          hops: [
            hop('web', 'mw', 'POST con price: -5'), hop('mw', 'router', 'next()'), hop('router', 'ctrl', 'create', 'yellow'),
            hop('ctrl', 'web', '400: el controller corta, no llega al service', 'coral'),
          ],
        },
        {
          id: 'rule', label: 'Sin stock',
          hops: [
            hop('web', 'mw', 'POST /api/orders'), hop('mw', 'router', 'next()'), hop('router', 'ctrl', 'create', 'yellow'),
            hop('ctrl', 'svc', 'Confirmar compra', 'yellow'), hop('svc', 'db', 'UPDATE … WHERE stock >= ?', 'yellow'),
            hop('db', 'svc', '0 filas cambiadas', 'coral'), hop('svc', 'web', '409 Conflict → rollback', 'coral'),
          ],
        },
      ],
    },
    source: 'Router selecciona · Controller interpreta HTTP · Service aplica la lógica · SQLite conserva',
  },
  {
    id: 'decisiones',
    points: [
      pt('SQLite', 'Proyecto chico y académico: SQL real y transacciones con poca infraestructura.'),
      pt('Controller ≠ Service', 'HTTP y negocio cambian por razones distintas; la API y la tienda EJS comparten services.'),
      pt('status derivado', 'Es consecuencia del stock: una sola fuente de verdad.'),
      pt('Carrito sin precios', 'El precio es dato sensible: se relee de SQLite al mostrar y al comprar.'),
      pt('Stock al confirmar', 'El carrito es intención y puede abandonarse; el inventario baja en la compra.'),
      pt('cookie-session', 'La sesión viaja firmada en la cookie: no hay almacén de sesiones en el servidor.'),
    ],
    label: 'Decisiones',
    title: 'Por qué se decidió así.',
    scene: {
      nodes: [
        node('web', 'React', 'browser', -7, 0, 0, 'carrito'),
        node('sess', 'Cookie', 'box', -1, 0, -4, '{ productId, quantity }'),
        node('svc', 'Services', 'cluster', 1, 0, 3, 'cart · orders', 'yellow'),
        node('db', 'SQLite', 'db', 7, 0, 0, 'precio · stock', 'yellow'),
      ],
      routes: [
        {
          id: 'add', label: 'Agregar',
          hops: [
            hop('web', 'svc', 'POST /api/cart/items'), hop('svc', 'sess', 'Guarda solo id y cantidad', 'yellow'),
            hop('sess', 'web', 'El stock NO baja: es intención'),
          ],
        },
        {
          id: 'view', label: 'Ver carrito',
          hops: [
            hop('web', 'sess', 'GET /api/cart + cookie'), hop('sess', 'svc', 'id + cantidad'),
            hop('svc', 'db', 'Relee precio y stock actuales', 'yellow'), hop('db', 'web', 'Subtotales calculados en el servidor'),
          ],
        },
        {
          id: 'status', label: 'status',
          hops: [
            hop('web', 'svc', 'GET /api/products'), hop('svc', 'db', 'SELECT stock (sin columna status)', 'yellow'),
            hop('db', 'svc', 'stock = 0', 'yellow'), hop('svc', 'web', "Deriva 'Sin Stock': no puede contradecirse"),
          ],
        },
      ],
    },
    source: 'GUIA_ESTUDIO_API_PEDILOO.md §19 · GUIA_DEFENSA_PEDILOO.md §7',
  },
  {
    id: 'sqlite',
    points: [
      pt('En local funciona', 'Un proceso abre db/database.db: el POST y el GET leen el mismo archivo.'),
      pt('En Vercel va a /tmp', 'Con VERCEL definida, database.js usa /tmp: lo único escribible.'),
      pt('Una copia por instancia', 'El POST cae en A y el GET en B: B no conoce el registro.'),
      pt('Reinicio = seed', 'Instancia nueva: bootstrap recrea el esquema y vuelve el catálogo inicial.'),
      pt('Factor de UI', 'apiFetch sin no-store y sin refetch tras un alta: la vista queda vieja.'),
      pt('Otros', 'Categoría sin FK; borrar un producto con order_items no se traduce a 409.'),
    ],
    label: 'Problemas SQLite',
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
    code: {
      file: 'Web-1/db/database.js:7-12',
      code: `const dbPath = process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : process.env.VERCEL
        ? path.join('/tmp', 'pediloo-database.db')
        : path.join(__dirname, 'database.db');`,
    },
    source: 'No es que SQLite sea lento: el filesystem serverless no es una base compartida entre instancias',
  },
  {
    id: 'futuro',
    points: [
      pt('Base compartida', 'Turso/libSQL, Postgres, Neon o Supabase: una fuente de verdad para todas las instancias.'),
      pt('Caché y refetch', 'Cache-Control: no-store en lecturas y releer la lista tras POST, PUT o DELETE.'),
      pt('Autorización', 'Middleware que exija sesión y rol admin antes de los CRUD.'),
      pt('Secretos', 'Secreto de sesión y credenciales demo fuera del código.'),
      pt('Integridad', 'FK para categoría; borrar un producto vendido → 409 claro.'),
      pt('Imágenes y escala', 'Subir a un almacenamiento y guardar la URL (hoy 413); paginar listas.'),
    ],
    label: 'Futuro',
    title: 'Qué cambiaría para producción.',
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -8, 0, 0),
        node('guard', 'requireAdmin', 'box', -3.5, 0, 0, 'middleware nuevo', 'coral'),
        node('ia', 'Instancia A', 'cluster', 2, 0, -4, undefined, 'yellow'),
        node('ib', 'Instancia B', 'cluster', 2, 0, 4, undefined, 'yellow'),
        node('db', 'Base externa', 'db', 8, 0, 0, 'Postgres / libSQL', 'mint'),
      ],
      routes: [
        {
          id: 'shared', label: 'Base compartida',
          hops: [
            hop('web', 'guard', 'POST /api/products con sesión admin'), hop('guard', 'ia', 'Rol OK → next()'),
            hop('ia', 'db', 'INSERT en la base externa', 'yellow'), hop('web', 'guard', 'GET /api/products'),
            hop('guard', 'ib', 'Atiende otra instancia'), hop('ib', 'db', 'Lee la misma base', 'yellow'),
            hop('db', 'web', 'El producto aparece siempre'),
          ],
        },
        {
          id: 'auth', label: 'Autorización',
          hops: [
            hop('web', 'guard', 'DELETE /api/products/7 sin sesión', 'coral'),
            hop('guard', 'web', '401 / 403: corta antes del controller', 'coral'),
          ],
        },
      ],
    },
    source: 'GUIA_DEFENSA_PEDILOO.md §8-9 · GUIA_ESTUDIO_API_PEDILOO.md §17 · GUIA_TEORIA_A_CODIGO.md (413)',
  },
]
