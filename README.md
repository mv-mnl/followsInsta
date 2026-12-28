# Instagram Follow Analyzer

Web que analiza el export de «Descargar tu información» de Instagram: quién no te sigue de vuelta, tus mutuos, tus fans, las solicitudes pendientes y, si guardas el historial, quién empezó o dejó de seguirte desde el último análisis. Desde cada lista puedes abrir los perfiles en pestañas nuevas.

## Uso

Subes el `.zip` del export (HTML o JSON) y te muestra el desglose. **Todo se procesa en tu navegador**: el servidor solo sirve la página, no recibe ni guarda ningún dato, y su cabecera CSP (`connect-src 'none'`) impide que la página envíe datos a ningún sitio. El historial para comparar análisis se guarda únicamente en el navegador.

Requisitos: Node.js 20+ y Python 3 con [uv](https://docs.astral.sh/uv/).

```bash
cd web && npm install && npm run build && cd ..
cd server && uv venv && uv pip install -r requirements.txt
.venv/bin/uvicorn main:app --port 8000   # abre http://localhost:8000
```

Desarrollo: `cd web && npm run dev` (recarga en caliente) y `npm test` para los tests del parser.

## Docker

```bash
docker compose up -d --build   # abre http://localhost:8090
```

La imagen ejecuta los tests y el build. Sin `.env` solo arranca la web, accesible únicamente desde esa máquina.

## Producción: Cloudflare y despliegue automático

Hacen falta Docker en el servidor y el dominio en una cuenta de Cloudflare. No hay que abrir puertos en el router.

1. En Cloudflare, entra en **Zero Trust**, **Networks**, **Tunnels**, crea un túnel de tipo **Cloudflared** y copia su token.
2. En ese túnel añade un *public hostname*: tu dominio (`followinsta.manuelmv.net`), tipo **HTTP** y URL `web:8000`.
3. En el servidor, dentro del repositorio: `cp .env.example .env && chmod 600 .env`, pega el token en `TUNNEL_TOKEN` y ejecuta `docker compose up -d --build`.

Ajustes del dominio en Cloudflare, para que la política de privacidad siga siendo cierta:

- **Always Use HTTPS**: activado.
- **Bot Fight Mode**, **JavaScript detections** y **Under Attack Mode**: desactivados (ponen cookies).
- **Web Analytics**, **Rocket Loader** y **Zaraz**: desactivados (añaden scripts).
- **Network Error Logging**: desactivado (el navegador enviaría informes a Cloudflare).

Para comprobarlo, `curl -sI https://tu-dominio/` no debe mostrar `set-cookie`, `nel` ni `report-to`.

El servicio `updater` consulta GitHub cada minuto. Con cada push a `main` descarga ese commit, ejecuta los tests, construye la imagen y reemplaza la web (con uno o dos segundos de corte). Si algo falla, sigue la versión anterior. No toca tu copia del repositorio.

- Ver qué hace: `docker compose logs -f updater`.
- Los cambios en `compose.yaml`, `deploy/` o `.env` no se despliegan solos: actualiza el repositorio en el servidor y ejecuta `docker compose up -d`; si cambió `deploy/actualizar.sh`, también `docker compose restart updater`.
- Quien pueda hacer push a `main` puede publicar en tu sitio: protege la cuenta de GitHub con verificación en dos pasos.

## Privacidad y textos legales

La web tiene política de privacidad, página de cookies y términos en `/privacidad`, `/cookies` y `/terminos` (fuente: `web/src/legal/documents.jsx`). No usa cookies; el historial solo se guarda en el navegador si el usuario marca «Recordar» o pulsa «Guardar este resultado», y el servidor no registra las visitas. Antes de publicar, rellena los `[COMPLETAR: …]` y haz que los revise un abogado.

## Cómo descargar tu información de Instagram

Capturas de instagram.com en una computadora, con los datos personales tapados. La web muestra esta misma guía en **Ver la guía con capturas**, con otra versión para hacerlo desde la app móvil.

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
