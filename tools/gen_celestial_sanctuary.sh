#!/bin/bash
# ☁️ 천공의 성역 25종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="a floating white marble sanctuary above the clouds, golden bells, tall arches with colored light, drifting cloud floor, radiant sky"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen bell_ringer_acolyte "waist-up portrait of a young human acolyte holding a bell rope with both hands, holding his breath, marble belfry, $B behind him" &
gen cloud_sheep_herder "waist-up portrait of a celestial shepherd with fluffy cloud sheep, his back wet from rain-heavy sheep, sky meadow, $B behind him" &
gen feather_sweeper "waist-up portrait of a human sweeper with a broom and a sack full of white feathers, marble hall, $B behind him" &
gen light_moth_chorister "a small glowing moth spirit in a choir robe singing at the back row, wings folded like a book, $B behind it" &
gen stair_mason "waist-up portrait of a human mason carving a white marble stair that fades into the clouds, chisel and mallet, $B behind him" &
wait

gen prayer_candle_maker "waist-up portrait of a human candle maker holding a candle that lights itself, warm workshop, $B behind him" &
gen mist_veil_spirit "a spirit of soft mist spreading a thin veil over the lower sanctuary, gentle face, $B behind it" &
gen hymn_book_binder "waist-up portrait of a human bookbinder stitching a hymnal with white thread, stacks of songbooks, $B behind him" &
gen holy_water_bearer "waist-up portrait of a priest carrying two buckets of glowing holy water before sunrise, quiet smile, $B behind him" &
gen dawn_bell_herald "waist-up portrait of a celestial herald with small white wings and a hand bell, announcing dawn above the clouds, $B behind him" &
wait

gen cloud_loom_weaver "waist-up portrait of a celestial weaver at a loom made of clouds, weaving translucent cloth, $B behind her" &
gen candle_wisp_keeper "a spirit keeper holding a candle burning with a blue flame, a small record book in the other hand, $B behind it" &
gen wing_feather_fletcher "waist-up portrait of a celestial fletcher plucking a feather from his own wing to fletch an arrow, calm expression, $B behind him" &
gen choir_conductor "waist-up portrait of a human choir conductor with open palms, a choir of soft light behind him, intense focus, $B" &
gen halo_polisher "waist-up portrait of a celestial polishing a floating golden halo with a cloth, a glass bowl of broken halo shards beside him, $B behind him" &
wait

gen storm_glass_reader "waist-up portrait of a celestial astrologer reading a storm glass full of tiny lightning, storm clouds behind, $B behind him" &
gen reliquary_keeper "waist-up portrait of a human keeper checking small thermometers among glass reliquaries, careful hands, $B behind him" &
gen lightwell_tender "a spirit kneeling beside a well of pure light, blowing softly into the light, $B behind it" &
gen gabrion "waist-up portrait of a paladin commander named Gabrion in ornate white and gold armor with an unreadable engraved crest, stern kind face, $B behind him" &
gen claire "waist-up portrait of a holy maiden named Claire kneeling on the lowest marble step at dawn, hands together, soft sunrise light, $B behind her" &
wait

gen mikaela "waist-up portrait of a celestial guardian named Mikaela holding a long sky spear at the sanctuary gate, wings folded, questioning gaze, $B behind her" &
gen seraphina "waist-up portrait of a six-winged archangel named Seraphina healing a wound by covering it with her wings, gentle tired smile, $B behind her" &
gen uriel "waist-up portrait of a thunder-winged angel named Uriel with wings mid-clap, a small gentle thunderclap, unafraid children below, $B behind him" &
gen raziel "waist-up portrait of an angel of judgment named Raziel holding a huge balance scale weighing a small glowing soul, solemn, $B behind him" &
gen aurelion "waist-up portrait of the archangel commander named Aurelion, wings spread wide, all the light of the sanctuary gathered around him, clouds parting, $B behind him" &
wait

echo done
ls -la "$OUT"/*.png | wc -l
