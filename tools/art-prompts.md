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

---

# 어두운 깊은 숲 25종 (v1.0.3)

공통 접두: `vertical portrait orientation, tall 2:3 composition, `
공통 접미: `, bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame`
공통 분위기: 밤의 깊은 숲 — 짙은 청록·남색 그림자, 달빛, 따뜻한 횃불 불빛 대비.

| 파일 | 프롬프트 요지 |
| --- | --- |
| `lost_torchbearer.png` | lost human torchbearer wandering a pitch-dark deep forest, soot-stained hooded cloak, gripping a burning torch, fearful determined face lit orange from below, glowing eyes in the dark behind |
| `forest_outpost_bandit.png` | smug human bandit in an abandoned forest watchpost, patched leather, ragged green hood, stolen pack, rusty short sword, moonlit overgrown tower behind |
| `trap_poacher.png` | wiry human poacher kneeling to set a steel trap in dark undergrowth, muddy brown cloak, snares at his belt, sharp calculating eyes, twisted roots in deep blue night |
| `moss_slime.png` | round cheerful moss slime covered in moss and tiny mushrooms, goofy glowing yellow eyes, rolling on the mossy floor, gnarled roots and blue moonlight behind |
| `shadow_bat.png` | shadow bat with ragged black wings and glowing red eyes, hanging upside down from a dead branch, purple moonlight, mischievous fanged grin |
| `spore_mushroom.png` | large walking mushroom monster with a spotted purple cap, glowing sickly yellow-green spores, smug sleepy eyes, damp forest floor with fallen logs |
| `thorn_goblin.png` | scrawny green goblin nesting inside a bramble of black thorns, thorn crown, cheeky toothy grin, splintered wooden spear |
| `midnight_herbalist.png` | calm human herb gatherer at midnight, dark green hooded cloak, basket of faintly glowing pale-blue night flowers, silver moonlight through black branches |
| `ruin_explorer.png` | curious human ruin explorer in a mossy ruined stone temple, worn leather coat, satchel of carved tablets, lantern and charcoal rubbing paper, broken pillars behind |
| `forest_warden.png` | stern elf forest warden at the forest border, tall spear planted in the ground, dark green leather armor, long pale hair, sharp amber eyes, misty treeline |
| `nightmist_scout.png` | stealthy elf scout emerging from thick night mist, dark grey hood, only glowing violet eyes visible, bow half raised, black pines behind |
| `vine_orc.png` | massive green orc with thorny vines wrapped around his arms, bark-like skin, glowing yellow eyes, enormous twisted roots |
| `darkfeather_harpy.png` | harpy with glossy black feathers and tattered wings, sharp talons, piercing yellow eyes, perched on a dead branch, one black feather falling |
| `veteran_bounty_hunter.png` | scarred middle-aged human bounty hunter, long dark coat, wide-brimmed leather hat, crossbow, rope and wanted notices, foggy black pines |
| `ancient_tree_guard.png` | tall elf guardian in living bark-and-moss armor under an enormous ancient tree, long braided hair, glowing green eyes, carved wooden spear |
| `shadow_tracker.png` | lean elf tracker crouched on a shadowy branch, black hood and face wrap, twin curved knives, pale eyes reflecting moonlight |
| `venom_swamp_siren.png` | sinister swamp siren with pale green skin and wet black hair, high-collared moss-green shawl and driftwood shoulder armor, glowing fish scales, webbed fingers, poisonous foggy swamp |
| `horned_orc_warrior.png` | huge muscular orc warrior with enormous curved horns hung with broken weapons and splinters, iron shoulder plate, snarling, dark clearing |
| `brennan.png` | brave human torch guide Brennan, warm brown leather coat and scarf, holding a burning torch high, ember lantern at his belt, kind confident grin |
| `vera.png` | mysterious human poison apothecary Vera, deep purple hooded robe, black-stained fingertips, vials of glowing green venom, sharp knowing smirk |
| `silen.png` | graceful elf archer Silen perched high in a dark tree, dark teal hood, long silver-white hair, drawn ornate longbow with a glowing arrow, amused violet eyes |
| `grok.png` | massive orc warlord Grok wearing a jagged crown of black thorns, bone and iron armor, glowing red eyes, spiked club, throne of twisted roots |
| `nora.png` | serene elf watcher Nora on a high branch under a crescent moon, dark blue hooded cloak with silver embroidery, glowing moonstone |
| `galen.png` | brooding human wandering knight Galen in a black forest, battered dark steel armor without heraldry, torn cloak, greatsword on his shoulder, scarred tired face |
| `aurelia.png` | ancient elegant elf sage Aurelia in the deepest forest, long silver hair, deep-green and gold robes, glowing runes around her hands, enormous glowing ancient tree |

원본은 1024×1536 PNG입니다. APK 탑재본은 2:3 중앙 크롭 후 480×720 WebP(quality 76)로 변환했습니다.
(25장 합계 약 0.74MB, 카드 일러스트 57장 합계 약 2.27MB.)

변환·콘택트 시트 생성은 `python3 tools/make_dark_forest_art.py` 하나로 처리합니다.
(5×5 시트 `art/dark_forest_contact_sheet.jpg`, 등급 배지·이름 라벨 포함.)

---

# 으스스한 공동묘지 25종 (v1.0.5)

공통 접두: `vertical portrait orientation, tall 2:3 composition, `
공통 접미: `, bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame`
공통 배경: `spooky old graveyard with crooked cracked tombstones, huge full moon, floating pale blue will-o-wisp flames, purple and teal night mist`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `gravekeeper_assistant.png` | cheerful young human graveyard keeper assistant cleaning a cracked gravestone with a wet cloth at dusk, apron, wooden bucket of water, crooked tombstones and full moon behind |
| `night_torch_sentry.png` | wary human night sentry patrolling with a burning oil torch, dark leather coat and hood, iron lantern at his belt, suspicious narrowed eyes |
| `rookie_grave_robber.png` | nervous young human grave robber gripping a shovel with trembling hands, small lantern, sweat drop, guilty wide eyes, half-dug grave behind |
| `rusty_blade_skeleton.png` | friendly skeleton warrior holding a rusty broken short sword, chipped bone armor and leather straps, glowing blue eye sockets, sheepish grin |
| `rattling_bone_dog.png` | cute skeletal dog with bare bones and glowing blue eye sockets, wagging its curved spine like a tail, happy grin on a graveyard path |
| `blue_wisp.png` | cute floating pale blue will-o'-wisp flame creature with a simple glowing face, wispy flame trail, drifting between cracked tombstones |
| `gravestone_spider.png` | large eerie spider with a stony grey patterned abdomen perched in the crack of a broken gravestone, silver web threads, many glowing pale blue eyes |
| `graveyard_stonemason.png` | focused middle-aged human stonemason carving a name into a gravestone with a chisel and mallet, dusty apron, goggles pushed up |
| `requiem_priest.png` | gentle human requiem priest in dark grey robes holding a smoking incense burner, curling incense smoke, calm sorrowful eyes, silver holy symbol |
| `wild_grave_crow.png` | big wild crow with glossy black feathers and glowing pale blue eyes perched on an iron cemetery fence, head tilted, moonlight rim on wings |
| `grave_shield_skeleton.png` | skeleton guard holding a large battered shield with its emblem worn blank, dented bone armor, steady glowing blue eye sockets |
| `wandering_mist_ghost.png` | translucent pale ghost with flowing mist instead of legs, drifting through gravestones, softly glowing outline, hollow gentle eyes |
| `mossy_gravestone_golem.png` | hulking golem made of broken gravestone slabs bound with green moss and vines, carved names on its stone body, glowing teal cracks |
| `veteran_gravekeeper.png` | old veteran human gravekeeper with grey beard, long green coat and wide hat, holding a lantern and walking staff, kind tired eyes |
| `silver_inquisitor.png` | stern human inquisitor in a high-collared dark coat with silver trim, silver blade wreathed in cold frost, pale hair, sharp cold eyes |
| `chained_skeleton_warden.png` | skeleton warden wrapped in heavy iron chains holding a ring of rusted keys, guarding a tall iron cemetery gate |
| `graveyard_hound.png` | menacing undead hound with patchy dark fur and exposed ribs, glowing pale green eyes that never rot, snarling at a cemetery fence |
| `rotten_coffin_mummy.png` | wrapped mummy in rotting bandages carrying a cracked old oak coffin on its back, faded burial cloth, hollow tired eyes |
| `camilla.png` | elegant human requiem priestess Camilla, long silver hair, dark violet hooded robe with silver embroidery, ringing a small silver bell, serene smile |
| `darius.png` | brooding human wandering swordsman Darius, black hooded cloak over dark leather armor, hand on a sheathed longsword, scarred calm face |
| `balthazar.png` | skeleton general Balthazar in ancient frost-covered armor with a tattered cape, icy blue glow in his eye sockets, horned helmet, broken sword raised |
| `mordus.png` | spectral wraith lord Mordus in a floating tattered dark robe, skeletal hands raised, cracked gravestones levitating around him, glowing violet eyes |
| `eileen.png` | calm human lantern keeper Eileen in a long deep blue coat and hood, brass lantern with an unquenchable pale blue flame, gentle knowing smile |
| `valentin.png` | ancient undead lord Valentin rising from an ebony black coffin wrapped in blooming dark red rose vines, formal black noble coat, pale elegant face, polite smile |
| `eleonora.png` | serene motherly undead saint Eleonora, long silver veil, modest high-necked flowing pale silver-grey gown with wide sleeves, hands cupped around a pale blue flame |

원본은 1024×1536 PNG입니다. APK 탑재본은 2:3 중앙 크롭 후 480×720 WebP(quality 76)로 변환했습니다.
(25장 합계 약 0.91MB, 카드 일러스트 82장 합계 약 3.07MB.)

변환·콘택트 시트 생성은 `python3 tools/make_spooky_graveyard_art.py` 하나로 처리합니다.
(5×5 시트 `art/spooky_graveyard_contact_sheet.jpg`, 등급 배지·이름 라벨 포함.)

---

# 시끌벅적 미친박사의 연구실 25종 (v1.0.6)

공통 접두: `vertical portrait orientation, tall 2:3 composition, `
공통 접미: `, bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame`
공통 배경: `cluttered mad scientist laboratory with bubbling green and purple flasks, brass gears and clockwork machines, glowing tesla coil with electric sparks, stone brick walls, shelves of glass jars`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `bottle_washer_assistant.png` | tired young human lab assistant scrubbing a soot-blackened glass flask with a long brush, rolled-up sleeves, wet stained apron, dark circles under his eyes |
| `welding_goggle_apprentice.png` | cheerful young dwarf apprentice welder in a leather apron, big welding goggles pushed up, short singed beard, sparks flying from a welding rod |
| `test_tube_slime.png` | cute round green slime creature with simple blinking eyes inside a glass test tube, tiny bubbles, cork stopper beside it |
| `clockwork_gear_mouse.png` | small steampunk mechanical mouse built from brass gears and a clockwork spring, glowing blue lens eyes, sprinting across a lab table |
| `cracked_flask_imp.png` | tiny mischievous green imp with pointy ears inside a large cracked glass flask, lifting a pot lid with green steam escaping, cheeky grin |
| `creaking_steel_claw.png` | long articulated steel claw arm hanging from the ceiling gripping a small glass test tube, hinges and rivets, one loose screw, apologetic tilt |
| `soot_stoker_dwarf.png` | stocky dwarf stoker with a soot-covered face and braided beard, thick leather gloves, heavy iron poker, glowing furnace coals beside him |
| `blast_apron_apothecary.png` | calm human apothecary in a thick leather blast apron covered in scorch marks, goggles around his neck, holding a bubbling green vial |
| `steam_pipe_fixer.png` | burly dwarf pipe fitter with a huge wrench on his shoulder, white steam bursting from a pressure valve, goggles, thick mustache |
| `electrified_jar_bat.png` | cute small bat with frizzed-up fur and glowing blue eyes flying around a tesla coil, tiny electric arcs crackling on its fur, glass jar nearby |
| `bubbling_potion_golem.png` | chubby golem with a transparent glass body filled with bubbling green potion, bubbles floating inside, brass limbs, simple happy face |
| `copper_observer_drone.png` | small copper flying drone with one big camera-lens eye and little propeller wings, holding a tiny notebook and quill, rivets and pipes |
| `poison_mist_toad.png` | plump purple toad with glowing spots puffing purple mist from its mouth, hiding under a wooden laboratory workbench, big wary eyes |
| `chief_reagent_blender.png` | confident middle-aged human master reagent blender in a stained lab coat, pouring two vials together without measuring, swirling colorful fumes |
| `high_voltage_coil_master.png` | focused dwarf coil master winding copper wire around a large glass lightning jar, arcs of electricity and blue ozone glow, thick leather gloves |
| `steam_gauntlet_gate_golem.png` | bulky guard golem with riveted steel body and huge steam gauntlets, blasting a jet of white steam from its palm, glowing orange eye slit, at a heavy lab door |
| `six_legged_mutant_chimera.png` | cute strange six-legged chimera pet with mismatched animal features, patchy fur and small brass leg braces, six little paws, curious eyes |
| `winged_messenger_automaton.png` | small brass automaton with flapping brass wings carrying a rolled blueprint, clockwork gears at its joints, bird-like head, flying in the lab |
| `bron.png` | jolly dwarf engineer Bron with half his beard singed short and a spark in the remaining hair, soot on his cheeks, rolled blueprint and pencil, big grin |
| `clara_lab.png` | fearless young human female researcher Clara, messy auburn hair, modest stained lab coat buttoned high, drinking from a bubbling pink flask, ink-stained fingers, reckless grin |
| `voltric.png` | massive heavy-armored robot guardian Voltric with riveted steel plating, huge vault door behind him, glowing amber eye, big ring of keys |
| `theodore.png` | young human male magitech engineer Theodore in a leather coat with copper fittings, holding a glass sphere containing a trapped lightning bolt, glowing blue eyes |
| `mirka.png` | elegant clockwork doll Mirka with brass joints and a visible winding key in her chest, porcelain face, modest high-collared dress, delicate tools in her hands |
| `grimbol.png` | master dwarf blacksmith Grimbol with a braided brass-colored beard and leather smith apron, hammer in hand, intricate brass machine parts around him |
| `ludwig.png` | wild-haired mad scientist Ludwig with white hair sticking out in every direction, soot on his face, cracked goggles, smoking flask, delighted maniacal grin, small explosion behind him |

원본은 1024×1536 PNG입니다. APK 탑재본은 2:3 중앙 크롭 후 480×720 WebP(quality 76)로 변환했습니다.
(25장 합계 약 1.42MB, 카드 일러스트 107장 합계 약 4.49MB.)

변환·콘택트 시트 생성은 `python3 tools/make_mad_lab_art.py` 하나로 처리합니다.
(5×5 시트 `art/mad_lab_contact_sheet.jpg`, 등급 배지·이름 라벨 포함.)

---

# 신규 5개 시리즈 105종 (v1.1.0)

공통 접두: `vertical portrait orientation, tall 2:3 composition, `
공통 접미: `, bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame`

## 정령의 고대 신목 (v1.1.0)

공통 배경: `ancient colossal world tree with glowing bioluminescent moss, huge twisted roots, a mossy spring between the roots, floating leaves and fireflies, deep green and gold forest canopy`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `leaf_whisper_child.png` | a small translucent child spirit made of drifting leaves, glowing green eyes, cupped hands holding one leaf, floating among giant tree roots |
| `acorn_gatherer_squirrel.png` | waist-up portrait of a cheerful beastfolk squirrel girl with fluffy ears and a big bushy tail, cheeks stuffed with acorns, wicker basket of acorns, patched green vest |
| `sapling_tender.png` | waist-up portrait of a gentle elf gardener kneeling beside a glowing sapling, clothes woven from leaves, watering it with a small clay pot, singing softly |
| `moss_spring_sprite.png` | a playful water spirit shaped from a splashing spring, mossy green hair, water droplets orbiting it, sitting in a mossy pool between roots |
| `bark_scraper_beaver.png` | waist-up portrait of a sturdy beastfolk beaver with a flat tail and buck teeth, holding a chisel and a strip of dead bark, leather apron |
| `root_path_guide.png` | waist-up portrait of a lean elf guide with a lantern and a knotted walking stick, pointing down a root tunnel, mossy hood |
| `dew_drop_wisp.png` | a tiny glowing dewdrop spirit shaped like a round flame, hanging from a leaf tip at dawn, rainbow refractions in the drop |
| `wind_chime_herbalist.png` | waist-up portrait of an elf herbalist with a basket of herbs, small brass wind chimes hanging from her staff, head tilted listening to the wind |
| `tree_hollow_bee_keeper.png` | waist-up portrait of a beastfolk bear keeper holding a honeycomb frame, calm bees circling him, thick leather gloves, a tree hollow full of honeycomb behind him |
| `mossy_beetle_herder.png` | waist-up portrait of a small beastfolk herder with a shepherd's crook, driving a herd of round beetles covered in moss along a root path |
| `root_knot_carver.png` | waist-up portrait of an old elf woodcarver shaping a root knot with a small chisel, wood shavings on his lap, calm satisfied smile |
| `spring_water_bearer.png` | a spirit made of clear water carrying a cracked wooden bucket that spills nothing, walking along a giant root |
| `glow_moth_lamp_lighter.png` | a spirit lamplighter surrounded by a swarm of glowing white moths, holding a long pole with a small flame, night forest path |
| `old_grove_singer.png` | waist-up portrait of an elderly elf singer with her ear pressed to a giant tree trunk, eyes closed, faint musical notes in the air, leaf cloak |
| `thicket_warden.png` | waist-up portrait of a beastfolk wolf warden half hidden in a dense thicket, wary eyes, one hand raised in warning, worn leather armor |
| `four_season_sprite.png` | a spirit split into four seasonal halves swirling around one body: spring blossoms, summer green, autumn red leaves and winter frost |
| `bark_armor_shaper.png` | waist-up portrait of a strong elf artisan hammering layered bark armor on a wooden anvil, leaf apron, focused eyes |
| `root_bridge_builder.png` | waist-up portrait of a beastfolk otter builder weaving thick roots into a rope bridge over a gorge, coil of rope on his shoulder |
| `sylvia.png` | waist-up portrait of a young elf spirit-summoner named Sylvia in a dark green robe with silver runes, one hand raised with a small wind spirit circling her fingers, seven small scars on her forearm |
| `lina.png` | waist-up portrait of a graceful elf dancer named Lina mid-spin among falling leaves, layered green skirts, bare feet on moss, joyful expression |
| `torn.png` | waist-up portrait of a massive beastfolk boar guardian named Torn, bark-like hide, roots coiling around his arms, kind earthy eyes |
| `zephyr.png` | a majestic wind spirit king made of swirling green wind currents, crown of leaves, translucent body, the forest bending around him |
| `naia.png` | an elegant water spirit queen with flowing liquid hair and a dress of falling water, sitting in a spring with ripples and small fish |
| `silvanus.png` | a colossal ancient guardian spirit of the world tree, body of bark and antlers, standing among the roots, tiny lights of the forest around him |

## 심연의 마왕성 (v1.1.0)

공통 배경: `a vast black demon castle interior with bone arches, iron chandeliers of black candles, crimson banners, cracked stone floor, embers floating in dark air`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `gate_bone_porter.png` | a skeleton porter carrying a huge wooden crate, a couple of ribs cracked, bone castle gate behind him |
| `soot_imp_sweeper.png` | a tiny soot-covered imp sweeper with a broom and bucket, black soot on his horns and cheeks, proud grin |
| `cave_bat_servant.png` | a small bat servant holding a tiny scroll in its feet, big ears, underground cave corridor |
| `iron_cage_rat.png` | a scruffy rat squeezing between iron bars with a bread crumb in its mouth, dungeon cell |
| `candle_wax_ghoul.png` | a ghoul covered in hardened white candle wax, holding a candle snuffer, castle corridor |
| `rack_oil_apprentice.png` | a nervous young demon apprentice oiling a wooden rack with a small oil can, listening to the creak |
| `grave_dirt_ghoul.png` | a ghoul with a shovel and a bundle of grave dirt, simple tombstones below the castle |
| `blood_cellar_butler.png` | waist-up portrait of an elegant demon butler holding a dark red wine bottle, polite bow, cellar racks of bottles |
| `chain_whip_overseer.png` | waist-up portrait of a burly demon overseer with a coiled chain whip over his shoulder, shouting an order, no cruelty on his face |
| `crypt_moth_swarm.png` | a cloud of pale crypt moths eating the cloth covering an ossuary box, bones untouched behind them |
| `bone_glue_cook.png` | an undead cook stirring a huge pot of bone glue, stained apron, steam rising |
| `hell_hound_kennel_keeper.png` | waist-up portrait of a demon kennel keeper with a bucket of meat, three wary hellhounds watching him |
| `tombstone_scribe.png` | an undead scribe carving a name into a tombstone with a chisel, list of names on a board |
| `abyss_forge_smith.png` | waist-up portrait of a demon smith hammering a glowing sword on an anvil, black flames in the forge, sparks |
| `soul_lantern_keeper.png` | an undead keeper hanging a lantern with a faint soul inside, a corridor of hundreds of lanterns behind him |
| `gargoyle_roof_watcher.png` | a stone gargoyle crouched on a castle roof, wings half open, glowing eyes, night sky |
| `blood_pact_notary.png` | waist-up portrait of a demon notary with a quill and a blood-red contract, wax stamp on the desk, thin polite smile |
| `grave_wreath_weaver.png` | an undead weaver making a funeral wreath with thorns left on the stems, coffin flowers |
| `cain.png` | waist-up portrait of a hellfire swordsman named Cain in black armor, flaming sword drawn, candles going out around him |
| `morgana.png` | waist-up portrait of a blood mage named Morgana in a crimson robe, glowing magic circle, one small cut on her palm |
| `gorgon.png` | waist-up portrait of a huge black-iron gate guardian named Gorgon with a tower shield, glowing amber eyes, castle gate behind him |
| `lilith.png` | waist-up portrait of a noble demon lady named Lilith with small horns, elegant black dress, shelves of glass jars holding dreams |
| `belial.png` | waist-up portrait of a bone-winged demon general named Belial, skeletal wings spread, risen soldiers behind him |
| `baal.png` | a colossal abyss lord named Baal as a shadowy giant, one hand hovering over a distant castle, deep red eyes |
| `malganis.png` | waist-up portrait of the first demon king named Malganis on the highest tower, long dark cloak, a contract scroll in his hand, deliberately looking away from the city below |

## 천공의 성역 (v1.1.0)

공통 배경: `a floating white marble sanctuary above the clouds, golden bells, tall arches with colored light, drifting cloud floor, radiant sky`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `bell_ringer_acolyte.png` | waist-up portrait of a young human acolyte holding a bell rope with both hands, holding his breath, marble belfry |
| `cloud_sheep_herder.png` | waist-up portrait of a celestial shepherd with fluffy cloud sheep, his back wet from rain-heavy sheep, sky meadow |
| `feather_sweeper.png` | waist-up portrait of a human sweeper with a broom and a sack full of white feathers, marble hall |
| `light_moth_chorister.png` | a small glowing moth spirit in a choir robe singing at the back row, wings folded like a book |
| `stair_mason.png` | waist-up portrait of a human mason carving a white marble stair that fades into the clouds, chisel and mallet |
| `prayer_candle_maker.png` | waist-up portrait of a human candle maker holding a candle that lights itself, warm workshop |
| `mist_veil_spirit.png` | a spirit of soft mist spreading a thin veil over the lower sanctuary, gentle face |
| `hymn_book_binder.png` | waist-up portrait of a human bookbinder stitching a hymnal with white thread, stacks of songbooks |
| `holy_water_bearer.png` | waist-up portrait of a priest carrying two buckets of glowing holy water before sunrise, quiet smile |
| `dawn_bell_herald.png` | waist-up portrait of a celestial herald with small white wings and a hand bell, announcing dawn above the clouds |
| `cloud_loom_weaver.png` | waist-up portrait of a celestial weaver at a loom made of clouds, weaving translucent cloth |
| `candle_wisp_keeper.png` | a spirit keeper holding a candle burning with a blue flame, a small record book in the other hand |
| `wing_feather_fletcher.png` | waist-up portrait of a celestial fletcher plucking a feather from his own wing to fletch an arrow, calm expression |
| `choir_conductor.png` | waist-up portrait of a human choir conductor with open palms, a choir of soft light behind him, intense focus |
| `halo_polisher.png` | waist-up portrait of a celestial polishing a floating golden halo with a cloth, a glass bowl of broken halo shards beside him |
| `storm_glass_reader.png` | waist-up portrait of a celestial astrologer reading a storm glass full of tiny lightning, storm clouds behind |
| `reliquary_keeper.png` | waist-up portrait of a human keeper checking small thermometers among glass reliquaries, careful hands |
| `lightwell_tender.png` | a spirit kneeling beside a well of pure light, blowing softly into the light |
| `gabrion.png` | waist-up portrait of a paladin commander named Gabrion in ornate white and gold armor with an unreadable engraved crest, stern kind face |
| `claire.png` | waist-up portrait of a holy maiden named Claire kneeling on the lowest marble step at dawn, hands together, soft sunrise light |
| `mikaela.png` | waist-up portrait of a celestial guardian named Mikaela holding a long sky spear at the sanctuary gate, wings folded, questioning gaze |
| `seraphina.png` | waist-up portrait of a six-winged archangel named Seraphina healing a wound by covering it with her wings, gentle tired smile |
| `uriel.png` | waist-up portrait of a thunder-winged angel named Uriel with wings mid-clap, a small gentle thunderclap, unafraid children below |
| `raziel.png` | waist-up portrait of an angel of judgment named Raziel holding a huge balance scale weighing a small glowing soul, solemn |
| `aurelion.png` | waist-up portrait of the archangel commander named Aurelion, wings spread wide, all the light of the sanctuary gathered around him, clouds parting |

## 뒤틀린 차원의 틈 (v1.1.0)

공통 배경: `a vertical glowing rift in the air above a ruined room, mirrored shards floating, blue violet void light, doubled and distorted architecture`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `rift_scrap_picker.png` | waist-up portrait of a hooded otherworld figure picking strange alloy scraps near a glowing rift, a bag of odd metal on his back |
| `mirror_shard_crawler.png` | a creature made of crawling mirror shards, a different face in every shard, dragging itself across the floor |
| `gear_wraith.png` | a wraith made of broken clock gears, a ticking spring in its chest, distorted clock shadows |
| `void_ink_copier.png` | waist-up portrait of an otherworld scribe writing with black void ink, letters vanishing and reappearing on the page |
| `hollow_armor_sentry.png` | an empty suit of armor standing guard with a halberd, nothing inside the helmet but darkness |
| `static_imp.png` | a small imp with hair standing up from static electricity, one sparking finger held out in greeting |
| `rift_compass_maker.png` | waist-up portrait of a construct artisan assembling a brass compass whose needle points at the rift, tiny tools |
| `shadow_tailor.png` | waist-up portrait of an otherworld tailor cutting a living shadow with large scissors, coats made of shadow hanging behind him |
| `eclipse_herald.png` | waist-up portrait of a demon herald appearing during an eclipse, dark sun behind him, one finger raised as if speaking |
| `zerath.png` | waist-up portrait of a dimensional hunter named Zerath with seven different weapons strapped on his back, scarred leather coat |
| `kajik.png` | waist-up portrait of a void tracker named Kajik reading an empty gap in the air shaped like a person, hooded cloak |
| `vorg.png` | waist-up portrait of a mechanical archivist named Vorg holding a glass record plate with both hands, brass body, careful posture |
| `niala.png` | waist-up portrait of a mirror illusionist named Niala, her reflection in a tall mirror speaking on its own, silver veil |
| `azathoth.png` | a rift watcher named Azathoth, many calm eyes inside a tear in reality, no mouth, eerie stillness around it |
| `cthula.png` | a colossal sleeper beyond the rift, tentacled silhouette under a swelling dark ocean, one eye opening |

## 신들의 황금 신전 (v1.1.0)

공통 배경: `a golden temple hall with massive gilded columns carved with divine names, floating censers of incense, warm golden light falling from above, polished marble floor`

| 파일 | 프롬프트 요지 |
| --- | --- |
| `gold_leaf_polisher.png` | waist-up portrait of a celestial polisher carefully wiping one gold leaf on a giant temple column, a small jar of new gold leaf beside him |
| `incense_keeper.png` | a spirit keeper tending a golden incense burner, thin smoke curling up toward a carved divine name |
| `offering_basket_bearer.png` | waist-up portrait of a minor god carrying a heavy basket of offerings, no altar of his own, slightly confused proud smile |
| `hymn_organist.png` | waist-up portrait of a celestial organist at a giant golden organ, one key deliberately left unpressed under his hand |
| `libation_pourer.png` | waist-up portrait of a god pouring wine into many golden cups, his own cup empty at his belt |
| `star_chart_copier.png` | a spirit copying the constellations of a temple ceiling onto paper, star chart in hand |
| `oracle_attendant.png` | waist-up portrait of a celestial attendant at an oracle gate holding a name ledger and quill, strict polite expression |
| `thunder_drum_keeper.png` | waist-up portrait of a god holding a drumstick above a huge thunder drum, his hand trembling slightly, storm clouds above |
| `dawn_gate_keeper.png` | a spirit opening a massive temple gate at the exact moment of sunrise, first light through the crack |
| `cassandra.png` | waist-up portrait of an oracle priestess named Cassandra speaking with three fingers raised, divine golden light around her head |
| `leonas.png` | waist-up portrait of a golden shield knight named Leonas holding a huge shield carved with many god names, most names dark and one glowing |
| `solaris.png` | waist-up portrait of a solar herald named Solaris standing on the temple roof catching the first light of dawn in both hands |
| `moira.png` | waist-up portrait of a fate goddess named Moira weaving glowing threads of fate, a wall of thread skeins marked with old cuts behind her |
| `astra.png` | waist-up portrait of a star goddess named Astra lighting a single star in the highest temple tower, countless dark stars around her |
| `archaon.png` | waist-up portrait of a primordial creator god named Archaon, calm and immense, a small golden temple resting on his open palm, cosmic stars behind him around him |

원본은 1024×1536 PNG입니다. APK 탑재본은 2:3 중앙 크롭 후 480×720 WebP(quality 76)로 변환했습니다.

```bash
python3 tools/make_new_series_art.py   # 105장 WebP 변환 + 시리즈별 콘택트 시트 5장
```
