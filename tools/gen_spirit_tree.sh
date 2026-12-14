#!/bin/bash
# 🌳 정령의 고대 신목 25종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="ancient colossal world tree with glowing bioluminescent moss, huge twisted roots, a mossy spring between the roots, floating leaves and fireflies, deep green and gold forest canopy"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen leaf_whisper_child "a small translucent child spirit made of drifting leaves, glowing green eyes, cupped hands holding one leaf, floating among giant tree roots, $B behind it" &
gen acorn_gatherer_squirrel "waist-up portrait of a cheerful beastfolk squirrel girl with fluffy ears and a big bushy tail, cheeks stuffed with acorns, wicker basket of acorns, patched green vest, $B behind her" &
gen sapling_tender "waist-up portrait of a gentle elf gardener kneeling beside a glowing sapling, clothes woven from leaves, watering it with a small clay pot, singing softly, $B behind her" &
gen moss_spring_sprite "a playful water spirit shaped from a splashing spring, mossy green hair, water droplets orbiting it, sitting in a mossy pool between roots, $B behind it" &
gen bark_scraper_beaver "waist-up portrait of a sturdy beastfolk beaver with a flat tail and buck teeth, holding a chisel and a strip of dead bark, leather apron, $B behind him" &
wait

gen root_path_guide "waist-up portrait of a lean elf guide with a lantern and a knotted walking stick, pointing down a root tunnel, mossy hood, $B behind him" &
gen dew_drop_wisp "a tiny glowing dewdrop spirit shaped like a round flame, hanging from a leaf tip at dawn, rainbow refractions in the drop, $B behind it" &
gen wind_chime_herbalist "waist-up portrait of an elf herbalist with a basket of herbs, small brass wind chimes hanging from her staff, head tilted listening to the wind, $B behind her" &
gen tree_hollow_bee_keeper "waist-up portrait of a beastfolk bear keeper holding a honeycomb frame, calm bees circling him, thick leather gloves, a tree hollow full of honeycomb behind him, $B" &
gen mossy_beetle_herder "waist-up portrait of a small beastfolk herder with a shepherd's crook, driving a herd of round beetles covered in moss along a root path, $B behind him" &
wait

gen root_knot_carver "waist-up portrait of an old elf woodcarver shaping a root knot with a small chisel, wood shavings on his lap, calm satisfied smile, $B behind him" &
gen spring_water_bearer "a spirit made of clear water carrying a cracked wooden bucket that spills nothing, walking along a giant root, $B behind it" &
gen glow_moth_lamp_lighter "a spirit lamplighter surrounded by a swarm of glowing white moths, holding a long pole with a small flame, night forest path, $B behind it" &
gen old_grove_singer "waist-up portrait of an elderly elf singer with her ear pressed to a giant tree trunk, eyes closed, faint musical notes in the air, leaf cloak, $B behind her" &
gen thicket_warden "waist-up portrait of a beastfolk wolf warden half hidden in a dense thicket, wary eyes, one hand raised in warning, worn leather armor, $B behind him" &
wait

gen four_season_sprite "a spirit split into four seasonal halves swirling around one body: spring blossoms, summer green, autumn red leaves and winter frost, $B behind it" &
gen bark_armor_shaper "waist-up portrait of a strong elf artisan hammering layered bark armor on a wooden anvil, leaf apron, focused eyes, $B behind him" &
gen root_bridge_builder "waist-up portrait of a beastfolk otter builder weaving thick roots into a rope bridge over a gorge, coil of rope on his shoulder, $B behind him" &
gen sylvia "waist-up portrait of a young elf spirit-summoner named Sylvia in a dark green robe with silver runes, one hand raised with a small wind spirit circling her fingers, seven small scars on her forearm, $B behind her" &
gen lina "waist-up portrait of a graceful elf dancer named Lina mid-spin among falling leaves, layered green skirts, bare feet on moss, joyful expression, $B behind her" &
wait

gen torn "waist-up portrait of a massive beastfolk boar guardian named Torn, bark-like hide, roots coiling around his arms, kind earthy eyes, $B behind him" &
gen zephyr "a majestic wind spirit king made of swirling green wind currents, crown of leaves, translucent body, the forest bending around him, $B behind him" &
gen naia "an elegant water spirit queen with flowing liquid hair and a dress of falling water, sitting in a spring with ripples and small fish, $B behind her" &
gen silvanus "a colossal ancient guardian spirit of the world tree, body of bark and antlers, standing among the roots, tiny lights of the forest around him, $B behind him" &
if [ ! -s "$OUT/ariella.png" ] && [ -s "$OUT/spirit_test.png" ]; then cp "$OUT/spirit_test.png" "$OUT/ariella.png"; echo "ariella: reused spirit_test.png"; fi
wait

echo done
ls -la "$OUT"/*.png | wc -l
