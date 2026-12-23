"""Prepara las capturas de la guía (web/public/guia/) a partir de capturas de instagram.com.

Recorta cada captura a la zona útil, tapa los datos personales con bloques sólidos (no desenfoque,
que puede revertirse) y marca con un recuadro el elemento a pulsar. Las coordenadas están en la
miniatura de 1280 px de ancho; si Instagram cambia su interfaz, haz capturas nuevas y ajústalas.

Uso:  python3 -I web/scripts/preparar_guia.py <carpeta-de-capturas> web/public/guia

Las capturas originales contienen datos personales: nunca las subas al repositorio.
"""
import sys, os
from PIL import Image, ImageDraw
SRC = sys.argv[1]; OUT = sys.argv[2]
COVER = (58, 58, 62)        # bloque sólido, irreversible
RING = (142, 160, 255)      # --color-following (modo oscuro)
STEPS = [
  # (salida, original, recorte, [tapar], [resaltar])
  ("01-menu-configuracion", "image copy.png", (0, 205, 200, 645), [], [(8, 612, 62, 640), (10, 398, 137, 423)]),
  ("02-cuenta-de-meta", "image copy 2.png", (40, 10, 250, 330), [], [(60, 96, 230, 144)]),
  ("03-exportar-tu-informacion", "image copy 4.png", (362, 0, 916, 330), [(572, 66, 660, 80)], [(373, 157, 535, 185), (565, 104, 907, 132)]),
  ("04-crear-exportacion", "image copy 5.png", (488, 222, 790, 428), [], [(495, 326, 783, 353)]),
  ("05-elegir-instagram", "image copy 6.png", (488, 200, 790, 450), [(503, 307, 527, 331), (531, 308, 640, 320), (503, 341, 527, 365), (531, 342, 640, 354), (503, 375, 527, 399), (531, 376, 640, 388)], [(496, 302, 782, 337)]),
  ("06-exportar-al-dispositivo", "image copy 7.png", (488, 228, 790, 418), [(496, 273, 526, 284)], [(497, 340, 783, 368)]),
  ("07-desde-el-principio", "image copy 10.png", (488, 122, 790, 530), [(497, 169, 527, 179)], [(498, 377, 782, 411)]),
  ("08-confirmar-exportacion", "image copy 11.png", (488, 102, 790, 545), [(500, 216, 600, 232), (500, 216, 528, 244), (520, 288, 640, 300)], [(495, 354, 782, 389), (495, 498, 782, 520)]),
  ("09-esperar", "image copy 12.png", (488, 172, 790, 484), [(505, 375, 545, 413), (544, 379, 618, 390)], []),
  ("10-descarga-disponible", "image copy 13.png", (488, 166, 790, 498), [(505, 387, 545, 425), (544, 391, 618, 402)], [(507, 436, 638, 459)]),
  ("11-descargar-archivo", "image copy 14.png", (488, 260, 790, 392), [(500, 331, 528, 359), (528, 333, 575, 344)], [(718, 338, 775, 361)]),
]
for name, src, crop, covers, rings in STEPS:
    im = Image.open(os.path.join(SRC, src)).convert("RGB")
    k = im.width / 1280
    sc = lambda b: tuple(round(v * k) for v in b)
    d = ImageDraw.Draw(im)
    for b in covers:
        d.rounded_rectangle(sc(b), radius=round(4 * k), fill=COVER)
    for b in rings:
        x0, y0, x1, y1 = sc(b); p = round(3 * k)
        d.rounded_rectangle((x0 - p, y0 - p, x1 + p, y1 + p), radius=round(8 * k), outline=RING, width=round(2.5 * k))
    out = im.crop(sc(crop))
    if out.width > 1000:
        out = out.resize((1000, round(out.height * 1000 / out.width)), Image.LANCZOS)
    out.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=82, method=6)
    print(name, out.size, os.path.getsize(os.path.join(OUT, name + ".webp")) // 1024, "KB")
