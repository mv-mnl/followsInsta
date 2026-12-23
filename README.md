# Instagram Follow Analyzer

Este conjunto de scripts permite analizar tus conexiones de Instagram para identificar quién no te sigue de vuelta, a quién no sigues de vuelta y tus seguidores mutuos. Funciona procesando los archivos HTML exportados desde la herramienta "Descargar tu información" de Instagram.

## Características

*   **Análisis de Seguidores/Siguiendo**: Genera listas comparativas.
*   **Identificación de "Fans"**: Personas que te siguen pero tú no sigues.
*   **Identificación de "No Follow Back"**: Personas que sigues pero no te siguen de vuelta.
*   **Apertura Automática**: Ayudante para abrir perfiles en el navegador rápidamente.

## Requisitos

*   Python 3 instalado en tu sistema.
*   No requiere librerías externas (solo usa módulos estándar de Python).

## Instalación y Configuración

1.  **Clona o descarga este repositorio**.

2.  **Descarga tu información de Instagram** (guía con capturas en [Cómo descargar tu información](#cómo-descargar-tu-información-de-instagram)):
    *   En instagram.com: **Más** > **Configuración** > **Cuenta de Meta** > **Tu información y permisos** > **Exportar tu información** > **Crear exportación**.
    *   Elige tu perfil de Instagram y **Exportar al dispositivo**.
    *   En **Intervalo de fechas** elige **Desde el principio** (viene marcado *Último año* y pueden faltar seguidores antiguos).
    *   Formato **HTML**. Cuando la descarga esté lista, descomprime el archivo ZIP.

3.  **Coloca los archivos**:
    *   Busca la carpeta `connections` dentro de los archivos descomprimidos.
    *   Copia la carpeta `connections` completa a la raíz de este proyecto (donde están los scripts `.py`).
    *   Asegúrate de que la estructura de carpetas sea exactamente así:
        ```
        proyecto/
        ├── analyze_instagram.py
        ├── open_profiles.py
        └── connections/
            └── followers_and_following/
                ├── following.html
                └── followers_1.html
        ```

## Uso

### Método Rápido (Recomendado)

Puedes usar el script `ejecutar.sh` para automatizar el proceso. Este ejecutará el análisis e inmediatamente después abrirá el asistente de perfiles (tras una pausa de 5 segundos):

```bash
bash ejecutar.sh
```

*(Asegúrate de haberle dado primero permisos de ejecución si es necesario: `chmod +x ejecutar.sh`)*

### Método Manual

#### Paso 1: Analizar las conexiones

Ejecuta el script de análisis para generar las listas:

```bash
python3 analyze_instagram.py
```

Esto generará los siguientes archivos de texto dentro de la carpeta `resultados/` (esta carpeta **no se borra** al terminar `ejecutar.sh`):
*   `followers.txt`: Todos los que te siguen.
*   `following.txt`: Todos los que sigues.
*   `me_siguen_no_sigo.txt`: **"Fans"** (Te siguen, tú no).
*   `sigo_no_me_siguen.txt`: **"No Follow Back"** (Sigues, no te siguen).
*   `solicitudes_pendientes.txt`: **Pendientes** (Les mandaste solicitud y no la han aceptado; se lee de `pending_follow_requests.html`).

#### Paso 2: Abrir perfiles (Opcional)

Si deseas revisar los perfiles (por ejemplo, para dejar de seguir a quienes no te siguen), usa el script auxiliar:

```bash
python3 open_profiles.py
```

1.  El script listará los archivos `.txt` generados.
2.  Selecciona el número del archivo que quieres procesar (ej. el de "sigo_no_me_siguen").
3.  Elige el modo:
    *   **Modo 1**: Abrir perfiles uno por uno presionando Enter.
    *   **Modo 2**: Abrir todos los perfiles en pestañas del navegador (¡Úsalo con precaución si son muchos!).

### Limpieza de Archivos

Cuando hayas terminado, puedes ejecutar el script de limpieza `rm.sh`. Este script eliminará **de forma segura** los archivos instalados (datos `.html`) y los archivos de texto que se generaron, conservando **solamente** el código del proyecto:

```bash
bash rm.sh
```

*(Igualmente, si es necesario, dale permisos antes: `chmod +x rm.sh`)*

## Cómo descargar tu información de Instagram

Capturas de instagram.com en una computadora, con los datos personales tapados. La versión web muestra esta misma guía en **Ver la guía con capturas**.

1. Pulsa **Más** (abajo a la izquierda) y luego **Configuración**, y entra en **Cuenta de Meta**.
2. En **Tu información y permisos**, pulsa **Exportar tu información** y después **Crear exportación**.

   <img src="web/public/guia/03-exportar-tu-informacion.webp" alt="Cuenta de Meta con Exportar tu información resaltado" width="500">

3. Elige tu perfil de **Instagram** y **Exportar al dispositivo**.
4. **Importante:** en **Intervalo de fechas** marca **Desde el principio**. Con *Último año* (la opción por defecto) el export puede dejar fuera a quien te sigue desde hace tiempo, y aparecería como que no te sigue de vuelta.

   <img src="web/public/guia/07-desde-el-principio.webp" alt="Intervalo de fechas con Desde el principio marcado" width="300">

5. Revisa y pulsa **Iniciar exportación**. Consejo: en **Personalizar información** deja solo **Seguidores y seguidos** y el archivo pesará menos de 1 MB en vez de cientos.

   <img src="web/public/guia/08-confirmar-exportacion.webp" alt="Confirma la exportación con Desde el principio e Iniciar exportación resaltados" width="300">

6. Espera el aviso de Instagram (de minutos a horas) y descarga el `.zip` desde **Exportar tu información**. Tienes 4 días.

Para regenerar las capturas si Instagram cambia su interfaz: `python3 -I web/scripts/preparar_guia.py <carpeta-de-capturas> web/public/guia` (ajusta las coordenadas del script). Las capturas originales tienen datos personales: no las subas al repositorio.

## Versión web

En `web/` hay una versión web: subes el `.zip` del export (HTML o JSON) y te muestra el desglose. **Todo se procesa en tu navegador**: el servidor solo sirve la página, no recibe ni guarda ningún dato, y su cabecera CSP (`connect-src 'none'`) impide que la página envíe datos a ningún sitio. El historial para comparar análisis se guarda únicamente en el navegador.

Requisitos: Node.js 20+ y Python 3 con [uv](https://docs.astral.sh/uv/).

```bash
cd web && npm install && npm run build && cd ..
cd server && uv venv && uv pip install -r requirements.txt
.venv/bin/uvicorn main:app --port 8000   # abre http://localhost:8000
```

Desarrollo: `cd web && npm run dev` (recarga en caliente) y `npm test` para los tests del parser.

### Privacidad y textos legales

La web tiene política de privacidad, página de cookies y términos en `/privacidad`, `/cookies` y `/terminos` (fuente: `web/src/legal/documents.jsx`). No usa cookies; el historial solo se guarda en el navegador si el usuario marca «Recordar», y el servidor no registra las visitas. Antes de publicar, rellena los `[COMPLETAR: …]` y haz que los revise un abogado.

## Notas Importantes

*   Asegúrate de que la ruta de los archivos HTML coincida con lo esperado por el script (`connections/followers_and_following/`). Si Instagram cambia la estructura de carpetas en el futuro, podrías necesitar ajustar las rutas en `analyze_instagram.py`.
