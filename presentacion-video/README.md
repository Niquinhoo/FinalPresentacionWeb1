# Presentación en video (HyperFrames)

Abrí `player.html` en Chrome. `→` avanza hasta la próxima parada, `←` vuelve, `M` salta de tema, `N` muestra notas (se ven en la misma pantalla que proyectás), `F` pantalla completa. El guion completo está en `GUION.md`.

## Cambiar contenido

Editar `stations` en `build.mjs` y regenerar desde esta carpeta (PowerShell):

```powershell
node build.mjs
```

```powershell
$env:HYPERFRAMES_NO_TELEMETRY="1"; npx -y -p node@22.22.0 -p hyperframes@0.10.2 -- hyperframes render video --output "$PWD\pediloo.mp4"
```

`build.mjs` lee código y fuentes de `../../reactfinal`, `../../Web-1` y `../node_modules`. Si cambia el código, revisar los rangos de líneas.
