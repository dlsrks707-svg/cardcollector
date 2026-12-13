#!/usr/bin/env python3
"""으스스한 공동묘지 25장 → 480×720 WebP 탑재 + 5×5 콘택트 시트 생성."""
import json
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "art", "raw")
ASSETS = os.path.join(ROOT, "app", "src", "main", "assets")
OUT = os.path.join(ASSETS, "cards")

FONT = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf"

with open(os.path.join(ASSETS, "data", "config.json"), encoding="utf-8") as f:
    CFG = json.load(f)
with open(os.path.join(ASSETS, "data", "cards.json"), encoding="utf-8") as f:
    DATA = json.load(f)

RAR = {r["id"]: r for r in CFG["rarities"]}
cards = [c for c in DATA["cards"] if c["seriesId"] == "spooky_graveyard"]
assert len(cards) == 25, len(cards)

# 1) WebP 변환 (2:3 중앙 크롭 → 480×720, quality 76)
os.makedirs(OUT, exist_ok=True)
total = 0
for c in cards:
    name = os.path.basename(c["art"]).rsplit(".", 1)[0]
    src = os.path.join(RAW, name + ".png")
    im = Image.open(src).convert("RGB")
    w, h = im.size
    th = int(w * 1.5)
    if th <= h:
        top = (h - th) // 2
        im = im.crop((0, top, w, top + th))
    else:
        tw = int(h / 1.5)
        left = (w - tw) // 2
        im = im.crop((left, 0, left + tw, h))
    im = im.resize((480, 720), Image.LANCZOS)
    dst = os.path.join(OUT, name + ".webp")
    im.save(dst, "WEBP", quality=76, method=6)
    total += os.path.getsize(dst)
print("webp 25장 합계 %.2f MB" % (total / 1024 / 1024))

# 2) 콘택트 시트 5×5
TW, TH = 300, 450
GAP, MARGIN, HEADER, LABEL = 12, 18, 64, 40
COLS, ROWS = 5, 5
W = MARGIN * 2 + COLS * TW + (COLS - 1) * GAP
H = MARGIN * 2 + HEADER + ROWS * (TH + LABEL) + (ROWS - 1) * GAP

sheet = Image.new("RGB", (W, H), (18, 20, 18))
d = ImageDraw.Draw(sheet)
f_title = ImageFont.truetype(FONT, 34)
f_badge = ImageFont.truetype(FONT, 26)
f_name = ImageFont.truetype(FONT, 24)
f_head = ImageFont.truetype(FONT, 20)

counts = {}
for c in cards:
    counts[c["rarity"]] = counts.get(c["rarity"], 0) + 1
order = [r["id"] for r in sorted(CFG["rarities"], key=lambda r: r["order"])]
cstr = " · ".join("%s%d" % (rid, counts[rid]) for rid in order if rid in counts)
d.text((MARGIN, MARGIN + 8), "으스스한 공동묘지 · 25종 (%s) — 신화(M) 없음" % cstr,
       font=f_title, fill=(232, 224, 200))

for i, c in enumerate(cards):
    col, row = i % COLS, i // COLS
    x = MARGIN + col * (TW + GAP)
    y = MARGIN + HEADER + row * (TH + LABEL + GAP)
    name = os.path.basename(c["art"]).rsplit(".", 1)[0]
    thumb = Image.open(os.path.join(OUT, name + ".webp")).convert("RGB").resize((TW, TH), Image.LANCZOS)
    sheet.paste(thumb, (x, y))
    rar = RAR[c["rarity"]]
    # 등급 배지 (좌상단)
    bw = 54 if len(c["rarity"]) <= 2 else 46
    d.rectangle([x, y, x + bw, y + 30], fill=rar["color"])
    d.text((x + 8, y + 2), c["rarity"], font=f_badge, fill=(20, 20, 20))
    # 이름 (하단)
    d.rectangle([x, y + TH, x + TW, y + TH + LABEL], fill=(28, 30, 26))
    label = c["name"]
    tw = d.textlength(label, font=f_name)
    d.text((x + (TW - tw) / 2, y + TH + 7), label, font=f_name, fill=(238, 230, 210))

out_sheet = os.path.join(ROOT, "art", "spooky_graveyard_contact_sheet.jpg")
sheet.save(out_sheet, "JPEG", quality=90, optimize=True)
print("sheet", out_sheet, sheet.size)
