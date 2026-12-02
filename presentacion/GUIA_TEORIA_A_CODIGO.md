# Teoría → código: guía de estudio y correcciones de la presentación

Verificada contra `reactfinal` y `Web-1` el 30/11/2026. Donde otra guía contradiga a esta, abrí el código citado.

Rutas: `front:` = `reactfinal/src`, `back:` = `Web-1`.

## Parte 1. Qué corregir antes de exponer

### 1.1 Errores en las diapositivas

| # | Dice | Realidad | Decir en su lugar |
|---|---|---|---|
| 6 (REST) | "`cookie-session` conserva el **identificador** y el carrito" | No hay identificador ni almacén en el servidor. `cookie-session` guarda **todo** (`userId`, `cart`) dentro de la cookie, en el navegador (`back: app.js:35-42`). | "La sesión viaja completa en una cookie firmada. El servidor no guarda sesiones." |
| 9 (Seguridad) | "`cookie-session` + `httpOnly`" | Correcto pero incompleto. La cookie está **firmada, no cifrada**: se decodifica en base64. `httpOnly` impide leerla desde JavaScript, no desde las herramientas del navegador. | "La firma impide alterarla; no la hace secreta. Por eso no guarda precios ni contraseñas." |
| 4 (Puente ida) | `api.ts:43-49` | El `fetch` está en `front: utils/api.ts:45-51`; `apiFetch` ocupa `35-61`. | Actualizar la cita. |
| 4 (Puente ida) | `API_BASE_URL + endpoint` sin más | En producción es `/api` fijo; `VITE_API_URL` solo cuenta en desarrollo (`api.ts:1-3`). En Vercel, `reactfinal/vercel.json` reenvía `/api/*` a la API. | "En local apunta a `:3000`; en producción uso mismo origen y Vercel reescribe." |
| 1 y 2 | citas `api.ts:33-58`, `app.js:67-78` | Corridas: `api.ts:35-61`, CORS en `app.js:65-76`. | Actualizar la cita. |

### 1.2 Errores en las guías anteriores

- "Pediloo usa estado de sesión **en servidor**" / "es stateful" (MEGA guía, sección T6, tabla de ajustes y pregunta 23): **falso**. El estado de sesión lo transporta el cliente en cada request. Esto en realidad **acerca** la API a la restricción stateless de REST.
- "`fetch(VITE_API_URL + "/api" + endpoint)`" (MEGA guía): la variable ya incluye `/api` y en producción se ignora.
- "La sesión guarda solo identificador y cantidad": vale para cada línea del **carrito** (`productId`, `quantity`); la sesión además guarda `userId`.

### 1.3 Preguntas que te pueden dejar sin respuesta (fallas reales)

Comprobadas corriendo la API sobre una base temporal.

| Falla | Dónde | Respuesta preparada |
|---|---|---|
| Guardar un producto con imagen grande devuelve **413**. | La "subida" convierte el archivo a data URL (`api.ts:6-19`, no hay endpoint `/upload`) y `express.json()` admite 100 kB por defecto (`app.js:34`). | "Es una limitación: la solución es subir el archivo a un almacenamiento y guardar la URL." |
| `PUT /api/cart/items/:id` con `delta: 999` responde **200** aunque haya 50 en stock. | `cartService.js:97-102` compara la cantidad actual, no la resultante. | "El carrito lo permite, pero la compra lo rechaza con 409. El arreglo es comparar `quantity + delta`." |
| `GET /api/users` responde **200 sin login**. | `api.router.js` no tiene middleware. | "Hay autenticación, falta autorización." |
| El pedido acepta `userId` desde el body si no hay sesión. | `ordersApiController.js:8` | "Debería salir solo de la sesión." |
| Si falla un borrado, la fila igual desaparece. | `front: ProductsList.tsx:140-149` (`catch` también filtra). | "La UI miente: el `catch` debería avisar y no tocar el estado." |
| El comentario del `Dialog` promete atrapar el foco; solo lo enfoca. | `front: components/molecules/Dialog/Dialog.tsx` | "Hay foco inicial y Escape; no hay focus trap." |
| El secreto de sesión tiene un valor de respaldo y el admin semilla una contraseña fija en el código. | `app.js:37`, `db/bootstrap.js` | "Solo sirve para demo; en producción van en variables de entorno." |

## Parte 2. Teoría aplicada, tema por tema

La presentación resume T1, T2, T3, T5 y T7 en **una** diapositiva y no muestra T4. Estos son los temas a sumar.

### T1. React, JSX y herramientas
- **Concepto:** UI declarativa; JSX se compila a llamadas que crean elementos; React compara árboles y toca solo lo que cambió.
- **Código:** `front: main.tsx` monta `<App />` con `createRoot` dentro de `StrictMode`.
- **Build:** `npm run dev` sirve con recarga; `npm run build` hace `tsc -b && vite build`.
- **Extra:** `lazy` + `Suspense` parten el bundle por página (`App.tsx:55-66`, `1901`).
- **Pregunta:** ¿por qué un efecto corre dos veces en desarrollo? Por `StrictMode`.

### T2. Componentes, props, listas, Atomic Design
- **Props y composición:** `Card.tsx:22-45` recibe `variant`, `noPadding`, `interactive`, `children` y `...rest`. Valores por defecto en la desestructuración. Las props no se mutan.
- **Atomic Design:** `components/atoms`, `molecules`, `organisms`, `pages`; los layouts (`Layout`, `AdminLayout`) hacen de templates. Excepción honesta: varias páginas de la tienda viven dentro de `App.tsx`.
- **Listas y `key`:** `ProductsList.tsx:240` usa `product.id`. `Dialog` usa el índice porque sus acciones son fijas.
- **Pureza:** `ProductsList.tsx:152-162` deriva `filteredProducts` en el render, sin guardarlo en estado.
- **Condicionales:** `Dialog` retorna `null` si está cerrado; `&&` para el chip "Stock Bajo".

### T3. Estado, eventos y formularios
- **Estado:** `ProductsList.tsx:90-93` (`products`, `loading`, `searchTerm`, `isSearchFocused`).
- **Actualización funcional e inmutable:** `setProducts(prev => prev.filter(...))` (línea 144); `setStock(prev => Math.max(0, prev + amount))` en `ProductView`.
- **Eventos:** se pasa la función (`onSubmit={handleSave}`), no se la invoca. `preventDefault` evita la recarga.
- **Formulario controlado:** `ProductView.tsx:287-433`, `value` + `onChange`.
- **Estado inicial perezoso:** `useStoredDiscount` lee `localStorage` solo al montar (`App.tsx:83-100`).
- **Validación en capas:** HTML (`required`) → handler → `productsApiController.js:4-38` → servicio.

### T4. Estilos
- **Usado:** CSS nativo, un archivo por componente, variables en `index.css`, tema con `data-theme`, Flexbox, Grid, media queries.
- **Estilos inline:** puntuales, p. ej. la fila del filtro en `ProductsList.tsx:196`.
- **No usado:** CSS Modules ni Sass. Un `.css` importado sigue siendo **global**.
- **Librerías de movimiento:** `framer-motion` (`PageWrapper` en `App.tsx`) y `gsap`.
- **Imágenes:** `utils/images.ts` cambia assets locales a AVIF con ancho.
- **Pregunta:** ¿CSS Modules o Vanilla? Modules renombra clases y evita choques; acá se confía en nombres específicos.

### T5. Hooks

| Hook | Ejemplo | Por qué ahí |
|---|---|---|
| `useState` | `ProductsList.tsx:90-93` | Cambia lo visible. |
| `useEffect` con `[]` | `ProductsList.tsx:102-127` | Carga inicial; maneja `loading` y error con `try/finally`. |
| `useEffect` con `[id]` | `App.tsx:873-894` | Recarga al cambiar de producto. |
| Cleanup (debounce) | `App.tsx:205-221` | Busca 1 s después de dejar de escribir; `clearTimeout` cancela el anterior. **Mejor ejemplo para mostrar.** |
| Cleanup (listener) | `Dialog.tsx`, tecla Escape | Quita el listener al cerrar. |
| `useContext` | `AppStateContext`, `App.tsx:68-81` y `135-155`; Dialog y Snackbar | Evita prop drilling de carrito, usuario y avisos. |
| `useRef` | `prevTotalItemsRef` y `searchInputRef` (`App.tsx:185-203`); `OrdersKanban.tsx:18` | Valor previo y foco, sin re-render. |
| `useMemo` | `Finances.tsx:387-396`; `OrdersKanban.tsx:41-42` | Cachea cálculos y mapas de búsqueda. |
| `useCallback` | `refresh` (`App.tsx:141`) | Referencia estable para la dependencia del efecto. |
| `useSyncExternalStore` | `useTheme.ts` | Tema que vive fuera de React. |
| Custom hooks | `useAppState`, `useStoredDiscount`, `useTheme`, `useRipple` (Button, Chip, IconButton) | Reutilizan lógica, no comparten estado por sí solos. |
| `useReducer` | **No usado** | Convendría si el formulario de `ProductView` sumara transiciones relacionadas. |

- **Límite conocido:** los efectos de carga por `id` no cancelan la petición anterior; una respuesta lenta podría pisar a la nueva (`AbortController` lo resuelve).

### T6. Peticiones y REST
- **Helper:** `api.ts:35-61`: arma URL, pone `Content-Type`, envía cookie, parsea y convierte `!response.ok` en excepción (`fetch` no rechaza un 404).
- **Detalle:** parsea JSON **antes** de mirar `ok`; si el servidor devolviera HTML, el error sería de sintaxis.
- **Paralelo:** `Promise.all` pide carrito y usuario juntos (`App.tsx:141-148`).
- **Verbos:** `GET` lee, `POST` crea (201), `PUT` actualiza, `DELETE` borra. `PUT /products/:id` exige `title`, `price` y `category`. El `PUT` del carrito usa `delta`, así que **no es idempotente**.
- **Status:** 200, 201, 204 (logout), 400, 401 (login), 404, 409, 413, 500.
- **Backend:** router → controller → service → SQLite, con consultas `?` parametrizadas.
- **CORS:** lista de orígenes y `credentials: true` (`app.js:65-76`). CORS no es autorización.
- **Contraseñas:** sal + `scrypt` + `timingSafeEqual` (`usersService.js:30-40`).
- **Transacción:** `ordersService.js:40-91`; `UPDATE ... WHERE stock >= ?` dentro de `db.transaction`.
- **Estado derivado:** `status` no es columna; sale del stock (0, ≤12, resto) en `productsService.js:5-9`. El `normalizeStatus` del front es hoy redundante.

### T7. Routing
- **API usada:** `BrowserRouter` / `Routes` / `Route`. La teoría muestra `createBrowserRouter` + `Outlet`; acá **no** se usan.
- **Dos layouts:** `/admin/*` y `/*` (`App.tsx:1927-1944`), cada uno con sus rutas anidadas (`571-585`, `1902-1917`).
- **Dinámicas:** `/products/:id` + `useParams`. El mismo `ProductView` crea o edita según exista `id`.
- **Query string:** `useSearchParams` para `?filter=low-stock`.
- **Navegación:** `Link`, `NavLink`, `Navigate` (redirección), `useNavigate` (tras guardar), `useLocation`.
- **404:** ruta `*` → `NotFound`. En hosting, `vercel.json` sirve `index.html` para recargas directas.
- **Falta:** guard de rutas `/admin`.

## Parte 3. Presentación mejorada

El diseño actual apunta a 6-7 minutos. Sumar cuatro diapositivas agrega unos 3; confirmá el tiempo disponible.

| Nueva | Después de | Idea única | Código a mostrar |
|---|---|---|---|
| Componentes y Atomic Design | 3 | Props entran, JSX sale | `Card.tsx:22-45` |
| Hooks en acción | la anterior | El cleanup cancela lo viejo | `App.tsx:205-221` |
| Rutas | la anterior | La URL elige la vista | `App.tsx:1902-1917` |
| Estilos | la anterior | CSS global con tokens, y por qué no Modules | `index.css` |

Si no hay tiempo: reemplazar la tabla de conceptos de la diapositiva 3 por el debounce, y dejar el resto para preguntas.

## Parte 4. Autoevaluación

Respondé sin mirar. Si trabás, volvé al tema.

1. ¿Qué diferencia hay entre props y estado?
2. ¿Por qué `filteredProducts` no es un `useState`?
3. ¿Qué pasa si saco el `clearTimeout` del buscador?
4. ¿Qué diferencia hay entre `useRef` y `useState`?
5. ¿Por qué `apiFetch` revisa `response.ok`?
6. ¿Qué diferencia hay entre 400, 401 y 409?
7. ¿Qué se revierte si falla la segunda línea de un pedido?
8. ¿Dónde vive el carrito?

### Tu respuesta de 20 segundos: la sesión

_Pendiente:_ explicá con tus palabras dónde se guarda la sesión de Pediloo, qué protege la firma, qué protege `httpOnly` y por qué el carrito no guarda precios.
