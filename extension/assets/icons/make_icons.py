# 병무길잡이 아이콘: 초록 둥근 네모 + 흰 나침반 바늘(길잡이). 병무청 로고는 쓰지 않는다(docs/implementation-decisions.md).
# 쓰는 법: python3 assets/icons/make_icons.py assets/icons <보기용 확대본.png>
import math, sys
from PIL import Image, ImageDraw
out = sys.argv[1]
TOP, BOTTOM = (0x24, 0x66, 0x54), (0x17, 0x4F, 0x43)   # 확장 브랜드 초록(--brand-end → --brand-start)
def draw(size, ring=True):
    k = 8; W = size * k
    img = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    # 그라데이션 배경
    grad = Image.new('RGBA', (W, W))
    gd = ImageDraw.Draw(grad)
    for y in range(W):
        t = y / (W - 1)
        gd.line([(0, y), (W, y)], fill=tuple(round(a + (b - a) * t) for a, b in zip(TOP, BOTTOM)) + (255,))
    mask = Image.new('L', (W, W), 0)
    pad = W * 0.04
    ImageDraw.Draw(mask).rounded_rectangle([pad, pad, W - pad, W - pad], radius=W * 0.22, fill=255)
    img.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(img)
    c = W / 2
    if ring:
        r = W * 0.30; w = W * 0.055
        d.ellipse([c - r, c - r, c + r, c + r], outline=(255, 255, 255, 120), width=round(w))
    # 바늘: 오른쪽 위를 가리키는 마름모. 앞쪽 반은 흰색, 뒤쪽 반은 연한 초록.
    L = W * (0.33 if ring else 0.40); h = W * (0.10 if ring else 0.14)
    ang = math.radians(-45)
    ux, uy = math.cos(ang), math.sin(ang)          # 바늘 방향
    px, py = -uy, ux                               # 수직
    tip = (c + ux * L, c + uy * L); tail = (c - ux * L, c - uy * L)
    s1 = (c + px * h, c + py * h); s2 = (c - px * h, c - py * h)
    d.polygon([tip, s1, s2], fill=(255, 255, 255, 255))
    d.polygon([tail, s1, s2], fill=(0xB9, 0xE0, 0xD0, 255))
    rr = W * 0.035
    d.ellipse([c - rr, c - rr, c + rr, c + rr], fill=(0x17, 0x4F, 0x43, 255))
    return img.resize((size, size), Image.LANCZOS)
for s in (16, 48, 128):
    draw(s, ring=s >= 48).save(f'{out}/icon{s}.png', optimize=True)
# 보기용 확대본
prev = Image.new('RGBA', (128 * 3 + 40, 140), (255, 255, 255, 255))
x = 10
for s in (16, 48, 128):
    im = Image.open(f'{out}/icon{s}.png').resize((128, 128), Image.NEAREST if s < 128 else Image.LANCZOS)
    prev.paste(im, (x, 6), im); x += 138
prev.save(sys.argv[2])
