# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Analiza el export de "Descargar tu información" de Instagram (seguidores/seguidos). Dos versiones:

- **CLI** (raíz): scripts Python 3 solo con librería estándar.
- **Web** (`web/` + `server/`): Vite + React. Todo se procesa en el navegador; el servidor no guarda ningún dato del usuario.

## CLI: flujo y datos

- Entrada: `connections/followers_and_following/{following.html, followers_1.html, pending_follow_requests.html}`. Las rutas están hardcodeadas en `analyze_instagram.py` y son relativas al cwd: ejecutar siempre desde la raíz del repo.
- Salida: `resultados/*.txt` con formato `N. usuario` por línea (la primera línea es un título). `open_profiles.py` depende de ese formato; si cambias uno, cambia el otro.
- Los usuarios de followers/following se extraen de los `href` de instagram.com; los pendientes, de celdas `<td>` ("Username"/"Nombre de usuario"), porque el export soporta inglés y español.
- `connections/` y `resultados/` contienen datos personales reales: nunca commitearlos ni mostrarlos en salidas externas.

## Web

- Comandos (en `web/`): `npm test` (vitest, lógica en `src/lib/`), `npm run build`. Servidor: `cd server && uv venv && uv pip install -r requirements.txt && .venv/bin/uvicorn main:app` (necesita `web/dist`).
- Requisito de privacidad: el zip y los resultados nunca salen del navegador. No añadas endpoints que reciban datos, ni analytics, fuentes o CDNs externos. El historial va solo en `localStorage` (`src/lib/history.js`).
- `server/main.py` envía una CSP con `connect-src 'none'` y `style-src 'self'`: no uses `fetch`, atributos `style=` ni scripts inline (el navegador los bloquea en producción, aunque en `npm run dev` funcionen).
- El parser web (`src/lib/parser.js`) ya incluye las mejoras de `MEJORAS.md` (todos los `followers_*`, JSON, normalización); la CLI aún no.

## Cuidado

- `ejecutar.sh` termina con `rm -rf !(...)`: borra todo archivo no oculto de la raíz que no esté en su lista blanca. No lo ejecutes para probar cambios; si agregas archivos de nivel raíz que deban sobrevivir, añádelos a esa lista.
- `open_profiles.py` (y por tanto `ejecutar.sh`) es interactivo (`input()`) y abre el navegador: no se puede ejecutar de forma no interactiva. Para probar el parser usa `/verificar-analisis`.
- `.gitignore` ignora todo (`*`) y solo permite `*.py`, `*.sh`, `README.md`, `CLAUDE.md`, `MEJORAS.md`, `.claude/`, `web/` y `server/`. Un archivo nuevo de raíz de otro tipo necesita su propia regla `!` o no se commiteará.
- El README menciona `rm.sh`, pero la limpieza ahora vive al final de `ejecutar.sh`.

## Git

- No ejecutes comandos `git` (ni siquiera de solo lectura como `status` o `diff`). Cuando haga falta uno, escríbelo en la respuesta para que el usuario lo ejecute.

## Convenciones

- La CLI no tiene tests; la web sí (`npm test`). No hay linter ni formatter.
- Commits en español con Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`...).
- Mensajes al usuario en los scripts en español.

## Diseño (web)
- Usa solo los tokens de web/src/styles/tokens.css; nada de colores sueltos
- Reutiliza web/src/components/ui antes de crear componentes
- Espaciado: 4, 8, 12, 16, 24, 32, 48
- Una sola acción primaria por pantalla
- Incluye estados: hover, focus, carga, vacío, error y deshabilitado
- Contraste WCAG AA y navegación por teclado
- Revisa capturas a 375, 768 y 1440 px antes de terminar