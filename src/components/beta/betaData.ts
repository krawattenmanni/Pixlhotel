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
  | 'wave'
  | 'dance'
  | 'laugh'
  | 'thumbs_up'
  | 'blow_kiss'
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

export type BetaFurniCategory = 'modern' | 'rares' | 'bc_blocks' | 'wired' | 'pets_bots';

export type BetaWiredKind =
  | 'trigger_keyword'
  | 'trigger_walk_on'
  | 'trigger_timer_5s'
  | 'effect_teleport'
  | 'effect_toggle_furni'
  | 'effect_whisper'
  | 'effect_give_points';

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
  stackHeight: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  shape:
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
    border: '#0f172a',
    text: '#0f172a',
    accent: '#00a8e8',
  },
  {
    id: 'cyan_neon',
    label: 'Cyan Neon',
    bg: '#082f49',
    border: '#00f5d4',
    text: '#e0f2fe',
    accent: '#00f5d4',
  },
  {
    id: 'gold_vip',
    label: 'Gold VIP',
    bg: '#422006',
    border: '#facc15',
    text: '#fef08a',
    accent: '#facc15',
  },
  {
    id: 'dark_slate',
    label: 'Dark Slate',
    bg: '#0f172a',
    border: '#64748b',
    text: '#f8fafc',
    accent: '#94a3b8',
  },
  {
    id: 'pink_heart',
    label: 'Pink Heart',
    bg: '#500724',
    border: '#f472b6',
    text: '#fce7f3',
    accent: '#f472b6',
  },
  {
    id: 'staff_red',
    label: 'Staff Red',
    bg: '#450a0a',
    border: '#f87171',
    text: '#fee2e2',
    accent: '#ef4444',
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
    overlayRgba: 'rgba(245, 158, 11, 0.34)',
    borderHex: '#f59e0b',
  },
  {
    id: 'cyber_cyan',
    label: 'Cyber Cyan',
    overlayRgba: 'rgba(0, 168, 232, 0.36)',
    borderHex: '#00a8e8',
  },
  {
    id: 'midnight_club',
    label: 'Midnight Club',
    overlayRgba: 'rgba(88, 28, 135, 0.45)',
    borderHex: '#a855f7',
  },
  {
    id: 'cozy_warm',
    label: 'Cozy Warm',
    overlayRgba: 'rgba(225, 29, 72, 0.28)',
    borderHex: '#f43f5e',
  },
];

export const BETA_FURNI_CATALOG: BetaFurniDef[] = [
  // Builders Club (BC) Architectural Blocks
  {
    id: 'bc_cyber_block',
    name: 'BC Architectural Block',
    description: 'Stackable modern slate building block for elevated floors and stages.',
    category: 'bc_blocks',
    costCredits: 5,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.5,
    primaryColor: '#334155',
    secondaryColor: '#1e293b',
    accentColor: '#38bdf8',
    shape: 'block',
  },
  {
    id: 'bc_marble_stairs',
    name: 'BC Marble Stairs',
    description: 'Sleek illuminated architectural staircase block for split-level terraces.',
    category: 'bc_blocks',
    costCredits: 8,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    walkable: true,
    stackHeight: 0.5,
    primaryColor: '#e2e8f0',
    secondaryColor: '#94a3b8',
    accentColor: '#00a8e8',
    shape: 'stairs',
  },
  {
    id: 'bc_glass_divider',
    name: 'BC Frosted Glass Divider',
    description: 'Tempered cyan-tinted architectural glass partition with LED frame.',
    category: 'bc_blocks',
    costCredits: 10,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.2,
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    accentColor: '#e0f2fe',
    shape: 'glass_wall',
  },
  {
    id: 'bc_neon_strip_cyan',
    name: 'BC Cyan Neon Floor Strip',
    description: 'Walkable LED floor strip that pulses when toggled.',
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
    name: 'BC Magenta Neon Floor Strip',
    description: 'Walkable magenta synthwave light strip for dancefloors.',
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
    name: 'BC Holo Pillar',
    description: 'Modern architectural support pillar with holographic rings.',
    category: 'bc_blocks',
    costCredits: 12,
    costDuckets: 0,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.8,
    primaryColor: '#1e293b',
    secondaryColor: '#0f172a',
    accentColor: '#22d3ee',
    shape: 'column',
  },

  // Modern Furni & Diamond Rares
  {
    id: 'beta_infinity_sofa',
    name: 'Cyber Velvet Lounge Sofa',
    description: 'Plush modern Habbo lounge seat with under-glow LED trim.',
    category: 'modern',
    costCredits: 25,
    costDuckets: 50,
    costDiamonds: 0,
    isBcFree: true,
    sittable: true,
    stackHeight: 0.6,
    primaryColor: '#0284c7',
    secondaryColor: '#0369a1',
    accentColor: '#38bdf8',
    shape: 'sofa',
  },
  {
    id: 'beta_diamond_throne',
    name: 'Diamond Sovereign Throne',
    description: 'Ultra-rare modern PIXL Beta sovereign throne crafted with pure diamonds.',
    category: 'rares',
    costCredits: 250,
    costDuckets: 0,
    costDiamonds: 25,
    isBcFree: false,
    sittable: true,
    stackHeight: 1.0,
    primaryColor: '#eab308',
    secondaryColor: '#a16207',
    accentColor: '#38bdf8',
    shape: 'throne',
  },
  {
    id: 'beta_holo_dragon',
    name: 'Holo-Fire Dragon Lamp',
    description: 'Next-gen holographic dragon lamp that projects volumetric plasma flames.',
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
    name: 'Nexus Laser DJ Console',
    description: 'Interactive turntable & equalizer console. Double-click to toggle laser show!',
    category: 'modern',
    costCredits: 65,
    costDuckets: 120,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 0.9,
    primaryColor: '#4f46e5',
    secondaryColor: '#312e81',
    accentColor: '#22d3ee',
    shape: 'dj_deck',
  },
  {
    id: 'beta_jacuzzi_spa',
    name: 'Skyline Jacuzzi Spa',
    description: 'Heated rooftop hydro-spa with bubbling water jets.',
    category: 'modern',
    costCredits: 80,
    costDuckets: 150,
    costDiamonds: 5,
    isBcFree: true,
    sittable: true,
    layable: true,
    stackHeight: 0.4,
    primaryColor: '#0ea5e9',
    secondaryColor: '#0369a1',
    accentColor: '#bae6fd',
    shape: 'jacuzzi',
  },
  {
    id: 'beta_neon_palm',
    name: 'Synthwave Neon Palm',
    description: 'Illuminated cyber-palm tree with glowing fronds.',
    category: 'modern',
    costCredits: 35,
    costDuckets: 60,
    costDiamonds: 0,
    isBcFree: true,
    stackHeight: 1.5,
    primaryColor: '#10b981',
    secondaryColor: '#047857',
    accentColor: '#34d399',
    shape: 'palm_neon',
  },
  {
    id: 'beta_arcade_cabinet',
    name: 'PIXL 2088 Arcade Machine',
    description: 'Playable retro-futuristic arcade cabinet with animated CRT screen.',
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
    primaryColor: '#d97706',
    secondaryColor: '#92400e',
    accentColor: '#fde047',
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
    primaryColor: '#ea580c',
    secondaryColor: '#9a3412',
    accentColor: '#fed7aa',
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
    primaryColor: '#eab308',
    secondaryColor: '#854d0e',
    accentColor: '#fef08a',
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
    primaryColor: '#0284c7',
    secondaryColor: '#075985',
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
    primaryColor: '#2563eb',
    secondaryColor: '#1e40af',
    accentColor: '#93c5fd',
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
    primaryColor: '#7c3aed',
    secondaryColor: '#5b21b6',
    accentColor: '#c4b5fd',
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
    primaryColor: '#16a34a',
    secondaryColor: '#166534',
    accentColor: '#86efac',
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
    name: 'PIXL Beta Nexus Plaza',
    owner: 'Krawattenmanni',
    description:
      'Official Modern PIXL Beta atrium featuring Holo-Dragon lamps, Diamond Thrones, interactive Wired automation, and live bots!',
    category: 'Official Beta',
    cols: 10,
    rows: 10,
    floorColor: '#132337',
    wallColor: '#1c324c',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'cyber_cyan', brightness: 88 },
    rating: 142,
    placedFurni: [
      {
        uid: 'bf-1',
        furniId: 'beta_cyber_dj_deck',
        x: 2,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: false,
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
        furniId: 'beta_diamond_throne',
        x: 5,
        y: 1,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: false,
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
        furniId: 'beta_holo_dragon',
        x: 6,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: false,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bf-6',
        furniId: 'beta_infinity_sofa',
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
        furniId: 'beta_infinity_sofa',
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
        furniId: 'beta_jacuzzi_spa',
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
        furniId: 'beta_neon_palm',
        x: 8,
        y: 1,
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
      // Pre-wired Keyword & Walk-on Automation inside Nexus Plaza
      {
        uid: 'wired-trg-1',
        furniId: 'wired_trg_keyword',
        x: 1,
        y: 8,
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
        x: 2,
        y: 8,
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
        x: 1,
        y: 9,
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
        x: 2,
        y: 9,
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
        x: 3,
        y: 9,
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
        x: 4,
        y: 9,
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
          shirtColor: '#00a8e8',
          hairColor: '#38bdf8',
          accessory: 'headphones',
        },
        triggerKeyword: 'hello',
        replyText: 'Welcome to PIXL Beta! Try typing "vip" in chat to trigger the WIRED teleporter!',
      },
    ],
  },
  {
    id: 'beta_bc_skyline',
    name: 'Builders Club Skyline Penthouse',
    owner: 'Krawattenmanni',
    description:
      '1000-Block Builders Club architectural showcase with split-level marble stairs, glass partitions, and sunset moodlight.',
    category: 'BC Showcase',
    cols: 10,
    rows: 10,
    floorColor: '#1e293b',
    wallColor: '#0f172a',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'sunset_amber', brightness: 85 },
    rating: 98,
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
        furniId: 'bc_cyber_block',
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
        furniId: 'bc_marble_stairs',
        x: 4,
        y: 2,
        z: 0,
        dir: 0,
        state: 0,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-4',
        furniId: 'bc_glass_divider',
        x: 5,
        y: 2,
        z: 0,
        dir: 0,
        state: 0,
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
        furniId: 'bc_holo_column',
        x: 8,
        y: 1,
        z: 0,
        dir: 0,
        state: 1,
        isBcItem: true,
        owner: 'Krawattenmanni',
      },
      {
        uid: 'bc-7',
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
        uid: 'bc-8',
        furniId: 'beta_arcade_cabinet',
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
    floorColor: '#0f172a',
    wallColor: '#1e1b4b',
    tileMask: createRectTileMask(10, 10),
    moodlight: { preset: 'midnight_club', brightness: 82 },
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
    id: 'bq-explorer',
    code: 'ACH_BETA_EXPLORER',
    title: 'Room Explorer',
    description: 'Visit different modern PIXL Beta rooms via the Left Rail Navigator.',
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
    description: 'Send messages or use custom Speech Bubble styles & Emotes in a Beta room.',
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
    id: 'bq-architect',
    code: 'ACH_BETA_ARCHITECT',
    title: 'Master Architect (BC)',
    description: 'Place architectural blocks or furniture using Builders Club (BC) Free Building Mode.',
    category: 'Architect',
    progress: 1,
    target: 2,
    rewardCredits: 200,
    rewardDuckets: 200,
    rewardDiamonds: 10,
    winWinPoints: 250,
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
    roomName: 'PIXL Beta Nexus Plaza',
    photographer: 'Krawattenmanni',
    caption: 'Testing the new Holo-Dragon Lamps and Diamond Thrones in PIXL Beta!',
    filter: 'cyberpunk',
    timestamp: '10 mins ago',
    likes: 24,
    likedByMe: false,
    accentFrom: '#00a8e8',
    accentTo: '#7c3aed',
  },
  {
    id: 'bphoto-2',
    roomId: 'beta_bc_skyline',
    roomName: 'Builders Club Skyline Penthouse',
    photographer: 'HotelManager_Kai',
    caption: 'Built a split-level rooftop jacuzzi terrace with 0 Credits using Builders Club!',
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
    furniId: 'beta_cyber_dj_deck',
    seller: 'DJ_Frank',
    priceCredits: 55,
    avgPriceCredits: 64,
    priceHistory: [70, 68, 62, 65, 60, 55],
    listedAt: '1h ago',
  },
  {
    id: 'bmkt-4',
    furniId: 'beta_jacuzzi_spa',
    seller: 'EV-Bumble',
    priceCredits: 72,
    avgPriceCredits: 79,
    priceHistory: [85, 80, 78, 82, 75, 72],
    listedAt: '2h ago',
  },
];

export const INITIAL_BETA_NEWS: BetaNewsItem[] = [
  {
    id: 'bnews-1',
    title: 'Welcome to PIXL Beta: Modern Unity/HTML5 Client & Builders Club 1000!',
    tag: 'STAFF BETAPREVIEW',
    date: 'Nov 2026',
    author: 'KrawattenManni',
    summary:
      'Staff members (Rank 3+) now have exclusive access to the modern PIXL Beta Web Portal and full-viewport HTML5 Client with WIRED automation and Builders Club.',
    body: [
      'Welcome to PIXL Beta! This next-generation sandbox runs alongside our classic 2008 Shockwave Hotel with 100% isolation so you can test modern architecture, WIRED circuits, and high-DPI rooms without affecting classic gameplay.',
      'Toggle Builders Club (BC) Free Building Mode inside the client to place up to 1,000 architectural blocks, marble stairs, glass dividers, and neon strips free of charge.',
      'Double-click any WIRED Trigger or Effect box in your room to link chat keywords, walk-on pads, and 5-second timers to instant teleporters, furni state toggles, whispers, and Ducket rewards!',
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
      'Build automated games, secret doors, and cyberpunk atmosphere with the new Floorplan & Moodlight Room Dimmer editor.',
    body: [
      'Open Room Settings in the top-right client bar to switch between Sunset Amber, Cyber Cyan, Midnight Club, and Cozy Warm moodlight presets with a live brightness slider.',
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
      'Open the Beta Camera from the Left Icon Rail, choose from 5 post-processing filters (Normal, Vibrant, Cyberpunk, Vintage, B&W), and publish your shot straight to the Beta Web Portal.',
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

  // Collect all linked effects (or all effects in room if linkedEffectUids is empty)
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
