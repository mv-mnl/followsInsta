"""Sirve la web compilada (web/dist). No tiene endpoints de datos: nada del usuario llega aquí.

La CSP con connect-src 'none' hace que el navegador bloquee cualquier petición
(fetch/XHR/WebSocket) desde la página, así que el zip no puede salir del navegador.

El registro de accesos de uvicorn (IP, ruta y estado de cada petición) está desactivado: la
política de privacidad (web/src/legal/documents.jsx) afirma que no se guardan. Si lo reactivas,
actualiza ese texto.
"""

import logging
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

logging.getLogger("uvicorn.access").disabled = True

DIST = Path(__file__).resolve().parent.parent / "web" / "dist"

CSP = "; ".join(
    [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self'",
        "img-src 'self' data:",
        "connect-src 'none'",
        "form-action 'none'",
        "base-uri 'none'",
        "object-src 'none'",
        "frame-ancestors 'none'",
    ]
)

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


def cache_control(path: str) -> str:
    # no-transform impide que Cloudflare modifique el HTML (analítica, ofuscación de correos…).
    # Se decide por la ruta porque las respuestas 304 no llevan content-type.
    if path.endswith(".html") or "." not in path:
        return "public, no-cache, no-transform"
    # Vite pone un hash en el nombre de estos archivos: si cambian, cambia la URL.
    if path.startswith("/assets/"):
        return "public, max-age=31536000, immutable"
    return "public, max-age=3600"


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = CSP
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.url.path == "/healthz" or response.status_code >= 400:
        response.headers["Cache-Control"] = "no-store"
    else:
        response.headers["Cache-Control"] = cache_control(request.url.path)
    return response


@app.get("/healthz")
def healthz():
    return {"ok": True}


if not DIST.is_dir():
    raise RuntimeError(f"No existe {DIST}. Ejecuta primero `npm run build` dentro de web/.")

# Páginas legales de la SPA (web/src/lib/router.jsx): se sirven con el mismo index.html.
LEGAL_PATHS = ("/privacidad", "/cookies", "/terminos")


def _index():
    return FileResponse(DIST / "index.html")


for _path in LEGAL_PATHS:
    app.add_api_route(_path, _index, methods=["GET", "HEAD"], include_in_schema=False)

app.mount("/", StaticFiles(directory=DIST, html=True), name="web")
