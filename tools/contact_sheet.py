"""에셋 라이브러리 확인용 콘택트 시트 (개발/검증 도구)."""
import sys, math
from pathlib import Path
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.core import paths as P, library as L

def sheet(out, ids=None, cell=300, cols=6, bg=(210, 225, 240)):
    assets = [a for a in L.load()["assets"].values() if (ids is None or a["id"] in ids)]
    rows = math.ceil(len(assets) / cols)
    im = Image.new("RGB", (cols * cell, rows * (cell + 20)), bg)
    d = ImageDraw.Draw(im)
    for i, a in enumerate(assets):
        p = Image.open(P.ASSET_DIR / a["files"]["processed"]).convert("RGBA")
        p.thumbnail((cell - 16, cell - 16), Image.LANCZOS)
        x = (i % cols) * cell + (cell - p.width) // 2
        y = (i // cols) * (cell + 20) + (cell - p.height) // 2
        im.paste(p, (x, y), p)
        d.text(((i % cols) * cell + 6, (i // cols) * (cell + 20) + cell + 2), a["id"], fill=(30, 30, 60))
    im.save(out)

if __name__ == "__main__":
    sheet(sys.argv[1])
