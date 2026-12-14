#!/bin/bash
# 🌀 뒤틀린 차원의 틈 15종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="a vertical glowing rift in the air above a ruined room, mirrored shards floating, blue violet void light, doubled and distorted architecture"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen rift_scrap_picker "waist-up portrait of a hooded otherworld figure picking strange alloy scraps near a glowing rift, a bag of odd metal on his back, $B behind him" &
gen mirror_shard_crawler "a creature made of crawling mirror shards, a different face in every shard, dragging itself across the floor, $B behind it" &
gen gear_wraith "a wraith made of broken clock gears, a ticking spring in its chest, distorted clock shadows, $B behind it" &
gen void_ink_copier "waist-up portrait of an otherworld scribe writing with black void ink, letters vanishing and reappearing on the page, $B behind him" &
gen hollow_armor_sentry "an empty suit of armor standing guard with a halberd, nothing inside the helmet but darkness, $B behind it" &
wait

gen static_imp "a small imp with hair standing up from static electricity, one sparking finger held out in greeting, $B behind it" &
gen rift_compass_maker "waist-up portrait of a construct artisan assembling a brass compass whose needle points at the rift, tiny tools, $B behind him" &
gen shadow_tailor "waist-up portrait of an otherworld tailor cutting a living shadow with large scissors, coats made of shadow hanging behind him, $B" &
gen eclipse_herald "waist-up portrait of a demon herald appearing during an eclipse, dark sun behind him, one finger raised as if speaking, $B behind him" &
gen zerath "waist-up portrait of a dimensional hunter named Zerath with seven different weapons strapped on his back, scarred leather coat, $B behind him" &
wait

gen kajik "waist-up portrait of a void tracker named Kajik reading an empty gap in the air shaped like a person, hooded cloak, $B behind him" &
gen vorg "waist-up portrait of a mechanical archivist named Vorg holding a glass record plate with both hands, brass body, careful posture, $B behind him" &
gen niala "waist-up portrait of a mirror illusionist named Niala, her reflection in a tall mirror speaking on its own, silver veil, $B behind her" &
gen azathoth "a rift watcher named Azathoth, many calm eyes inside a tear in reality, no mouth, eerie stillness, $B around it" &
gen cthula "a colossal sleeper beyond the rift, tentacled silhouette under a swelling dark ocean, one eye opening, $B behind it" &
wait

echo done
ls -la "$OUT"/*.png | wc -l
