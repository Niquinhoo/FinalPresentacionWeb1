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
  /** línea bajo el título en portada y cierre */
  subtitle?: string
  scene: Scene
  code?: { file: string; code: string }
  /** teoría que acompaña a la escena, del lado opuesto; mismo orden que el speech */
  points: Point[]
  source?: string
}
export type Point = { title: string; text: string }

const node = (id: string, label: string, kind: NodeKind, x: number, y: number, z: number, sub?: string, tone?: Tone): SceneNode =>
  ({ id, label, kind, pos: [x, y, z], sub, tone })
const pt = (title: string, text: string): Point => ({ title, text })
const hop = (from: string, to: string, say: string, tone?: Tone): Hop => ({ from, to, say, tone })

// portada y cierre comparten la fila React → Express → SQLite
const threeBoxes: Scene = {
  nodes: [
    node('react', 'React', 'browser', -5.5, 0, 1, 'representa'),
    node('express', 'Express', 'cluster', 0, 0, -1, 'valida'),
    node('db', 'SQLite', 'db', 5.5, 0, 1, 'persiste', 'yellow'),
  ],
  routes: [{
    id: 'main', label: 'Recorrido',
    hops: [
      hop('react', 'express', 'Clic → petición HTTP'), hop('express', 'db', 'Valida y guarda', 'yellow'),
      hop('db', 'express', 'Guardado en disco', 'yellow'), hop('express', 'react', 'JSON → la pantalla se redibuja'),
    ],
  }],
}

export const slides: Slide[] = [
  {
    id: 'inicio',
    label: 'Inicio',
    title: 'React representa, Express valida y SQLite persiste.',
    subtitle: 'Seguir el recorrido de un dato · tres capas con React, Express y SQLite',
    points: [],
    scene: threeBoxes,
  },
  {
    id: 'http',
    label: 'Aplicaciones web',
    title: 'El cliente pregunta, el servidor responde.',
    points: [
      pt('Cliente', 'El navegador: siempre es el que pregunta.'),
      pt('Servidor', 'Un programa Node que espera pedidos; nunca inicia la conversación.'),
      pt('Protocolo HTTP', 'Método, dirección, headers y body; vuelve un código de estado.'),
      pt('Estados', '2xx éxito · 4xx error del cliente · 5xx error del servidor.'),
      pt('Sin memoria', 'Cada pedido es independiente del anterior: por eso hay sesiones.'),
    ],
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -6.5, 0, 0, 'cliente'),
        node('api', 'Servidor', 'cluster', 6.5, 0, 0, 'Node · Express'),
      ],
      routes: [
        {
          id: 'request', label: 'Pedido',
          hops: [
            hop('web', 'api', 'POST /api/orders · Content-Type + cookie · body JSON'),
            hop('api', 'web', '201 Created + JSON'),
          ],
        },
        { id: 'ok', label: '2xx', hops: [hop('web', 'api', 'GET /api/products'), hop('api', 'web', '200 OK: salió bien')] },
        { id: 'client', label: '4xx', hops: [hop('web', 'api', 'GET /api/products/999'), hop('api', 'web', '404 Not Found: no existe', 'coral')] },
        { id: 'server', label: '5xx', hops: [hop('web', 'api', 'Pedido válido'), hop('api', 'web', '500: falló el servidor', 'coral')] },
        {
          id: 'stateless', label: 'Sin memoria',
          hops: [
            hop('web', 'api', 'Pedido 1'), hop('api', 'web', 'Respuesta 1'),
            hop('web', 'api', 'Pedido 2: el servidor no recuerda el 1', 'coral'),
            hop('api', 'web', 'Por eso hace falta una sesión', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'Las cinco piezas',
      code: `POST /api/orders HTTP/1.1          ← método + dirección
Content-Type: application/json     ← headers
Cookie: pediloo.session=...

{ "coupon": "DESCUENTO10" }        ← body

HTTP/1.1 201 Created               ← código de estado`,
    },
  },
  {
    id: 'tres-capas',
    label: 'Tres capas',
    title: 'Tres capas, tres responsabilidades.',
    points: [
      pt('Presentación', 'Lo que el usuario ve y toca: React.'),
      pt('Lógica', 'Reglas del negocio, p. ej. ¿hay stock?: Express.'),
      pt('Datos', 'Guarda en forma permanente: SQLite.'),
      pt('Solo con la vecina', 'La presentación nunca toca la base directamente.'),
      pt('Cambiar una capa', 'No obliga a reescribir las otras.'),
    ],
    scene: {
      nodes: [
        node('pres', 'Presentación', 'browser', -7, 0, 0, 'React · navegador'),
        node('logic', 'Lógica', 'cluster', 0, 0, -3, 'Express · controllers + services'),
        node('data', 'Datos', 'db', 7, 0, 0, 'SQLite · database.db', 'yellow'),
      ],
      routes: [
        {
          id: 'layers', label: 'Capa por capa',
          hops: [
            hop('pres', 'logic', 'Presentación: el usuario confirma la compra'),
            hop('logic', 'data', 'Lógica: ¿hay stock suficiente? Sí → guardar', 'yellow'),
            hop('data', 'logic', 'Datos: queda guardado', 'yellow'),
            hop('logic', 'pres', 'La pantalla muestra el resultado'),
          ],
        },
        {
          id: 'never', label: 'Nunca',
          hops: [
            hop('pres', 'data', 'React directo a SQLite: nunca', 'coral'),
            hop('pres', 'logic', 'Siempre a través de la API'),
          ],
        },
        {
          id: 'swap', label: 'Cambiar la base',
          hops: [
            hop('pres', 'logic', 'La interfaz llama a la misma API'),
            hop('logic', 'data', 'Mañana otra base: solo cambia este tramo', 'yellow'),
            hop('data', 'logic', 'Mismos datos', 'yellow'),
            hop('logic', 'pres', 'Mismo JSON: React no se entera'),
          ],
        },
      ],
    },
  },
  {
    id: 'react-express',
    label: 'React + Express',
    title: 'Cada tecnología resuelve una capa.',
    points: [
      pt('React: la interfaz', 'La pantalla es función del estado; actualiza sin recargar.'),
      pt('Componentes', 'La tienda y el panel admin se arman con las mismas piezas.'),
      pt('Express: la API', 'Rutas, middleware y JSON, sin imponer estructura.'),
      pt('Datos, no pantallas', 'Cualquier cliente puede usar el backend.'),
      pt('Antes → ahora', 'Antes el servidor devolvía HTML (EJS); ahora JSON y React arma la pantalla.'),
    ],
    scene: {
      nodes: [
        node('html', 'Tienda EJS', 'browser', -6, 0, -5.5, 'antes: HTML del servidor'),
        node('spa', 'React', 'browser', -6, 0, 0, 'tienda + panel admin'),
        node('other', 'Otro cliente', 'box', -6, 0, 5.5, 'curl'),
        node('api', 'Express', 'cluster', 4, 0, 0, 'rutas · middleware · JSON'),
      ],
      routes: [
        {
          id: 'react', label: 'React',
          hops: [
            hop('spa', 'api', 'Cambia el carrito: pide los datos'),
            hop('api', 'spa', 'JSON → React redibuja solo esa parte'),
          ],
        },
        {
          id: 'express', label: 'Express',
          hops: [
            hop('spa', 'api', 'GET /api/products'), hop('api', 'spa', 'Responde JSON, no pantallas'),
            hop('other', 'api', 'El mismo endpoint desde curl'), hop('api', 'other', 'El mismo JSON: cualquier cliente'),
          ],
        },
        {
          id: 'before', label: 'Antes → ahora',
          hops: [
            hop('html', 'api', 'Antes: GET /products'), hop('api', 'html', 'HTML armado: se recarga la página entera', 'yellow'),
            hop('spa', 'api', 'Ahora: apiFetch(/api/products)'), hop('api', 'spa', 'JSON: el navegador arma la pantalla'),
          ],
        },
      ],
    },
    source: 'La tienda EJS anterior sigue en Web-1 como comparación',
  },
  {
    id: 'viaje',
    label: 'Cómo viaja un dato',
    title: 'Un clic recorre todo el sistema.',
    points: [
      pt('React no guarda', 'Su estado vive en memoria y se pierde al cerrar la pestaña.'),
      pt('apiFetch', 'POST /api/products con el producto en JSON y la cookie.'),
      pt('En el servidor', 'Middleware → router → controller valida → service hace el INSERT.'),
      pt('SQLite', 'Escribe en disco.'),
      pt('Vuelta', '201 + JSON: React guarda el resultado y redibuja.'),
    ],
    scene: {
      nodes: [
        node('react', 'React', 'browser', -9, 0, -5, 'clic · estado'),
        node('fetch', 'apiFetch', 'box', -3, 0, -5, 'arma el fetch'),
        node('mw', 'Middleware', 'box', 3, 0, -5, 'JSON · sesión · CORS'),
        node('router', 'Router', 'box', 9, 0, -5, 'elige controller'),
        node('ctrl', 'Controller', 'box', 9, 0, 5, 'valida'),
        node('svc', 'Service', 'cluster', 3, 0, 5, 'reglas + INSERT'),
        node('db', 'SQLite', 'db', -3, 0, 5, 'disco', 'yellow'),
      ],
      routes: [
        {
          id: 'save', label: 'Crear producto',
          hops: [
            hop('react', 'fetch', 'Clic del admin: la función llama a apiFetch'),
            hop('fetch', 'mw', 'HTTP: POST /api/products + JSON + cookie'),
            hop('mw', 'router', 'Middleware: JSON, sesión y CORS'),
            hop('router', 'ctrl', 'El router elige el controller'),
            hop('ctrl', 'svc', 'Datos válidos: llama al service'),
            hop('svc', 'db', 'Reglas OK → INSERT', 'yellow'),
            hop('db', 'svc', 'SQLite lo escribe en disco', 'yellow'),
            hop('svc', 'ctrl', 'Producto creado'),
            hop('ctrl', 'react', '201 + JSON → React actualiza su estado y redibuja'),
          ],
        },
        {
          id: 'copy', label: 'Copia vs. verdad',
          hops: [
            hop('react', 'fetch', 'Se cerró la pestaña: el estado de React se perdió', 'coral'),
            hop('fetch', 'mw', 'Al volver: GET /api/products'),
            hop('mw', 'router', 'next()'), hop('router', 'ctrl', 'getAll'), hop('ctrl', 'svc', 'Pide la lista'),
            hop('svc', 'db', 'SELECT', 'yellow'), hop('db', 'react', 'La base lo tenía: React solo guarda una copia', 'yellow'),
          ],
        },
      ],
    },
    code: {
      file: 'reactfinal/src/utils/api.ts',
      code: `const response = await fetch(\`\${API_BASE_URL}\${endpoint}\`, {
  ...options, headers, credentials: 'include',   // viaja la cookie
});`,
    },
    source: 'La base guarda de verdad; React guarda una copia para mostrar.',
  },
  {
    id: 'mvc',
    label: 'Capas (MVC)',
    title: 'Capas en lugar de un archivo gigante.',
    points: [
      pt('Monolito', 'Rutas, validación, SQL y respuestas juntos: un cambio toca todo.'),
      pt('Reutilizar', 'La API y la tienda EJS usan los mismos services.'),
      pt('Router y controller', 'El router elige; el controller lee, valida la forma y elige el status.'),
      pt('Service', 'Reglas de negocio + SQL; nunca ve req ni res.'),
      pt('MVC', 'Modelo = services + SQLite · Vista = React · Controlador = controllers.'),
    ],
    scene: {
      nodes: [
        node('web', 'React', 'browser', -9, 0, -0.5, 'vista'),
        node('mono', 'Monolito', 'box', -1, 0, -6.5, 'rutas · SQL · respuestas', 'coral'),
        node('router', 'Router', 'box', -3, 0, -0.5, 'elige controller'),
        node('ctrl', 'Controller', 'box', 3, 0, -0.5, 'lee · valida · status'),
        node('ejs', 'Tienda EJS', 'box', -3, 0, 5.5, 'controller anterior'),
        node('svc', 'Service', 'cluster', 3, 0, 5.5, 'reglas + SQL'),
        node('db', 'SQLite', 'db', 9, 0, 5.5, 'guarda', 'yellow'),
      ],
      routes: [
        {
          id: 'mono', label: 'Monolito',
          hops: [
            hop('web', 'mono', 'Todo en un archivo: funciona para una demo'),
            hop('mono', 'web', 'Cambiar una validación…', 'coral'),
            hop('web', 'mono', '…obliga a tocar rutas, SQL y respuestas', 'coral'),
          ],
        },
        {
          id: 'layers', label: 'Capas',
          hops: [
            hop('web', 'router', 'GET /api/products'), hop('router', 'ctrl', 'Elige getAll'),
            hop('ctrl', 'svc', 'Pide la lista (sin req ni res)'), hop('svc', 'db', 'SELECT', 'yellow'),
            hop('db', 'svc', 'Filas', 'yellow'), hop('svc', 'ctrl', 'Array de productos'), hop('ctrl', 'web', 'Elige el status: 200 + JSON'),
          ],
        },
        {
          id: 'reuse', label: 'Reutilización',
          hops: [
            hop('ejs', 'svc', 'La tienda EJS llama al mismo service'), hop('svc', 'db', 'Misma consulta, sin copiarla', 'yellow'),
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
    id: 'middleware',
    label: 'Middleware',
    title: 'Middleware: tareas comunes, en orden.',
    points: [
      pt('Qué es', 'Función (req, res, next) entre la petición y el controller.'),
      pt('next()', 'Pasa el control al siguiente eslabón.'),
      pt('No repetir', 'JSON, sesión, CORS y errores, una sola vez.'),
      pt('El orden es lógica', 'JSON después de las rutas → el body llega sin interpretar.'),
      pt('Sesión tarde', 'Después de los controllers → req.session no existe en login ni compra.'),
    ],
    scene: {
      nodes: [
        node('web', 'Petición', 'browser', -10, 0, 0),
        node('json', 'JSON', 'box', -6, 0, -3, 'express.json'),
        node('sess', 'Sesión', 'box', -2, 0, 2, 'cookie-session'),
        node('cors', 'CORS', 'box', 2, 0, -3, 'solo /api'),
        node('router', 'Router', 'box', 6, 0, 2),
        node('ctrl', 'Controller', 'cluster', 10, 0, -2),
        node('err', 'Errores', 'box', 0, 0, 8, 'responde JSON', 'coral'),
      ],
      routes: [
        {
          id: 'chain', label: 'Cadena',
          hops: [
            hop('web', 'json', 'Llega POST /api/products'), hop('json', 'sess', 'Body → req.body · next()'),
            hop('sess', 'cors', 'Cookie → req.session · next()'), hop('cors', 'router', 'Origen permitido · next()'),
            hop('router', 'ctrl', 'El controller ya tiene todo listo'),
          ],
        },
        {
          id: 'broken', label: 'JSON roto',
          hops: [
            hop('web', 'json', 'Body mal formado'), hop('json', 'err', 'Error de parseo → manejador', 'coral'),
            hop('err', 'web', '400 en JSON', 'coral'),
          ],
        },
        {
          id: 'late', label: 'Sesión tarde',
          hops: [
            hop('web', 'json', 'POST /api/auth/login'), hop('json', 'router', 'La sesión todavía no se registró', 'coral'),
            hop('router', 'ctrl', 'Login'), hop('ctrl', 'err', 'req.session no existe', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'Web-1/app.js',
      code: `app.use(express.json());
app.use(cookieSession({ name: 'pediloo.session', httpOnly: true }));
// la sesión se registra antes que las rutas
app.use('/api', cors({ origin: ..., credentials: true }), apiRouter);
// al final: manejador de errores → JSON (400 si el JSON viene roto)`,
    },
  },
  {
    id: 'validacion',
    label: 'Validación',
    title: 'Cuatro controles antes de guardar.',
    points: [
      pt('Navegador', 'Obligatorios y formato: respuesta rápida, pero se puede saltear.'),
      pt('Controller → 400', 'Forma y tipos: precio no negativo, categoría existente.'),
      pt('Service → 404 / 409', 'Reglas: email repetido, categoría en uso, stock.'),
      pt('SQLite', 'Consultas con ? y transacciones.'),
      pt('Los ?', 'Un texto malicioso se guarda como texto: no se ejecuta.'),
    ],
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -8, 0, -2, 'React · UX'),
        node('curl', 'curl', 'box', -8, 0, 5, 'saltea React', 'coral'),
        node('ctrl', 'Controller', 'box', -2.5, 0, -2.5, 'forma · 400'),
        node('svc', 'Service', 'cluster', 2.5, 0, 2.5, 'reglas · 404 / 409'),
        node('db', 'SQLite', 'db', 8, 0, 0, '? · transacción', 'yellow'),
      ],
      routes: [
        {
          id: 'ok', label: 'Cuatro controles',
          hops: [
            hop('web', 'ctrl', 'Navegador: campos completos → POST'), hop('ctrl', 'svc', 'Controller: forma y tipos OK'),
            hop('svc', 'db', 'Service: reglas OK → INSERT con ?', 'yellow'), hop('db', 'web', '201 Created'),
          ],
        },
        {
          id: 'skip', label: 'Saltear React',
          hops: [hop('curl', 'ctrl', 'Llama a la API sin pasar por React', 'coral'), hop('ctrl', 'curl', '400: el servidor valida igual')],
        },
        { id: 'shape', label: '400', hops: [hop('web', 'ctrl', 'price: -5'), hop('ctrl', 'web', '400: ni llega al service', 'coral')] },
        {
          id: 'rule', label: '409',
          hops: [hop('web', 'ctrl', 'Borrar una categoría en uso'), hop('ctrl', 'svc', 'Forma OK'), hop('svc', 'web', '409 Conflict', 'coral')],
        },
        {
          id: 'inject', label: 'Inyección',
          hops: [
            hop('web', 'ctrl', "title: '; DROP TABLE products; --"), hop('ctrl', 'svc', 'Es un texto válido'),
            hop('svc', 'db', 'Viaja como valor del ?, no como SQL', 'yellow'), hop('db', 'web', 'Se guarda como texto'),
          ],
        },
      ],
    },
    code: {
      file: 'ordersService.js',
      code: `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?
// los ? : los valores viajan aparte de la consulta`,
    },
  },
  {
    id: 'rest',
    label: 'REST',
    title: 'REST: recursos, verbos y estados.',
    points: [
      pt('Recurso', 'Cada cosa tiene su dirección: /api/products.'),
      pt('Verbo', 'GET lee · POST crea · PUT actualiza · DELETE elimina.'),
      pt('Estado', '201 creado · 400 inválido · 404 no existe · 409 una regla lo impide.'),
      pt('Idempotente', 'Repetir deja el mismo estado final: GET, PUT y DELETE; POST no.'),
      pt('Excepción', 'El PUT del carrito aplica un delta: repetirlo sigue sumando.'),
    ],
    scene: {
      nodes: [
        node('web', 'Cliente', 'browser', -6.5, 0, 0),
        node('api', 'API', 'cluster', 6.5, 0, 0, '/api/products'),
      ],
      routes: [
        {
          id: 'verbs', label: 'Verbos',
          hops: [
            hop('web', 'api', 'GET /api/products: lee'), hop('api', 'web', '200 OK'),
            hop('web', 'api', 'POST /api/orders: crea'), hop('api', 'web', '201 Created'),
            hop('web', 'api', 'PUT /api/products/:id: actualiza'), hop('api', 'web', '200 OK'),
            hop('web', 'api', 'DELETE /api/products/:id: elimina'), hop('api', 'web', '200 OK'),
          ],
        },
        {
          id: 'errors', label: 'Estados',
          hops: [
            hop('web', 'api', 'Precio inválido'), hop('api', 'web', '400 Bad Request: dato inválido', 'coral'),
            hop('web', 'api', 'Contraseña incorrecta'), hop('api', 'web', '401 Unauthorized: credenciales', 'coral'),
            hop('web', 'api', 'GET /api/products/999'), hop('api', 'web', '404 Not Found: no existe', 'coral'),
            hop('web', 'api', 'Comprar sin stock'), hop('api', 'web', '409 Conflict: una regla lo impide', 'coral'),
          ],
        },
        {
          id: 'idem', label: 'Idempotente',
          hops: [
            hop('web', 'api', 'DELETE /api/products/7'), hop('api', 'web', '200: eliminado'),
            hop('web', 'api', 'El mismo DELETE otra vez'), hop('api', 'web', 'Mismo estado final: sigue sin existir'),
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
    source: 'API de estilo REST con sesión basada en cookie: la sesión viaja firmada y el servidor no la guarda',
  },
  {
    id: 'acid',
    label: 'ACID',
    title: 'La compra se guarda completa o no se guarda.',
    points: [
      pt('Atomicidad', 'Todo o nada: si una línea no tiene stock, se revierte todo.'),
      pt('Consistencia', 'El stock se descuenta con condición: nunca queda negativo.'),
      pt('Aislamiento', 'Dos compras no se pisan: la segunda ve stock 0 y falla.'),
      pt('Durabilidad', 'Tras el COMMIT queda escrito en el archivo.'),
      pt('Carrito después', 'Se vacía tras el COMMIT: si falla, el usuario lo conserva.'),
    ],
    scene: {
      nodes: [
        node('a', 'Cliente A', 'browser', -7, 0, -3.5, 'carrito'),
        node('b', 'Cliente B', 'browser', -7, 0, 3.5, 'carrito'),
        node('svc', 'ordersService', 'cluster', 0, 0, 0, 'transacción'),
        node('db', 'SQLite', 'db', 7, 0, 0, 'orden · líneas · stock', 'yellow'),
      ],
      routes: [
        {
          id: 'ok', label: 'Compra',
          hops: [
            hop('a', 'svc', 'Confirmar compra'),
            hop('svc', 'db', 'BEGIN → crear la orden → descontar stock por línea', 'yellow'),
            hop('db', 'svc', 'COMMIT: queda escrito en disco', 'yellow'),
            hop('svc', 'a', 'Recién ahora se vacía el carrito'),
          ],
        },
        {
          id: 'fail', label: 'Sin stock',
          hops: [
            hop('a', 'svc', 'Confirmar compra'), hop('svc', 'db', 'UPDATE … WHERE stock >= ?', 'yellow'),
            hop('db', 'svc', 'Una línea sin stock: 0 filas', 'coral'), hop('svc', 'a', '409 → ROLLBACK: no queda nada, el carrito sigue', 'coral'),
          ],
        },
        {
          id: 'race', label: 'Última unidad',
          hops: [
            hop('a', 'svc', 'A compra la última unidad'), hop('svc', 'db', 'Stock 1 → 0 · COMMIT', 'yellow'),
            hop('b', 'svc', 'B compra la misma'), hop('svc', 'db', 'Ve stock 0: no afecta filas', 'coral'), hop('svc', 'b', '409: B conserva su carrito', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'ordersService.js',
      code: `UPDATE products SET stock = stock - ?
WHERE id = ? AND stock >= ?
// verificar y descontar ocurren en la misma instrucción`,
    },
  },
  {
    id: 'sesion',
    label: 'Sesión y CORS',
    title: 'Cómo sabe el servidor quién es el usuario.',
    points: [
      pt('Login', 'scrypt + sal aleatoria; si coincide, userId en la sesión; si no, 401.'),
      pt('Cookie firmada', 'Firmada, no cifrada: no se puede alterar, sí leer.'),
      pt('httpOnly', 'El JavaScript de la página no la lee.'),
      pt('Sin precios', 'Guarda userId y carrito; precio y stock se releen de SQLite.'),
      pt('CORS', 'Dos orígenes con credentials; es política del navegador y no autentica.'),
    ],
    scene: {
      nodes: [
        node('web', 'Navegador', 'browser', -6.5, 0, -5.5, 'cookie firmada'),
        node('evil', 'Otro origen', 'browser', -6.5, 0, 0, 'no permitido', 'coral'),
        node('curl', 'curl', 'box', -6.5, 0, 5.5, 'ignora CORS', 'coral'),
        node('api', 'Express', 'cluster', 0.5, 0, 0, 'cookie-session · cors'),
        node('db', 'SQLite', 'db', 7, 0, 0, 'usuarios · precio · stock', 'yellow'),
      ],
      routes: [
        {
          id: 'login', label: 'Login',
          hops: [
            hop('web', 'api', 'POST /api/auth/login'), hop('api', 'db', 'Busca el usuario: scrypt + sal', 'yellow'),
            hop('db', 'api', 'Coincide (si no, 401)', 'yellow'), hop('api', 'web', 'userId en la sesión → cookie firmada, httpOnly'),
          ],
        },
        {
          id: 'cookie', label: 'Cookie',
          hops: [
            hop('web', 'api', 'Cada petición lleva la cookie: userId + carrito'), hop('api', 'db', 'Relee precio y stock', 'yellow'),
            hop('db', 'api', 'Valores actuales', 'yellow'), hop('api', 'web', 'Nadie cambia un precio editando la cookie'),
          ],
        },
        {
          id: 'cors', label: 'CORS',
          hops: [
            hop('web', 'api', 'Origen permitido + credentials'), hop('api', 'web', 'El navegador deja leer la respuesta'),
            hop('evil', 'api', 'Origen no listado', 'coral'), hop('api', 'evil', 'El navegador bloquea la lectura', 'coral'),
            hop('curl', 'api', 'curl ignora CORS', 'coral'), hop('api', 'curl', 'Recibe respuesta: CORS no autentica', 'coral'),
          ],
        },
      ],
    },
    code: {
      file: 'Web-1/app.js (simplificado)',
      code: `app.use(cookieSession({ name: 'pediloo.session', httpOnly: true, sameSite, secure }));

app.use('/api', cors({
  origin: ['http://localhost:5173', 'https://pediloo-front.vercel.app'],
  credentials: true,
}), apiRouter);`,
    },
    source: 'El servidor vuelve a leer precio y stock de SQLite en cada compra',
  },
  {
    id: 'limites',
    label: 'Limitaciones',
    title: 'Lo que falta, dicho con honestidad.',
    points: [
      pt('Falta autorización', 'Las rutas no exigen login ni rol admin → middleware por rol.'),
      pt('SQLite serverless', 'En Vercel, /tmp distinto por instancia → base compartida (Postgres, Turso).'),
      pt('Categoría como texto', 'Sin clave foránea: la integridad depende del código → FK a categories.'),
      pt('PUT del carrito', 'Aplica un delta y repetirlo suma → enviar la cantidad final.'),
    ],
    scene: {
      nodes: [
        node('web', 'Cualquiera', 'browser', -8.5, 0, 0, 'conoce la URL'),
        node('ia', 'Instancia A', 'cluster', -1, 0, -4.5, 'Vercel'),
        node('ib', 'Instancia B', 'cluster', -1, 0, 4.5, 'Vercel'),
        node('ta', '/tmp A', 'db', 6.5, 0, -4.5, 'SQLite efímero', 'coral'),
        node('tb', '/tmp B', 'db', 6.5, 0, 4.5, 'SQLite efímero', 'coral'),
      ],
      routes: [
        {
          id: 'authz', label: 'Autorización',
          hops: [
            hop('web', 'ia', 'GET /api/users sin sesión', 'coral'), hop('ia', 'ta', 'Ninguna ruta exige rol', 'coral'),
            hop('ta', 'web', '200 con los usuarios: conocer la URL alcanza', 'coral'),
          ],
        },
        {
          id: 'serverless', label: 'Serverless',
          hops: [
            hop('web', 'ia', 'POST: crear producto'), hop('ia', 'ta', 'Se guarda en /tmp de A', 'yellow'),
            hop('web', 'ib', 'GET: atiende la otra instancia'), hop('ib', 'tb', 'Lee su propio /tmp', 'coral'),
            hop('tb', 'web', 'El producto no está', 'coral'),
          ],
        },
        {
          id: 'fk', label: 'Categoría texto',
          hops: [
            hop('web', 'ia', 'Crear producto con categoría'), hop('ia', 'ta', 'category se guarda como texto, sin FK', 'yellow'),
            hop('ta', 'web', 'La base no controla que exista: lo hace el código', 'coral'),
          ],
        },
        {
          id: 'cart', label: 'PUT carrito',
          hops: [
            hop('web', 'ia', 'PUT carrito · delta +1'), hop('ia', 'web', 'Cantidad 1'),
            hop('web', 'ia', 'Mismo PUT otra vez'), hop('ia', 'web', 'Cantidad 2', 'coral'),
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
    source: 'Hay autenticación; falta autorización.',
  },
  {
    id: 'cierre',
    label: 'Cierre',
    title: '¿Preguntas?',
    subtitle: 'React representa, Express valida, SQLite persiste · Capas · Middleware · REST · ACID',
    points: [],
    scene: threeBoxes,
  },
]
