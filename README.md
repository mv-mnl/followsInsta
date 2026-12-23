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
