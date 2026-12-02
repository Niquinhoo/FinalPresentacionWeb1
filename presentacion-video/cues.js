window.CUES = [
 {
  "t": 0.6,
  "chapter": "Inicio",
  "title": "Pediloo",
  "note": "Presentarte. Anticipar que vas a seguir un dato desde la pantalla hasta la base."
 },
 {
  "t": 2.2,
  "chapter": "Agenda",
  "title": "Mapa de la exposición",
  "note": "Recorrer el mapa: contexto, arquitectura, teoría aplicada, compra, límites y demo."
 },
 {
  "t": 3.8,
  "chapter": "Contexto",
  "title": "Qué problema resuelve",
  "note": "Un e-commerce gastronómico con tienda y panel de administración."
 },
 {
  "t": 4.6,
  "chapter": "Contexto",
  "title": "Tienda",
  "note": "El cliente navega y compra."
 },
 {
  "t": 5.4,
  "chapter": "Contexto",
  "title": "Administración",
  "note": "El negocio gestiona sin tocar la base."
 },
 {
  "t": 6.2,
  "chapter": "Contexto",
  "title": "Dos proyectos",
  "note": "Frontend y backend son procesos separados."
 },
 {
  "t": 7.8,
  "chapter": "Arquitectura",
  "title": "El recorrido de un dato",
  "note": "Se comunican solo por HTTP."
 },
 {
  "t": 8.6,
  "chapter": "Arquitectura",
  "title": "React",
  "note": "React nunca abre la base."
 },
 {
  "t": 9.4,
  "chapter": "Arquitectura",
  "title": "HTTP + JSON",
  "note": "Esta es la frontera entre los dos procesos."
 },
 {
  "t": 10.2,
  "chapter": "Arquitectura",
  "title": "Express",
  "note": "Valida todo lo que entra."
 },
 {
  "t": 11,
  "chapter": "Arquitectura",
  "title": "Services",
  "note": "Acá vive la lógica de negocio."
 },
 {
  "t": 11.8,
  "chapter": "Arquitectura",
  "title": "SQLite",
  "note": "Fuente de verdad de los datos del negocio."
 },
 {
  "t": 14,
  "chapter": "T1 · React",
  "title": "Un punto de montaje",
  "note": "UI declarativa: describo la pantalla para cada estado."
 },
 {
  "t": 14.8,
  "chapter": "T1 · React",
  "title": "createRoot",
  "note": "JSX se compila a llamadas que crean elementos."
 },
 {
  "t": 15.6,
  "chapter": "T1 · React",
  "title": "StrictMode",
  "note": "Por eso un efecto puede correr dos veces en desarrollo."
 },
 {
  "t": 16.4,
  "chapter": "T1 · React",
  "title": "Vite",
  "note": "npm run build valida tipos y después empaqueta."
 },
 {
  "t": 18.6,
  "chapter": "T2 · Componentes",
  "title": "Props entran, JSX sale",
  "note": "Composición y Atomic Design."
 },
 {
  "t": 19.4,
  "chapter": "T2 · Componentes",
  "title": "Props con valor por defecto",
  "note": "Las props son de solo lectura."
 },
 {
  "t": 20.2,
  "chapter": "T2 · Componentes",
  "title": "children",
  "note": "Composición en vez de herencia."
 },
 {
  "t": 21,
  "chapter": "T2 · Componentes",
  "title": "Atomic Design",
  "note": "Los layouts hacen de templates. Varias páginas de la tienda siguen dentro de App.tsx."
 },
 {
  "t": 23.2,
  "chapter": "T3 · Estado",
  "title": "Estado mínimo, resto derivado",
  "note": "Un evento cambia estado; React vuelve a renderizar."
 },
 {
  "t": 24,
  "chapter": "T3 · Estado",
  "title": "searchTerm es estado",
  "note": "El input es controlado: value viene del estado."
 },
 {
  "t": 24.8,
  "chapter": "T3 · Estado",
  "title": "La lista filtrada no",
  "note": "Guardarla duplicaría información y podría desincronizarse."
 },
 {
  "t": 25.6,
  "chapter": "T3 · Estado",
  "title": "key={product.id}",
  "note": "El índice fallaría al borrar o filtrar."
 },
 {
  "t": 27.8,
  "chapter": "T4 · Estilos",
  "title": "CSS con tokens",
  "note": "CSS nativo, un archivo por componente."
 },
 {
  "t": 28.6,
  "chapter": "T4 · Estilos",
  "title": "Variables",
  "note": "El tema oscuro redefine las mismas variables con data-theme."
 },
 {
  "t": 29.4,
  "chapter": "T4 · Estilos",
  "title": "Flexbox, Grid, media queries",
  "note": "Hover y foco se resuelven en CSS, sin estado."
 },
 {
  "t": 30.2,
  "chapter": "T4 · Estilos",
  "title": "Sin Modules ni Sass",
  "note": "Las colisiones se evitan con nombres específicos."
 },
 {
  "t": 32.4,
  "chapter": "T5 · useEffect",
  "title": "Buscar sin saturar la API",
  "note": "Efecto, dependencia y limpieza en un solo lugar."
 },
 {
  "t": 33.2,
  "chapter": "T5 · useEffect",
  "title": "[trimmedQuery]",
  "note": "Sin dependencias correctas habría loops o datos viejos."
 },
 {
  "t": 34,
  "chapter": "T5 · useEffect",
  "title": "setTimeout",
  "note": "Es un debounce."
 },
 {
  "t": 34.8,
  "chapter": "T5 · useEffect",
  "title": "clearTimeout",
  "note": "No aborta un fetch ya enviado; para eso haría falta AbortController."
 },
 {
  "t": 37,
  "chapter": "T5 · Hooks",
  "title": "Compartir sin prop drilling",
  "note": "useCallback, Promise.all y Context."
 },
 {
  "t": 37.8,
  "chapter": "T5 · Hooks",
  "title": "useContext",
  "note": "AppStateContext lo consume useAppState, un hook propio."
 },
 {
  "t": 38.6,
  "chapter": "T5 · Hooks",
  "title": "useRef y useMemo",
  "note": "Ejemplos: foco del buscador y estadísticas en Finances."
 },
 {
  "t": 39.4,
  "chapter": "T5 · Hooks",
  "title": "useReducer",
  "note": "Convendría si hubiera muchas transiciones relacionadas."
 },
 {
  "t": 41.6,
  "chapter": "T7 · Routing",
  "title": "La URL elige la vista",
  "note": "BrowserRouter, Routes y Route."
 },
 {
  "t": 42.4,
  "chapter": "T7 · Routing",
  "title": "products/:id",
  "note": "ProductView crea o edita según exista id."
 },
 {
  "t": 43.2,
  "chapter": "T7 · Routing",
  "title": "path=\"*\"",
  "note": "vercel.json sirve index.html para las recargas directas."
 },
 {
  "t": 44,
  "chapter": "T7 · Routing",
  "title": "Sin Outlet ni guard",
  "note": "La teoría muestra createBrowserRouter; acá se usa la API declarativa. /admin no está protegido."
 },
 {
  "t": 46.2,
  "chapter": "T6 · Peticiones",
  "title": "Un solo helper HTTP",
  "note": "apiFetch transforma una intención en una request."
 },
 {
  "t": 47,
  "chapter": "T6 · Peticiones",
  "title": "credentials: 'include'",
  "note": "React no necesita leerla."
 },
 {
  "t": 47.8,
  "chapter": "T6 · Peticiones",
  "title": "response.ok",
  "note": "El helper convierte el error HTTP en excepción."
 },
 {
  "t": 48.6,
  "chapter": "T6 · Peticiones",
  "title": "URL base",
  "note": "En Vercel un rewrite reenvía /api al backend."
 },
 {
  "t": 50.8,
  "chapter": "API REST",
  "title": "Método y URI son el contrato",
  "note": "Router, controller, service."
 },
 {
  "t": 51.6,
  "chapter": "API REST",
  "title": "Verbos",
  "note": "El recurso está en la URI y la intención en el método."
 },
 {
  "t": 52.4,
  "chapter": "API REST",
  "title": "Status",
  "note": "400 dato inválido, 401 login incorrecto, 409 conflicto."
 },
 {
  "t": 53.2,
  "chapter": "API REST",
  "title": "Doble validación",
  "note": "Cualquiera puede llamar la API sin React."
 },
 {
  "t": 55.4,
  "chapter": "Compra",
  "title": "Todo o nada",
  "note": "Transacción con descuento de stock condicionado."
 },
 {
  "t": 56.2,
  "chapter": "Compra",
  "title": "stock >= ?",
  "note": "Evita la carrera entre leer y escribir."
 },
 {
  "t": 57,
  "chapter": "Compra",
  "title": "throw 409",
  "note": "No queda un pedido a medias."
 },
 {
  "t": 57.8,
  "chapter": "Compra",
  "title": "Precio desde la base",
  "note": "El cliente no decide cuánto paga."
 },
 {
  "t": 60,
  "chapter": "Sesión",
  "title": "La sesión viaja en la cookie",
  "note": "cookie-session no guarda nada en el servidor."
 },
 {
  "t": 60.8,
  "chapter": "Sesión",
  "title": "userId y carrito",
  "note": "No es un identificador: es el contenido completo."
 },
 {
  "t": 61.6,
  "chapter": "Sesión",
  "title": "Firmada",
  "note": "Pero no está cifrada: se decodifica en base64."
 },
 {
  "t": 62.4,
  "chapter": "Sesión",
  "title": "httpOnly",
  "note": "El usuario sí puede verla en las herramientas del navegador."
 },
 {
  "t": 64.6,
  "chapter": "Infraestructura",
  "title": "SQLite en serverless",
  "note": "Cada instancia puede tener su propia base."
 },
 {
  "t": 65.4,
  "chapter": "Infraestructura",
  "title": "Local",
  "note": "Un POST y el GET siguiente ven lo mismo."
 },
 {
  "t": 66.2,
  "chapter": "Infraestructura",
  "title": "Vercel",
  "note": "Otra instancia puede no ver el dato."
 },
 {
  "t": 67,
  "chapter": "Infraestructura",
  "title": "Salida",
  "note": "No es lentitud de SQLite."
 },
 {
  "t": 68.6,
  "chapter": "Seguridad",
  "title": "Resuelto y pendiente",
  "note": "Hay autenticación; falta autorización."
 },
 {
  "t": 69.4,
  "chapter": "Seguridad",
  "title": "Contraseñas",
  "note": "La respuesta pública omite el hash."
 },
 {
  "t": 70.2,
  "chapter": "Seguridad",
  "title": "Sin permisos",
  "note": "Faltan guards de sesión y rol."
 },
 {
  "t": 71,
  "chapter": "Seguridad",
  "title": "Imágenes grandes",
  "note": "La imagen viaja como data URL y supera el límite de express.json."
 },
 {
  "t": 71.8,
  "chapter": "Seguridad",
  "title": "Carrito",
  "note": "La compra igual lo rechaza con 409."
 },
 {
  "t": 73.4,
  "chapter": "Demo",
  "title": "Una operación, todo el sistema",
  "note": "Crear, comprar y releer."
 },
 {
  "t": 74.2,
  "chapter": "Demo",
  "title": "Crear",
  "note": "POST 201."
 },
 {
  "t": 75,
  "chapter": "Demo",
  "title": "Agregar",
  "note": "El stock todavía no baja."
 },
 {
  "t": 75.8,
  "chapter": "Demo",
  "title": "Exceder",
  "note": "El conflicto es con el estado actual."
 },
 {
  "t": 76.6,
  "chapter": "Demo",
  "title": "Comprar",
  "note": "Transacción."
 },
 {
  "t": 77.4,
  "chapter": "Demo",
  "title": "Releer",
  "note": "Persistencia comprobada."
 },
 {
  "t": 79,
  "chapter": "Cierre",
  "title": "Conclusiones",
  "note": "React representa. Express valida. SQLite persiste."
 },
 {
  "t": 79.8,
  "chapter": "Cierre",
  "title": "Aprendido",
  "note": "Nombrar el concepto que más te sirvió."
 },
 {
  "t": 80.6,
  "chapter": "Cierre",
  "title": "Próximo paso",
  "note": "Cerrar con lo que harías antes de producción."
 },
 {
  "t": 82.2,
  "chapter": "Preguntas",
  "title": "¿Preguntas?",
  "note": "Volver al mapa. Para responder, saltar al tema con el menú (tecla M)."
 }
]
