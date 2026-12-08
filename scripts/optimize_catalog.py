from PIL import Image
from pathlib import Path

src = Path(__file__).resolve().parents[1] / "public" / "catalog"
for path in sorted(src.glob("*.jpg")):
    before = path.stat().st_size
    im = Image.open(path).convert("RGB")
    w, h = im.size
    max_w = 1200
    if w > max_w:
        nh = int(h * max_w / w)
        im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
    w, h = im.size
    target = 4 / 5
    current = w / h
    if current > target:
        nw = int(h * target)
        left = (w - nw) // 2
        im = im.crop((left, 0, left + nw, h))
    elif current < target:
        nh = int(w / target)
        top = max((h - nh) // 2, 0)
        im = im.crop((0, top, w, min(top + nh, h)))
    w, h = im.size
    if w > max_w:
        nh = int(h * max_w / w)
        im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
    im.save(path, "JPEG", quality=78, optimize=True, progressive=True)
    after = path.stat().st_size
    print(f"{path.name}: {before // 1024}k -> {after // 1024}k ({im.size[0]}x{im.size[1]})")
