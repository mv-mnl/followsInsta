---
name: verificar-analisis
description: Verifica analyze_instagram.py (y el formato que lee open_profiles.py) ejecutándolo sobre HTML sintético en un directorio temporal, sin tocar los datos reales de connections/ ni resultados/. Usar después de cambiar el parser, las rutas o el formato de salida.
---

El repo no tiene tests. Para verificar cambios:

1. Crea un directorio temporal (`mktemp -d`) con `connections/followers_and_following/` dentro. Nunca uses la raíz del repo: `analyze_instagram.py` escribe en `resultados/` relativo al cwd y pisaría los resultados reales.

2. Escribe HTML mínimo que cubra los casos reales del export:
   - `following.html`: enlaces con y sin `_u/`, p. ej. `<a href="https://www.instagram.com/_u/ana">ana</a><a href="https://www.instagram.com/beto">beto</a><a href="https://www.instagram.com/_u/carla">carla</a>`
   - `followers_1.html`: `<a href="https://www.instagram.com/ana">ana</a><a href="https://www.instagram.com/_u/dani">dani</a>`
   - `pending_follow_requests.html`: etiquetas en inglés y español, con atributos y espacios sobrantes: `<table><tr><td class="x">Username</td><td class="y">eva</td></tr><tr><td>Nombre de usuario</td><td>fito </td></tr></table>`
   - Si el cambio responde a un nuevo formato del export de Instagram, añade un fragmento con ese formato.

3. Desde el directorio temporal: `python3 /ruta/al/repo/analyze_instagram.py`

4. Comprueba los conteos y el contenido (con los datos de arriba):
   - followers: ana, dani · following: ana, beto, carla
   - me_siguen_no_sigo: dani · sigo_no_me_siguen: beto, carla
   - solicitudes_pendientes: eva, fito (sin espacios)
   - Formato: primera línea `TÍTULO (N):`, luego `N. usuario` ordenado alfabéticamente.

5. Si cambiaste `open_profiles.py`, valida su parser sin el navegador ni `input()`:
   `python3 -c "import sys; sys.path.insert(0, '/ruta/al/repo'); import open_profiles as o; print(o.parse_usernames('resultados/sigo_no_me_siguen.txt'))"` (desde el directorio temporal) → `['beto', 'carla']`.

6. Borra el directorio temporal e informa qué pasó y qué falló.
