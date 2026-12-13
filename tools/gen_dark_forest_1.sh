#!/bin/bash
# 어두운 깊은 숲 25종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen forest_outpost_bandit "waist-up portrait of a smug human bandit living in an abandoned forest watchpost, patched dark leather armor, ragged green hood, a stolen traveler's pack slung over one shoulder, rusty short sword, leaning on a rotting wooden railing, crooked grin, moonlit overgrown watchtower deep in a dark forest behind him" &
gen trap_poacher "waist-up portrait of a wiry human poacher kneeling to set a steel trap in dark forest undergrowth, muddy brown cloak, rope and snares coiled at his belt, hood half pulled back, sharp calculating eyes, twisted roots and ferns around him in deep blue night" &
gen moss_slime "a round cheerful moss slime monster covered in thick green moss and tiny mushrooms, big goofy glowing yellow eyes, stubby arms, rolling along the mossy floor of a dark forest, gnarled tree roots and faint blue moonlight behind" &
gen shadow_bat "a shadow bat monster with huge ragged black wings and glowing red eyes, hanging upside down from a dead twisted branch in a pitch-black forest, faint purple moonlight, mischievous fanged grin, wispy shadowy fur" &
wait
