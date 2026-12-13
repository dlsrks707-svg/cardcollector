# 카드 일러스트 생성 기록

`images` 명령으로 생성한 7종의 프롬프트입니다. 같은 프롬프트로 다시 만들 수 있습니다.

공통 화풍: `bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no border, no frame`
공통 배경: `dark tavern interior with candles in warm amber and deep brown`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `tom.png` | waist-up portrait of a burly middle-aged human innkeeper named Tom, warm confident grin and thick brown mustache, leather apron, raising a foaming wooden mug, iron ring of keys at his belt, standing behind a wooden tavern bar |
| `gambler.png` | sly human con-man gambler, sharp narrow eyes, cocky smirk with a gold tooth, black hair slicked back, dark purple hooded cloak over a fine vest, fanning a hand of playing cards, one ace up his sleeve, dice on the table |
| `dwarf.png` | drunk dwarf axe warrior, short and stocky, huge red braided beard and bulbous nose, flushed laughing face, horned iron helmet, chainmail and fur pauldrons, massive battle axe on one shoulder, wooden ale mug spilling foam |
| `adventurer.png` | boastful human adventurer, cocky wide grin, chin up, hand on hip and other pointing at himself, flashy but dented shiny plate armor, red cape, oversized pauldrons, foot on a stool |
| `goblin.png` | small green goblin pickpocket, huge pointed ears, mischievous toothy grin, oversized dark hood and patched leather vest, long nimble fingers lifting a coin purse from a noble behind him, dagger at the belt, crouched low |
| `elf.png` | grumpy tall elf archer, long pointed ears, sharp annoyed scowl and one raised eyebrow, dark green hood and forest leather cloak, carved longbow across the back, quiver of arrows, arms crossed |
| `mage.png` | nervous nameless human mage, shabby oversized blue robe and a wide crooked pointed hat, messy hair, cracked wooden staff with a faint glowing blue crystal, clutching an old spellbook, sparks floating around |

원본은 1024×1536 PNG입니다. 앱 탑재본은 중앙을 2:3으로 크롭해 640×960 WebP(quality 82)로 변환했습니다.

```bash
# 원본 → APK 탑재본 변환 (Pillow)
python3 - <<'EOF'
from PIL import Image
for name in ['tom','gambler','dwarf','adventurer','goblin','elf','mage']:
    im = Image.open(f'art/raw/{name}.png').convert('RGB')
    w, h = im.size
    th = int(w * 1.5)
    if th <= h:
        top = (h - th) // 2
        im = im.crop((0, top, w, top + th))
    im.resize((640, 960), Image.LANCZOS).save(
        f'app/src/main/assets/cards/{name}.webp', 'WEBP', quality=82, method=6)
EOF
```
