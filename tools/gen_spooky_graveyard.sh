#!/bin/bash
# 🪦 으스스한 공동묘지 25종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="spooky old graveyard with crooked cracked tombstones, huge full moon, floating pale blue will-o-wisp flames, purple and teal night mist"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen night_torch_sentry "waist-up portrait of a wary human night sentry patrolling a graveyard with a burning oil torch, dark leather coat and hood, soot on his cheek, narrowed suspicious eyes, iron lantern at his belt, $B behind him" &
gen rookie_grave_robber "waist-up portrait of a nervous young human grave robber gripping a shovel with trembling hands, patched dark clothes, small lantern in the other hand, sweat drop on his forehead, guilty wide eyes, half-dug grave and $B behind him" &
gen rusty_blade_skeleton "waist-up portrait of a friendly skeleton warrior holding a rusty broken short sword, chipped bone armor and tattered leather straps, hollow glowing blue eye sockets, sheepish grin, $B behind him" &
gen rattling_bone_dog "a cute skeletal dog with bare bones and glowing blue eye sockets, wagging its curved spine like a tail, sitting on a graveyard path, tongue-less happy grin, $B behind it" &
gen blue_wisp "a cute floating pale blue will-o-wisp flame creature with a simple glowing face, wispy flame trail, drifting between cracked tombstones, cold cyan glow, $B behind it" &
wait

gen gravestone_spider "a large eerie spider with a stony grey patterned abdomen perched in the crack of a broken gravestone, weaving silver web threads, many glowing pale blue eyes, $B behind it" &
gen graveyard_stonemason "waist-up portrait of a focused middle-aged human stonemason carving a name into a gravestone with a chisel and mallet, dusty work apron, stone dust in his hair, protective goggles pushed up, $B behind him" &
gen requiem_priest "waist-up portrait of a gentle human requiem priest in dark grey robes holding a smoking incense burner, thin incense smoke curling up, calm sorrowful eyes, silver holy symbol, $B behind him" &
gen wild_grave_crow "a big wild crow with glossy black feathers and glowing pale blue eyes perched on an iron cemetery fence, head tilted, watching below, moonlight rim on its wings, $B behind it" &
gen grave_shield_skeleton "waist-up portrait of a skeleton guard holding a large battered shield with its emblem worn blank, dented bone armor, steady glowing blue eye sockets, guarding a grave, $B behind him" &
wait

gen wandering_mist_ghost "a translucent pale ghost with flowing mist instead of legs, drifting through gravestones, softly glowing outline, hollow gentle eyes, trailing fog, $B behind it" &
gen mossy_gravestone_golem "a hulking golem made of broken gravestone slabs bound with green moss and vines, carved names visible on its stone body, glowing teal cracks, standing among graves, $B behind it" &
gen veteran_gravekeeper "waist-up portrait of an old veteran human gravekeeper with a weathered face and grey beard, long green coat and wide hat, holding a lantern and a walking staff, kind tired eyes, $B behind him" &
gen silver_inquisitor "waist-up portrait of a stern human inquisitor in a high-collared dark coat with silver trim, holding a silver blade wreathed in cold frost, short pale hair, sharp cold eyes, $B behind him" &
gen chained_skeleton_warden "waist-up portrait of a skeleton warden wrapped in heavy iron chains, holding a ring of rusted keys, guarding a tall iron cemetery gate, glowing blue eye sockets, $B behind him" &
wait

gen graveyard_hound "a menacing undead hound with patchy dark fur and exposed ribs, glowing pale green eyes that never rot, snarling at a cemetery fence, torn ears, $B behind it" &
gen rotten_coffin_mummy "waist-up portrait of a wrapped mummy in rotting bandages carrying a cracked old oak coffin on its back, faded burial cloth, hollow tired eyes, stumbling along a grave path, $B behind him" &
gen camilla "waist-up portrait of an elegant human requiem priestess named Camilla, long silver hair, dark violet hooded robe with silver embroidery, ringing a small silver bell, serene compassionate smile, floating spirit lights around her, $B behind her" &
gen darius "waist-up portrait of a brooding human wandering swordsman named Darius, black hooded cloak over dark leather armor, hand resting on a sheathed longsword, scarred calm face, $B behind him" &
gen balthazar "waist-up portrait of a skeleton general named Balthazar in ancient frost-covered armor with a tattered cape, icy blue glow in his eye sockets, horned helmet, broken sword raised, frost mist, $B behind him" &
wait

gen mordus "waist-up portrait of a spectral wraith lord named Mordus in a floating tattered dark robe, skeletal hands raised, several cracked gravestones levitating around him, glowing violet eyes, swirling purple mist, $B behind him" &
gen eileen "waist-up portrait of a calm human lantern keeper named Eileen in a long deep blue coat and hood, holding a brass lantern with an unquenchable pale blue flame, gentle knowing smile, wisps of spirit light, $B behind her" &
gen valentin "waist-up portrait of an ancient undead lord named Valentin rising from an ebony black coffin wrapped in blooming dark red rose vines, formal black noble coat with silver embroidery, pale elegant face, glowing crimson eyes, polite smile, $B behind him" &
gen eleonora "waist-up portrait of a serene undead saint named Eleonora wearing a long silver veil and flowing pale grey gown, hands cupped around a gentle pale blue flame, motherly peaceful expression, spirits of light around her, ancient grand graveyard and $B behind her" &
wait

echo done
ls -la "$OUT" | wc -l
