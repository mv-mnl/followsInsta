# Puntos de mejora

Pendientes de la CLI detectados en la revisión del 2026-12-22, ordenados por prioridad.

> La versión web (`web/src/lib/`) ya resuelve los de "Resultados incorrectos", el soporte JSON y `recently_unfollowed_profiles`.

## Riesgos (alta)

- [ ] **`ejecutar.sh` borra en la carpeta actual, no en la del proyecto.** El `rm -rf !(...)` usa el cwd; lanzarlo desde otra ruta (`bash ~/Proyectos/followsInsta/ejecutar.sh` estando en `~`) borraría archivos ajenos. Añadir `cd "$(dirname "$0")" || exit 1` al inicio.
- [ ] **La limpieza corre aunque el análisis falle y sin confirmación.** Añadir `set -e` y preguntar antes del `rm`.
- [ ] **Rutas relativas al cwd en los `.py`.** Usar `Path(__file__).parent` como base para `connections/` y `resultados/`.

## Resultados incorrectos (alta)

- [ ] **Solo se lee `followers_1.html`.** Cuentas grandes generan `followers_2.html`, `followers_3.html`…; leer todos los `followers_*.html`. Si no, aparecen falsos "no me siguen".
- [ ] **Regex de pendientes frágil.** Exige `</td><td` pegado; un salto de línea da 0 pendientes en silencio. Permitir `\s*` entre etiquetas.
- [ ] **Usernames sin normalizar.** Quitar `/` final y query string (`usuario/`, `usuario?hl=es`) para que no cuenten como usuarios distintos.

## Robustez y usabilidad (media)

- [ ] **Modo 2 de `open_profiles.py` abre todo de golpe.** Abrir por tandas (p. ej. 10 y Enter).
- [ ] **Ctrl+C / EOF muestran traceback.** Capturar `KeyboardInterrupt` y `EOFError`.
- [ ] **`parse_usernames` usa `split('. ')`.** Cambiar a `split('. ', 1)`.
- [ ] **Código muerto:** lista de archivos antiguos que se borran al final de `analyze_instagram.py`.

## Menores (baja)

- [ ] Unificar mensajes en español (hoy mezclan inglés y español).
- [ ] Soportar el export en JSON de Instagram (más estable que regex sobre HTML).
- [ ] Lista extra desde `recently_unfollowed_profiles.html` si viene en el export.
- [ ] README: quitar la mención a `rm.sh` (ya no existe; la limpieza está en `ejecutar.sh`).
