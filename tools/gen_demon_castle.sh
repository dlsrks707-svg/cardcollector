#!/bin/bash
# 🏰 심연의 마왕성 25종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="a vast black demon castle interior with bone arches, iron chandeliers of black candles, crimson banners, cracked stone floor, embers floating in dark air"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen gate_bone_porter "a skeleton porter carrying a huge wooden crate, a couple of ribs cracked, bone castle gate behind him, $B" &
gen soot_imp_sweeper "a tiny soot-covered imp sweeper with a broom and bucket, black soot on his horns and cheeks, proud grin, $B behind him" &
gen cave_bat_servant "a small bat servant holding a tiny scroll in its feet, big ears, underground cave corridor, $B behind it" &
gen iron_cage_rat "a scruffy rat squeezing between iron bars with a bread crumb in its mouth, dungeon cell, $B behind it" &
gen candle_wax_ghoul "a ghoul covered in hardened white candle wax, holding a candle snuffer, castle corridor, $B behind him" &
wait

gen rack_oil_apprentice "a nervous young demon apprentice oiling a wooden rack with a small oil can, listening to the creak, $B behind him" &
gen grave_dirt_ghoul "a ghoul with a shovel and a bundle of grave dirt, simple tombstones below the castle, $B behind him" &
gen blood_cellar_butler "waist-up portrait of an elegant demon butler holding a dark red wine bottle, polite bow, cellar racks of bottles, $B behind him" &
gen chain_whip_overseer "waist-up portrait of a burly demon overseer with a coiled chain whip over his shoulder, shouting an order, no cruelty on his face, $B behind him" &
gen crypt_moth_swarm "a cloud of pale crypt moths eating the cloth covering an ossuary box, bones untouched, $B behind them" &
wait

gen bone_glue_cook "an undead cook stirring a huge pot of bone glue, stained apron, steam rising, $B behind him" &
gen hell_hound_kennel_keeper "waist-up portrait of a demon kennel keeper with a bucket of meat, three wary hellhounds watching him, $B behind him" &
gen tombstone_scribe "an undead scribe carving a name into a tombstone with a chisel, list of names on a board, $B behind him" &
gen abyss_forge_smith "waist-up portrait of a demon smith hammering a glowing sword on an anvil, black flames in the forge, sparks, $B behind him" &
gen soul_lantern_keeper "an undead keeper hanging a lantern with a faint soul inside, a corridor of hundreds of lanterns behind him, $B" &
wait

gen gargoyle_roof_watcher "a stone gargoyle crouched on a castle roof, wings half open, glowing eyes, night sky, $B behind it" &
gen blood_pact_notary "waist-up portrait of a demon notary with a quill and a blood-red contract, wax stamp on the desk, thin polite smile, $B behind him" &
gen grave_wreath_weaver "an undead weaver making a funeral wreath with thorns left on the stems, coffin flowers, $B behind him" &
gen cain "waist-up portrait of a hellfire swordsman named Cain in black armor, flaming sword drawn, candles going out around him, $B behind him" &
gen morgana "waist-up portrait of a blood mage named Morgana in a crimson robe, glowing magic circle, one small cut on her palm, $B behind her" &
wait

gen gorgon "waist-up portrait of a huge black-iron gate guardian named Gorgon with a tower shield, glowing amber eyes, castle gate behind him, $B" &
gen lilith "waist-up portrait of a noble demon lady named Lilith with small horns, elegant black dress, shelves of glass jars holding dreams, $B behind her" &
gen belial "waist-up portrait of a bone-winged demon general named Belial, skeletal wings spread, risen soldiers behind him, $B behind him" &
gen baal "a colossal abyss lord named Baal as a shadowy giant, one hand hovering over a distant castle, deep red eyes, $B" &
gen malganis "waist-up portrait of the first demon king named Malganis on the highest tower, long dark cloak, a contract scroll in his hand, deliberately looking away from the city below, $B behind him" &
wait

echo done
ls -la "$OUT"/*.png | wc -l
