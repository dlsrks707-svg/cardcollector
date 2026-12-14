#!/bin/bash
# 🧪 시끌벅적 미친박사의 연구실 25종 일러스트 생성 (workspace 루트 기준 상대 경로)
cd /workspace || exit 1
P="vertical portrait orientation, tall 2:3 composition, "
S=", bold thick black outlines, flat cel shading, high contrast western cartoon style like Panty and Stocking with Garterbelt, saturated colors, no text, no letters, no border, no frame"
B="cluttered mad scientist laboratory with bubbling green and purple flasks, brass gears and clockwork machines, glowing tesla coil with electric sparks, stone brick walls, shelves of glass jars"
OUT="tavern-card-game/art/raw"

gen() {
  name="$1"; shift
  if [ -s "$OUT/$name.png" ]; then echo "skip $name"; return 0; fi
  images "$P$*$S" --out "$OUT/$name.png" >/tmp/gen_$name.log 2>&1
  echo "$name: $? $(grep -o '\"ok\": [a-z]*' /tmp/gen_$name.log | head -1)"
}

gen bottle_washer_assistant "waist-up portrait of a tired young human lab assistant scrubbing a soot-blackened glass flask with a long brush, rolled-up sleeves, wet stained apron, soap bubbles on his hands, dark circles under his eyes, $B behind him" &
gen welding_goggle_apprentice "waist-up portrait of a cheerful young dwarf apprentice welder in a leather apron with big welding goggles pushed up on his forehead, short singed beard, sparks flying from a welding rod, $B behind him" &
gen test_tube_slime "a cute round green slime creature with simple blinking eyes living inside a glass test tube, tiny bubbles rising around it, cork stopper beside the tube, $B behind it" &
gen clockwork_gear_mouse "a small steampunk mechanical mouse built from brass gears and a clockwork spring, tiny rivets, glowing blue lens eyes, sprinting across a lab table, $B behind it" &
gen cracked_flask_imp "a tiny mischievous green imp with pointy ears sitting inside a large cracked glass flask, lifting a pot lid with green steam escaping, cheeky grin, $B behind it" &
wait

gen creaking_steel_claw "a long articulated steel claw arm hanging from the ceiling gripping a small glass test tube, visible hinges and rivets, one loose screw, apologetic tilted pose, $B behind it" &
gen soot_stoker_dwarf "waist-up portrait of a stocky dwarf stoker with a soot-covered face and braided beard, thick leather gloves, holding a heavy iron poker, glowing furnace coals beside him, $B behind him" &
gen blast_apron_apothecary "waist-up portrait of a calm human apothecary wearing a thick leather blast apron covered in scorch marks, goggles around his neck, holding a bubbling green vial, $B behind him" &
gen steam_pipe_fixer "waist-up portrait of a burly dwarf pipe fitter with a huge wrench on his shoulder, white steam bursting from a pressure valve beside him, goggles, thick mustache, $B behind him" &
gen electrified_jar_bat "a cute small bat with frizzed-up fur and glowing blue eyes flying around a tesla coil, tiny electric arcs crackling on its fur, a glass jar nearby, $B behind it" &
wait

gen bubbling_potion_golem "a chubby golem with a transparent glass body filled with bubbling green potion, tiny bubbles floating inside its body, brass limbs, simple happy face, $B behind it" &
gen copper_observer_drone "a small copper flying drone with one big camera-lens eye and little propeller wings, holding a tiny notebook and quill, rivets and pipes, $B behind it" &
gen poison_mist_toad "a plump purple toad with glowing spots puffing purple mist from its mouth, hiding under a wooden laboratory workbench, big wary eyes, $B behind it" &
gen chief_reagent_blender "waist-up portrait of a confident middle-aged human master reagent blender in a stained lab coat, pouring two vials together without measuring, swirling colorful fumes, $B behind him" &
gen high_voltage_coil_master "waist-up portrait of a focused dwarf coil master winding copper wire around a large glass lightning jar, arcs of electricity and blue ozone glow, thick leather gloves, $B behind him" &
wait

gen steam_gauntlet_gate_golem "a bulky guard golem with a riveted steel body and huge steam gauntlets, blasting a jet of white steam from its palm, glowing orange eye slit, standing at a heavy lab door, $B behind it" &
gen six_legged_mutant_chimera "a cute strange six-legged chimera pet with mismatched animal features, patchy fur and small brass leg braces, six little paws, curious eyes, standing on a lab floor, $B behind it" &
gen winged_messenger_automaton "a small brass automaton with flapping brass wings carrying a rolled blueprint on its back, clockwork gears visible at its joints, bird-like head, flying in the lab, $B behind it" &
gen bron "waist-up portrait of a jolly dwarf engineer named Bron with half of his beard singed short and a spark in the remaining hair, soot on his cheeks, holding a rolled blueprint and a pencil, big grin, $B behind him" &
gen clara_lab "waist-up portrait of a fearless young human female researcher named Clara with messy auburn hair, modest stained lab coat buttoned high, drinking from a bubbling pink flask, ink-stained fingers, reckless grin, $B behind her" &
wait

gen voltric "waist-up portrait of a massive heavy-armored robot guardian named Voltric with riveted steel plating, a huge vault door behind him, glowing amber eye, holding a big ring of keys, $B behind him" &
gen theodore "waist-up portrait of a young human male magitech engineer named Theodore in a leather coat with copper fittings, holding a glass sphere containing a trapped lightning bolt, his eyes glowing blue, $B behind him" &
gen mirka "waist-up portrait of an elegant clockwork doll named Mirka with brass joints and a visible winding key in her chest, porcelain face, modest high-collared dress, delicate tools in her hands, $B behind her" &
gen grimbol "waist-up portrait of a master dwarf blacksmith named Grimbol with a braided brass-colored beard and leather smith apron, hammer in hand, surrounded by intricate brass machine parts, $B behind him" &
gen ludwig "waist-up portrait of a wild-haired mad scientist named Ludwig with white hair sticking out in every direction, soot on his face, cracked goggles, holding a smoking flask, delighted maniacal grin, small explosion behind him, $B behind him" &
wait

echo done
ls -la "$OUT"/*.png | wc -l
