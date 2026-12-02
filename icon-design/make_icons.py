"""App icons: a crosswalk on asphalt with one bar in stop red, the site's signature motif
(one bar per person). Drawn at 8x and downscaled with LANCZOS for clean edges."""
from PIL import Image, ImageDraw
from pathlib import Path

ASPHALT = (34, 38, 42, 255)
PAINT = (255, 255, 255, 255)
STOP = (200, 16, 46, 255)
OUT = Path(__file__).resolve().parent.parent / "public" / "icons"


def draw(size, content=0.62, radius=0.22, bars=4, red=2, full_bleed=False):
    s = size * 8
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if full_bleed:
        d.rectangle([0, 0, s, s], fill=ASPHALT)
    else:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * radius), fill=ASPHALT)
    w = s * content
    x0 = (s - w) / 2
    gap = w / (bars * 2 - 1)
    top, bottom = s * (0.5 - content / 2), s * (0.5 + content / 2)
    for i in range(bars):
        x = x0 + i * 2 * gap
        d.rounded_rectangle([x, top, x + gap, bottom], radius=int(gap * 0.12), fill=STOP if i == red else PAINT)
    return img.resize((size, size), Image.LANCZOS)


def small(size):
    # Fewer, thicker bars so it still reads at favicon size.
    return draw(size, content=0.66, radius=0.18, bars=3, red=1)


OUT.mkdir(parents=True, exist_ok=True)
draw(192).save(OUT / "icon-192.png")
draw(512).save(OUT / "icon-512.png")
draw(512, content=0.5, full_bleed=True).save(OUT / "icon-512-maskable.png")
draw(180, radius=0, full_bleed=True).save(OUT / "apple-touch-icon.png")
small(32).save(OUT / "favicon-32.png")
print("icons written to", OUT)
