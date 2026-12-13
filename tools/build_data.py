#!/usr/bin/env python3
"""data/*.json 을 앱이 바로 읽는 js/data.js 로 묶습니다.

카드·시리즈·확률 데이터를 고칠 때는 JSON 만 고치고 이 스크립트를 다시 돌리면 됩니다.
    python3 tools/build_data.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "app", "src", "main", "assets", "data")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "js", "data.js")


def read(name):
    with open(os.path.join(DATA_DIR, name), encoding="utf-8") as f:
        return json.load(f)


def main():
    payload = {
        "config": read("config.json"),
        "races": read("cards.json")["races"],
        "series": read("cards.json")["series"],
        "futureSeries": read("cards.json")["futureSeries"],
        "cards": read("cards.json")["cards"],
    }
    body = json.dumps(payload, ensure_ascii=False, indent=2)
    src = (
        "/* 자동 생성 파일입니다. 고치지 마세요.\n"
        " * 원본: app/src/main/assets/data/config.json, cards.json\n"
        " * 생성: python3 tools/build_data.py\n"
        " */\n"
        "(function (root, factory) {\n"
        "  if (typeof module === 'object' && module.exports) module.exports = factory();\n"
        "  else root.TAVERN_DATA = factory();\n"
        "})(typeof self !== 'undefined' ? self : this, function () {\n"
        "  return " + body + ";\n"
        "});\n"
    )
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(src)
    print("wrote", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
