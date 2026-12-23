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
- Guía con capturas: `src/features/GuideScreen.jsx` usa las imágenes de `public/guia/`, generadas con `web/scripts/preparar_guia.py` desde capturas originales (p. ej. `vistasInstagram/`) que contienen datos personales: nunca las commitees ni las copies a `public/`. Toda captura nueva se recorta y se tapa con bloques sólidos (no desenfoque) antes de usarla.
- Textos legales en `src/legal/documents.jsx` (páginas `/privacidad`, `/cookies`, `/terminos`, enlazadas en el pie). Describen el comportamiento real: hoy no hay cookies, lo único guardado es `followsinsta:v1` en `localStorage` solo si el usuario marca «Recordar» (desmarcada por defecto), y `server/main.py` desactiva el log de accesos de uvicorn. Si cambias qué se guarda, qué se envía, qué scripts se cargan o reactivas el log, actualiza esos textos, sube `VERSION` y cambia `UPDATED`. Antes de añadir publicidad o cualquier script de terceros hace falta un banner de consentimiento que los bloquee hasta aceptar (y abrir la CSP solo para ese dominio). Los `[COMPLETAR: …]` los rellena el responsable; no inventes esos datos.
- Las rutas de la SPA (`src/lib/router.jsx`) necesitan su ruta en `server/main.py` (`LEGAL_PATHS`) para que funcionen al entrar directamente por URL.
- Escribe los `useEffect` con llaves (`useEffect(() => { ... }, [])`): en Chrome reciente `window.scrollTo()` devuelve una promesa y, si el efecto la devuelve, React falla al desmontar.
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

## Diseño

Aplica a `web/`. CSS plano repartido en `src/styles/tokens.css` (valores), `base.css` (reset, tipografía base, foco), `components/ui/ui.css` (componentes) y `styles/app.css` (pantallas y gráfico).

### Concepto
Un "balance" de follows. La pieza central es `BalanceChart`: dos barras alineadas por la intersección (Sigues = no te siguen + mutuos; Te siguen = mutuos + fans). Sus tres regiones son también las pestañas principales y comparten color: **cobalto = sigues**, **amarillo maíz = te siguen**, **verde = mutuos** (azul + amarillo). No reutilices esos tres colores para otra cosa. La portada muestra el mismo gráfico vacío en la zona de subida.

### Reglas
- Usa solo los tokens de `web/src/styles/tokens.css`; nada de colores ni medidas sueltas. Los colores se nombran por función (`--color-following`, `--color-text-muted`…), nunca por tono, y todo color nuevo necesita su valor claro y oscuro.
- Texto sobre los colores de región: `--color-on-*` sobre el color pleno y `--color-text` sobre el `*-soft`. `--color-followers` (amarillo) no es legible como texto: usa `--color-followers-text`, y bórdealo con ese mismo token cuando sea un gráfico.
- Espaciado: 4, 8, 12, 16, 24, 32, 48 → `--space-1` … `--space-7`.
- Tipografía, autoalojada con `@fontsource` (nada de CDNs): **Bricolage Grotesque** (`--font-display`, peso 760, ancho 82 %) para titulares, cifras y números de paso; **Atkinson Hyperlegible** (`--font-body`) para texto, controles y usernames, porque distingue `l/I/1` y `0/O`. Escala 14/16/21/28/36/48/72 (`--font-size-sm` … `--font-size-display`). Líneas de texto de 60ch como máximo (`--measure`).
- Sin etiquetas en mayúsculas ni sobretítulos, sin separadores con «·» y sin flechas añadidas al texto de los botones (los iconos van en el prop `icon`).
- Radios por jerarquía: `--radius-sm` en las barras del gráfico, `--radius-md` en controles y `--radius-lg` en paneles y pestañas de región. Sin sombras: los paneles se separan con borde.
- Reutiliza `web/src/components/ui` antes de crear componentes: `Button` (primary/secondary/ghost/danger, `icon`, `loading`), `Icon`, `Card`, `Alert` (info/error/warning/success, con icono), `TextField`, `Checkbox`, `Tabs` (con `size: 'lg'`, `tone` y `breakBefore`), `EmptyState` y `Spinner`. Clases en BEM y estados con `.is-*`.
- Una sola acción primaria por pantalla (como máximo un `Button variant="primary"`). Las acciones destructivas usan `danger` y se confirman en la propia página (nunca `alert()`/`confirm()`).
- Incluye estados: hover, focus, carga, vacío, error y deshabilitado. Los textos de vacío y error dicen qué pasó y qué hacer.
- Contraste WCAG AA (comprobado para todos los pares de tokens) y navegación por teclado; foco visible con `:focus-visible`. Todo control mide al menos `--control-height` (44 px).
- Mobile-first con un único breakpoint en `min-width: 768px`; para rejillas de ancho libre usa `auto-fill` con `--list-column-min`.
- Movimiento: solo el crecimiento de las barras al cargar un resultado, y la animación de carga. `prefers-reduced-motion` lo desactiva todo.
- Revisa capturas a 375, 768 y 1440 px, en claro y en oscuro, antes de terminar. En Chrome headless, las capturas a página completa (`fullPage`) reinician las animaciones: agranda el viewport y espera a que terminen.

### Excepciones conocidas
- `BalanceChart.jsx` repite en JS algunas medidas (`BAR = 44`, `MIN_SEGMENT = 10`) porque el SVG las necesita como atributos (la CSP prohíbe `style=""`). Si cambias `--chart-bar-height` o `--chart-min-segment`, cámbialas también allí.
- Las barras de ejemplo de la zona de subida usan porcentajes literales (82 %, 78 %, 22 %): son proporciones de la ilustración, no medidas de layout.
