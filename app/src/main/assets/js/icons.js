/*
 * 리틀 포켓 판타지 v2.0.0 — 커스텀 인라인 SVG 아이콘 시스템 (이모지 0개)
 * 팬스킹풍 각진 서양 카툰: 두꺼운 순검정 외곽선(#0b0b12) + 쨍한 플랫/투톤 네온 채색
 * 사용: LPFIcons.svg('relic_war_banner', 'relic-ico', 28)
 * UMD: 브라우저 window.LPFIcons / Node require()
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.LPFIcons = factory();
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var INK = '#0b0b12';
  var C = {
    red: '#ff5a36', orange: '#ff9b2e', yellow: '#ffd23f', cyan: '#35e0ff',
    purple: '#b06bff', green: '#9dff4f', pink: '#ff4fa3', white: '#f4f1ff',
    slate: '#6b6b8a', dark: '#2a2a44', blue: '#3f7bff', teal: '#2ee6b6', brown: '#b06a3a'
  };

  /* 모든 아이콘은 24x24 viewBox, 공통 외곽선은 래퍼가 그립니다. */
  var I = {};

  /* ===== 계통 (Family) 6종 ===== */
  I.fam_warrior = '<path d="M4 20 L18 6 L20 4 L19 9 L7 21 Z" fill="' + C.red + '"/><path d="M5 15 L9 19" stroke-width="3"/><path d="M15 4 L20 9" stroke-width="3"/>';
  I.fam_holy = '<path d="M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z" fill="' + C.yellow + '"/><path d="M12 7 V17 M7.5 11.5 H16.5" stroke-width="2.8"/>';
  I.fam_agile = '<path d="M5 19 L14 4 L19 5 L17 10 L8 21 Z" fill="' + C.cyan + '"/><path d="M13 7 L17 11" stroke-width="2.4"/><circle cx="6.5" cy="18" r="2" fill="' + C.white + '"/>';
  I.fam_arcane = '<path d="M12 2 L19 9 L12 22 L5 9 Z" fill="' + C.purple + '"/><path d="M5 9 H19 M12 2 V22" stroke-width="2"/><path d="M9 9 L12 15 L15 9" fill="' + C.cyan + '" stroke-width="2"/>';
  I.fam_dark = '<path d="M12 2 C7 2 4 6 4 11 V17 L7 15 V19 L10 17 V20 H14 V17 L17 19 V15 L20 17 V11 C20 6 17 2 12 2 Z" fill="' + C.green + '"/><circle cx="9" cy="11" r="2.1" fill="' + INK + '" stroke="none"/><circle cx="15" cy="11" r="2.1" fill="' + INK + '" stroke="none"/><path d="M11 15 H13" stroke-width="2.2"/>';
  I.fam_artisan = '<path d="M12 2 L14.5 5 L18 4 L18.5 8 L22 10 L20 13.5 L21.5 17 L17.5 18 L16 21.5 L12 20 L8 21.5 L6.5 18 L2.5 17 L4 13.5 L2 10 L5.5 8 L6 4 L9.5 5 Z" fill="' + C.orange + '"/><circle cx="12" cy="12" r="4" fill="' + C.yellow + '"/><circle cx="12" cy="12" r="1.4" fill="' + INK + '" stroke="none"/>';

  /* ===== 유물 (Relic) 28종 ===== */
  I.relic_war_banner = '<path d="M6 2 V22" stroke-width="3"/><path d="M7 3 H20 L17 7 L20 11 H7 Z" fill="' + C.red + '"/><path d="M10 5 L13 9" stroke-width="2" stroke="' + C.yellow + '"/>';
  I.relic_iron_wall = '<path d="M4 3 H20 V10 C20 16 16 20 12 22 C8 20 4 16 4 10 Z" fill="' + C.slate + '"/><path d="M12 3 V22 M4 10 H20" stroke-width="2"/><path d="M7 6 H10 V9 H7 Z M14 6 H17 V9 H14 Z" fill="' + C.cyan + '" stroke-width="1.8"/>';
  I.relic_war_drum = '<ellipse cx="12" cy="8" rx="8" ry="4" fill="' + C.orange + '"/><path d="M4 8 V16 C4 18.2 7.6 20 12 20 C16.4 20 20 18.2 20 16 V8" fill="' + C.red + '"/><ellipse cx="12" cy="8" rx="4.5" ry="2" fill="' + C.yellow + '" stroke-width="1.8"/><path d="M7 12 L17 17 M17 12 L7 17" stroke-width="2"/>';
  I.relic_berserk_mask = '<path d="M5 4 L12 2 L19 4 L20 12 C20 17 16 20 12 22 C8 20 4 17 4 12 Z" fill="' + C.red + '"/><path d="M7 9 L11 11 L9 13 Z M17 9 L13 11 L15 13 Z" fill="' + C.yellow + '" stroke-width="2"/><path d="M8 16 L12 18 L16 16" fill="none" stroke-width="2"/><path d="M8 4 L9 1 M16 4 L15 1" stroke-width="3"/>';
  I.relic_harvest_scythe = '<path d="M19 3 C10 3 5 8 5 15 L8 15 C8 10 12 7 19 8 Z" fill="' + C.cyan + '"/><path d="M7 12 L15 22" stroke-width="3"/><path d="M17 20 L20 21" stroke-width="3"/>';
  I.relic_heal_bell = '<path d="M12 3 C8 3 6 7 6 11 C6 15 4 16 4 17 H20 C20 16 18 15 18 11 C18 7 16 3 12 3 Z" fill="' + C.yellow + '"/><circle cx="12" cy="19.5" r="2" fill="' + C.orange + '"/><path d="M10 6 C9 8 9 10 9 12" stroke-width="2" stroke="' + C.white + '"/>';
  I.relic_holy_water = '<path d="M12 2 C12 2 5 10 5 15 C5 19 8 22 12 22 C16 22 19 19 19 15 C19 10 12 2 12 2 Z" fill="' + C.cyan + '"/><path d="M9 14 C9 17 11 19 13 19" stroke-width="2" stroke="' + C.white + '"/><path d="M17 4 V8 M15 6 H19" stroke-width="2"/>';
  I.relic_blood_chalice = '<path d="M5 3 H19 L17 11 C16 14 14 15 12 15 C10 15 8 14 7 11 Z" fill="' + C.red + '"/><path d="M12 15 V20 M8 21 H16" stroke-width="3"/><path d="M8 7 H16" stroke-width="2" stroke="' + C.pink + '"/>';
  I.relic_soul_lantern = '<path d="M9 2 H15 M12 2 V5" stroke-width="2.6"/><path d="M6 7 H18 L17 20 H7 Z" fill="' + C.orange + '"/><path d="M9 9 H15 V18 H9 Z" fill="' + C.yellow + '" stroke-width="2"/><path d="M12 11 C11 13 11 15 12 16 C13 15 13 13 12 11 Z" fill="' + C.white + '" stroke="none"/>';
  I.relic_thunder_ring = '<circle cx="12" cy="14" r="7" fill="' + C.yellow + '"/><circle cx="12" cy="14" r="3" fill="' + C.cyan + '" stroke-width="2"/><path d="M13 2 L8 10 H12 L10 16 L17 7 H13 Z" fill="' + C.cyan + '" stroke-width="2"/>';
  I.relic_shadow_cloak = '<path d="M12 2 L20 6 L19 18 L12 22 L5 18 L4 6 Z" fill="' + C.dark + '"/><path d="M12 4 L12 20" stroke="' + C.purple + '" stroke-width="2"/><path d="M7 9 L10 12 M17 9 L14 12" stroke-width="2.2"/>';
  I.relic_archer_scope = '<circle cx="12" cy="12" r="9" fill="' + C.white + '"/><circle cx="12" cy="12" r="5.5" fill="' + C.cyan + '" stroke-width="2"/><circle cx="12" cy="12" r="1.8" fill="' + C.red + '" stroke="none"/><path d="M12 1 V5 M12 19 V23 M1 12 H5 M19 12 H23" stroke-width="2.6"/>';
  I.relic_lucky_coin = '<circle cx="12" cy="12" r="9.5" fill="' + C.yellow + '"/><circle cx="12" cy="12" r="6.5" fill="none" stroke-width="2"/><path d="M12 7 L13.5 10.5 L17 11 L14.5 13.5 L15 17 L12 15.2 L9 17 L9.5 13.5 L7 11 L10.5 10.5 Z" fill="' + C.orange + '" stroke-width="2"/>';
  I.relic_mana_prism = '<path d="M12 2 L21 12 L12 22 L3 12 Z" fill="' + C.purple + '"/><path d="M12 2 V22 M3 12 H21" stroke-width="2"/><path d="M7 12 L12 7 L17 12 L12 17 Z" fill="' + C.cyan + '" stroke-width="2"/>';
  I.relic_echo_horn = '<path d="M3 9 C8 9 12 5 21 3 L20 10 C14 10 10 13 5 15 Z" fill="' + C.yellow + '"/><path d="M7 14 C7 17 9 19 12 19" fill="none" stroke-width="2.4"/><path d="M16 12 L19 16 M19 12 L16 16" stroke-width="2.2"/>';
  I.relic_ember_heart = '<path d="M12 2 C12 7 6 8 6 14 C6 18 9 22 12 22 C15 22 18 18 18 14 C18 8 12 7 12 2 Z" fill="' + C.red + '"/><path d="M12 10 C10 13 10 16 12 18 C14 16 14 13 12 10 Z" fill="' + C.yellow + '" stroke-width="1.8"/>';
  I.relic_star_compass = '<circle cx="12" cy="12" r="10" fill="' + C.blue + '"/><path d="M12 4 L14.5 9.5 L20 12 L14.5 14.5 L12 20 L9.5 14.5 L4 12 L9.5 9.5 Z" fill="' + C.yellow + '" stroke-width="2"/><path d="M12 8 L13 11 L16 12 L13 13 L12 16 L11 13 L8 12 L11 11 Z" fill="' + C.red + '" stroke="none"/>';
  I.relic_venom_fang = '<path d="M4 4 C10 6 16 8 20 4 C19 12 16 18 12 22 C8 18 5 12 4 4 Z" fill="' + C.green + '"/><path d="M8 7 C9 11 10 14 12 17 C14 14 15 11 16 7" fill="' + C.white + '" stroke-width="2"/><path d="M12 10 V14" stroke-width="2"/>';
  I.relic_bone_ring = '<circle cx="12" cy="8" r="5" fill="' + C.cyan + '"/><path d="M7 12 L4 21 L9 19 L12 22 L15 19 L20 21 L17 12" fill="' + C.white + '"/><path d="M10 8 H14 M12 6 V10" stroke-width="2"/>';
  I.relic_assassin_mark = '<circle cx="12" cy="12" r="9" fill="' + C.red + '"/><path d="M7 7 L17 17 M17 7 L7 17" stroke-width="3.4" stroke="' + C.white + '"/><circle cx="12" cy="12" r="3" fill="' + C.yellow + '" stroke-width="2"/>';
  I.relic_twin_dice = '<rect x="2" y="5" width="9" height="9" rx="1.5" fill="' + C.white + '" transform="rotate(-8 6 9)"/><rect x="12" y="10" width="9" height="9" rx="1.5" fill="' + C.red + '"/><circle cx="5.5" cy="8.5" r="1.2" fill="' + INK + '" stroke="none"/><circle cx="8" cy="11" r="1.2" fill="' + INK + '" stroke="none"/><circle cx="14.5" cy="13" r="1.2" fill="' + C.yellow + '" stroke="none"/><circle cx="18.5" cy="16.5" r="1.2" fill="' + C.yellow + '" stroke="none"/>';
  I.relic_trade_route = '<path d="M3 5 L10 3 L14 5 L21 3 V19 L14 21 L10 19 L3 21 Z" fill="' + C.teal + '"/><path d="M10 3 V19 M14 5 V21" stroke-width="2"/><path d="M5 10 C7 8 8 12 10 10" fill="none" stroke-width="2" stroke="' + C.red + '"/><circle cx="17" cy="12" r="2" fill="' + C.red + '"/>';
  I.relic_engine_core = '<circle cx="12" cy="12" r="9" fill="' + C.orange + '"/><circle cx="12" cy="12" r="5" fill="' + C.cyan + '"/><path d="M12 7 V17 M7 12 H17" stroke-width="2.2"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22" stroke-width="3"/>';
  I.relic_golden_ledger = '<rect x="4" y="2" width="16" height="20" rx="1.5" fill="' + C.yellow + '"/><path d="M8 2 V22" stroke-width="2.4"/><path d="M11 7 H17 M11 11 H17 M11 15 H15" stroke-width="2"/><circle cx="17" cy="18" r="2.5" fill="' + C.orange + '" stroke-width="2"/>';
  I.relic_explosive_core = '<path d="M12 2 L14 8 L20 5 L17 11 L22 14 L16 15 L18 21 L12 17 L6 21 L8 15 L2 14 L7 11 L4 5 L10 8 Z" fill="' + C.orange + '"/><circle cx="12" cy="13" r="4" fill="' + C.yellow + '"/><circle cx="12" cy="13" r="1.5" fill="' + C.red + '" stroke="none"/>';
  I.relic_mirror_shard = '<path d="M12 1 L20 9 L15 22 L5 16 L4 7 Z" fill="' + C.cyan + '"/><path d="M12 1 L11 12 L5 16 M11 12 L20 9" fill="none" stroke-width="2"/><path d="M13 6 L16 8" stroke-width="2" stroke="' + C.white + '"/>';
  I.relic_speed_boots = '<path d="M6 3 H13 V11 L21 14 V19 H5 V11 Z" fill="' + C.red + '"/><path d="M5 19 H21" stroke-width="3"/><path d="M2 7 H5 M1 11 H4 M2 15 H5" stroke-width="2.4"/>';
  I.relic_dragon_scale = '<path d="M12 2 L21 6 L19 15 L12 22 L5 15 L3 6 Z" fill="' + C.green + '"/><path d="M12 2 V22 M5 15 L12 11 L19 15 M3 6 L12 10 L21 6" fill="none" stroke-width="2"/>';

  /* ===== 장신구 (Trinket) 8종 ===== */
  I.trinket_chain_lightning = '<path d="M13 1 L5 12 H11 L9 23 L19 10 H13 Z" fill="' + C.yellow + '"/><path d="M4 6 L6 7 M19 16 L21 17 M20 4 L18 6" stroke-width="2.2"/>';
  I.trinket_vampire_fang = '<path d="M4 4 C9 7 15 7 20 4 L17 20 L12 14 L7 20 Z" fill="' + C.white + '"/><path d="M12 7 V13" stroke-width="2"/><path d="M9 17 L9 19 M15 17 L15 19" stroke="' + C.red + '" stroke-width="3"/>';
  I.trinket_twin_blade = '<path d="M3 21 L10 4 L12 4 L11 21 Z" fill="' + C.cyan + '"/><path d="M21 21 L14 4 L12 4 L13 21 Z" fill="' + C.cyan + '"/><path d="M4 17 H10 M14 17 H20" stroke-width="2.6"/>';
  I.trinket_phoenix_plume = '<path d="M20 3 C12 4 6 9 5 19 C10 19 16 16 18 10 C19 7 19 5 20 3 Z" fill="' + C.orange + '"/><path d="M5 19 C9 14 13 10 18 5" fill="none" stroke-width="2.2"/><path d="M4 21 L7 18" stroke-width="3"/>';
  I.trinket_overclock = '<circle cx="12" cy="12" r="7" fill="' + C.orange + '"/><circle cx="12" cy="12" r="2.5" fill="' + C.white + '"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M5 5 L7 7 M17 17 L19 19 M19 5 L17 7 M7 17 L5 19" stroke-width="2.6"/>';
  I.trinket_mirror_guard = '<path d="M6 3 H18 V11 C18 16 15 20 12 22 C9 20 6 16 6 11 Z" fill="' + C.cyan + '"/><path d="M12 3 V22 M6 10 H18" stroke-width="2"/><path d="M9 6 L10 8" stroke-width="2" stroke="' + C.white + '"/>';
  I.trinket_greed_dice = '<rect x="3" y="3" width="18" height="18" rx="2.5" fill="' + C.pink + '"/><circle cx="8" cy="8" r="1.6" fill="' + C.white + '" stroke="none"/><circle cx="16" cy="8" r="1.6" fill="' + C.white + '" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="' + C.white + '" stroke="none"/><circle cx="8" cy="16" r="1.6" fill="' + C.white + '" stroke="none"/><circle cx="16" cy="16" r="1.6" fill="' + C.white + '" stroke="none"/>';
  I.trinket_holy_grail = '<path d="M6 3 H18 L16 12 C15 16 12 17 12 17 C12 17 9 16 8 12 Z" fill="' + C.yellow + '"/><path d="M12 17 V20 M8 21 H16" stroke-width="3"/><path d="M12 6 V11 M9.5 8.5 H14.5" stroke-width="2"/>';

  /* ===== 기질 (Trait) 10종 ===== */
  I.trait_brave = '<path d="M12 2 L15 8 L21 9 L17 14 L18 21 L12 18 L6 21 L7 14 L3 9 L9 8 Z" fill="' + C.orange + '"/>';
  I.trait_aggressive = '<path d="M12 2 C13 7 18 8 17 14 C16 19 8 19 7 14 C6 11 9 10 9 7 C11 8 11 5 12 2 Z" fill="' + C.red + '"/><path d="M12 13 C11 15 12 17 13 17 C14 16 13 14 12 13 Z" fill="' + C.yellow + '" stroke="none"/>';
  I.trait_lucky = '<circle cx="12" cy="6" r="4" fill="' + C.green + '"/><circle cx="6.5" cy="14" r="4" fill="' + C.green + '"/><circle cx="17.5" cy="14" r="4" fill="' + C.green + '"/><path d="M12 9 C11 14 12 18 14 21" fill="none" stroke-width="2.4"/>';
  I.trait_greedy = '<path d="M8 7 C8 4 10 3 12 3 C14 3 16 4 16 7 V10 H8 Z" fill="' + C.yellow + '"/><path d="M5 10 H19 L21 21 H3 Z" fill="' + C.orange + '"/><circle cx="12" cy="15" r="2.4" fill="' + C.yellow + '" stroke-width="2"/>';
  I.trait_coward = '<path d="M12 2 C7 8 5 12 5 15 C5 19 8 22 12 22 C16 22 19 19 19 15 C19 12 17 8 12 2 Z" fill="' + C.cyan + '"/><path d="M9 13 V16 M15 13 V16" stroke-width="2.2"/>';
  I.trait_suspicious = '<path d="M2 12 C5 6 8 4 12 4 C16 4 19 6 22 12 C19 18 16 20 12 20 C8 20 5 18 2 12 Z" fill="' + C.white + '"/><circle cx="12" cy="12" r="4.5" fill="' + C.purple + '"/><circle cx="12" cy="12" r="1.8" fill="' + INK + '" stroke="none"/>';
  I.trait_stubborn = '<path d="M4 20 L5 10 L9 5 L14 4 L19 8 L20 15 L17 20 Z" fill="' + C.slate + '"/><path d="M9 5 L11 11 L17 12 M5 10 L11 11" fill="none" stroke-width="2"/>';
  I.trait_laidback = '<path d="M3 16 H21 V20 H3 Z" fill="' + C.purple + '"/><path d="M5 16 V12 C5 10 7 10 7 12 V16 M10 16 V9 C10 7 12 7 12 9 V16 M15 16 V12 C15 10 17 10 17 12 V16" fill="' + C.cyan + '"/><path d="M8 5 L10 3 M13 5 L15 3" stroke-width="2.2"/>';
  I.trait_cool = '<path d="M12 2 V22 M3.5 7 L20.5 17 M20.5 7 L3.5 17" stroke-width="2.4"/><path d="M9 4 L12 7 L15 4 M9 20 L12 17 L15 20 M3 10 L7 12 L3 14 M21 10 L17 12 L21 14" fill="none" stroke="' + C.cyan + '" stroke-width="2.2"/>';
  I.trait_talkative = '<path d="M3 4 H21 V16 H12 L7 21 V16 H3 Z" fill="' + C.yellow + '"/><circle cx="8" cy="10" r="1.5" fill="' + INK + '" stroke="none"/><circle cx="12" cy="10" r="1.5" fill="' + INK + '" stroke="none"/><circle cx="16" cy="10" r="1.5" fill="' + INK + '" stroke="none"/>';

  /* ===== 사이드라인 아이템 4종 ===== */
  I.item_potion = '<path d="M9 2 H15 V5 L14 7 V9 C18 10 20 13 20 16 C20 20 16 22 12 22 C8 22 4 20 4 16 C4 13 6 10 10 9 V7 L9 5 Z" fill="' + C.white + '"/><path d="M7 15 C9 13 15 13 17 15 C17 19 14 20 12 20 C10 20 7 19 7 15 Z" fill="' + C.pink + '" stroke-width="2"/><path d="M9 2 H15" stroke-width="3"/>';
  I.item_firebomb = '<circle cx="10" cy="15" r="7" fill="' + C.dark + '"/><path d="M14 9 C15 6 18 5 20 7 C18 8 17 9 17 11 Z" fill="' + C.yellow + '"/><path d="M16 8 L21 3" stroke-width="2.4"/><path d="M7 13 L9 17" stroke-width="2" stroke="' + C.orange + '"/>';
  I.item_smoke = '<path d="M4 15 C2 12 4 9 7 9 C7 6 11 4 14 6 C16 3 21 5 21 9 C23 11 22 15 19 15 Z" fill="' + C.slate + '"/><path d="M6 18 C4 20 7 22 9 20 M11 18 C9 21 13 22 15 20 M16 18 C15 20 18 22 20 20" fill="none" stroke="' + C.cyan + '" stroke-width="2.4"/>';
  I.item_stun = '<path d="M13 1 L5 12 H11 L9 23 L19 10 H13 Z" fill="' + C.cyan + '"/><circle cx="12" cy="12" r="10" fill="none" stroke-width="1.8" stroke-dasharray="3 3"/>';

  /* ===== 스탯 · HUD 아이콘 ===== */
  I.stat_atk = '<path d="M4 20 L18 6 L20 4 L19 9 L7 21 Z" fill="' + C.red + '"/><path d="M5 15 L9 19" stroke-width="2.8"/><path d="M14 4 L20 10" stroke-width="2.8"/>';
  I.stat_hp = '<path d="M12 21 C5 16 2 12 2 8 C2 4 5 2 8 2 C10 2 11 3 12 5 C13 3 14 2 16 2 C19 2 22 4 22 8 C22 12 19 16 12 21 Z" fill="' + C.pink + '"/>';
  I.stat_armor = '<path d="M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z" fill="' + C.slate + '"/><path d="M12 5 V19 M7 9 H17" stroke-width="2" stroke="' + C.cyan + '"/>';
  I.stat_crit = '<circle cx="12" cy="12" r="9" fill="' + C.white + '"/><circle cx="12" cy="12" r="5" fill="' + C.red + '" stroke-width="2"/><circle cx="12" cy="12" r="1.5" fill="' + C.yellow + '" stroke="none"/>';
  I.stat_spd = '<path d="M13 1 L4 13 H11 L9 23 L20 9 H13 Z" fill="' + C.yellow + '"/>';
  I.stat_gold = '<circle cx="12" cy="12" r="9.5" fill="' + C.yellow + '"/><circle cx="12" cy="12" r="6" fill="' + C.orange + '" stroke-width="2"/><path d="M12 8 V16 M9.5 10 H14.5 M9.5 14 H14.5" stroke-width="2"/>';
  I.stat_star_empty = '<path d="M12 2 L15 8 L21 9 L17 14 L18 21 L12 18 L6 21 L7 14 L3 9 L9 8 Z" fill="' + C.dark + '"/>';
  I.stat_star_silver = '<path d="M12 2 L15 8 L21 9 L17 14 L18 21 L12 18 L6 21 L7 14 L3 9 L9 8 Z" fill="#c9d4e8"/><path d="M12 6 L13.6 9.6 L17.5 10.2 L14.6 13 L15.3 17 L12 15.2 L8.7 17 L9.4 13 L6.5 10.2 L10.4 9.6 Z" fill="' + C.white + '" stroke="none"/>';
  I.stat_star_gold = '<path d="M12 2 L15 8 L21 9 L17 14 L18 21 L12 18 L6 21 L7 14 L3 9 L9 8 Z" fill="' + C.yellow + '"/><path d="M12 6 L13.6 9.6 L17.5 10.2 L14.6 13 L15.3 17 L12 15.2 L8.7 17 L9.4 13 L6.5 10.2 L10.4 9.6 Z" fill="' + C.white + '" stroke="none"/>';
  I.stat_wave = '<path d="M3 21 L6 8 L12 3 L18 8 L21 21 Z" fill="' + C.orange + '"/><path d="M9 21 V14 H15 V21" fill="' + C.dark + '"/><path d="M12 3 V7" stroke-width="2.4"/>';
  I.stat_boss = '<path d="M12 2 C7 2 4 6 4 11 V17 L7 15 V19 L10 17 V20 H14 V17 L17 19 V15 L20 17 V11 C20 6 17 2 12 2 Z" fill="' + C.white + '"/><circle cx="9" cy="11" r="2.2" fill="' + C.red + '" stroke="none"/><circle cx="15" cy="11" r="2.2" fill="' + C.red + '" stroke="none"/><path d="M11 15 H13" stroke-width="2.2"/>';
  I.stat_relic = '<path d="M12 2 L20 8 L17 21 H7 L4 8 Z" fill="' + C.purple + '"/><path d="M12 2 L12 21 M4 8 H20" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="' + C.cyan + '" stroke-width="2"/>';
  I.stat_trinket = '<path d="M7 3 H17 L21 8 L12 22 L3 8 Z" fill="' + C.teal + '"/><path d="M3 8 H21 M7 3 L9 8 L12 22 L15 8 L17 3" fill="none" stroke-width="2"/>';
  I.stat_trait = '<path d="M12 2 L20 5 V11 C20 16 16 20 12 22 C8 20 4 16 4 11 V5 Z" fill="' + C.purple + '"/><circle cx="12" cy="11" r="3" fill="' + C.yellow + '" stroke-width="2"/>';
  I.stat_heal = '<path d="M9 2 H15 V9 H22 V15 H15 V22 H9 V15 H2 V9 H9 Z" fill="' + C.green + '"/>';
  I.stat_shield = '<path d="M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z" fill="' + C.cyan + '"/>';
  I.stat_skull = I.stat_boss;
  I.stat_fire = '<path d="M12 1 C13 6 19 8 18 14 C17 19 9 20 7 15 C5 11 9 9 9 6 C11 7 11 4 12 1 Z" fill="' + C.red + '"/><path d="M12 12 C11 14 12 17 13 17 C14 16 13 14 12 12 Z" fill="' + C.yellow + '" stroke="none"/>';
  I.stat_poison = '<circle cx="12" cy="14" r="7" fill="' + C.green + '"/><path d="M9 12 C10 15 12 17 14 17" stroke-width="2" stroke="' + C.white + '"/><circle cx="7" cy="5" r="2.2" fill="' + C.green + '"/><circle cx="16" cy="4" r="1.8" fill="' + C.green + '"/>';

  /* ===== UI 버튼 ===== */
  I.ui_sound_on = '<path d="M3 9 H8 L14 4 V20 L8 15 H3 Z" fill="' + C.yellow + '"/><path d="M17 8 C19 10 19 14 17 16 M19.5 5 C23 9 23 15 19.5 19" fill="none" stroke-width="2.2"/>';
  I.ui_sound_off = '<path d="M3 9 H8 L14 4 V20 L8 15 H3 Z" fill="' + C.slate + '"/><path d="M17 9 L22 14 M22 9 L17 14" stroke-width="2.6" stroke="' + C.red + '"/>';
  I.ui_music = '<path d="M9 18 V5 L20 3 V16" fill="none" stroke-width="2.8"/><circle cx="6.5" cy="18" r="3" fill="' + C.pink + '"/><circle cx="17.5" cy="16" r="3" fill="' + C.pink + '"/>';
  I.ui_speed = '<path d="M2 5 L11 12 L2 19 Z M12 5 L21 12 L12 19 Z" fill="' + C.yellow + '"/>';
  I.ui_speed_1x = '<path d="M3 5 L10 12 L3 19 Z" fill="' + C.yellow + '"/><path d="M12 5 H14 V19 H12 Z M17 5 H19 V19 H17 Z" fill="' + C.yellow + '"/>';
  I.ui_pause = '<rect x="5" y="4" width="5" height="16" fill="' + C.yellow + '"/><rect x="14" y="4" width="5" height="16" fill="' + C.yellow + '"/>';
  I.ui_play = '<path d="M6 3 L21 12 L6 21 Z" fill="' + C.green + '"/>';
  I.ui_reroll = '<path d="M20 4 V10 H14" fill="none" stroke-width="2.8"/><path d="M19 9 C17 5 13 4 9 5 C5 6 2 9 2 13 C2 18 7 22 12 22 C16 22 19 20 21 17" fill="none" stroke-width="2.8"/><path d="M20 2 L21 6 L17 6 Z" fill="' + C.yellow + '"/>';
  I.ui_back = '<path d="M14 3 L5 12 L14 21 V15 H21 V9 H14 Z" fill="' + C.cyan + '"/>';
  I.ui_close = '<path d="M5 5 L19 19 M19 5 L5 19" stroke-width="3.6" stroke="' + C.red + '"/>';
  I.ui_check = '<path d="M3 12 L9 18 L21 4" fill="none" stroke-width="4" stroke="' + C.green + '"/>';
  I.ui_lock = '<rect x="5" y="10" width="14" height="12" rx="1.5" fill="' + C.yellow + '"/><path d="M8 10 V7 C8 3 16 3 16 7 V10" fill="none" stroke-width="3"/><circle cx="12" cy="16" r="2" fill="' + INK + '" stroke="none"/>';
  I.ui_shop = '<path d="M3 8 H21 L19 21 H5 Z" fill="' + C.orange + '"/><path d="M8 8 C8 3 16 3 16 8" fill="none" stroke-width="2.8"/><path d="M9 13 H15" stroke-width="2.4"/>';
  I.ui_bag = '<path d="M5 8 H19 L21 21 H3 Z" fill="' + C.brown + '"/><path d="M8 8 C8 4 16 4 16 8" fill="none" stroke-width="2.6"/><rect x="10" y="12" width="4" height="4" fill="' + C.yellow + '" stroke-width="2"/>';
  I.ui_book = '<path d="M3 4 C7 3 10 4 12 6 C14 4 17 3 21 4 V20 C17 19 14 20 12 22 C10 20 7 19 3 20 Z" fill="' + C.cyan + '"/><path d="M12 6 V22 M6 8 H9 M6 12 H9 M15 8 H18 M15 12 H18" stroke-width="2"/>';
  I.ui_sword_big = '<path d="M4 20 L17 5 L20 4 L19 9 L7 22 Z" fill="' + C.white + '"/><path d="M4 16 L9 21 M13 4 L20 11" stroke-width="3.2"/><path d="M16 3 L21 8 L20 9 L15 4 Z" fill="' + C.yellow + '"/>';
  I.ui_camp = '<path d="M12 3 L22 21 H2 Z" fill="' + C.orange + '"/><path d="M12 11 L16 21 H8 Z" fill="' + C.dark + '"/><path d="M12 3 V11" stroke-width="2"/>';
  I.ui_trophy = '<path d="M7 3 H17 V9 C17 13 15 15 12 16 C9 15 7 13 7 9 Z" fill="' + C.yellow + '"/><path d="M7 5 H3 C3 10 5 12 8 12 M17 5 H21 C21 10 19 12 16 12" fill="none" stroke-width="2.4"/><path d="M12 16 V20 M8 21 H16" stroke-width="3"/>';
  I.ui_flame = '<path d="M12 2 C14 7 19 9 18 15 C17 20 8 21 6 15 C5 11 9 9 9 5 C11 6 11 4 12 2 Z" fill="' + C.orange + '"/>';
  I.ui_heart = I.stat_hp;
  I.ui_crown = '<path d="M3 20 L2 7 L8 12 L12 3 L16 12 L22 7 L21 20 Z" fill="' + C.yellow + '"/><circle cx="12" cy="14" r="2.4" fill="' + C.red + '" stroke-width="2"/>';
  I.ui_skull_small = I.stat_boss;
  I.ui_arrow_up = '<path d="M12 3 L21 12 H15 V21 H9 V12 H3 Z" fill="' + C.green + '"/>';
  I.ui_plus = '<path d="M12 4 V20 M4 12 H20" stroke-width="4" stroke="' + C.white + '"/>';
  I.ui_swap_hint = '<path d="M3 8 H17 M13 4 L17 8 L13 12" fill="none" stroke-width="2.8" stroke="' + C.cyan + '"/><path d="M21 16 H7 M11 12 L7 16 L11 20" fill="none" stroke-width="2.8" stroke="' + C.yellow + '"/>';
  I.txt_rare = '<path d="M12 2 L15 8 L21 9 L17 14 L18 21 L12 18 L6 21 L7 14 L3 9 L9 8 Z" fill="' + C.purple + '"/>';
  I.ui_minus = '<path d="M4 12 H20" stroke-width="4" stroke="' + C.white + '"/>';

  var ICONS = I;
  var FALLBACK = I.relic_war_banner;

  function svg(name, cls, size) {
    var inner = ICONS[name] || FALLBACK;
    var s = size || 24;
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">' +
      inner + '</svg>';
  }

  function has(name) { return !!ICONS[name]; }

  return { svg: svg, has: has, names: Object.keys(ICONS), ICONS: ICONS, INK: INK, COLORS: C };
});
