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
    id: 'recorrido',
    points: [
      pt('1 · Evento', 'El usuario hace clic; el componente llama a apiFetch.'),
      pt('2 · apiFetch + HTTP', 'Método, URL /api/..., body JSON y la cookie de sesión viajan por la red.'),
      pt('3 · Middleware', 'Lee el JSON, carga la sesión y aplica CORS antes de la lógica.'),
      pt('4 · Router → Controller', 'El router elige; el controller lee params y body, y valida.'),
      pt('5 · Service → SQLite', 'Reglas de negocio y SQL; varios cambios van en una transacción.'),
      pt('6 · Respuesta', 'JSON + status; React actualiza su estado y vuelve a renderizar.'),
    ],
    label: 'Recorrido',
    title: 'Una request baja capa por capa.',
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
    id: 'limites',
    points: [
      pt('Falta autorización', 'Autentica quién sos, no qué podés hacer: GET /api/users da 200 sin sesión.'),
      pt('Cookie firmada', 'No cifrada: por eso no guarda precios ni contraseñas.'),
      pt('PUT del carrito', 'Aplica un delta: no es idempotente.'),
      pt('Categoría como texto', 'Sin FK: el service valida, renombra en transacción y bloquea borrar en uso.'),
      pt('SQLite en archivo', 'Sirve para lo académico; en producción distribuida, base externa.'),
    ],
    label: 'Límites',
    title: 'Autentica. Todavía no autoriza.',
    scene: {
      nodes: [
        node('web', 'Cualquier cliente', 'browser', -6, 0, 0, 'curl / navegador'),
        node('auth', 'Login', 'box', 0, 0, -3, 'scrypt + sal'),
        node('crud', 'CRUD', 'cluster', 1, 0, 3, 'sin guards', 'coral'),
        node('db', 'SQLite', 'db', 6.5, 0, 0, undefined, 'yellow'),
      ],
      routes: [
        {
          id: 'login', label: 'Autenticación',
          hops: [
            hop('web', 'auth', 'Credenciales'), hop('auth', 'db', 'Compara hash con timingSafeEqual'),
            hop('db', 'auth', 'Respuesta pública sin password_hash'), hop('auth', 'web', 'Cookie firmada y httpOnly'),
          ],
        },
        {
          id: 'open', label: 'Sin autorización',
          hops: [
            hop('web', 'crud', 'GET /api/users sin sesión', 'coral'), hop('crud', 'db', 'Nadie pregunta el rol', 'coral'),
            hop('db', 'web', '200: conocer la URL alcanza', 'coral'),
          ],
        },
      ],
    },
  },
  {
    id: 'preguntas',
    points: [
      pt('¿Validar si React ya valida?', 'Sí: cualquiera llama a la API sin React.'),
      pt('¿Por qué transacción?', 'Orden, líneas y stock cambian juntos o no cambian.'),
      pt('¿Cómo no sobrevender?', 'UPDATE … WHERE stock >= ? y changes === 1; si no, 409.'),
      pt('¿Es stateless?', 'En lo esencial: la sesión viaja completa en la cookie.'),
      pt('¿Orden de middleware?', 'Sin express.json no hay req.body; sin sesión, no hay req.session.'),
      pt('¿Qué hace cada capa?', 'Router elige, controller interpreta, service aplica reglas, SQLite conserva.'),
    ],
    label: 'Preguntas',
    title: 'Preguntas probables.',
    scene: {
      nodes: [
        node('web', 'React', 'browser', -6, 0, 0, 'representa'), node('api', 'Express', 'cluster', 0, 0, 0, 'valida', 'yellow'),
        node('db', 'SQLite', 'db', 6, 0, 0, 'persiste', 'yellow'),
      ],
      routes: [
        { id: 'create', label: '1 · Crear', hops: [hop('web', 'api', 'Producto con stock 2'), hop('api', 'db', 'INSERT'), hop('db', 'web', 'POST 201')] },
        { id: 'add', label: '2 · Agregar', hops: [hop('web', 'api', 'Dos unidades al carrito'), hop('api', 'web', 'Quedan en la sesión')] },
        { id: 'exceed', label: '3 · Exceder', hops: [hop('web', 'api', 'Intentar una tercera'), hop('api', 'web', '409', 'coral')] },
        { id: 'buy', label: '4 · Comprar', hops: [hop('web', 'api', 'Confirmar'), hop('api', 'db', 'Descuento en transacción'), hop('db', 'web', 'POST 201')] },
        { id: 'check', label: '5 · Releer', hops: [hop('web', 'api', 'Consultar'), hop('api', 'db', 'Stock y status'), hop('db', 'web', 'Persistido')] },
      ],
    },
    source: 'Ante una contradicción entre guías, verificar contra el código: la sesión vive en la cookie, no en el servidor',
  },
]

