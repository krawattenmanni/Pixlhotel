import { DEFAULT_LOOK } from '../../game/data';
import type { Direction, LookConfig } from '../../game/types';

export type BetaCmsSection = 'home' | 'community' | 'marketplace' | 'quests' | 'playing';

export type BetaSpeechStyle =
  | 'classic_white'
  | 'cyan_neon'
  | 'gold_vip'
  | 'dark_slate'
  | 'pink_heart'
  | 'staff_red';

export type BetaAvatarEmote =
  | 'stand'
  | 'idle'
  | 'wave'
  | 'dance'
  | 'laugh'
  | 'thumbs_up'
  | 'blow_kiss'
  | 'respect'
  | 'sleep'
  | 'sit'
  | 'lay';

export type BetaMoodlightPreset =
  | 'off'
  | 'sunset_amber'
  | 'cyber_cyan'
  | 'midnight_club'
  | 'cozy_warm';

export type BetaCameraFilter = 'normal' | 'vibrant' | 'cyberpunk' | 'vintage' | 'bw';

export type BetaFloorTheme = 'light_oak' | 'emerald_grass' | 'slate_marble';
export type BetaWallTheme = 'emerald_green' | 'terracotta_orange' | 'royal_navy';

export interface BetaMoodlightConfig {
  preset: BetaMoodlightPreset;
  brightness: number; // 20 - 100
}

export interface BetaCurrencyWallet {
  credits: number;
  duckets: number;
  diamonds: number;
  pcDays: number;
  bcActive: boolean;
  bcLimit: number;
}

export type BetaFurniCategory =
  | 'modern'
  | 'outdoor_park'
  | 'rares'
  | 'bc_blocks'
  | 'wired'
  | 'pets_bots';

export type BetaWiredKind =
  | 'trigger_keyword'
  | 'trigger_walk_on'
  | 'trigger_timer_5s'
  | 'effect_teleport'
  | 'effect_toggle_furni'
  | 'effect_whisper'
  | 'effect_give_points';

export type BetaFurniShape =
  | 'green_sofa'
  | 'tv_console'
  | 'lime_fridge'
  | 'globe_lamp'
  | 'potted_palm'
  | 'hedge_planter'
  | 'gazebo'
  | 'picnic_table'
  | 'streetlamp'
  | 'picnic_blanket'
  | 'block'
  | 'stairs'
  | 'glass_wall'
  | 'neon_strip'
  | 'sofa'
  | 'throne'
  | 'dj_deck'
  | 'dragon_holo'
  | 'jacuzzi'
  | 'palm_neon'
  | 'wired_trigger'
  | 'wired_effect'
  | 'column'
  | 'arcade';

export interface BetaFurniDef {
  id: string;
  name: string;
  description: string;
  category: BetaFurniCategory;
  costCredits: number;
  costDuckets: number;
  costDiamonds: number;
  isBcFree: boolean;
  sittable?: boolean;
  layable?: boolean;
  walkable?: boolean;
  isWallMount?: boolean;
  stackHeight: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  shape: BetaFurniShape;
  wiredKind?: BetaWiredKind;
}

export interface BetaWiredConfig {
  keyword?: string;
  triggerFurniUid?: string;
  intervalSec?: number;
  targetFurniUid?: string;
  whisperMessage?: string;
  rewardDuckets?: number;
  linkedEffectUids?: string[];
}

export interface BetaPlacedFurni {
  uid: string;
  furniId: string;
  x: number;
  y: number;
  z: number;
  dir: Direction;
  state: number; // 0 = default/off, 1 = active/on
  isBcItem: boolean;
  owner: string;
  wiredConfig?: BetaWiredConfig;
}

export interface BetaPet {
  id: string;
  name: string;
  species: 'cyber_fox' | 'neon_dragon' | 'golden_corgi';
  x: number;
  y: number;
  dir: Direction;
  pose: 'stand' | 'sit' | 'lay' | 'follow';
  mood: string;
  energy: number;
}

export interface BetaBot {
  id: string;
  name: string;
  motto: string;
  x: number;
  y: number;
  dir: Direction;
  look: LookConfig;
  triggerKeyword: string;
  replyText: string;
}

export interface BetaRoom {
  id: string;
  name: string;
  owner: string;
  description: string;
  category: 'Official Beta' | 'BC Showcase' | 'Wired Games' | 'Staff Suites';
  cols: number;
  rows: number;
  floorColor: string;
  wallColor: string;
  floorTheme?: BetaFloorTheme;
  wallTheme?: BetaWallTheme;
  tileMask: boolean[][];
  moodlight: BetaMoodlightConfig;
  placedFurni: BetaPlacedFurni[];
  pets: BetaPet[];
  bots: BetaBot[];
  rating: number;
}

export interface BetaQuest {
  id: string;
  code: string;
  title: string;
  description: string;
  category: 'Explorer' | 'Social' | 'Architect' | 'Wired' | 'Collector';
  progress: number;
  target: number;
  rewardCredits: number;
  rewardDuckets: number;
  rewardDiamonds: number;
  winWinPoints: number;
  claimed: boolean;
}

export interface BetaCommunityPhoto {
  id: string;
  roomId: string;
  roomName: string;
  photographer: string;
  caption: string;
  filter: BetaCameraFilter;
  timestamp: string;
  likes: number;
  likedByMe: boolean;
  accentFrom: string;
  accentTo: string;
  previewDataUrl?: string;
}

export interface BetaMarketListing {
  id: string;
  furniId: string;
  seller: string;
  priceCredits: number;
  avgPriceCredits: number;
  priceHistory: number[];
  listedAt: string;
}

export interface BetaSavedOutfit {
  slot: number; // 1..6
  name: string;
  look: LookConfig;
}

export interface BetaNewsItem {
  id: string;
  title: string;
  tag: string;
  date: string;
  author: string;
  summary: string;
  body: string[];
  accentFrom: string;
  accentTo: string;
}

export interface BetaInventoryStack {
  furniId: string;
  quantity: number;
}

export const BETA_SPEECH_STYLES: {
  id: BetaSpeechStyle;
  label: string;
  bg: string;
  border: string;
  text: string;
  accent: string;
}[] = [
  {
    id: 'classic_white',
    label: 'Classic White',
    bg: '#ffffff',
    border: '#111827',
    text: '#111827',
    accent: '#0284c7',
  },
  {
    id: 'cyan_neon',
    label: 'Cyan Neon',
    bg: '#ecfeff',
    border: '#0891b2',
    text: '#0f172a',
    accent: '#0284c7',
  },
  {
    id: 'gold_vip',
    label: 'Gold VIP',
    bg: '#fef9c3',
    border: '#ca8a04',
    text: '#422006',
    accent: '#b45309',
  },
  {
    id: 'dark_slate',
    label: 'Dark Slate',
    bg: '#1e293b',
    border: '#64748b',
    text: '#f8fafc',
    accent: '#38bdf8',
  },
  {
    id: 'pink_heart',
    label: 'Pink Heart',
    bg: '#fdf2f8',
    border: '#db2777',
    text: '#500724',
    accent: '#db2777',
  },
  {
    id: 'staff_red',
    label: 'Staff Red',
    bg: '#fef2f2',
    border: '#dc2626',
    text: '#450a0a',
    accent: '#dc2626',
  },
];

export const BETA_MOODLIGHT_PRESETS: {
  id: BetaMoodlightPreset;
  label: string;
  overlayRgba: string;
  borderHex: string;
}[] = [
  {
    id: 'off',
    label: 'Off (Daylight)',
    overlayRgba: 'rgba(0, 0, 0, 0)',
    borderHex: '#64748b',
  },
  {
    id: 'sunset_amber',
    label: 'Sunset Amber',
    overlayRgba: 'rgba(245, 158, 11, 0.22)',
    borderHex: '#f59e0b',
  },
  {
    id: 'cyber_cyan',
    label: 'Cyber Cyan',
    overlayRgba: 'rgba(0, 168, 232, 0.20)',
    borderHex: '#00a8e8',
  },
  {
    id: 'midnight_club',
    label: 'Midnight Club',
    overlayRgba: 'rgba(88, 28, 135, 0.30)',
    borderHex: '#a855f7',
  },
  {
    id: 'cozy_warm',
    label: 'Cozy Warm',
    overlayRgba: 'rgba(225, 29, 72, 0.18)',
    borderHex: '#f43f5e',
  },
];

export const BETA_FURNI_CATALOG: BetaFurniDef[] = [
  // Authentic Modern Habbo Studio & Lounge Furniture
  {
    id: 'beta_green_sofa',
    name: 'Lime-Green Club Sofa',
    description:
      'Plush 2-seat emerald & lime leather Habbo sofa with stitched cushions, armrests, and yellow throw pillows.',
    category: 'modern',
    costCredits: 25,
    costDuckets: 40,
    costDiamonds: 0,
    isBcFree: true,
    sittable: true,
    stackHeight: 0.6,
    primaryColor: '#4ade80',
    secondaryColor: '#16a34a',
    accentColor: '#facc15',
    shape: 'green_sofa',
  },
  {
    id: 'beta_tv_console',
    name: 'Modern Media Console & Flatscreen TV',
    description:
      'Sleek white lowboard credenza with a dark widescreen LED TV, twin speakers, and potted bonsai.',
    category: 'modern',
    costCredits: 45,
    costDuckets: 80,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.1,
    primaryColor: '#f8fafc',
    secondaryColor: '#0f172a',
    accentColor: '#38bdf8',
    shape: 'tv_console',
  },
  {
    id: 'beta_lime_fridge',
    name: 'Glowing Retro Mini-Fridge',
    description:
      'Rounded lime-green & chrome Habbo fridge with glowing glass door, chilled soda cans, and top emblem.',
    category: 'modern',
    costCredits: 35,
    costDuckets: 60,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.2,
    primaryColor: '#84cc16',
    secondaryColor: '#4d7c0f',
    accentColor: '#bae6fd',
    shape: 'lime_fridge',
  },
  {
    id: 'beta_globe_lamp',
    name: 'Hanging Globe Ceiling Lamp',
    description:
      'Suspended frosted white glass sphere casting a warm ambient Habbo room glow.',
    category: 'modern',
    costCredits: 20,
    costDuckets: 30,
    costDiamonds: 0,
    isBcFree: true,
    isWallMount: true,
    stackHeight: 0.8,
    primaryColor: '#fef9c3',
    secondaryColor: '#fde047',
    accentColor: '#f59e0b',
    shape: 'globe_lamp',
  },
  {
    id: 'beta_palm',
    name: 'Potted Tropical Palm Tree',
    description:
      'Sculpted ceramic planter with lush layered tropical palm fronds.',
    category: 'modern',
    costCredits: 22,
    costDuckets: 35,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.4,
    primaryColor: '#22c55e',
    secondaryColor: '#15803d',
    accentColor: '#d97706',
    shape: 'potted_palm',
  },
  {
    id: 'beta_planter',
    name: 'Stone Hedge & Snake Plant Divider',
    description:
      'Architectural stone planter box filled with manicured green bushes and bright blossoms.',
    category: 'modern',
    costCredits: 18,
    costDuckets: 25,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 0.9,
    primaryColor: '#16a34a',
    secondaryColor: '#cbd5e1',
    accentColor: '#f43f5e',
    shape: 'hedge_planter',
  },

  // Outdoor Park Set-Pieces
  {
    id: 'beta_gazebo',
    name: 'Red-Roof Garden Gazebo',
    description:
      'Grand white timber garden pavilion with a red-tiled peaked roof and raised deck floor.',
    category: 'outdoor_park',
    costCredits: 90,
    costDuckets: 120,
    costDiamonds: 5,
    isBcFree: true,
    sittable: true,
    walkable: true,
    stackHeight: 0.3,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    accentColor: '#fde047',
    shape: 'gazebo',
  },
  {
    id: 'beta_picnic_table',
    name: 'Oak Park Picnic Table',
    description:
      'Sturdy timber A-frame picnic table with attached benches for outdoor gatherings.',
    category: 'outdoor_park',
    costCredits: 30,
    costDuckets: 50,
    costDiamonds: 0,
    isBcFree: true,
    sittable: true,
    stackHeight: 0.6,
    primaryColor: '#d97706',
    secondaryColor: '#92400e',
    accentColor: '#fef3c7',
    shape: 'picnic_table',
  },
  {
    id: 'beta_streetlamp',
    name: 'Cast-Iron Park Streetlamp',
    description:
      'Classic black wrought-iron park lamppost with a warm glowing glass lantern.',
    category: 'outdoor_park',
    costCredits: 28,
    costDuckets: 40,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.6,
    primaryColor: '#1e293b',
    secondaryColor: '#0f172a',
    accentColor: '#fde047',
    shape: 'streetlamp',
  },
  {
    id: 'beta_picnic_blanket',
    name: 'Checkered Picnic Blanket & Basket',
    description:
      'Red-and-white checkered meadow blanket with a woven picnic hamper.',
    category: 'outdoor_park',
    costCredits: 24,
    costDuckets: 45,
    costDiamonds: 0,
    isBcFree: true,
    sittable: true,
    layable: true,
    walkable: true,
    stackHeight: 0.15,
    primaryColor: '#ef4444',
    secondaryColor: '#ffffff',
    accentColor: '#b45309',
    shape: 'picnic_blanket',
  },

  // Builders Club (BC) Architectural Elements
  {
    id: 'bc_cyber_block',
    name: 'BC Architectural Oak Platform',
    description: 'Stackable modern timber-and-stone platform slab for split-level stages.',
    category: 'bc_blocks',
    costCredits: 5,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.5,
    primaryColor: '#d6c7b2',
    secondaryColor: '#8c857b',
    accentColor: '#f8fafc',
    shape: 'block',
  },
  {
    id: 'bc_marble_stairs',
    name: 'BC Architectural Stairs',
    description: 'Three-step isometric marble staircase with brushed chrome rails.',
    category: 'bc_blocks',
    costCredits: 8,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.5,
    primaryColor: '#f1f5f9',
    secondaryColor: '#94a3b8',
    accentColor: '#00a8e8',
    shape: 'stairs',
  },
  {
    id: 'bc_glass_divider',
    name: 'BC Framed Glass Partition',
    description: 'Tempered architectural glass room divider with dark steel frame.',
    category: 'bc_blocks',
    costCredits: 10,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.2,
    primaryColor: '#bae6fd',
    secondaryColor: '#0284c7',
    accentColor: '#f8fafc',
    shape: 'glass_wall',
  },
  {
    id: 'bc_neon_strip_cyan',
    name: 'BC Illuminated LED Floor Tile',
    description: 'Walkable glass floor tile with embedded cyan lighting.',
    category: 'bc_blocks',
    costCredits: 6,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.15,
    primaryColor: '#00a8e8',
    secondaryColor: '#0369a1',
    accentColor: '#67e8f9',
    shape: 'neon_strip',
  },
  {
    id: 'bc_neon_strip_pink',
    name: 'BC Rose LED Floor Tile',
    description: 'Walkable glass floor tile with embedded rose-pink lighting.',
    category: 'bc_blocks',
    costCredits: 6,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.15,
    primaryColor: '#ec4899',
    secondaryColor: '#9d174d',
    accentColor: '#f9a8d4',
    shape: 'neon_strip',
  },
  {
    id: 'bc_holo_column',
    name: 'BC Marble & Brass Pillar',
    description: 'Classical fluted architectural column with gold capital and base.',
    category: 'bc_blocks',
    costCredits: 12,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.8,
    primaryColor: '#f8fafc',
    secondaryColor: '#cbd5e1',
    accentColor: '#eab308',
    shape: 'column',
  },

  // Rares & Signature Items
  {
    id: 'beta_infinity_sofa',
    name: 'Emerald VIP Club Sofa',
    description: 'Plush tufted club sofa with golden trim and bolster cushions.',
    category: 'modern',
    costCredits: 25,
    costDuckets: 50,
    costDiamonds: 0,
    isBcFree: true,
    sittable: true,
    stackHeight: 0.6,
    primaryColor: '#22c55e',
    secondaryColor: '#15803d',
    accentColor: '#facc15',
    shape: 'green_sofa',
  },
  {
    id: 'beta_diamond_throne',
    name: 'Diamond Sovereign Throne',
    description: 'Ultra-rare PIXL Beta sovereign throne upholstered in crimson velvet and gold.',
    category: 'rares',
    costCredits: 250,
    costDuckets: 0,
    costDiamonds: 25,
    isBcFree: false,
    sittable: true,
    stackHeight: 1.0,
    primaryColor: '#eab308',
    secondaryColor: '#dc2626',
    accentColor: '#38bdf8',
    shape: 'throne',
  },
  {
    id: 'beta_holo_dragon',
    name: 'Holo-Fire Dragon Lamp',
    description: 'Sculpted rare dragon lamp on a brass pedestal breathing animated fire.',
    category: 'rares',
    costCredits: 180,
    costDuckets: 0,
    costDiamonds: 15,
    isBcFree: false,
    stackHeight: 1.1,
    primaryColor: '#06b6d4',
    secondaryColor: '#0e7490',
    accentColor: '#f43f5e',
    shape: 'dragon_holo',
  },
  {
    id: 'beta_cyber_dj_deck',
    name: 'Nexus Studio Turntable & Mixing Desk',
    description: 'Dual vinyl turntables, LED equalizer rack, and studio monitors.',
    category: 'modern',
    costCredits: 65,
    costDuckets: 120,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 0.9,
    primaryColor: '#334155',
    secondaryColor: '#0f172a',
    accentColor: '#22d3ee',
    shape: 'dj_deck',
  },
  {
    id: 'beta_jacuzzi_spa',
    name: 'Tiled Hydro-Spa Jacuzzi',
    description: 'Mosaic-tiled bubbling hot tub with warm wooden steps.',
    category: 'modern',
    costCredits: 80,
    costDuckets: 150,
    costDiamonds: 5,
    isBcFree: true,
    sittable: true,
    layable: true,
    stackHeight: 0.4,
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    accentColor: '#bae6fd',
    shape: 'jacuzzi',
  },
  {
    id: 'beta_neon_palm',
    name: 'Potted Royal Palm',
    description: 'Tall indoor tropical palm tree in a glazed terracotta pot.',
    category: 'modern',
    costCredits: 35,
    costDuckets: 60,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.5,
    primaryColor: '#22c55e',
    secondaryColor: '#15803d',
    accentColor: '#d97706',
    shape: 'potted_palm',
  },
  {
    id: 'beta_arcade_cabinet',
    name: 'Retro-Pixel Arcade Cabinet',
    description: 'Playable upright arcade cabinet with glowing marquee and joystick deck.',
    category: 'modern',
    costCredits: 55,
    costDuckets: 90,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.3,
    primaryColor: '#7c3aed',
    secondaryColor: '#4c1d95',
    accentColor: '#f43f5e',
    shape: 'arcade',
  },

  // Functional WIRED Automation System Boxes
  {
    id: 'wired_trg_keyword',
    name: 'WIRED Trigger: User Says Keyword',
    description: 'Fires linked WIRED effects whenever a player speaks the configured keyword in chat.',
    category: 'wired',
    costCredits: 25,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#475569',
    secondaryColor: '#1e293b',
    accentColor: '#f59e0b',
    shape: 'wired_trigger',
    wiredKind: 'trigger_keyword',
  },
  {
    id: 'wired_trg_walk_on',
    name: 'WIRED Trigger: User Walks On Furni',
    description: 'Fires linked WIRED effects the moment an avatar steps onto the target furni or tile.',
    category: 'wired',
    costCredits: 25,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#475569',
    secondaryColor: '#1e293b',
    accentColor: '#f97316',
    shape: 'wired_trigger',
    wiredKind: 'trigger_walk_on',
  },
  {
    id: 'wired_trg_timer_5s',
    name: 'WIRED Trigger: Repeat Timer (5s)',
    description: 'Automatically pulses every 5 seconds to drive automated light shows and games.',
    category: 'wired',
    costCredits: 30,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#475569',
    secondaryColor: '#1e293b',
    accentColor: '#eab308',
    shape: 'wired_trigger',
    wiredKind: 'trigger_timer_5s',
  },
  {
    id: 'wired_eff_teleport',
    name: 'WIRED Effect: Teleport To Furni',
    description: 'Instantly teleports the triggering avatar to the linked destination furni.',
    category: 'wired',
    costCredits: 30,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#334155',
    secondaryColor: '#0f172a',
    accentColor: '#38bdf8',
    shape: 'wired_effect',
    wiredKind: 'effect_teleport',
  },
  {
    id: 'wired_eff_toggle_furni',
    name: 'WIRED Effect: Toggle Furni State',
    description: 'Switches the target furni between On/Open (1) and Off/Closed (0).',
    category: 'wired',
    costCredits: 25,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#334155',
    secondaryColor: '#0f172a',
    accentColor: '#22d3ee',
    shape: 'wired_effect',
    wiredKind: 'effect_toggle_furni',
  },
  {
    id: 'wired_eff_whisper',
    name: 'WIRED Effect: Show Whisper Message',
    description: 'Sends an automated system whisper bubble to the triggering player.',
    category: 'wired',
    costCredits: 25,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#334155',
    secondaryColor: '#0f172a',
    accentColor: '#a855f7',
    shape: 'wired_effect',
    wiredKind: 'effect_whisper',
  },
  {
    id: 'wired_eff_give_points',
    name: 'WIRED Effect: Give Points / Ducket',
    description: 'Awards bonus Duckets & Win-Win score to the player who completes a Wired challenge.',
    category: 'wired',
    costCredits: 35,
    costDuckets: 0,
    costDiamonds: 2,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.45,
    primaryColor: '#334155',
    secondaryColor: '#0f172a',
    accentColor: '#4ade80',
    shape: 'wired_effect',
    wiredKind: 'effect_give_points',
  },
];

export function findBetaFurniDef(furniId: string): BetaFurniDef {
  return (
    BETA_FURNI_CATALOG.find((f) => f.id === furniId) ??
    BETA_FURNI_CATALOG[0]
  );
}

export function createRectTileMask(cols: number, rows: number): boolean[][] {
  const mask: boolean[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < cols; x++) {
      row.push(true);
    }
    mask.push(row);
  }
  return mask;
}

export const INITIAL_BETA_ROOMS: BetaRoom[] = [
  {
    id: 'beta_nexus_plaza',
    name: 'PIXL Beta Modern Studio Lounge',
    owner: 'Krawattenmanni',
    description:
      'Authentic Modern Habbo studio with light-oak plank floors, deep emerald walls, Lime-Green Club Sofas, widescreen TV console, glowing retro mini-fridge, and WIRED automation!',
    category: 'Official Beta',
    cols: 10,
    rows: 10,
    floorColor: '#d6c7b2',
    wallColor: '#0c6b37',
    floorTheme: 'light_oak',
    wallTheme: 'emerald_green',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'off', brightness: 100 },
    rating: 184,
    placedFurni: [
      {
        uid: 'bf-tv',
        furniId: 'beta_tv_console',
        x: 2,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-2',
        furniId: 'beta_diamond_throne',
        x: 4,
        y: 1,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: false,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-3',
        furniId: 'beta_lime_fridge',
        x: 6,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-4',
        furniId: 'beta_holo_dragon',
        x: 3,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: false,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-5',
        furniId: 'beta_palm',
        x: 0,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-6',
        furniId: 'beta_green_sofa',
        x: 2,
        y: 4,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-7',
        furniId: 'beta_green_sofa',
        x: 3,
        y: 4,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-8',
        furniId: 'beta_planter',
        x: 7,
        y: 3,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-9',
        furniId: 'beta_globe_lamp',
        x: 5,
        y: 0,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-10',
        furniId: 'bc_neon_strip_cyan',
        x: 4,
        y: 6,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      // Pre-wired Keyword & Walk-on Automation inside Studio Lounge
      {
        uid: 'wired-trg-1',
        furniId: 'wired_trg_keyword',
        x: 8,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          keyword: 'vip',
          linkedEffectUids: ['wired-eff-1', 'wired-eff-2'],
        },
      },
      {
        uid: 'wired-trg-2',
        furniId: 'wired_trg_walk_on',
        x: 8,
        y: 2,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          triggerFurniUid: 'bf-10',
          linkedEffectUids: ['wired-eff-3', 'wired-eff-4'],
        },
      },
      {
        uid: 'wired-eff-1',
        furniId: 'wired_eff_teleport',
        x: 9,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          targetFurniUid: 'bf-2',
        },
      },
      {
        uid: 'wired-eff-2',
        furniId: 'wired_eff_whisper',
        x: 9,
        y: 2,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          whisperMessage: 'WIRED System: Welcome to the Diamond Throne VIP Dais!',
        },
      },
      {
        uid: 'wired-eff-3',
        furniId: 'wired_eff_toggle_furni',
        x: 9,
        y: 3,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          targetFurniUid: 'bf-4',
        },
      },
      {
        uid: 'wired-eff-4',
        furniId: 'wired_eff_give_points',
        x: 9,
        y: 4,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          rewardDuckets: 25,
        },
      },
    ],
    pets: [
      {
        id: 'bpet-1',
        name: 'Nova',
        species: 'neon_dragon',
        x: 5,
        y: 4,
        dir: 0,
        pose: 'stand',
        mood: 'Sparkling with plasma energy!',
        energy: 98,
      },
      {
        id: 'bpet-2',
        name: 'PixelCorgi',
        species: 'golden_corgi',
        x: 6,
        y: 6,
        dir: 1,
        pose: 'sit',
        mood: 'Wagging tail happily!',
        energy: 95,
      },
    ],
    bots: [
      {
        id: 'bbot-1',
        name: 'CyberConcierge',
        motto: 'Say "vip" or step on the cyan pad!',
        x: 1,
        y: 2,
        dir: 0,
        look: {
          ...DEFAULT_LOOK,
          shirtColor: '#22c55e',
          hairColor: '#78350f',
          accessory: 'headphones',
        },
        triggerKeyword: 'hello',
        replyText: 'Welcome to PIXL Beta! Try typing "vip" in chat to trigger the WIRED teleporter!',
      },
    ],
  },
  {
    id: 'beta_outdoor_park',
    name: 'Emerald Botanical Gazebo Park',
    owner: 'Krawattenmanni',
    description:
      'Lush emerald grass lawn with a red-roofed white garden gazebo, oak picnic tables, cast-iron park streetlamps, and checkered picnic blankets.',
    category: 'Official Beta',
    cols: 10,
    rows: 10,
    floorColor: '#4d8c2a',
    wallColor: '#f58220',
    floorTheme: 'emerald_grass',
    wallTheme: 'terracotta_orange',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'off', brightness: 100 },
    rating: 156,
    placedFurni: [
      {
        uid: 'pk-1',
        furniId: 'beta_gazebo',
        x: 2,
        y: 2,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'pk-2',
        furniId: 'beta_picnic_table',
        x: 5,
        y: 3,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'pk-3',
        furniId: 'beta_picnic_blanket',
        x: 3,
        y: 6,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'pk-4',
        furniId: 'beta_streetlamp',
        x: 1,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'pk-5',
        furniId: 'beta_streetlamp',
        x: 7,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'pk-6',
        furniId: 'beta_planter',
        x: 8,
        y: 4,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'pk-7',
        furniId: 'beta_palm',
        x: 8,
        y: 2,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
    ],
    pets: [
      {
        id: 'bpet-pk1',
        name: 'PixelCorgi',
        species: 'golden_corgi',
        x: 4,
        y: 6,
        dir: 0,
        pose: 'stand',
        mood: 'Guard of the picnic basket!',
        energy: 100,
      },
    ],
    bots: [],
  },
  {
    id: 'beta_bc_skyline',
    name: 'Builders Club Terrace Penthouse',
    owner: 'Krawattenmanni',
    description:
      '1000-Block Builders Club architectural showcase with split-level marble stairs, terracotta walls, lime sofas, and jacuzzi spa.',
    category: 'BC Showcase',
    cols: 10,
    rows: 10,
    floorColor: '#d6c7b2',
    wallColor: '#f58220',
    floorTheme: 'light_oak',
    wallTheme: 'terracotta_orange',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'off', brightness: 100 },
    rating: 128,
    placedFurni: [
      {
        uid: 'bc-1',
        furniId: 'bc_cyber_block',
        x: 2,
        y: 2,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-2',
        furniId: 'bc_marble_stairs',
        x: 3,
        y: 2,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-3',
        furniId: 'beta_green_sofa',
        x: 5,
        y: 2,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-4',
        furniId: 'beta_lime_fridge',
        x: 7,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-5',
        furniId: 'bc_holo_column',
        x: 1,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-6',
        furniId: 'beta_jacuzzi_spa',
        x: 6,
        y: 5,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-7',
        furniId: 'beta_tv_console',
        x: 2,
        y: 6,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
    ],
    pets: [
      {
        id: 'bpet-3',
        name: 'Vixen',
        species: 'cyber_fox',
        x: 4,
        y: 5,
        dir: 0,
        pose: 'stand',
        mood: 'Exploring the BC terrace!',
        energy: 100,
      },
    ],
    bots: [],
  },
  {
    id: 'beta_wired_arena',
    name: 'WIRED Cyber Maze & Automation Lab',
    owner: 'Krawattenmanni',
    description:
      'Test live WIRED Triggers & Effects! Step on the neon pads or say "open" / "tele" to trigger automated doors, teleports, and Ducket rewards.',
    category: 'Wired Games',
    cols: 10,
    rows: 10,
    floorColor: '#d6c7b2',
    wallColor: '#0c6b37',
    floorTheme: 'light_oak',
    wallTheme: 'emerald_green',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'off', brightness: 100 },
    rating: 116,
    placedFurni: [
      {
        uid: 'wa-pad-1',
        furniId: 'bc_neon_strip_pink',
        x: 3,
        y: 5,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'wa-goal-throne',
        furniId: 'beta_diamond_throne',
        x: 8,
        y: 2,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: false,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'wa-dragon',
        furniId: 'beta_holo_dragon',
        x: 7,
        y: 2,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: false,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'wa-trg-walk',
        furniId: 'wired_trg_walk_on',
        x: 1,
        y: 8,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          triggerFurniUid: 'wa-pad-1',
          linkedEffectUids: ['wa-eff-tele', 'wa-eff-pts', 'wa-eff-msg'],
        },
      },
      {
        uid: 'wa-trg-kw',
        furniId: 'wired_trg_keyword',
        x: 2,
        y: 8,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          keyword: 'open',
          linkedEffectUids: ['wa-eff-toggle', 'wa-eff-msg'],
        },
      },
      {
        uid: 'wa-trg-timer',
        furniId: 'wired_trg_timer_5s',
        x: 3,
        y: 8,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          intervalSec: 5,
          linkedEffectUids: ['wa-eff-toggle'],
        },
      },
      {
        uid: 'wa-eff-tele',
        furniId: 'wired_eff_teleport',
        x: 1,
        y: 9,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          targetFurniUid: 'wa-goal-throne',
        },
      },
      {
        uid: 'wa-eff-toggle',
        furniId: 'wired_eff_toggle_furni',
        x: 2,
        y: 9,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          targetFurniUid: 'wa-dragon',
        },
      },
      {
        uid: 'wa-eff-msg',
        furniId: 'wired_eff_whisper',
        x: 3,
        y: 9,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          whisperMessage: 'WIRED Maze Cleared! +50 Duckets awarded!',
        },
      },
      {
        uid: 'wa-eff-pts',
        furniId: 'wired_eff_give_points',
        x: 4,
        y: 9,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
        wiredConfig: {
          rewardDuckets: 50,
        },
      },
    ],
    pets: [],
    bots: [
      {
        id: 'bbot-2',
        name: 'WiredEngineer_Bot',
        motto: 'Double-click any WIRED box to edit!',
        x: 2,
        y: 2,
        dir: 0,
        look: {
          ...DEFAULT_LOOK,
          shirtColor: '#f59e0b',
          hairColor: '#111827',
          accessory: 'sunglasses',
        },
        triggerKeyword: 'wired',
        replyText: 'Step on the pink neon tile at (3,5) or double-click any WIRED box to customize triggers & effects!',
      },
    ],
  },
];

export const INITIAL_BETA_QUESTS: BetaQuest[] = [
  {
    id: 'bq-architect',
    code: 'ACH_BETA_ARCHITECT',
    title: 'Place a furniture',
    description: 'Place architectural blocks or furniture using Builders Club (BC) or Inventory.',
    category: 'Architect',
    progress: 2,
    target: 3,
    rewardCredits: 200,
    rewardDuckets: 200,
    rewardDiamonds: 10,
    winWinPoints: 250,
    claimed: false,
  },
  {
    id: 'bq-explorer',
    code: 'ACH_BETA_EXPLORER',
    title: 'Room Explorer',
    description: 'Visit different modern PIXL Beta rooms via the Room Navigator.',
    category: 'Explorer',
    progress: 1,
    target: 2,
    rewardCredits: 150,
    rewardDuckets: 100,
    rewardDiamonds: 5,
    winWinPoints: 120,
    claimed: false,
  },
  {
    id: 'bq-social',
    code: 'ACH_BETA_SOCIAL',
    title: 'Social Butterfly',
    description: 'Send messages, hold up a Sign (0–10), or use Avatar Actions in a Beta room.',
    category: 'Social',
    progress: 1,
    target: 2,
    rewardCredits: 100,
    rewardDuckets: 150,
    rewardDiamonds: 5,
    winWinPoints: 100,
    claimed: false,
  },
  {
    id: 'bq-wired',
    code: 'ACH_BETA_WIRED',
    title: 'Wired Engineer',
    description: 'Trigger or configure a WIRED Automation box inside any PIXL Beta room.',
    category: 'Wired',
    progress: 1,
    target: 1,
    rewardCredits: 250,
    rewardDuckets: 250,
    rewardDiamonds: 15,
    winWinPoints: 300,
    claimed: false,
  },
  {
    id: 'bq-paparazzi',
    code: 'ACH_BETA_CAMERA',
    title: 'Generous PIXL & Photographer',
    description: 'Snap a photo with the Beta Camera and publish it to the Community Photo Feed.',
    category: 'Collector',
    progress: 1,
    target: 1,
    rewardCredits: 180,
    rewardDuckets: 120,
    rewardDiamonds: 8,
    winWinPoints: 180,
    claimed: false,
  },
];

export const INITIAL_BETA_PHOTOS: BetaCommunityPhoto[] = [
  {
    id: 'bphoto-1',
    roomId: 'beta_nexus_plaza',
    roomName: 'PIXL Beta Modern Studio Lounge',
    photographer: 'Krawattenmanni',
    caption: 'Testing the new Lime-Green Club Sofas, TV Console, and Retro Fridge in PIXL Beta!',
    filter: 'cyberpunk',
    timestamp: '10 mins ago',
    likes: 24,
    likedByMe: false,
    accentFrom: '#00a8e8',
    accentTo: '#7c3aed',
  },
  {
    id: 'bphoto-2',
    roomId: 'beta_outdoor_park',
    roomName: 'Emerald Botanical Gazebo Park',
    photographer: 'HotelManager_Kai',
    caption: 'Picnic under the red-roofed garden gazebo with PixelCorgi!',
    filter: 'vibrant',
    timestamp: '28 mins ago',
    likes: 19,
    likedByMe: false,
    accentFrom: '#f59e0b',
    accentTo: '#ec4899',
  },
  {
    id: 'bphoto-3',
    roomId: 'beta_wired_arena',
    roomName: 'WIRED Cyber Maze & Automation Lab',
    photographer: 'MOD-Vega',
    caption: 'Automated keyword teleport and Ducket reward circuit is live!',
    filter: 'normal',
    timestamp: '1 hour ago',
    likes: 31,
    likedByMe: true,
    accentFrom: '#10b981',
    accentTo: '#0284c7',
  },
];

export const INITIAL_BETA_MARKETPLACE: BetaMarketListing[] = [
  {
    id: 'bmkt-1',
    furniId: 'beta_diamond_throne',
    seller: 'LadyClover',
    priceCredits: 220,
    avgPriceCredits: 245,
    priceHistory: [260, 250, 240, 248, 235, 220],
    listedAt: '14m ago',
  },
  {
    id: 'bmkt-2',
    furniId: 'beta_holo_dragon',
    seller: 'HotelManager_Kai',
    priceCredits: 165,
    avgPriceCredits: 180,
    priceHistory: [190, 185, 175, 182, 170, 165],
    listedAt: '35m ago',
  },
  {
    id: 'bmkt-3',
    furniId: 'beta_tv_console',
    seller: 'DJ_Frank',
    priceCredits: 42,
    avgPriceCredits: 48,
    priceHistory: [55, 50, 48, 52, 45, 42],
    listedAt: '1h ago',
  },
  {
    id: 'bmkt-4',
    furniId: 'beta_gazebo',
    seller: 'EV-Bumble',
    priceCredits: 85,
    avgPriceCredits: 92,
    priceHistory: [98, 95, 90, 92, 88, 85],
    listedAt: '2h ago',
  },
];

export const INITIAL_BETA_NEWS: BetaNewsItem[] = [
  {
    id: 'bnews-1',
    title: 'Welcome to PIXL Beta (#/beta): Standalone Modern Habbo Client & Studio Architecture!',
    tag: 'STAFF BETAPREVIEW',
    date: 'Nov 2026',
    author: 'KrawattenManni',
    summary:
      'Staff members (Rank 3+) now have exclusive access to the standalone #/beta portal and modern circular-dock client with sculpted isometric rooms, detailed pets, and WIRED automation.',
    body: [
      'Welcome to the standalone PIXL Beta portal (#/beta)! This modern Habbo website and HTML5 client runs in complete isolation from the classic 2008 Shockwave Hotel.',
      'Explore light-oak plank studios and emerald-grass parks with thick architectural walls, framed sky windows, Lime-Green Club Sofas, widescreen TV consoles, glowing retro mini-fridges, and garden gazebos.',
      'Use the bottom-left circular dock to open the Avatar Actions menu (including numbered Signs 0–10), switch between 6 Saved Outfit slots, or double-click any metallic WIRED box to configure automated room circuits!',
    ],
    accentFrom: '#00a8e8',
    accentTo: '#1d4ed8',
  },
  {
    id: 'bnews-2',
    title: 'WIRED Automation Lab & Moodlight Room Dimmers Now Live',
    tag: 'ENGINEERING',
    date: 'Nov 2026',
    author: 'HotelManager_Kai',
    summary:
      'Build automated games, secret doors, and custom floorplans with the Floorplan & Moodlight Room Dimmer editor.',
    body: [
      'Open Room & Dimmer in the top-center floating wallet pill to switch between light-oak wood planks, lush emerald grass, deep emerald walls, and warm terracotta walls.',
      'You can also reshape your room floorplan tile-by-tile and save up to 6 custom wardrobe outfits for instant 1-click switching during events!',
    ],
    accentFrom: '#7c3aed',
    accentTo: '#ec4899',
  },
  {
    id: 'bnews-3',
    title: 'Player Marketplace & Live Community Camera Feed',
    tag: 'ECONOMY & SOCIAL',
    date: 'Nov 2026',
    author: 'LadyClover',
    summary:
      'Snap filtered room photos directly to the Community Feed and trade Diamond Rares on the Player Marketplace with live price history.',
    body: [
      'Open the Beta Camera from the top-left client controls, choose from 5 post-processing filters (Normal, Vibrant, Cyberpunk, Vintage, B&W), and publish your shot straight to the Beta Web Portal.',
      'Visit the Marketplace tab to inspect historical average prices or list items from your Beta Inventory for Credits.',
    ],
    accentFrom: '#10b981',
    accentTo: '#0369a1',
  },
];

export function createInitialSavedOutfits(baseLook: LookConfig): BetaSavedOutfit[] {
  return [
    {
      slot: 1,
      name: 'Current Signature',
      look: { ...baseLook },
    },
    {
      slot: 2,
      name: 'Cyber Neon VIP',
      look: {
        ...baseLook,
        shirtStyle: 'leather_jacket',
        shirtColor: '#00a8e8',
        pantsColor: '#0f172a',
        shoesColor: '#38bdf8',
        accessory: 'sunglasses',
      },
    },
    {
      slot: 3,
      name: 'Diamond Royalty',
      look: {
        ...baseLook,
        shirtStyle: 'suit',
        shirtColor: '#eab308',
        pantsColor: '#1e293b',
        shoesColor: '#facc15',
        accessory: 'crown',
      },
    },
    {
      slot: 4,
      name: 'Builders Architect',
      look: {
        ...baseLook,
        shirtStyle: 'hoodie',
        shirtColor: '#38b000',
        pantsColor: '#1e293b',
        shoesColor: '#ffffff',
        accessory: 'headphones',
      },
    },
    {
      slot: 5,
      name: 'Midnight Synth',
      look: {
        ...baseLook,
        shirtStyle: 'varsity',
        shirtColor: '#ec4899',
        pantsColor: '#111827',
        shoesColor: '#f472b6',
        accessory: 'headphones',
      },
    },
    {
      slot: 6,
      name: 'Executive Director',
      look: {
        ...baseLook,
        shirtStyle: 'suit',
        shirtColor: '#ef4444',
        pantsColor: '#090d16',
        shoesColor: '#1f2937',
        accessory: 'crown',
      },
    },
  ];
}

export function countPlacedBcBlocks(rooms: BetaRoom[]): number {
  let total = 0;
  for (const r of rooms) {
    for (const item of r.placedFurni) {
      if (item.isBcItem) total += 1;
    }
  }
  return total;
}

export interface WiredExecutionResult {
  updatedFurni: BetaPlacedFurni[];
  teleportTo?: { x: number; y: number };
  whisperMessages: string[];
  awardedDuckets: number;
  triggeredCount: number;
}

/**
 * Pure helper that evaluates WIRED triggers in a room for a given event
 * ('keyword' | 'walk_on' | 'timer_5s') and executes all linked WIRED effects.
 */
export function evaluateRoomWiredEvent(
  placedFurni: BetaPlacedFurni[],
  event:
    | { type: 'keyword'; text: string }
    | { type: 'walk_on'; furniUid?: string; x: number; y: number }
    | { type: 'timer_5s' }
): WiredExecutionResult {
  const matchingTriggers: BetaPlacedFurni[] = [];

  for (const item of placedFurni) {
    const def = findBetaFurniDef(item.furniId);
    if (event.type === 'keyword' && def.wiredKind === 'trigger_keyword') {
      const kw = (item.wiredConfig?.keyword ?? '').trim().toLowerCase();
      if (kw && event.text.trim().toLowerCase().includes(kw)) {
        matchingTriggers.push(item);
      }
    } else if (event.type === 'walk_on' && def.wiredKind === 'trigger_walk_on') {
      const targetUid = item.wiredConfig?.triggerFurniUid;
      if (targetUid && event.furniUid === targetUid) {
        matchingTriggers.push(item);
      } else if (targetUid) {
        const targetItem = placedFurni.find((f) => f.uid === targetUid);
        if (targetItem && targetItem.x === event.x && targetItem.y === event.y) {
          matchingTriggers.push(item);
        }
      }
    } else if (event.type === 'timer_5s' && def.wiredKind === 'trigger_timer_5s') {
      matchingTriggers.push(item);
    }
  }

  if (matchingTriggers.length === 0) {
    return {
      updatedFurni: placedFurni,
      whisperMessages: [],
      awardedDuckets: 0,
      triggeredCount: 0,
    };
  }

  const allEffects = placedFurni.filter(
    (f) => findBetaFurniDef(f.furniId).shape === 'wired_effect'
  );
  const effectUidsToRun = new Set<string>();

  for (const trg of matchingTriggers) {
    const linked = trg.wiredConfig?.linkedEffectUids ?? [];
    if (linked.length > 0) {
      linked.forEach((id) => effectUidsToRun.add(id));
    } else {
      allEffects.forEach((ef) => effectUidsToRun.add(ef.uid));
    }
  }

  let nextFurni = placedFurni.map((f) => ({ ...f }));
  let teleportTo: { x: number; y: number } | undefined;
  const whisperMessages: string[] = [];
  let awardedDuckets = 0;

  for (const effUid of effectUidsToRun) {
    const effItem = nextFurni.find((f) => f.uid === effUid);
    if (!effItem) continue;
    const effDef = findBetaFurniDef(effItem.furniId);

    if (effDef.wiredKind === 'effect_teleport') {
      const destUid = effItem.wiredConfig?.targetFurniUid;
      const destFurni = destUid
        ? nextFurni.find((f) => f.uid === destUid)
        : nextFurni.find((f) => f.uid !== effItem.uid && findBetaFurniDef(f.furniId).sittable);
      if (destFurni) {
        teleportTo = { x: destFurni.x, y: destFurni.y };
      }
    } else if (effDef.wiredKind === 'effect_toggle_furni') {
      const targetUid = effItem.wiredConfig?.targetFurniUid;
      if (targetUid) {
        nextFurni = nextFurni.map((f) =>
          f.uid === targetUid ? { ...f, state: f.state === 0 ? 1 : 0 } : f
        );
      }
    } else if (effDef.wiredKind === 'effect_whisper') {
      const msg =
        effItem.wiredConfig?.whisperMessage?.trim() ||
        'WIRED Automation triggered!';
      whisperMessages.push(msg);
    } else if (effDef.wiredKind === 'effect_give_points') {
      const pts = Number(effItem.wiredConfig?.rewardDuckets) || 25;
      awardedDuckets += pts;
    }
  }

  return {
    updatedFurni: nextFurni,
    teleportTo,
    whisperMessages,
    awardedDuckets,
    triggeredCount: matchingTriggers.length,
  };
}
