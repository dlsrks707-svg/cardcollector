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

---

# 산골마을 25종 (v1.0.2)

공통 접두: `vertical portrait orientation, tall 2:3 composition, `
공통 접미: `, bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `woodcutter.png` | waist-up portrait of a sturdy human woodcutter from a mountain village, plaid wool shirt, rolled sleeves, leather suspenders, axe over one shoulder, wood shavings on his shoulders, friendly weathered face, rustic mountain village with pine trees and stone cottages behind him |
| `shepherd.png` | cheerful young human shepherd boy in a mountain meadow, freckles, straw hat, wool cloak, wooden shepherd's crook, a small fluffy sheep beside him |
| `millworker.png` | burly human mill worker, rolled linen shirt, leather cap, flour dust on his arms, carrying a heavy sack, wooden watermill and stream behind him |
| `farmer.png` | sun-browned human farmer holding a hoe, wide straw hat, patched work clothes, vegetable rows and a rustic wooden fence behind him |
| `porter.png` | lean human forest trail porter, big wicker backpack with rope and bundles, bandana, sturdy boots, mountain forest path behind him |
| `slime.png` | round mossy stone slime monster with pebbles embedded in its body, goofy cheerful eyes, tiny stubby stone arms, sitting on a mountain trail |
| `bat.png` | cave vampire bat with huge ears and tiny fangs, curious mischievous face, hanging upside down at a cave mouth with stalactites and moonlight behind |
| `herbalist.png` | hooded human herb gatherer, wicker basket of herbs on one arm, leather satchel, green cloak, sunlit forest clearing behind |
| `baker.png` | young human baker's apprentice, white apron with flour handprints, holding a tray of round bread, cozy bakery interior with a brick oven behind |
| `guard.png` | old human outpost soldier, dented iron helmet, patched tabard, worn spear, tired but kind face, leaning by a wooden watchtower in the mountains |
| `acorn_kid.png` | small beastfolk child with fluffy squirrel ears and a bushy tail, gathering acorns into a wicker basket, striped scarf, autumn pine forest behind |
| `goblin_trader.png` | wandering goblin merchant with a huge patchwork backpack, scales and trinkets hanging from his belt, sly toothy grin, dusty mountain road behind |
| `miner.png` | young dwarf apprentice miner, oversized helmet with a lit candle, pickaxe on his shoulder, dirt smudges on his face, mine entrance behind |
| `pass_guard.png` | stern human mountain pass guard in a fur-lined cloak, halberd in hand, war horn at his belt, stone gate in a snowy mountain pass behind |
| `scout.png` | elf mountain scout in a hooded green cloak, longbow across the back, eagle feather in her hair, rocky pine-covered ledge behind |
| `harpy.png` | harpy guarding her nest, large feathered wings spread, sharp talons, fierce protective expression, cliff nest with eggs, windy mountain sky behind |
| `apprentice_smith.png` | young dwarf apprentice blacksmith, leather apron, hammer and tongs, soot on his arms, glowing forge and stone smithy behind |
| `forest_hunter.png` | quiet beastfolk hunter with wolf ears and a grey tail, hooded leather armor, short bow, shadowed pine forest behind |
| `elder_godwin.png` | elderly human village elder with a long gray beard, carved wooden staff, wool robe with a bronze brooch, warm wise eyes, rustic village square behind |
| `clara.png` | warm sturdy human baker woman, flour on her cheek, linen apron, holding a fresh round loaf, wooden bakery doorway behind her |
| `baren.png` | sharp-eyed elf scout with a green hood, signal horn at his chest, wind-blown cloak, misty mountain ridge behind |
| `marta.png` | old human herb woman with a gray bun, knitted shawl, basket of glowing green herbs, knowing smile, cottage garden behind |
| `dolf.png` | stout dwarf gatekeeper with a braided red beard, heavy round shield and iron spear, proud stance, stone gatehouse behind |
| `hagen.png` | retired master blacksmith dwarf with massive arms and a gray braided beard, forge hammer over his shoulder, scars, workshop full of blades behind |
| `miel.png` | elf markswoman with long silver hair, dark green cloak, ornate longbow, calm deadly gaze, misty ravine at dawn behind |

원본은 1024×1536 PNG입니다. APK 탑재본은 2:3 중앙 크롭 후 480×720 WebP(quality 76)로 변환했습니다.
(25장 합계 약 1.0MB, 카드 일러스트 32장 합계 약 1.45MB.)

```bash
# 산골마을 25장 → APK 탑재본 변환 (Pillow)
python3 - <<'PY'
from PIL import Image
names = ['woodcutter','shepherd','millworker','farmer','porter','slime','bat','herbalist','baker',
         'guard','acorn_kid','goblin_trader','miner','pass_guard','scout','harpy','apprentice_smith',
         'forest_hunter','elder_godwin','clara','baren','marta','dolf','hagen','miel']
for n in names:
    im = Image.open(f'art/raw/{n}.png').convert('RGB')
    w, h = im.size
    th = int(w * 1.5)
    if th <= h:
        top = (h - th) // 2
        im = im.crop((0, top, w, top + th))
    im.resize((480, 720), Image.LANCZOS).save(
        f'app/src/main/assets/cards/{n}.webp', 'WEBP', quality=76, method=6)
PY
```
