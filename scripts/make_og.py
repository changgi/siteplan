#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Siteplan 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 242, 243)
CARD = (249, 251, 251)
INK = (21, 25, 28)
DEEP = (23, 64, 92)
DEEP2 = (51, 95, 125)
MUT = (69, 75, 79)
FAINT = (86, 93, 97)
RULE = (200, 210, 212)
SIGNAL = (154, 59, 42)
SIGNAL_SOFT = (246, 227, 221)

NAME = "Siteplan"
SUB = "대지·건축물 규모 검산"
HEAD_1 = "땅 한 장에,"
HEAD_2 = "얼마나 지을 수 있나"
CHIPS = [("12", "표본 필지"), ("8", "판정 신호"), ("21", "용도지역"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Siteplan">\n'
    '<rect width="64" height="64" rx="13" fill="#17405c"/>\n'
    '<rect x="12" y="12" width="40" height="40" rx="2" fill="none" stroke="#d6e2ea" stroke-width="2" stroke-dasharray="5 3"/>\n'
    '<rect x="18" y="34" width="20" height="12" fill="#d6e2ea"/>\n'
    '<rect x="18" y="27" width="20" height="5" fill="#9aa9b3"/>\n'
    '<rect x="18" y="20" width="20" height="5" fill="#9aa9b3"/>\n'
    '<path d="M42 18v28" stroke="#9a3b2a" stroke-width="2"/>\n'
    '<path d="M42 18l3 5h-6z" fill="#9a3b2a"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(233, 238, 239))
    for x in range(0, W, 72):
        d.line([(x, 0), (x, H)], fill=(230, 236, 237))
    d.ellipse([-260, -260, 520, 300], fill=(226, 234, 236))
    d.ellipse([840, -180, 1480, 320], fill=(240, 231, 226))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((82, 77), "SP", font=sans(24), fill=(214, 226, 234))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "what the lot will carry", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(64), fill=INK)
    d.text((74, 262), HEAD_2, font=serif(72), fill=DEEP)

    body = "건폐율 · 용적률 · 법정 상한 · 완화 120/140/200% · 가능 층수"
    d.text((78, 406), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 185

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(216, 180, 168), width=1)
    d.text((W - 300, 462), "표본 81.1 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 18건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/siteplan", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        # 대지 경계(점선)
        step = max(2, size // 12)
        y = size * 0.19
        while y <= size * 0.81:
            x = size * 0.19
            while x <= size * 0.81:
                di.rectangle([x, y, x + step, y + max(1, size // 90)], fill=(214, 226, 234, 255))
                x += step * 2
            y += step * 2
        # 세 층 건축물
        di.rectangle([size * 0.28, size * 0.52, size * 0.58, size * 0.72], fill=(214, 226, 234, 255))
        di.rectangle([size * 0.28, size * 0.44, size * 0.58, size * 0.51], fill=(150, 168, 179, 255))
        di.rectangle([size * 0.28, size * 0.36, size * 0.58, size * 0.43], fill=(150, 168, 179, 255))
        # 용적률 화살표
        di.line([(size * 0.68, size * 0.30), (size * 0.68, size * 0.72)], fill=SIGNAL + (255,), width=max(2, size // 28))
        di.polygon([(size * 0.68, size * 0.24), (size * 0.63, size * 0.33), (size * 0.73, size * 0.33)], fill=SIGNAL + (255,))
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
