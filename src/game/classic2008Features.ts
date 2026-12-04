import type { LookConfig } from './types';

// ============================================================================
// 1. 2008 TRAXMACHINE 4x16 SEQUENCER MIXER, SOUND SET CARTRIDGES & TRAX DISCS
// ============================================================================

export type TraxCartridgeId =
  | 'trax_set_dj_fuse'
  | 'trax_set_duck_funk'
  | 'trax_set_sunset_adventure'
  | 'trax_set_electronica'
  | 'trax_set_berlin_connection'
  | 'trax_set_club_sounds_3'
  | 'trax_set_loco_electro';

export interface TraxSampleBlockDef {
  index: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;
  kind: 'drum' | 'bass' | 'lead' | 'arp' | 'chord' | 'fx';
  color: string;
  hiColor: string;
  freqHz: number;
  notes: number[];
}

export interface TraxCartridgeDef {
  id: TraxCartridgeId;
  name: string;
  artist: string;
  bpm: number;
  themeColor: string;
  samples: TraxSampleBlockDef[];
}

export const TRAX_CARTRIDGES: TraxCartridgeDef[] = [
  {
    id: 'trax_set_dj_fuse',
    name: "DJ Fuse's PIXL Theme",
    artist: 'DJ Fuse',
    bpm: 118,
    themeColor: '#3b82f6',
    samples: [
      { index: 1, label: 'Kick & Snare', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 110, notes: [110, 165, 110, 220] },
      { index: 2, label: 'Hi-Hat Groove', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 440, notes: [440, 880, 440, 660] },
      { index: 3, label: 'Warm Slap Bass', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 87.31, notes: [87.31, 98.0, 110.0, 130.81] },
      { index: 4, label: 'Rhodes Lounge A', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 349.23, notes: [349.23, 440.0, 523.25, 659.25] },
      { index: 5, label: 'Rhodes Lounge B', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 293.66, notes: [293.66, 349.23, 440.0, 523.25] },
      { index: 6, label: 'PIXL Lead Melody', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 523.25, notes: [523.25, 587.33, 659.25, 783.99] },
      { index: 7, label: 'Chiptune Arp', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 659.25, notes: [523.25, 659.25, 783.99, 1046.5] },
      { index: 8, label: 'Hotel Bell Pluck', kind: 'lead', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 880.0, notes: [880.0, 783.99, 659.25, 587.33] },
      { index: 9, label: 'Laser Sweep FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 600, notes: [880, 660, 440, 220] },
    ],
  },
  {
    id: 'trax_set_duck_funk',
    name: 'Duck Funk',
    artist: 'Quackmaster',
    bpm: 112,
    themeColor: '#eab308',
    samples: [
      { index: 1, label: 'Funky Breakbeat', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 100, notes: [100, 180, 100, 240] },
      { index: 2, label: 'Clap & Shaker', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 520, notes: [520, 780, 520, 960] },
      { index: 3, label: 'Rubber Duck Bass', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 82.41, notes: [82.41, 98.0, 110.0, 123.47] },
      { index: 4, label: 'Wah Clavinet', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 329.63, notes: [329.63, 392.0, 493.88, 587.33] },
      { index: 5, label: 'Brass Horn Stab', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 440.0, notes: [440.0, 554.37, 659.25, 880.0] },
      { index: 6, label: 'Quack Synth Lead', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 587.33, notes: [587.33, 659.25, 587.33, 493.88] },
      { index: 7, label: 'Bubble Arp', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 493.88, notes: [392.0, 493.88, 587.33, 783.99] },
      { index: 8, label: 'Slap Pop Fill', kind: 'bass', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 146.83, notes: [146.83, 196.0, 164.81, 130.81] },
      { index: 9, label: 'Squeaky Duck FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 740, notes: [740, 880, 620, 920] },
    ],
  },
  {
    id: 'trax_set_sunset_adventure',
    name: 'Sunset Adventure',
    artist: 'Lido Palms',
    bpm: 106,
    themeColor: '#f97316',
    samples: [
      { index: 1, label: 'Bongo & Kick', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 115, notes: [115, 210, 145, 190] },
      { index: 2, label: 'Marimba Rim', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 480, notes: [480, 640, 560, 720] },
      { index: 3, label: 'Sub Sunset Bass', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 73.42, notes: [73.42, 87.31, 98.0, 110.0] },
      { index: 4, label: 'Balearic Pad A', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 261.63, notes: [261.63, 329.63, 392.0, 493.88] },
      { index: 5, label: 'Balearic Pad B', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 349.23, notes: [349.23, 440.0, 523.25, 659.25] },
      { index: 6, label: 'Steel Drum Hook', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 659.25, notes: [659.25, 783.99, 880.0, 659.25] },
      { index: 7, label: 'Ocean Wave Arp', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 523.25, notes: [392.0, 523.25, 659.25, 783.99] },
      { index: 8, label: 'Nylon Pluck', kind: 'lead', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 440.0, notes: [440.0, 523.25, 587.33, 659.25] },
      { index: 9, label: 'Seagull Breeze FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 920, notes: [920, 820, 720, 640] },
    ],
  },
  {
    id: 'trax_set_electronica',
    name: 'Electronica',
    artist: 'Pixelotron',
    bpm: 126,
    themeColor: '#06b6d4',
    samples: [
      { index: 1, label: 'Electro 4x4 Kick', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 95, notes: [95, 95, 190, 95] },
      { index: 2, label: 'Cyber Snare Roll', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 620, notes: [620, 620, 840, 960] },
      { index: 3, label: 'Sawtooth Bass', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 65.41, notes: [65.41, 65.41, 77.78, 98.0] },
      { index: 4, label: 'Poly Synth Chord', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 392.0, notes: [392.0, 466.16, 587.33, 698.46] },
      { index: 5, label: 'Vocoder Choir', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 311.13, notes: [311.13, 392.0, 466.16, 622.25] },
      { index: 6, label: 'Neon Pulse Lead', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 783.99, notes: [783.99, 698.46, 587.33, 523.25] },
      { index: 7, label: '16-Bit Gate Arp', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 587.33, notes: [587.33, 698.46, 880.0, 1174.66] },
      { index: 8, label: 'Acid 303 Squelch', kind: 'bass', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 130.81, notes: [130.81, 261.63, 196.0, 155.56] },
      { index: 9, label: 'Modem Blip FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 1046.5, notes: [1046.5, 523.25, 1318.5, 659.25] },
    ],
  },
  {
    id: 'trax_set_berlin_connection',
    name: 'Berlin Connection',
    artist: 'KraftPIXL',
    bpm: 128,
    themeColor: '#8b5cf6',
    samples: [
      { index: 1, label: 'Industrial Techno Kick', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 85, notes: [85, 85, 85, 170] },
      { index: 2, label: 'Open 909 Hat', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 760, notes: [760, 920, 760, 1100] },
      { index: 3, label: 'Minimal Sub Pulse', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 55.0, notes: [55.0, 55.0, 65.41, 61.74] },
      { index: 4, label: 'Dub Techno Stab A', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 220.0, notes: [220.0, 261.63, 329.63, 440.0] },
      { index: 5, label: 'Dub Techno Stab B', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 246.94, notes: [246.94, 293.66, 369.99, 493.88] },
      { index: 6, label: 'Autobahn Lead', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 440.0, notes: [440.0, 523.25, 493.88, 392.0] },
      { index: 7, label: 'Sequencer Matrix', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 329.63, notes: [220.0, 329.63, 440.0, 659.25] },
      { index: 8, label: 'Metallic Anvil', kind: 'lead', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 659.25, notes: [659.25, 329.63, 783.99, 392.0] },
      { index: 9, label: 'Turbine Riser FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 400, notes: [300, 450, 600, 900] },
    ],
  },
  {
    id: 'trax_set_club_sounds_3',
    name: 'Club Sounds III',
    artist: 'Chromide Resident',
    bpm: 124,
    themeColor: '#ec4899',
    samples: [
      { index: 1, label: 'Club Mammoth Punch', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 98, notes: [98, 196, 98, 220] },
      { index: 2, label: 'Disco Clap Loop', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 680, notes: [680, 880, 680, 1020] },
      { index: 3, label: 'French House Bass', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 98.0, notes: [98.0, 110.0, 130.81, 146.83] },
      { index: 4, label: 'Filtered House Piano', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 392.0, notes: [392.0, 493.88, 587.33, 783.99] },
      { index: 5, label: 'Ibiza String Hit', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 587.33, notes: [587.33, 739.99, 880.0, 1174.66] },
      { index: 6, label: 'Euphoria Anthem', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 659.25, notes: [659.25, 783.99, 987.77, 880.0] },
      { index: 7, label: 'Strobe Light Arp', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 783.99, notes: [587.33, 783.99, 987.77, 1174.66] },
      { index: 8, label: 'Sub Drop Impact', kind: 'bass', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 120.0, notes: [160.0, 120.0, 90.0, 65.0] },
      { index: 9, label: 'Airhorn Crowd FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 830, notes: [830, 830, 987, 830] },
    ],
  },
  {
    id: 'trax_set_loco_electro',
    name: 'Loco Electro',
    artist: 'DJ Volt',
    bpm: 132,
    themeColor: '#22c55e',
    samples: [
      { index: 1, label: 'Turbo Break Kick', kind: 'drum', color: '#ef4444', hiColor: '#fca5a5', freqHz: 105, notes: [105, 210, 140, 260] },
      { index: 2, label: 'Zapper Cowbell', kind: 'drum', color: '#f97316', hiColor: '#fdba74', freqHz: 540, notes: [540, 810, 540, 810] },
      { index: 3, label: 'Wobble Electro Bass', kind: 'bass', color: '#eab308', hiColor: '#fef08a', freqHz: 73.42, notes: [73.42, 146.83, 110.0, 98.0] },
      { index: 4, label: 'Arcade Power Chord', kind: 'chord', color: '#22c55e', hiColor: '#86efac', freqHz: 440.0, notes: [440.0, 554.37, 659.25, 880.0] },
      { index: 5, label: 'Bitcrush Stutter', kind: 'chord', color: '#10b981', hiColor: '#6ee7b7', freqHz: 523.25, notes: [523.25, 659.25, 523.25, 783.99] },
      { index: 6, label: 'Hyper Banzai Lead', kind: 'lead', color: '#06b6d4', hiColor: '#67e8f9', freqHz: 880.0, notes: [880.0, 1046.5, 987.77, 783.99] },
      { index: 7, label: 'Coin Up Fast Arp', kind: 'arp', color: '#3b82f6', hiColor: '#93c5fd', freqHz: 987.77, notes: [659.25, 783.99, 987.77, 1318.5] },
      { index: 8, label: 'Robot Talk Glide', kind: 'lead', color: '#8b5cf6', hiColor: '#c4b5fd', freqHz: 349.23, notes: [349.23, 698.46, 523.25, 440.0] },
      { index: 9, label: 'Mega Blast FX', kind: 'fx', color: '#ec4899', hiColor: '#f9a8d4', freqHz: 1100, notes: [1200, 900, 600, 300] },
    ],
  },
];

export type TraxGrid4x16 = number[][]; // 4 rows x 16 cols, value 0 (empty) or 1..9 (sample index)

export interface BurnedTraxDisc {
  id: string;
  title: string;
  author: string;
  cartridgeId: TraxCartridgeId;
  bpm: number;
  grid: TraxGrid4x16;
  burnedAt: string;
}

export function createEmptyTraxGrid(): TraxGrid4x16 {
  return [
    Array(16).fill(0),
    Array(16).fill(0),
    Array(16).fill(0),
    Array(16).fill(0),
  ];
}

export function createStarterTraxGrid(): TraxGrid4x16 {
  return [
    [1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 2],
    [3, 0, 0, 3, 0, 0, 3, 0, 3, 0, 0, 3, 0, 0, 3, 0],
    [4, 0, 0, 0, 5, 0, 0, 0, 4, 0, 0, 0, 5, 0, 0, 0],
    [0, 0, 6, 0, 0, 0, 7, 0, 0, 0, 6, 0, 0, 8, 0, 9],
  ];
}

export function getTraxCartridgeDef(id: string): TraxCartridgeDef {
  return TRAX_CARTRIDGES.find((c) => c.id === id) ?? TRAX_CARTRIDGES[0];
}

export function toggleTraxSlot(
  grid: TraxGrid4x16,
  trackRow: number,
  stepCol: number,
  sampleIndex: number
): TraxGrid4x16 {
  if (trackRow < 0 || trackRow >= 4 || stepCol < 0 || stepCol >= 16) return grid;
  return grid.map((row, rIdx) =>
    rIdx !== trackRow
      ? [...row]
      : row.map((cell, cIdx) => {
          if (cIdx !== stepCol) return cell;
          return cell === sampleIndex ? 0 : Math.max(0, Math.min(9, sampleIndex));
        })
  );
}

export function burnTraxDisc(params: {
  title: string;
  author: string;
  cartridgeId: TraxCartridgeId;
  grid: TraxGrid4x16;
}): BurnedTraxDisc {
  const cartridge = getTraxCartridgeDef(params.cartridgeId);
  const cleanTitle = params.title.trim().slice(0, 36) || `${cartridge.name} Mix`;
  return {
    id: `trax-disc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: cleanTitle,
    author: params.author || 'PIXL DJ',
    cartridgeId: cartridge.id,
    bpm: cartridge.bpm,
    grid: params.grid.map((row) => [...row]),
    burnedAt: new Date().toISOString().slice(0, 10),
  };
}

// ============================================================================
// 2. 2008 RETRO CAMERA VIEWFINDER & PLACEABLE POLAROID WALL PHOTOS
// ============================================================================

export type CameraFilterId = 'normal' | 'sepia' | 'bw' | 'pixel_glow';

export interface PolaroidPhotoData {
  id: string;
  caption: string;
  author: string;
  roomName: string;
  date: string;
  filter: CameraFilterId;
  imageDataUrl: string;
  pinnedToMyPage?: boolean;
}

export const CAMERA_FILTERS: { id: CameraFilterId; label: string; badgeColor: string }[] = [
  { id: 'normal', label: 'Normal 2008', badgeColor: '#38bdf8' },
  { id: 'sepia', label: 'Vintage Sepia', badgeColor: '#d97706' },
  { id: 'bw', label: 'Noir B&W', badgeColor: '#94a3b8' },
  { id: 'pixel_glow', label: 'Pixel Glow', badgeColor: '#ec4899' },
];

export function createPolaroidPhotoRecord(params: {
  caption: string;
  author: string;
  roomName: string;
  filter: CameraFilterId;
  imageDataUrl: string;
  pinnedToMyPage?: boolean;
}): PolaroidPhotoData {
  return {
    id: `photo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    caption: params.caption.trim().slice(0, 48) || `Memories at ${params.roomName}`,
    author: params.author,
    roomName: params.roomName,
    date: new Date().toISOString().slice(0, 10),
    filter: params.filter,
    imageDataUrl: params.imageDataUrl,
    pinnedToMyPage: Boolean(params.pinnedToMyPage),
  };
}

// ============================================================================
// 3. CUSTOM GROUPS & AUTHENTIC 2008 3x3 GROUP BADGE EDITOR
// ============================================================================

export const GROUP_BADGE_24_PALETTE: string[] = [
  '#facc15', '#eab308', '#f97316', '#ea580c', '#ef4444', '#b91c1c',
  '#ec4899', '#db2777', '#a855f7', '#7e22ce', '#6366f1', '#4338ca',
  '#3b82f6', '#1d4ed8', '#0ea5e9', '#0284c7', '#06b6d4', '#0f766e',
  '#10b981', '#15803d', '#84cc16', '#f8fafc', '#94a3b8', '#1e293b',
];

export type GroupBadgeBaseShapeId =
  | 'shield_classic'
  | 'crest_royal'
  | 'octagon_star'
  | 'diamond_herald'
  | 'circle_medallion'
  | 'banner_scroll';

export type GroupBadgeSymbolId =
  | 'none'
  | 'crown'
  | 'skull'
  | 'star'
  | 'dragon'
  | 'anchor'
  | 'heart'
  | 'lightning'
  | 'sword'
  | 'letter_p'
  | 'letter_x'
  | 'letter_v';

export interface GroupBadgeSymbolLayer {
  symbolId: GroupBadgeSymbolId;
  color: string;
  pos3x3: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; // 0=TL, 1=TC, 2=TR, 3=ML, 4=C, 5=MR, 6=BL, 7=BC, 8=BR
}

export interface GroupBadgeConfig {
  baseShape: GroupBadgeBaseShapeId;
  baseColor: string;
  secondaryColor: string;
  symbols: [
    GroupBadgeSymbolLayer,
    GroupBadgeSymbolLayer,
    GroupBadgeSymbolLayer,
    GroupBadgeSymbolLayer,
  ];
}

export interface CustomGroupDef {
  id: string;
  code: string;
  name: string;
  description: string;
  homeRoomId: string;
  homeRoomName: string;
  founder: string;
  createdAt: string;
  primaryColor: string;
  secondaryColor: string;
  badge: GroupBadgeConfig;
  members: string[];
  forumPosts: {
    id: string;
    author: string;
    text: string;
    createdAt: string;
  }[];
}

export const GROUP_BASE_SHAPES: { id: GroupBadgeBaseShapeId; label: string }[] = [
  { id: 'shield_classic', label: 'Classic Shield' },
  { id: 'crest_royal', label: 'Royal Crest' },
  { id: 'octagon_star', label: 'Star Octagon' },
  { id: 'diamond_herald', label: 'Herald Diamond' },
  { id: 'circle_medallion', label: 'Gold Medallion' },
  { id: 'banner_scroll', label: 'Guild Banner' },
];

export const GROUP_SYMBOLS: { id: GroupBadgeSymbolId; label: string }[] = [
  { id: 'none', label: 'Empty' },
  { id: 'crown', label: 'Royal Crown' },
  { id: 'skull', label: 'Pixel Skull' },
  { id: 'star', label: 'Gold Star' },
  { id: 'dragon', label: 'Dragon Crest' },
  { id: 'anchor', label: 'Lido Anchor' },
  { id: 'heart', label: 'Pixel Heart' },
  { id: 'lightning', label: 'Volt Bolt' },
  { id: 'sword', label: 'Knight Blade' },
  { id: 'letter_p', label: 'Letter P' },
  { id: 'letter_x', label: 'Letter X' },
  { id: 'letter_v', label: 'Letter V' },
];

export function createDefaultGroupBadgeConfig(): GroupBadgeConfig {
  return {
    baseShape: 'shield_classic',
    baseColor: '#1d4ed8',
    secondaryColor: '#facc15',
    symbols: [
      { symbolId: 'crown', color: '#facc15', pos3x3: 1 },
      { symbolId: 'dragon', color: '#f8fafc', pos3x3: 4 },
      { symbolId: 'star', color: '#38bdf8', pos3x3: 6 },
      { symbolId: 'star', color: '#38bdf8', pos3x3: 8 },
    ],
  };
}

export const INITIAL_CUSTOM_GROUPS: CustomGroupDef[] = [
  {
    id: 'grp_pixl_founders',
    code: 'PXL',
    name: 'PIXL Founders Guild',
    description: 'Official veteran builders, rare collectors, and event hosts of PIXL Hotel.',
    homeRoomId: 'welcome_lounge',
    homeRoomName: 'Welcome Lounge',
    founder: 'Krawattenmanni',
    createdAt: '2026-11-16',
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    badge: createDefaultGroupBadgeConfig(),
    members: ['Krawattenmanni', 'RetroNova', 'DJ_Pixel', 'PixelGuest'],
    forumPosts: [
      {
        id: 'fp-1',
        author: 'Krawattenmanni',
        text: 'Welcome to the PIXL Founders Guild! Wear our 3x3 crest badge in any room.',
        createdAt: '2026-11-16',
      },
    ],
  },
  {
    id: 'grp_lido_lifeguards',
    code: 'LDO',
    name: 'Lido Deck Lifeguards',
    description: 'Pool patrol, high-dive champions, and sunset Trax DJs at Lido Pool I & II.',
    homeRoomId: 'the_lido',
    homeRoomName: 'Lido Pool (I)',
    founder: 'LifeguardLeo',
    createdAt: '2026-11-18',
    primaryColor: '#0284c7',
    secondaryColor: '#fef08a',
    badge: {
      baseShape: 'circle_medallion',
      baseColor: '#0284c7',
      secondaryColor: '#facc15',
      symbols: [
        { symbolId: 'anchor', color: '#f8fafc', pos3x3: 4 },
        { symbolId: 'star', color: '#facc15', pos3x3: 1 },
        { symbolId: 'none', color: '#facc15', pos3x3: 4 },
        { symbolId: 'none', color: '#facc15', pos3x3: 4 },
      ],
    },
    members: ['LifeguardLeo', 'Sunny Mia', 'Lido diver Zack'],
    forumPosts: [
      {
        id: 'fp-2',
        author: 'LifeguardLeo',
        text: 'Remember: no running on the wet Lido tiles before a cannonball dive!',
        createdAt: '2026-11-18',
      },
    ],
  },
];

export function createCustomGroup(params: {
  name: string;
  description: string;
  homeRoomId: string;
  homeRoomName: string;
  founder: string;
  primaryColor: string;
  secondaryColor: string;
  badge: GroupBadgeConfig;
}): CustomGroupDef {
  const cleanName = params.name.trim().slice(0, 36) || 'PIXL VIP Crew';
  const code =
    cleanName
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 3) || 'GRP';
  return {
    id: `grp_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    code,
    name: cleanName,
    description: params.description.trim().slice(0, 140) || 'A custom player group in PIXL Hotel.',
    homeRoomId: params.homeRoomId || 'welcome_lounge',
    homeRoomName: params.homeRoomName || 'Welcome Lounge',
    founder: params.founder,
    createdAt: new Date().toISOString().slice(0, 10),
    primaryColor: params.primaryColor,
    secondaryColor: params.secondaryColor,
    badge: params.badge,
    members: [params.founder],
    forumPosts: [
      {
        id: `fp-${Date.now()}`,
        author: params.founder,
        text: `Group "${cleanName}" founded! Welcome to our official guild terminal.`,
        createdAt: new Date().toISOString().slice(0, 10),
      },
    ],
  };
}

// ============================================================================
// 4. PLAYABLE FREEZE! ARENA & SNOWSTORM MINIGAMES
// ============================================================================

export type FreezeTeamColor = 'red' | 'blue' | 'green' | 'yellow';

export type FreezePowerUpKind =
  | 'x_blast'
  | 'bigger_bomb'
  | 'more_snowballs'
  | 'mega_snowball'
  | 'shield'
  | 'extra_life';

export interface FreezeBomb {
  id: string;
  x: number;
  y: number;
  ownerTeam: FreezeTeamColor;
  placedAtMs: number;
  detonateAtMs: number;
  radius: number;
  diagonal: boolean;
}

export interface FreezePowerUpItem {
  x: number;
  y: number;
  kind: FreezePowerUpKind;
}

export interface FreezeArenaState {
  active: boolean;
  playerTeam: FreezeTeamColor;
  lives: number;
  score: number;
  botScore: number;
  blastRadius: number;
  maxBombs: number;
  diagonalBlast: boolean;
  shieldUntilMs: number;
  frozenUntilMs: number;
  iceBlocks: Record<string, boolean>; // "x,y" -> true if standing
  powerUps: Record<string, FreezePowerUpKind>; // "x,y" -> kind
  bombs: FreezeBomb[];
  activeBlasts: { tiles: { x: number; y: number }[]; expiresAtMs: number }[];
}

export const FREEZE_POWERUP_META: Record<
  FreezePowerUpKind,
  { label: string; color: string; shortCode: string }
> = {
  x_blast: { label: 'X-Blast (Diagonal)', color: '#38bdf8', shortCode: 'X' },
  bigger_bomb: { label: 'Bigger Bomb (+1 Range)', color: '#f97316', shortCode: '+R' },
  more_snowballs: { label: 'More Snowballs (+1 Bomb)', color: '#eab308', shortCode: '+B' },
  mega_snowball: { label: 'Mega Snowball (Max Blast)', color: '#ec4899', shortCode: 'MAX' },
  shield: { label: 'Frost Shield (8s)', color: '#22d3ee', shortCode: 'SHD' },
  extra_life: { label: 'Extra Heart (+1 Life)', color: '#ef4444', shortCode: '+1♥' },
};

export function createInitialFreezeState(team: FreezeTeamColor = 'blue'): FreezeArenaState {
  const iceBlocks: Record<string, boolean> = {};
  // Seed classic destructible ice blocks across the middle arena grid (2..7, 2..7)
  const blockCoords: [number, number][] = [
    [3, 2], [5, 2], [2, 3], [4, 3], [6, 3],
    [3, 4], [5, 4], [2, 5], [4, 5], [6, 5],
    [3, 6], [5, 6],
  ];
  for (const [bx, by] of blockCoords) {
    iceBlocks[`${bx},${by}`] = true;
  }
  return {
    active: true,
    playerTeam: team,
    lives: 3,
    score: 0,
    botScore: 0,
    blastRadius: 2,
    maxBombs: 2,
    diagonalBlast: false,
    shieldUntilMs: 0,
    frozenUntilMs: 0,
    iceBlocks,
    powerUps: {},
    bombs: [],
    activeBlasts: [],
  };
}

export function dropFreezeSnowball(
  state: FreezeArenaState,
  x: number,
  y: number,
  nowMs: number
): FreezeArenaState {
  if (!state.active || state.lives <= 0) return state;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const existingOnTile = state.bombs.some((b) => b.x === rx && b.y === ry);
  if (existingOnTile || state.bombs.length >= state.maxBombs) return state;

  const bomb: FreezeBomb = {
    id: `fzb-${nowMs}-${rx}-${ry}`,
    x: rx,
    y: ry,
    ownerTeam: state.playerTeam,
    placedAtMs: nowMs,
    detonateAtMs: nowMs + 2000,
    radius: state.blastRadius,
    diagonal: state.diagonalBlast,
  };
  return {
    ...state,
    bombs: [...state.bombs, bomb],
  };
}

const POWERUP_KINDS: FreezePowerUpKind[] = [
  'x_blast',
  'bigger_bomb',
  'more_snowballs',
  'mega_snowball',
  'shield',
  'extra_life',
];

export function detonateDueFreezeBombs(
  state: FreezeArenaState,
  nowMs: number,
  playerPos?: { x: number; y: number }
): {
  state: FreezeArenaState;
  detonatedCount: number;
  brokenBlocks: number;
} {
  const due = state.bombs.filter((b) => nowMs >= b.detonateAtMs);
  const remainingBombs = state.bombs.filter((b) => nowMs < b.detonateAtMs);
  const stillActiveBlasts = state.activeBlasts.filter((bl) => nowMs < bl.expiresAtMs);

  if (due.length === 0) {
    if (stillActiveBlasts.length !== state.activeBlasts.length) {
      return {
        state: { ...state, activeBlasts: stillActiveBlasts },
        detonatedCount: 0,
        brokenBlocks: 0,
      };
    }
    return { state, detonatedCount: 0, brokenBlocks: 0 };
  }

  const nextIce = { ...state.iceBlocks };
  const nextPowerUps = { ...state.powerUps };
  const newBlasts = [...stillActiveBlasts];
  let brokenBlocks = 0;
  let nextScore = state.score;
  let nextLives = state.lives;
  let nextFrozenUntil = state.frozenUntilMs;

  const dirsOrtho: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const dirsDiag: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  for (const bomb of due) {
    const blastTiles: { x: number; y: number }[] = [{ x: bomb.x, y: bomb.y }];
    const rayDirs = bomb.diagonal ? [...dirsOrtho, ...dirsDiag] : dirsOrtho;

    for (const [dx, dy] of rayDirs) {
      for (let step = 1; step <= bomb.radius; step++) {
        const tx = bomb.x + dx * step;
        const ty = bomb.y + dy * step;
        if (tx < 1 || ty < 1 || tx > 8 || ty > 8) break;
        blastTiles.push({ x: tx, y: ty });
        const key = `${tx},${ty}`;
        if (nextIce[key]) {
          delete nextIce[key];
          brokenBlocks += 1;
          nextScore += 15;
          // Deterministic powerup reveal on ice block break
          const pKind = POWERUP_KINDS[(tx * 3 + ty * 5 + brokenBlocks) % POWERUP_KINDS.length];
          nextPowerUps[key] = pKind;
          break;
        }
      }
    }

    if (playerPos) {
      const px = Math.round(playerPos.x);
      const py = Math.round(playerPos.y);
      const hitSelf = blastTiles.some((t) => t.x === px && t.y === py);
      if (hitSelf && nowMs > state.shieldUntilMs) {
        nextFrozenUntil = nowMs + 2500;
      }
    }

    newBlasts.push({
      tiles: blastTiles,
      expiresAtMs: nowMs + 550,
    });
  }

  return {
    state: {
      ...state,
      score: nextScore,
      lives: nextLives,
      frozenUntilMs: nextFrozenUntil,
      iceBlocks: nextIce,
      powerUps: nextPowerUps,
      bombs: remainingBombs,
      activeBlasts: newBlasts,
    },
    detonatedCount: due.length,
    brokenBlocks,
  };
}

export function collectFreezePowerUpAt(
  state: FreezeArenaState,
  x: number,
  y: number,
  nowMs: number
): { state: FreezeArenaState; collected: FreezePowerUpKind | null } {
  const key = `${Math.round(x)},${Math.round(y)}`;
  const kind = state.powerUps[key];
  if (!kind) return { state, collected: null };

  const nextPowerUps = { ...state.powerUps };
  delete nextPowerUps[key];

  let next = {
    ...state,
    powerUps: nextPowerUps,
    score: state.score + 25,
  };

  if (kind === 'x_blast') next.diagonalBlast = true;
  else if (kind === 'bigger_bomb') next.blastRadius = Math.min(5, next.blastRadius + 1);
  else if (kind === 'more_snowballs') next.maxBombs = Math.min(5, next.maxBombs + 1);
  else if (kind === 'mega_snowball') {
    next.blastRadius = 5;
    next.diagonalBlast = true;
  } else if (kind === 'shield') {
    next.shieldUntilMs = nowMs + 8000;
  } else if (kind === 'extra_life') {
    next.lives = Math.min(5, next.lives + 1);
  }

  return { state: next, collected: kind };
}

// --- SnowStorm Public Arena (Frostmere SnowStorm) ---

export interface SnowStormBotTarget {
  id: string;
  name: string;
  team: 'red';
  x: number;
  y: number;
  hp: number; // 3 hits = knockdown (+5 pts)
  stunnedUntilMs: number;
}

export interface SnowStormState {
  active: boolean;
  snowballsInHand: number;
  maxSnowballs: number;
  blueScore: number;
  redScore: number;
  hitsLanded: number;
  knockdowns: number;
  bots: SnowStormBotTarget[];
  lastActionLabel: string;
}

export function createInitialSnowStormState(): SnowStormState {
  return {
    active: true,
    snowballsInHand: 5,
    maxSnowballs: 8,
    blueScore: 0,
    redScore: 0,
    hitsLanded: 0,
    knockdowns: 0,
    bots: [
      { id: 'ss-bot-1', name: 'FrostBot Igor', team: 'red', x: 3, y: 2, hp: 3, stunnedUntilMs: 0 },
      { id: 'ss-bot-2', name: 'Blizzard Greta', team: 'red', x: 7, y: 3, hp: 3, stunnedUntilMs: 0 },
      { id: 'ss-bot-3', name: 'IceSniper Max', team: 'red', x: 5, y: 6, hp: 3, stunnedUntilMs: 0 },
    ],
    lastActionLabel: 'Ready in Frostmere SnowStorm! Throw or Lob snowballs!',
  };
}

export function makeSnowStormSnowballs(state: SnowStormState): SnowStormState {
  const nextCount = Math.min(state.maxSnowballs, state.snowballsInHand + 3);
  return {
    ...state,
    snowballsInHand: nextCount,
    lastActionLabel: `Packed fresh snowballs (${nextCount}/${state.maxSnowballs})!`,
  };
}

export function launchSnowStormAttack(
  state: SnowStormState,
  mode: 'throw' | 'lob',
  targetBotId?: string,
  nowMs = Date.now()
): {
  state: SnowStormState;
  pointsAwarded: number;
  knockdown: boolean;
  targetName: string;
} {
  if (state.snowballsInHand <= 0) {
    return {
      state: {
        ...state,
        lastActionLabel: 'Out of snowballs! Tap "Make Snowballs" first!',
      },
      pointsAwarded: 0,
      knockdown: false,
      targetName: '',
    };
  }

  const target =
    state.bots.find((b) => b.id === targetBotId) ??
    state.bots.find((b) => nowMs >= b.stunnedUntilMs) ??
    state.bots[0];

  const damage = mode === 'lob' ? 2 : 1;
  const nextHp = Math.max(0, target.hp - damage);
  const isKnockdown = nextHp === 0;
  // Authentic SnowStorm scoring: 1 pt per hit + 5 pts per knockdown
  const pointsAwarded = 1 + (isKnockdown ? 5 : 0);

  const nextBots = state.bots.map((b) =>
    b.id !== target.id
      ? b
      : {
          ...b,
          hp: isKnockdown ? 3 : nextHp,
          stunnedUntilMs: isKnockdown ? nowMs + 4000 : b.stunnedUntilMs,
        }
  );

  return {
    state: {
      ...state,
      snowballsInHand: state.snowballsInHand - 1,
      blueScore: state.blueScore + pointsAwarded,
      hitsLanded: state.hitsLanded + 1,
      knockdowns: state.knockdowns + (isKnockdown ? 1 : 0),
      bots: nextBots,
      lastActionLabel: isKnockdown
        ? `${mode === 'lob' ? 'High Lob' : 'Direct Throw'} KNOCKDOWN on ${target.name}! (+${pointsAwarded} pts)`
        : `${mode === 'lob' ? 'Lobbed' : 'Threw'} snowball at ${target.name}! (+1 pt)`,
    },
    pointsAwarded,
    knockdown: isKnockdown,
    targetName: target.name,
  };
}

// ============================================================================
// 5. NAVIGATOR EVENTS TAB & PUBLIC INFOBUS PARK LIVE POLLS
// ============================================================================

export type NavigatorEventCategory =
  | 'Party'
  | 'Trading'
  | "Games & Fallin' Furni"
  | 'Roleplay'
  | 'Casting';

export interface RoomEventListing {
  id: string;
  roomId: string;
  roomName: string;
  host: string;
  category: NavigatorEventCategory;
  title: string;
  description: string;
  createdAt: string;
}

export const NAVIGATOR_EVENT_CATEGORIES: NavigatorEventCategory[] = [
  'Party',
  'Trading',
  "Games & Fallin' Furni",
  'Roleplay',
  'Casting',
];

export const INITIAL_ROOM_EVENTS: RoomEventListing[] = [
  {
    id: 'evt-seed-1',
    roomId: 'the_lido',
    roomName: 'Lido Pool (I)',
    host: 'LifeguardLeo',
    category: 'Party',
    title: 'Sunset High-Dive & Trax Pool Party!',
    description: 'Dive from the 3-level tower and spin DJ Fuse Trax cartridges!',
    createdAt: 'Live Now',
  },
  {
    id: 'evt-seed-2',
    roomId: 'freeze_arena',
    roomName: 'Freeze! Ice Arena',
    host: 'Krawattenmanni',
    category: "Games & Fallin' Furni",
    title: '4-Team Freeze! Snowball Championship',
    description: 'Step through a Team Gate, blast Ice Blocks & win rare Taler prizes!',
    createdAt: 'Live Now',
  },
  {
    id: 'evt-seed-3',
    roomId: 'infobus_park',
    roomName: 'Infobus Park',
    host: 'Frank',
    category: 'Casting',
    title: 'Infobus Live Community Poll & Safety Quiz',
    description: 'Queue by the yellow Infobus and cast your Yes / No / Skip vote!',
    createdAt: 'Live Now',
  },
];

export interface InfobusPollState {
  id: string;
  question: string;
  launchedBy: string;
  doorOpen: boolean;
  active: boolean;
  votes: {
    yes: number;
    no: number;
    skip: number;
  };
  voters: Record<string, 'yes' | 'no' | 'skip'>;
}

export function createInitialInfobusPoll(): InfobusPollState {
  return {
    id: 'poll-2008-1',
    question: 'Should PIXL Hotel host a weekly Freeze! & Battle Banzai Grand Prix on Sundays?',
    launchedBy: 'Krawattenmanni',
    doorOpen: true,
    active: true,
    votes: {
      yes: 18,
      no: 3,
      skip: 2,
    },
    voters: {},
  };
}

export function castInfobusVote(
  poll: InfobusPollState,
  username: string,
  choice: 'yes' | 'no' | 'skip'
): InfobusPollState {
  const key = username.toLowerCase();
  const prev = poll.voters[key];
  const nextVotes = { ...poll.votes };
  if (prev) {
    nextVotes[prev] = Math.max(0, nextVotes[prev] - 1);
  }
  nextVotes[choice] += 1;
  return {
    ...poll,
    votes: nextVotes,
    voters: {
      ...poll.voters,
      [key]: choice,
    },
  };
}

// ============================================================================
// 6. 2008 GIFT BOX WRAPPING (7 PAPER & RIBBON COMBOS) & HAND-ITEM APPLIANCES
// ============================================================================

export interface GiftBoxStyleDef {
  id: string;
  name: string;
  boxColor: string;
  boxHi: string;
  ribbonColor: string;
}

export const GIFT_BOX_STYLES: GiftBoxStyleDef[] = [
  { id: 'gift_crimson_gold', name: 'Royal Crimson & Gold Ribbon', boxColor: '#dc2626', boxHi: '#fca5a5', ribbonColor: '#facc15' },
  { id: 'gift_ocean_silver', name: 'Lido Azure & Silver Ribbon', boxColor: '#0284c7', boxHi: '#7dd3fc', ribbonColor: '#f8fafc' },
  { id: 'gift_emerald_gold', name: 'Emerald Velvet & Gold Ribbon', boxColor: '#16a34a', boxHi: '#86efac', ribbonColor: '#fde047' },
  { id: 'gift_pink_magenta', name: 'Bubblegum Pink & White Bow', boxColor: '#ec4899', boxHi: '#f9a8d4', ribbonColor: '#ffffff' },
  { id: 'gift_purple_cyber', name: 'Amethyst Club & Cyan Bow', boxColor: '#7e22ce', boxHi: '#d8b4fe', ribbonColor: '#22d3ee' },
  { id: 'gift_sunset_orange', name: 'Sunset Orange & Crimson Bow', boxColor: '#ea580c', boxHi: '#fdba74', ribbonColor: '#991b1b' },
  { id: 'gift_gold_vip', name: '24k PIXL Gold & Black Velvet', boxColor: '#eab308', boxHi: '#fef9c3', ribbonColor: '#18181b' },
];

export interface WrappedGiftMetadata {
  containedFurniId: string;
  containedFurniName: string;
  recipientUsername: string;
  senderUsername: string;
  note: string;
  styleId: string;
  wrappedAt: string;
}

// ============================================================================
// 7. PROGRAMMABLE ROOM BOTS (SERVING / BARTENDER & GREETER BOTS)
// ============================================================================

export interface ProgrammableBotConfig {
  botUid: string;
  botType: 'bot_bartender' | 'bot_greeter';
  name: string;
  look: LookConfig;
  speechLines: string[];
  dance: boolean;
  autoChat: boolean;
  roam: boolean;
}

export const SERVING_BOT_KEYWORD_DRINKS: {
  keywords: string[];
  item: 'cola' | 'tea' | 'coffee' | 'bubble_juice' | 'milk' | 'water' | 'icecream';
  itemLabel: string;
  botReply: (guest: string) => string;
}[] = [
  {
    keywords: ['cola', 'pixel cola', 'pixl cola', 'soda'],
    item: 'cola',
    itemLabel: 'PIXL Cola',
    botReply: (g) => `Here is an ice-cold PIXL Cola on the house, ${g}! *clink*`,
  },
  {
    keywords: ['tea', 'samovar', 'green tea', 'chai'],
    item: 'tea',
    itemLabel: 'Hot Samovar Tea',
    botReply: (g) => `Freshly brewed Samovar Tea coming right up for ${g}!`,
  },
  {
    keywords: ['coffee', 'espresso', 'latte', 'cappuccino'],
    item: 'coffee',
    itemLabel: 'Hot Espresso',
    botReply: (g) => `One steaming double Espresso served to ${g}!`,
  },
  {
    keywords: ['juice', 'bubble', 'bubble juice', 'fizzy'],
    item: 'bubble_juice',
    itemLabel: 'Bubble Juice',
    botReply: (g) => `Sparkling 2008 Bubble Juice poured for ${g}!`,
  },
  {
    keywords: ['milk', 'shake'],
    item: 'milk',
    itemLabel: 'Fresh Pixel Milk',
    botReply: (g) => `Chilled glass of Pixel Milk served to ${g}!`,
  },
  {
    keywords: ['water', 'aqua', 'h2o'],
    item: 'water',
    itemLabel: 'Lido Spring Water',
    botReply: (g) => `Refreshing Lido Spring Water for ${g}! Stay hydrated!`,
  },
  {
    keywords: ['drink', 'thirsty', 'bartender', 'serve'],
    item: 'cola',
    itemLabel: 'PIXL Cola',
    botReply: (g) => `Coming right up, ${g}! Enjoy a signature PIXL Cola!`,
  },
];

export function matchServingBotDrinkKeyword(chatText: string): {
  item: 'cola' | 'tea' | 'coffee' | 'bubble_juice' | 'milk' | 'water' | 'icecream';
  itemLabel: string;
  botReply: (guest: string) => string;
} | null {
  const lower = chatText.trim().toLowerCase();
  if (!lower) return null;
  for (const entry of SERVING_BOT_KEYWORD_DRINKS) {
    for (const kw of entry.keywords) {
      const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(lower)) {
        return entry;
      }
    }
  }
  return null;
}
