#!/bin/bash
# ☀️ 신들의 황금 신전 15종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="a golden temple hall with massive gilded columns carved with divine names, floating censers of incense, warm golden light falling from above, polished marble floor"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen gold_leaf_polisher "waist-up portrait of a celestial polisher carefully wiping one gold leaf on a giant temple column, a small jar of new gold leaf beside him, $B behind him" &
gen incense_keeper "a spirit keeper tending a golden incense burner, thin smoke curling up toward a carved divine name, $B behind it" &
gen offering_basket_bearer "waist-up portrait of a minor god carrying a heavy basket of offerings, no altar of his own, slightly confused proud smile, $B behind him" &
gen hymn_organist "waist-up portrait of a celestial organist at a giant golden organ, one key deliberately left unpressed under his hand, $B behind him" &
gen libation_pourer "waist-up portrait of a god pouring wine into many golden cups, his own cup empty at his belt, $B behind him" &
wait

gen star_chart_copier "a spirit copying the constellations of a temple ceiling onto paper, star chart in hand, $B behind it" &
gen oracle_attendant "waist-up portrait of a celestial attendant at an oracle gate holding a name ledger and quill, strict polite expression, $B behind him" &
gen thunder_drum_keeper "waist-up portrait of a god holding a drumstick above a huge thunder drum, his hand trembling slightly, storm clouds above, $B behind him" &
gen dawn_gate_keeper "a spirit opening a massive temple gate at the exact moment of sunrise, first light through the crack, $B behind it" &
gen cassandra "waist-up portrait of an oracle priestess named Cassandra speaking with three fingers raised, divine golden light around her head, $B behind her" &
wait

gen leonas "waist-up portrait of a golden shield knight named Leonas holding a huge shield carved with many god names, most names dark and one glowing, $B behind him" &
gen solaris "waist-up portrait of a solar herald named Solaris standing on the temple roof catching the first light of dawn in both hands, $B behind her" &
gen moira "waist-up portrait of a fate goddess named Moira weaving glowing threads of fate, a wall of thread skeins marked with old cuts behind her, $B" &
gen astra "waist-up portrait of a star goddess named Astra lighting a single star in the highest temple tower, countless dark stars around her, $B behind her" &
gen archaon "waist-up portrait of a primordial creator god named Archaon, calm and immense, a small golden temple resting on his open palm, cosmic stars behind him, $B around him" &
wait

echo done
ls -la "$OUT"/*.png | wc -l
