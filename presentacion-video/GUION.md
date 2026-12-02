# Guion por paradas

1. **Inicio · Pediloo**: Presentarte. Anticipar que vas a seguir un dato desde la pantalla hasta la base.
2. **Agenda · Mapa de la exposición**: Recorrer el mapa: contexto, arquitectura, teoría aplicada, compra, límites y demo.
3. **Contexto · Qué problema resuelve**: Un e-commerce gastronómico con tienda y panel de administración.
4. **Contexto · Tienda**: El cliente navega y compra.
5. **Contexto · Administración**: El negocio gestiona sin tocar la base.
6. **Contexto · Dos proyectos**: Frontend y backend son procesos separados.
7. **Arquitectura · El recorrido de un dato**: Se comunican solo por HTTP.
8. **Arquitectura · React**: React nunca abre la base.
9. **Arquitectura · HTTP + JSON**: Esta es la frontera entre los dos procesos.
10. **Arquitectura · Express**: Valida todo lo que entra.
11. **Arquitectura · Services**: Acá vive la lógica de negocio.
12. **Arquitectura · SQLite**: Fuente de verdad de los datos del negocio.
13. **T1 · React · Un punto de montaje**: UI declarativa: describo la pantalla para cada estado.
14. **T1 · React · createRoot**: JSX se compila a llamadas que crean elementos.
15. **T1 · React · StrictMode**: Por eso un efecto puede correr dos veces en desarrollo.
16. **T1 · React · Vite**: npm run build valida tipos y después empaqueta.
17. **T2 · Componentes · Props entran, JSX sale**: Composición y Atomic Design.
18. **T2 · Componentes · Props con valor por defecto**: Las props son de solo lectura.
19. **T2 · Componentes · children**: Composición en vez de herencia.
20. **T2 · Componentes · Atomic Design**: Los layouts hacen de templates. Varias páginas de la tienda siguen dentro de App.tsx.
21. **T3 · Estado · Estado mínimo, resto derivado**: Un evento cambia estado; React vuelve a renderizar.
22. **T3 · Estado · searchTerm es estado**: El input es controlado: value viene del estado.
23. **T3 · Estado · La lista filtrada no**: Guardarla duplicaría información y podría desincronizarse.
24. **T3 · Estado · key={product.id}**: El índice fallaría al borrar o filtrar.
25. **T4 · Estilos · CSS con tokens**: CSS nativo, un archivo por componente.
26. **T4 · Estilos · Variables**: El tema oscuro redefine las mismas variables con data-theme.
27. **T4 · Estilos · Flexbox, Grid, media queries**: Hover y foco se resuelven en CSS, sin estado.
28. **T4 · Estilos · Sin Modules ni Sass**: Las colisiones se evitan con nombres específicos.
29. **T5 · useEffect · Buscar sin saturar la API**: Efecto, dependencia y limpieza en un solo lugar.
30. **T5 · useEffect · [trimmedQuery]**: Sin dependencias correctas habría loops o datos viejos.
31. **T5 · useEffect · setTimeout**: Es un debounce.
32. **T5 · useEffect · clearTimeout**: No aborta un fetch ya enviado; para eso haría falta AbortController.
33. **T5 · Hooks · Compartir sin prop drilling**: useCallback, Promise.all y Context.
34. **T5 · Hooks · useContext**: AppStateContext lo consume useAppState, un hook propio.
35. **T5 · Hooks · useRef y useMemo**: Ejemplos: foco del buscador y estadísticas en Finances.
36. **T5 · Hooks · useReducer**: Convendría si hubiera muchas transiciones relacionadas.
37. **T7 · Routing · La URL elige la vista**: BrowserRouter, Routes y Route.
38. **T7 · Routing · products/:id**: ProductView crea o edita según exista id.
39. **T7 · Routing · path="*"**: vercel.json sirve index.html para las recargas directas.
40. **T7 · Routing · Sin Outlet ni guard**: La teoría muestra createBrowserRouter; acá se usa la API declarativa. /admin no está protegido.
41. **T6 · Peticiones · Un solo helper HTTP**: apiFetch transforma una intención en una request.
42. **T6 · Peticiones · credentials: 'include'**: React no necesita leerla.
43. **T6 · Peticiones · response.ok**: El helper convierte el error HTTP en excepción.
44. **T6 · Peticiones · URL base**: En Vercel un rewrite reenvía /api al backend.
45. **API REST · Método y URI son el contrato**: Router, controller, service.
46. **API REST · Verbos**: El recurso está en la URI y la intención en el método.
47. **API REST · Status**: 400 dato inválido, 401 login incorrecto, 409 conflicto.
48. **API REST · Doble validación**: Cualquiera puede llamar la API sin React.
49. **Compra · Todo o nada**: Transacción con descuento de stock condicionado.
50. **Compra · stock >= ?**: Evita la carrera entre leer y escribir.
51. **Compra · throw 409**: No queda un pedido a medias.
52. **Compra · Precio desde la base**: El cliente no decide cuánto paga.
53. **Sesión · La sesión viaja en la cookie**: cookie-session no guarda nada en el servidor.
54. **Sesión · userId y carrito**: No es un identificador: es el contenido completo.
55. **Sesión · Firmada**: Pero no está cifrada: se decodifica en base64.
56. **Sesión · httpOnly**: El usuario sí puede verla en las herramientas del navegador.
57. **Infraestructura · SQLite en serverless**: Cada instancia puede tener su propia base.
58. **Infraestructura · Local**: Un POST y el GET siguiente ven lo mismo.
59. **Infraestructura · Vercel**: Otra instancia puede no ver el dato.
60. **Infraestructura · Salida**: No es lentitud de SQLite.
61. **Seguridad · Resuelto y pendiente**: Hay autenticación; falta autorización.
62. **Seguridad · Contraseñas**: La respuesta pública omite el hash.
63. **Seguridad · Sin permisos**: Faltan guards de sesión y rol.
64. **Seguridad · Imágenes grandes**: La imagen viaja como data URL y supera el límite de express.json.
65. **Seguridad · Carrito**: La compra igual lo rechaza con 409.
66. **Demo · Una operación, todo el sistema**: Crear, comprar y releer.
67. **Demo · Crear**: POST 201.
68. **Demo · Agregar**: El stock todavía no baja.
69. **Demo · Exceder**: El conflicto es con el estado actual.
70. **Demo · Comprar**: Transacción.
71. **Demo · Releer**: Persistencia comprobada.
72. **Cierre · Conclusiones**: React representa. Express valida. SQLite persiste.
73. **Cierre · Aprendido**: Nombrar el concepto que más te sirvió.
74. **Cierre · Próximo paso**: Cerrar con lo que harías antes de producción.
75. **Preguntas · ¿Preguntas?**: Volver al mapa. Para responder, saltar al tema con el menú (tecla M).
