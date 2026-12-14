#!/usr/bin/env python3
"""신규 5개 시리즈(105장) → 480×720 WebP 탑재 + 시리즈별 콘택트 시트 생성."""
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
TITLES = {
    "spirit_tree": "정령의 고대 신목",
    "demon_castle": "심연의 마왕성",
    "celestial_sanctuary": "천공의 성역",
    "twisted_rift": "뒤틀린 차원의 틈",
    "golden_pantheon": "신들의 황금 신전",
}
NOTES = {
    "spirit_tree": "",
    "demon_castle": "",
    "celestial_sanctuary": "",
    "twisted_rift": "자동 해금",
    "golden_pantheon": "자동 해금 · 신화 M 1",
}


def convert(cards):
    os.makedirs(OUT, exist_ok=True)
    total = 0
    for c in cards:
        name = os.path.basename(c["art"]).rsplit(".", 1)[0]
        src = os.path.join(RAW, name + ".png")
        dst = os.path.join(OUT, name + ".webp")
        if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
            total += os.path.getsize(dst)
            continue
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
        im.save(dst, "WEBP", quality=76, method=6)
        total += os.path.getsize(dst)
    return total


def contact_sheet(sid, cards):
    TW, TH = 300, 450
    GAP, MARGIN, HEADER, LABEL = 12, 18, 64, 40
    COLS = 5
    ROWS = (len(cards) + COLS - 1) // COLS
    W = MARGIN * 2 + COLS * TW + (COLS - 1) * GAP
    H = MARGIN * 2 + HEADER + ROWS * (TH + LABEL) + (ROWS - 1) * GAP

    sheet = Image.new("RGB", (W, H), (18, 20, 18))
    d = ImageDraw.Draw(sheet)
    f_title = ImageFont.truetype(FONT, 34)
    f_badge = ImageFont.truetype(FONT, 26)

    counts = {}
    for c in cards:
        counts[c["rarity"]] = counts.get(c["rarity"], 0) + 1
    order = [r["id"] for r in sorted(CFG["rarities"], key=lambda r: r["order"])]
    cstr = " · ".join("%s%d" % (rid, counts[rid]) for rid in order if rid in counts)
    note = NOTES.get(sid, "")
    head = "%s · %d종 (%s)" % (TITLES[sid], len(cards), cstr)
    if note:
        head += " — " + note
    d.text((MARGIN, MARGIN + 8), head, font=f_title, fill=(232, 224, 200))

    for i, c in enumerate(cards):
        col, row = i % COLS, i // COLS
        x = MARGIN + col * (TW + GAP)
        y = MARGIN + HEADER + row * (TH + LABEL + GAP)
        name = os.path.basename(c["art"]).rsplit(".", 1)[0]
        thumb = Image.open(os.path.join(OUT, name + ".webp")).convert("RGB").resize((TW, TH), Image.LANCZOS)
        sheet.paste(thumb, (x, y))
        rar = RAR[c["rarity"]]
        bw = 54 if len(c["rarity"]) <= 2 else 46
        d.rectangle([x, y, x + bw, y + 30], fill=rar["color"])
        d.text((x + 8, y + 2), c["rarity"], font=f_badge, fill=(20, 20, 20))
        d.rectangle([x, y + TH, x + TW, y + TH + LABEL], fill=(28, 30, 26))
        label = c["name"]
        size = 24
        while size > 13:
            f_name = ImageFont.truetype(FONT, size)
            if d.textlength(label, font=f_name) <= TW - 12:
                break
            size -= 1
        tw = d.textlength(label, font=f_name)
        d.text((x + (TW - tw) / 2, y + TH + (LABEL - size) / 2 - 2), label, font=f_name, fill=(238, 230, 210))

    path = os.path.join(ROOT, "art", "%s_contact_sheet.jpg" % sid)
    sheet.save(path, "JPEG", quality=90, optimize=True)
    print("sheet", path, sheet.size)


def main():
    grand = 0
    for sid in TITLES:
        cards = [c for c in DATA["cards"] if c["seriesId"] == sid]
        size = convert(cards)
        grand += size
        print("%s %d장 합계 %.2f MB" % (sid, len(cards), size / 1024 / 1024))
        contact_sheet(sid, cards)
    print("신규 105장 합계 %.2f MB" % (grand / 1024 / 1024))
    all_size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith(".webp"))
    print("전체 %d장 %.2f MB" % (len([f for f in os.listdir(OUT) if f.endswith('.webp')]), all_size / 1024 / 1024))


if __name__ == "__main__":
    main()
