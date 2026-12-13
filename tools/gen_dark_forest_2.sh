#!/bin/bash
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

case "$1" in
2)
gen spore_mushroom "a large walking mushroom monster with a swollen spotted purple cap, thick stalk, short stubby legs, glowing sickly yellow-green spores drifting from its gills, smug sleepy eyes, dark damp forest floor with fallen logs behind" &
gen thorn_goblin "a scrawny green goblin monster nesting inside a huge bramble of black thorns, patched fur vest, thorn crown stuck in its messy hair, cheeky toothy grin, holding a splintered wooden spear, dark forest bramble thicket behind" &
gen midnight_herbalist "waist-up portrait of a calm human herb gatherer woman at midnight in a dark forest, dark green hooded cloak, wicker basket of faintly glowing pale-blue night flowers, small knife at her belt, silver moonlight through black branches behind her" &
gen ruin_explorer "waist-up portrait of a curious human ruin explorer in a mossy overgrown ruined stone temple deep in a dark forest, worn leather coat, satchel of carved stone tablets, lantern in one hand and charcoal rubbing paper in the other, broken pillars and hanging vines behind" &
gen forest_warden "waist-up portrait of a stern elf forest warden standing at the border of a dark forest, tall spear planted in the ground, dark green and brown leather armor, long pale hair, sharp amber eyes, misty treeline at dusk behind" &
wait
;;
3)
gen nightmist_scout "waist-up portrait of a stealthy elf scout emerging from thick night mist in a dark forest, dark grey hood and cloak, only glowing violet eyes visible, bow half raised, faint silhouettes of black pines behind" &
gen vine_orc "a massive green orc monster with thick thorny vines wrapped around his arms and shoulders, bark-like skin, small glowing yellow eyes, heavy fists, standing among enormous twisted roots in a dark forest" &
gen darkfeather_harpy "a harpy monster with glossy black feathers and tattered wings, sharp talons, piercing yellow eyes, perched on a dead branch in a pitch-dark forest, one black feather falling, faint blue moonlight behind" &
gen veteran_bounty_hunter "waist-up portrait of a scarred middle-aged human bounty hunter in a dark forest, long dark coat with many straps, wide-brimmed leather hat, crossbow over his shoulder, rope and wanted notices at his belt, tired sharp eyes, foggy black pines behind" &
gen ancient_tree_guard "waist-up portrait of a tall elf guardian in armor made of living bark and moss, standing beneath an enormous ancient tree, long braided hair, calm glowing green eyes, big carved wooden spear, deep dark forest canopy behind" &
wait
;;
4)
gen shadow_tracker "waist-up portrait of a lean elf tracker crouched on a shadowy branch in a dark forest, black hood and face wrap, twin curved knives, pale eyes reflecting moonlight, black leaves and twisted branches around" &
gen venom_swamp_siren "waist-up portrait of a beautiful sinister siren monster with pale green skin and dark wet hair, sitting on a rock in a poisonous swamp inside a dark forest, glowing fish scales, webbed fingers, hypnotic smile, sickly green mist and dead trees behind" &
gen horned_orc_warrior "a huge muscular orc warrior monster with enormous curved horns hung with broken weapons and wooden splinters, heavy iron shoulder plate, thick scarred green skin, snarling, standing in a dark forest clearing" &
gen brennan "waist-up portrait of a brave human torch guide named Brennan in a dark forest, warm brown leather coat, scarf, holding a bright burning torch high, a small ember lantern at his belt, kind confident grin, glowing embers drifting, black trees behind" &
gen vera "waist-up portrait of a mysterious human poison apothecary woman named Vera in a dark forest, deep purple hooded robe, black-stained fingertips, glass vials of glowing green venom on a bandolier, sharp knowing smirk, hanging dried herbs and dark trees behind" &
wait
;;
5)
gen silen "waist-up portrait of a graceful elf archer woman named Silen perched high in a dark forest tree, dark teal hood and cloak, long silver-white hair, drawn ornate longbow with a glowing thin arrow, calm amused violet eyes, black leaves and moonlit branches behind" &
gen grok "waist-up portrait of a massive brutish orc warlord named Grok wearing a jagged crown of black thorns, heavy bone and iron armor, scarred green skin, glowing red eyes, huge spiked club on his shoulder, dark forest throne of twisted roots behind" &
gen nora "waist-up portrait of a serene elf watcher woman named Nora standing on a high branch under a crescent moon in a dark forest, dark blue hooded cloak with silver embroidery, long black hair, holding a small glowing moonstone, faint moonlit mist behind" &
gen galen "waist-up portrait of a brooding human wandering knight named Galen in a black forest, battered dark steel armor without any heraldry, torn dark cloak, greatsword resting on his shoulder, scarred tired face, faint blue moonlight and black pines behind" &
gen aurelia "waist-up portrait of an ancient elegant elf sage woman named Aurelia in the deepest dark forest, long silver hair, flowing deep-green and gold robes, glowing runes floating around her hands, wise luminous golden eyes, an enormous ancient tree with glowing bark behind" &
wait
;;
esac
