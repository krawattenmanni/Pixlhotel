import React, { useMemo, useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  ChevronDown,
  Compass,
  Copy,
  Edit3,
  Heart,
  LifeBuoy,
  Moon,
  Plus,
  ShieldAlert,
  Sparkles,
  Sun,
  TrendingUp,
  Users,
} from 'lucide-react';
import { DEFAULT_LOOK } from '../../game/data';
import { LanguageCode, LookConfig, PlayerState } from '../../game/types';
import { PixelAvatarCanvas } from '../PixelSpriteCanvas';
import {
  BETA_FURNI_CATALOG,
  BetaCommunityPhoto,
  BetaCurrencyWallet,
  BetaFurniDef,
  BetaInventoryStack,
  BetaMarketListing,
  BetaNewsItem,
  BetaQuest,
  BetaRoom,
  INITIAL_BETA_NEWS,
  countPlacedBcBlocks,
  findBetaFurniDef,
} from './betaData';

interface BetaCmsProps {
  player: PlayerState;
  betaLook: LookConfig;
  betaMotto: string;
  onUpdateMotto: (motto: string) => void;
  wallet: BetaCurrencyWallet;
  onUpdateWallet?: (updater: (prev: BetaCurrencyWallet) => BetaCurrencyWallet) => void;
  rooms: BetaRoom[];
  quests: BetaQuest[];
  onClaimQuest: (questId: string) => void;
  photos: BetaCommunityPhoto[];
  onToggleLikePhoto: (photoId: string) => void;
  marketplace: BetaMarketListing[];
  inventory: BetaInventoryStack[];
  onBuyMarketListing: (listingId: string) => { ok: boolean; message: string };
  onListOnMarketplace: (
    furniId: string,
    priceCredits: number
  ) => { ok: boolean; message: string };
  onEnterBetaHotel: (roomId?: string) => void;
  onExitBeta: () => void;
  lang: LanguageCode;
}

type BetaCmsTab =
  | 'me'
  | 'community'
  | 'statistics'
  | 'rare_values'
  | 'shop'
  | 'assistance';

interface OnlineFriendItem {
  username: string;
  role: string;
  roomId: string;
  roomName: string;
  motto: string;
  look: LookConfig;
}

const ONLINE_COMMUNITY_MEMBERS: OnlineFriendItem[] = [
  {
    username: 'KrawattenManni',
    role: 'Hotel Founder',
    roomId: 'beta_nexus_plaza',
    roomName: 'PIXL Beta Welcome Studio',
    motto: 'PIXL Founder & Pixel Architect',
    look: {
      ...DEFAULT_LOOK,
      skinColor: '#f5cba7',
      hairStyle: 'quiff',
      hairColor: '#2c1b18',
      shirtStyle: 'suit',
      shirtColor: '#1e3a8a',
      pantsColor: '#0f172a',
      shoesColor: '#111827',
      hatStyle: 'crown',
      accessory: 'sunglasses',
    },
  },
  {
    username: 'HotelManager_Kai',
    role: 'Hotel Manager',
    roomId: 'beta_outdoor_park',
    roomName: 'Emerald Botanical Gazebo Park',
    motto: 'Hosting live PIXL events!',
    look: {
      ...DEFAULT_LOOK,
      skinColor: '#e5b887',
      hairStyle: 'spiky',
      hairColor: '#d97706',
      shirtStyle: 'hoodie',
      shirtColor: '#16a34a',
      pantsColor: '#1e293b',
      shoesColor: '#ffffff',
      accessory: 'headphones',
    },
  },
  {
    username: 'MOD-Vega',
    role: 'Lead Moderator',
    roomId: 'beta_wired_arena',
    roomName: 'WIRED Cyber Maze & Automation Lab',
    motto: 'Keeping PIXL safe 24/7',
    look: {
      ...DEFAULT_LOOK,
      skinColor: '#f5cba7',
      hairStyle: 'long',
      hairColor: '#7c2d12',
      shirtStyle: 'leather_jacket',
      shirtColor: '#0284c7',
      pantsColor: '#0f172a',
      shoesColor: '#38bdf8',
      accessory: 'sunglasses',
    },
  },
  {
    username: 'LadyClover',
    role: 'Rare Collector',
    roomId: 'beta_rooftop_pool',
    roomName: 'Skyline Infinity Pool Lounge',
    motto: 'Trading Diamond Thrones & Rares',
    look: {
      ...DEFAULT_LOOK,
      skinColor: '#fbd3b0',
      hairStyle: 'long',
      hairColor: '#eab308',
      shirtStyle: 'stripes',
      shirtColor: '#ec4899',
      pantsColor: '#1f2937',
      shoesColor: '#f472b6',
      hatStyle: 'tiara',
    },
  },
  {
    username: 'DJ_Frank',
    role: 'Event Host',
    roomId: 'beta_nexus_plaza',
    roomName: 'PIXL Beta Welcome Studio',
    motto: 'Spinning tracks in the Beta Lounge',
    look: {
      ...DEFAULT_LOOK,
      skinColor: '#d2996c',
      hairStyle: 'mohawk',
      hairColor: '#111827',
      shirtStyle: 'varsity',
      shirtColor: '#f59e0b',
      pantsColor: '#111827',
      shoesColor: '#fbbf24',
      accessory: 'headphones',
    },
  },
  {
    username: 'EV-Bumble',
    role: 'Builders Team',
    roomId: 'beta_outdoor_park',
    roomName: 'Emerald Botanical Gazebo Park',
    motto: 'Building with 1,000 BC Blocks!',
    look: {
      ...DEFAULT_LOOK,
      skinColor: '#f5cba7',
      hairStyle: 'ponytail',
      hairColor: '#991b1b',
      shirtStyle: 'hoodie',
      shirtColor: '#10b981',
      pantsColor: '#334155',
      shoesColor: '#ffffff',
    },
  },
];

function BetaFurniThumb({ def }: { def: BetaFurniDef }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
    >
      <polygon
        points="16,4 28,10 16,16 4,10"
        fill={def.primaryColor}
      />
      <polygon
        points="4,10 16,16 16,28 4,22"
        fill={def.secondaryColor}
      />
      <polygon
        points="16,16 28,10 28,22 16,28"
        fill={def.accentColor}
      />
    </svg>
  );
}

/**
 * Procedural 2:1 Isometric Woodland Chalet, Pine Forest & Turquoise Stream Header SVG
 */
function WoodlandChaletHeaderCanvas() {
  return (
    <svg
      viewBox="0 0 1200 220"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      className="absolute inset-0 h-full w-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Deep forest floor & twilight emerald terrain */}
      <rect width="1200" height="220" fill="#172d1f" />
      <rect x="0" y="0" width="1200" height="75" fill="#112217" />
      <rect x="0" y="75" width="1200" height="70" fill="#1a3423" />
      <rect x="0" y="145" width="1200" height="75" fill="#21402b" />

      {/* Isometric Grass Diamond Grid Pattern */}
      {Array.from({ length: 18 }).map((_, i) => {
        const bx = i * 72 - 20;
        const by = (i % 3) * 28 + 30;
        return (
          <g key={`grass-${i}`}>
            <polygon
              points={`${bx},${by + 16} ${bx + 32},${by} ${bx + 64},${by + 16} ${bx + 32},${by + 32}`}
              fill="#264b33"
            />
            <polygon
              points={`${bx + 18},${by + 72} ${bx + 50},${by + 56} ${bx + 82},${by + 72} ${bx + 50},${by + 88}`}
              fill="#1d3b27"
            />
          </g>
        );
      })}

      {/* Diagonal 2:1 Isometric Turquoise Mountain River & Waterfall */}
      <polygon
        points="530,0 650,0 440,220 300,220"
        fill="#0891b2"
      />
      <polygon
        points="548,0 632,0 424,220 318,220"
        fill="#06b6d4"
      />
      <polygon
        points="565,0 612,0 404,220 340,220"
        fill="#22d3ee"
      />
      {/* White Pixel Water Foam & Ripples */}
      <rect x="550" y="24" width="22" height="4" fill="#cffafe" />
      <rect x="515" y="54" width="28" height="4" fill="#e0f2fe" />
      <rect x="488" y="86" width="24" height="4" fill="#cffafe" />
      <rect x="452" y="122" width="32" height="4" fill="#ffffff" />
      <rect x="415" y="156" width="26" height="4" fill="#cffafe" />
      <rect x="372" y="188" width="34" height="4" fill="#e0f2fe" />

      {/* Mossy Riverbank Stones along the Stream */}
      {[
        { x: 520, y: 18 },
        { x: 486, y: 52 },
        { x: 448, y: 92 },
        { x: 412, y: 132 },
        { x: 374, y: 170 },
        { x: 618, y: 30 },
        { x: 582, y: 68 },
        { x: 544, y: 108 },
        { x: 502, y: 150 },
        { x: 465, y: 186 },
      ].map((rock, idx) => (
        <g key={`rock-${idx}`}>
          <rect x={rock.x} y={rock.y} width="24" height="14" fill="#334155" />
          <rect x={rock.x + 2} y={rock.y - 4} width="20" height="8" fill="#475569" />
          <rect x={rock.x + 4} y={rock.y - 6} width="12" height="4" fill="#4d7c0f" />
        </g>
      ))}

      {/* Wooden Footbridge over the Turquoise River */}
      <polygon
        points="435,96 555,126 538,148 418,118"
        fill="#78350f"
      />
      <polygon
        points="440,92 558,122 544,140 424,110"
        fill="#92400e"
      />
      <rect x="438" y="80" width="6" height="22" fill="#451a03" />
      <rect x="546" y="108" width="6" height="22" fill="#451a03" />
      <polygon points="440,82 550,110 550,114 440,86" fill="#b45309" />

      {/* Left Woodland Isometric Pine Forest */}
      {[
        { x: 45, y: 20, s: 1.1 },
        { x: 125, y: 40, s: 1.2 },
        { x: 210, y: 16, s: 1.0 },
        { x: 280, y: 52, s: 1.15 },
        { x: 85, y: 95, s: 1.25 },
        { x: 185, y: 108, s: 1.15 },
        { x: 268, y: 120, s: 1.05 },
        { x: 350, y: 45, s: 1.0 },
      ].map((t, idx) => (
        <g key={`pine-l-${idx}`} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
          {/* Trunk */}
          <rect x="20" y="54" width="10" height="16" fill="#451a03" />
          <rect x="22" y="54" width="4" height="16" fill="#78350f" />
          {/* Layered Isometric Pixel Pine Foliage */}
          <polygon points="25,2 4,30 46,30" fill="#14532d" />
          <polygon points="25,2 25,30 46,30" fill="#166534" />
          <polygon points="25,16 2,44 48,44" fill="#15803d" />
          <polygon points="25,16 25,44 48,44" fill="#16a34a" />
          <polygon points="25,28 0,58 50,58" fill="#14532d" />
          <polygon points="25,28 25,58 50,58" fill="#15803d" />
        </g>
      ))}

      {/* Right Isometric Dark-Timber Woodland Chalet on Stilts with Glowing Warm Windows */}
      <g transform="translate(640, 12)">
        {/* Wooden Stilts & Stone Foundations */}
        <rect x="44" y="138" width="10" height="36" fill="#3b1d0a" />
        <rect x="114" y="152" width="10" height="36" fill="#3b1d0a" />
        <rect x="196" y="146" width="10" height="36" fill="#3b1d0a" />
        <rect x="256" y="130" width="10" height="36" fill="#3b1d0a" />

        {/* Elevated Isometric Deck Platform */}
        <polygon
          points="20,124 145,74 285,120 160,172"
          fill="#78350f"
        />
        <polygon
          points="20,124 160,172 160,182 20,134"
          fill="#451a03"
        />
        <polygon
          points="160,172 285,120 285,130 160,182"
          fill="#5c2408"
        />

        {/* Chalet Left Isometric Wall */}
        <polygon
          points="48,118 145,78 145,18 48,58"
          fill="#432312"
        />
        {/* Chalet Right Isometric Wall */}
        <polygon
          points="145,78 262,116 262,56 145,18"
          fill="#5c3018"
        />

        {/* Steep Dark-Slate Gable Roof */}
        <polygon
          points="36,58 145,4 274,54 145,22"
          fill="#1e293b"
        />
        <polygon
          points="36,58 145,12 145,24 36,68"
          fill="#334155"
        />
        <polygon
          points="145,12 274,54 274,64 145,24"
          fill="#0f172a"
        />

        {/* Glowing Warm Golden Chalet Windows */}
        {/* Left Wall Windows */}
        <polygon points="68,72 94,61 94,89 68,100" fill="#f59e0b" />
        <polygon points="71,74 91,65 91,86 71,95" fill="#fef08a" />
        <polygon points="108,56 134,45 134,73 108,84" fill="#f59e0b" />
        <polygon points="111,58 131,49 131,70 111,79" fill="#fef08a" />

        {/* Right Wall Windows & Balcony Door */}
        <polygon points="164,46 196,57 196,87 164,76" fill="#d97706" />
        <polygon points="167,49 193,59 193,83 167,73" fill="#fde047" />
        <polygon points="212,62 244,73 244,103 212,92" fill="#d97706" />
        <polygon points="215,65 241,75 241,99 215,89" fill="#fde047" />

        {/* Stone Chimney with Pixel Smoke */}
        <rect x="184" y="2" width="18" height="28" fill="#475569" />
        <rect x="182" y="0" width="22" height="5" fill="#64748b" />

        {/* Wooden Deck Railing & Lanterns */}
        <polygon points="24,116 158,162 158,166 24,120" fill="#92400e" />
        <polygon points="158,162 280,114 280,118 158,166" fill="#b45309" />
        <rect x="155" y="150" width="6" height="8" fill="#fef08a" />
        <rect x="85" y="126" width="6" height="8" fill="#fef08a" />
        <rect x="225" y="124" width="6" height="8" fill="#fef08a" />
      </g>

      {/* Far-Right Pine Cluster */}
      {[
        { x: 940, y: 18, s: 1.15 },
        { x: 1020, y: 48, s: 1.25 },
        { x: 1105, y: 22, s: 1.1 },
        { x: 975, y: 110, s: 1.15 },
        { x: 1075, y: 118, s: 1.2 },
      ].map((t, idx) => (
        <g key={`pine-r-${idx}`} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
          <rect x="20" y="54" width="10" height="16" fill="#451a03" />
          <polygon points="25,2 4,30 46,30" fill="#14532d" />
          <polygon points="25,2 25,30 46,30" fill="#166534" />
          <polygon points="25,16 2,44 48,44" fill="#15803d" />
          <polygon points="25,16 25,44 48,44" fill="#16a34a" />
          <polygon points="25,28 0,58 50,58" fill="#14532d" />
          <polygon points="25,28 25,58 50,58" fill="#15803d" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Procedural 2:1 Isometric Courtyard with Stone Wishing Well, Pine Trees, Flower Beds & Timber Chalet Facade
 */
function StoneWellCourtyardBanner() {
  return (
    <svg
      viewBox="0 0 800 175"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      className="absolute inset-0 h-full w-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Woodland Courtyard Lawn & Cobblestone Terrace */}
      <rect width="800" height="175" fill="#1e3f29" />
      <polygon points="0,175 260,30 800,30 800,175" fill="#285236" />

      {/* Isometric Cobblestone Courtyard Plaza */}
      <polygon
        points="40,155 290,45 640,95 390,175"
        fill="#475569"
      />
      <polygon
        points="55,152 292,52 620,98 382,172"
        fill="#64748b"
      />

      {/* Cobblestone Tile Grid Highlights */}
      {Array.from({ length: 12 }).map((_, i) => {
        const tx = 110 + i * 38;
        const ty = 85 + (i % 3) * 22;
        return (
          <polygon
            key={`cobble-${i}`}
            points={`${tx},${ty + 8} ${tx + 16},${ty} ${tx + 32},${ty + 8} ${tx + 16},${ty + 16}`}
            fill={i % 2 === 0 ? '#94a3b8' : '#475569'}
          />
        );
      })}

      {/* Background Pine Trees & Flower Beds */}
      {[
        { x: 15, y: 12 },
        { x: 195, y: 6 },
        { x: 465, y: 8 },
        { x: 530, y: 20 },
      ].map((p, idx) => (
        <g key={`well-pine-${idx}`} transform={`translate(${p.x}, ${p.y})`}>
          <rect x="18" y="46" width="8" height="14" fill="#451a03" />
          <polygon points="22,2 4,26 40,26" fill="#14532d" />
          <polygon points="22,14 2,38 42,38" fill="#15803d" />
          <polygon points="22,24 0,50 44,50" fill="#166534" />
        </g>
      ))}

      {/* Flower Beds with Red, Yellow & Pink Pixel Blossoms */}
      <g transform="translate(135, 96)">
        <polygon points="0,14 28,0 56,14 28,28" fill="#3f6212" />
        <rect x="14" y="10" width="4" height="4" fill="#f43f5e" />
        <rect x="26" y="6" width="4" height="4" fill="#facc15" />
        <rect x="36" y="12" width="4" height="4" fill="#ec4899" />
        <rect x="22" y="16" width="4" height="4" fill="#38bdf8" />
      </g>

      {/* Center-Left 2:1 Isometric Stone Wishing Well */}
      <g transform="translate(310, 38)">
        {/* Well Shadow */}
        <polygon
          points="6,84 48,64 94,84 52,104"
          fill="#1e293b"
          opacity="0.55"
        />
        {/* Stone Cylinder Base (Isometric Octagon) */}
        <polygon
          points="14,76 48,60 82,76 48,92"
          fill="#64748b"
        />
        <polygon
          points="14,56 48,72 48,92 14,76"
          fill="#475569"
        />
        <polygon
          points="48,72 82,56 82,76 48,92"
          fill="#334155"
        />
        {/* Stone Brick Mortar Details */}
        <rect x="22" y="68" width="10" height="4" fill="#64748b" />
        <rect x="35" y="75" width="10" height="4" fill="#94a3b8" />
        <rect x="54" y="74" width="10" height="4" fill="#475569" />
        <rect x="66" y="67" width="10" height="4" fill="#64748b" />
        {/* Well Rim & Turquoise Water Interior */}
        <polygon
          points="12,56 48,38 84,56 48,74"
          fill="#94a3b8"
        />
        <polygon
          points="20,56 48,43 76,56 48,69"
          fill="#0284c7"
        />
        <polygon
          points="26,56 48,46 70,56 48,66"
          fill="#38bdf8"
        />
        {/* Wooden Roof Posts & Crossbeam */}
        <rect x="20" y="16" width="5" height="40" fill="#78350f" />
        <rect x="71" y="16" width="5" height="40" fill="#451a03" />
        <rect x="24" y="30" width="48" height="3" fill="#92400e" />
        <rect x="46" y="30" width="3" height="16" fill="#d97706" />
        <rect x="43" y="44" width="9" height="8" fill="#78350f" />
        {/* Pitch Wooden Shingle Roof over Wishing Well */}
        <polygon
          points="10,22 48,2 86,22 48,14"
          fill="#78350f"
        />
        <polygon
          points="10,22 48,6 48,18 10,30"
          fill="#92400e"
        />
        <polygon
          points="48,6 86,22 86,30 48,18"
          fill="#451a03"
        />
      </g>

      {/* Right Isometric Timber Lodge Facade */}
      <g transform="translate(565, 10)">
        <polygon points="0,105 110,50 110,0 0,45" fill="#5c3018" />
        <polygon points="110,50 235,98 235,35 110,0" fill="#432312" />
        {/* Roof Overhang */}
        <polygon points="-10,46 110,-6 240,34 110,8" fill="#1e293b" />
        {/* Warm Illuminated Lodge Windows */}
        <polygon points="24,54 54,40 54,70 24,84" fill="#f59e0b" />
        <polygon points="27,57 51,45 51,67 27,79" fill="#fef08a" />
        <polygon points="70,34 98,21 98,51 70,64" fill="#f59e0b" />
        <polygon points="73,37 95,26 95,48 73,59" fill="#fef08a" />
      </g>
    </svg>
  );
}

/**
 * Procedural 2:1 Isometric Sunny Hotel Pool & Terrace Banner for Featured News Card
 */
function SunnyPoolNewsArtwork({ slideIndex }: { slideIndex: number }) {
  const skyFill =
    slideIndex === 0 ? '#38bdf8' : slideIndex === 1 ? '#0ea5e9' : '#10b981';
  const hotelFill =
    slideIndex === 0 ? '#f59e0b' : slideIndex === 1 ? '#fb923c' : '#eab308';

  return (
    <svg
      viewBox="0 0 420 135"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      className="h-full w-full select-none"
      aria-hidden="true"
    >
      {/* Sunny Sky */}
      <rect width="420" height="135" fill={skyFill} />
      {/* Pixel Clouds */}
      <rect x="28" y="16" width="44" height="10" fill="#ffffff" opacity="0.85" />
      <rect x="36" y="10" width="26" height="8" fill="#ffffff" opacity="0.85" />
      <rect x="310" y="20" width="52" height="10" fill="#ffffff" opacity="0.85" />
      <rect x="322" y="14" width="28" height="8" fill="#ffffff" opacity="0.85" />

      {/* Isometric Pool Deck Terrace */}
      <polygon points="0,135 160,62 420,92 420,135" fill="#fef3c7" />
      <polygon points="20,135 165,70 390,98 280,135" fill="#fde68a" />

      {/* Sparkling Turquoise Isometric Swimming Pool */}
      <polygon points="55,126 162,78 295,102 188,135" fill="#0284c7" />
      <polygon points="64,124 162,82 284,104 186,133" fill="#38bdf8" />
      <rect x="135" y="102" width="24" height="3" fill="#e0f2fe" />
      <rect x="175" y="112" width="30" height="3" fill="#ffffff" />
      <rect x="112" y="116" width="18" height="3" fill="#bae6fd" />

      {/* Warm Golden Isometric PIXL Resort Facade */}
      <g transform="translate(185, 8)">
        <polygon points="0,72 86,32 86,0 0,38" fill={hotelFill} />
        <polygon points="86,32 182,68 182,28 86,0" fill="#d97706" />
        {/* Windows */}
        <polygon points="16,44 36,35 36,53 16,62" fill="#e0f2fe" />
        <polygon points="48,30 68,21 68,39 48,48" fill="#e0f2fe" />
        <polygon points="104,24 128,33 128,51 104,42" fill="#bae6fd" />
        <polygon points="140,38 164,47 164,65 140,56" fill="#bae6fd" />
      </g>

      {/* Tropical Pixel Palm on the Left Poolside */}
      <g transform="translate(36, 36)">
        <rect x="18" y="34" width="6" height="44" fill="#92400e" />
        <rect x="20" y="34" width="2" height="44" fill="#b45309" />
        <polygon points="21,28 0,36 14,20" fill="#16a34a" />
        <polygon points="21,28 42,36 28,20" fill="#15803d" />
        <polygon points="21,24 4,16 20,12" fill="#22c55e" />
        <polygon points="21,24 38,16 22,12" fill="#16a34a" />
      </g>
    </svg>
  );
}

/**
 * Pixel Art Currency & Navbar Icons (100% Procedural SVG)
 */
function PixelGoldCoinIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="shrink-0"
    >
      <rect x="4" y="1" width="8" height="14" fill="#b45309" />
      <rect x="2" y="3" width="12" height="10" fill="#b45309" />
      <rect x="4" y="2" width="8" height="12" fill="#facc15" />
      <rect x="3" y="4" width="10" height="8" fill="#facc15" />
      <rect x="5" y="3" width="3" height="2" fill="#fef08a" />
      <rect x="7" y="5" width="2" height="6" fill="#ca8a04" />
    </svg>
  );
}

function PixelPinkDuckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="shrink-0"
    >
      <rect x="5" y="2" width="6" height="5" fill="#ec4899" />
      <rect x="3" y="7" width="10" height="6" fill="#db2777" />
      <rect x="4" y="7" width="8" height="5" fill="#f472b6" />
      <rect x="11" y="4" width="3" height="2" fill="#f97316" />
      <rect x="8" y="3" width="2" height="2" fill="#111827" />
    </svg>
  );
}

function PixelCyanDiamondIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="shrink-0"
    >
      <polygon points="8,1 15,6 8,15 1,6" fill="#0284c7" />
      <polygon points="8,2 13,6 8,13 3,6" fill="#38bdf8" />
      <polygon points="8,2 11,6 8,7 5,6" fill="#e0f2fe" />
    </svg>
  );
}

export function BetaCms({
  player,
  betaLook,
  betaMotto,
  onUpdateMotto,
  wallet,
  onUpdateWallet,
  rooms,
  quests,
  onClaimQuest,
  photos,
  onToggleLikePhoto,
  marketplace,
  inventory,
  onBuyMarketListing,
  onListOnMarketplace,
  onEnterBetaHotel,
  onExitBeta,
  lang,
}: BetaCmsProps) {
  const [activeTab, setActiveTab] = useState<BetaCmsTab>('me');
  const [betaDarkMode, setBetaDarkMode] = useState<boolean>(false);
  const [cmsLang, setCmsLang] = useState<'EN' | 'DE'>(
    lang === 'de' ? 'DE' : 'EN'
  );

  // Dropdown menus
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  // Profile motto inline editor
  const [editingMotto, setEditingMotto] = useState(false);
  const [mottoDraft, setMottoDraft] = useState(betaMotto);

  // User Referrals state (initialized at 5/5 to match screenshot 167230.jpg vibrant green Claim button!)
  const [referralCount, setReferralCount] = useState<number>(5);
  const [referralCopied, setReferralCopied] = useState(false);
  const [referralFeedback, setReferralFeedback] = useState<string | null>(null);

  // News Carousel state
  const [newsSlideIdx, setNewsSlideIdx] = useState<number>(0);

  // Selected Online Friend preview modal/toast
  const [selectedFriend, setSelectedFriend] =
    useState<OnlineFriendItem | null>(null);

  // Marketplace & Shop state
  const [marketFeedback, setMarketFeedback] = useState<string | null>(null);
  const [sellFurniId, setSellFurniId] = useState<string>(
    BETA_FURNI_CATALOG[0]?.id ?? 'beta_diamond_throne'
  );
  const [sellPrice, setSellPrice] = useState<number>(95);

  const onlineCount = useMemo(() => {
    const roomPop = rooms.reduce((acc, r) => acc + (r.bots?.length ?? 0), 1);
    return Math.max(1, roomPop);
  }, [rooms]);

  const refCode = useMemo(() => {
    const clean = player.username.toLowerCase().replace(/[^a-z0-9]/g, '');
    return `${clean || 'pixl'}2026`;
  }, [player.username]);

  const referralUrl = `https://pixlhotel.vercel.app/?ref=${player.username}/${refCode}`;

  const totalWinWinScore = useMemo(
    () =>
      quests.reduce(
        (acc, q) => acc + (q.claimed ? q.winWinPoints : 0),
        1250
      ),
    [quests]
  );

  const placedBcCount = useMemo(() => countPlacedBcBlocks(rooms), [rooms]);

  const activeNews: BetaNewsItem =
    INITIAL_BETA_NEWS[newsSlideIdx % INITIAL_BETA_NEWS.length] ??
    INITIAL_BETA_NEWS[0];

  const handleCopyReferral = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(referralUrl).catch(() => {});
    }
    setReferralCopied(true);
    setTimeout(() => setReferralCopied(false), 2200);
  };

  const handleClaimReferralReward = () => {
    if (referralCount < 5) return;
    if (onUpdateWallet) {
      onUpdateWallet((prev) => ({ ...prev, diamonds: prev.diamonds + 30 }));
    }
    setReferralCount(0);
    setReferralFeedback(
      cmsLang === 'DE'
        ? '+30 Diamanten wurden deinem PIXL-Guthaben gutgeschrieben!'
        : '+30 Diamonds have been added to your PIXL balance!'
    );
    setTimeout(() => setReferralFeedback(null), 4000);
  };

  return (
    <div
      className={betaDarkMode ? 'dark' : ''}
      data-testid="pixl-beta-cms"
    >
      <div className="min-h-screen w-full overflow-x-hidden bg-[#e9eaec] dark:bg-[#0b1120] text-slate-800 dark:text-slate-100 flex flex-col justify-between font-sans transition-colors">
        <div>
          {/* =====================================================================
              1. FULL-BLEED WOODLAND CHALET HEADER WITH TRANSLUCENT TOP CURRENCY PILLS
             ===================================================================== */}
          <header className="min-h-[175px] md:min-h-[205px] relative overflow-hidden flex flex-col justify-between border-b border-black/20">
            <WoodlandChaletHeaderCanvas />
            {/* Subtle dark gradient vignette for text contrast */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/45 pointer-events-none" />

            {/* Top Translucent Pill Strip */}
            <div className="px-3 md:px-10 pt-2.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar z-20 relative">
              {/* Left Currency Pills */}
              <div className="flex items-center gap-2 shrink-0">
                <div
                  className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-full px-3 py-1 text-xs font-bold text-slate-800 dark:text-white shadow-xs shrink-0 flex items-center gap-1.5"
                  data-testid="beta-pill-credits"
                >
                  <PixelGoldCoinIcon />
                  <span>{wallet.credits.toLocaleString()} Credits</span>
                </div>

                <div
                  className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-full px-3 py-1 text-xs font-bold text-slate-800 dark:text-white shadow-xs shrink-0 flex items-center gap-1.5"
                  data-testid="beta-pill-duckets"
                >
                  <PixelPinkDuckIcon />
                  <span>{wallet.duckets.toLocaleString()} Duckets</span>
                </div>

                <div
                  className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-full px-3 py-1 text-xs font-bold text-slate-800 dark:text-white shadow-xs shrink-0 flex items-center gap-1.5"
                  data-testid="beta-pill-diamonds"
                >
                  <PixelCyanDiamondIcon />
                  <span>{wallet.diamonds.toLocaleString()} Diamonds</span>
                </div>
              </div>

              {/* Right Account Pills */}
              <div className="flex items-center gap-2 shrink-0">
                {player.rank >= 3 && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setAdminMenuOpen((v) => !v);
                        setUserMenuOpen(false);
                      }}
                      data-testid="beta-admin-pill"
                      className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-full px-3.5 py-1 text-xs font-bold text-slate-800 dark:text-white shadow-xs shrink-0 flex items-center gap-1 hover:bg-white cursor-pointer"
                    >
                      <span>Administration</span>
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {adminMenuOpen && (
                      <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#131c31] shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 text-xs z-30">
                        <button
                          type="button"
                          onClick={() => {
                            setAdminMenuOpen(false);
                            setActiveTab('statistics');
                          }}
                          className="w-full px-3.5 py-2 text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Staff Metrics & Quests
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAdminMenuOpen(false);
                            onEnterBetaHotel('beta_wired_arena');
                          }}
                          className="w-full px-3.5 py-2 text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          WIRED Test Arena
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAdminMenuOpen(false);
                            onExitBeta();
                          }}
                          className="w-full px-3.5 py-2 text-left font-bold text-amber-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          2008 Housekeeping
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen((v) => !v);
                      setAdminMenuOpen(false);
                    }}
                    data-testid="beta-user-pill"
                    className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs rounded-full pl-1.5 pr-3 py-0.5 text-xs font-bold text-slate-800 dark:text-white shadow-xs shrink-0 flex items-center gap-1.5 hover:bg-white cursor-pointer"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <PixelAvatarCanvas
                        look={betaLook}
                        dir={2}
                        pose="stand"
                        scale={1}
                        className="translate-y-2"
                      />
                    </span>
                    <span>{player.username}</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white dark:bg-[#131c31] shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 text-xs z-30">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setActiveTab('me');
                        }}
                        className="w-full px-3.5 py-2 text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        My Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setEditingMotto(true);
                          setActiveTab('me');
                        }}
                        className="w-full px-3.5 py-2 text-left font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Wardrobe & Motto
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onExitBeta();
                        }}
                        className="w-full px-3.5 py-2 text-left font-bold text-blue-600 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        ← 2008 Classic Hotel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onExitBeta();
                        }}
                        className="w-full px-3.5 py-2 text-left font-bold text-rose-600 dark:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Center Hero Row */}
            <div className="px-4 md:px-10 py-5 flex flex-wrap items-center justify-between gap-3 z-10 relative max-w-[1200px] w-full mx-auto">
              {/* Left: Bold 3D Beveled Royal-Blue PIXL Logo + White Speech-Bubble Online Pill */}
              <div className="flex items-center gap-3.5 flex-wrap">
                <div
                  className="select-none font-black tracking-wider text-3xl md:text-4xl px-3.5 py-1 rounded-lg border-2 border-[#0b1324]"
                  style={{
                    backgroundColor: '#2b7de9',
                    color: '#ffffff',
                    textShadow:
                      '0 2px 0 #0b1324, 2px 0 0 #0b1324, -1px -1px 0 #60a5fa',
                    boxShadow:
                      'inset 0 2px 0 #93c5fd, inset 0 -3px 0 #1d4ed8, 0 4px 0 #0b1324',
                  }}
                >
                  PIXL
                </div>

                {/* Speech-bubble online indicator pill */}
                <div className="relative bg-white text-slate-900 font-bold text-xs px-3.5 py-1.5 rounded-md shadow-md flex items-center gap-1.5">
                  <span
                    className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-white"
                    aria-hidden="true"
                  />
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{onlineCount} PIXLs online</span>
                </div>
              </div>

              {/* Right: Crisp White Pill Button "PIXL Beta Client" */}
              <button
                type="button"
                data-testid="enter-beta-client-btn"
                onClick={() => onEnterBetaHotel()}
                className="bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm px-6 py-2.5 rounded-full shadow-lg transition transform hover:scale-105 cursor-pointer"
              >
                PIXL Beta Client
              </button>
            </div>
          </header>

          {/* =====================================================================
              2. WHITE ICON NAVIGATION BAR
             ===================================================================== */}
          <nav
            className="bg-white dark:bg-[#131c31] border-b border-slate-200 dark:border-slate-800 px-3 md:px-10 shadow-2xs"
            aria-label="PIXL Beta Navigation"
          >
            <div className="max-w-[1140px] w-full mx-auto flex items-center justify-between overflow-x-auto no-scrollbar whitespace-nowrap">
              {/* Left Nav Links */}
              <div className="flex items-center gap-1 sm:gap-2">
                {/* 1. Miniature avatar head + {username} ▾ */}
                <button
                  type="button"
                  onClick={() => setActiveTab('me')}
                  data-testid="beta-nav-home"
                  className={`text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    activeTab === 'me'
                      ? 'border-b-[3px] border-[#f59e0b] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center overflow-hidden rounded-full bg-amber-100 dark:bg-slate-700">
                    <PixelAvatarCanvas
                      look={betaLook}
                      dir={2}
                      pose="stand"
                      scale={1}
                      className="translate-y-2"
                    />
                  </span>
                  <span>{player.username} ▾</span>
                </button>

                {/* 2. Teal globe icon + COMMUNITY ▾ */}
                <button
                  type="button"
                  onClick={() => setActiveTab('community')}
                  data-testid="beta-nav-community"
                  className={`text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    activeTab === 'community'
                      ? 'border-b-[3px] border-[#f59e0b] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400">
                    <Compass className="h-3.5 w-3.5" />
                  </span>
                  <span>COMMUNITY ▾</span>
                </button>

                {/* 3. Gold trophy icon + STATISTICS */}
                <button
                  type="button"
                  onClick={() => setActiveTab('statistics')}
                  data-testid="beta-nav-quests"
                  className={`text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    activeTab === 'statistics'
                      ? 'border-b-[3px] border-[#f59e0b] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
                    <Award className="h-3.5 w-3.5" />
                  </span>
                  <span>STATISTICS</span>
                </button>

                {/* 4. Gold coin/crown icon + RARE VALUES */}
                <button
                  type="button"
                  onClick={() => setActiveTab('rare_values')}
                  data-testid="beta-nav-marketplace"
                  className={`text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    activeTab === 'rare_values'
                      ? 'border-b-[3px] border-[#f59e0b] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <PixelGoldCoinIcon />
                  <span>RARE VALUES</span>
                </button>

                {/* 5. Green ticket/cash icon + SHOP */}
                <button
                  type="button"
                  onClick={() => setActiveTab('shop')}
                  data-testid="beta-nav-shop"
                  className={`text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    activeTab === 'shop'
                      ? 'border-b-[3px] border-[#f59e0b] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-emerald-500 text-white text-[9px] font-black">
                    $
                  </span>
                  <span>SHOP</span>
                </button>

                {/* 6. Orange lifebuoy icon + ASSISTANCE ▾ */}
                <button
                  type="button"
                  onClick={() => setActiveTab('assistance')}
                  data-testid="beta-nav-playing"
                  className={`text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    activeTab === 'assistance'
                      ? 'border-b-[3px] border-[#f59e0b] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-orange-500/15 text-orange-500">
                    <LifeBuoy className="h-3.5 w-3.5" />
                  </span>
                  <span>ASSISTANCE ▾</span>
                </button>

                {/* 7. Classic hotel icon + 2008 CLASSIC */}
                <button
                  type="button"
                  onClick={onExitBeta}
                  data-testid="beta-exit-to-classic-btn"
                  className="text-[11px] font-bold uppercase tracking-wide py-2.5 px-2.5 flex items-center gap-1.5 shrink-0 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <span className="inline-block h-3 w-3 rounded-xs bg-blue-600" />
                  <span>2008 CLASSIC</span>
                </button>
              </div>

              {/* Far-Right Utility Icons */}
              <div className="flex items-center gap-2 shrink-0 pl-3">
                <button
                  type="button"
                  onClick={() => setBetaDarkMode((d) => !d)}
                  data-testid="beta-darkmode-toggle"
                  title="Toggle Dark / Light Mode"
                  className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-amber-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {betaDarkMode ? (
                    <Sun className="h-3.5 w-3.5" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCmsLang((prev) => (prev === 'EN' ? 'DE' : 'EN'))
                  }
                  data-testid="beta-lang-selector"
                  className="flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <span>{cmsLang === 'EN' ? '🇬🇧 EN' : '🇩🇪 DE'}</span>
                  <span>▾</span>
                </button>
              </div>
            </div>
          </nav>

          {/* =====================================================================
              3. MAIN TWO-COLUMN PIXL CMS CONTENT GRID
             ===================================================================== */}
          <main className="py-5 px-3 md:px-10">
            <div className="max-w-[1140px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* LEFT COLUMN (lg:col-span-8) */}
              <div className="lg:col-span-8 flex flex-col gap-5">
                {/* 1. Profile & Online Friends Card */}
                <section
                  className="bg-white dark:bg-[#131c31] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
                  data-testid="beta-profile-card"
                >
                  {/* Isometric Stone-Well & Wooden Lodge Banner */}
                  <div className="min-h-[145px] p-4 relative flex flex-wrap items-center justify-between gap-3 overflow-hidden">
                    <StoneWellCourtyardBanner />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/35 pointer-events-none" />

                    {/* Left: Full PixelAvatarCanvas standing cleanly on the terrace + compact white pill */}
                    <div className="relative z-10 flex items-center gap-3.5">
                      <div className="w-[68px] h-[112px] flex items-center justify-center shrink-0 overflow-visible pt-2 pb-1">
                        <PixelAvatarCanvas
                          look={betaLook}
                          dir={2}
                          pose="stand"
                          scale={2}
                        />
                      </div>

                      <div className="bg-white/95 dark:bg-slate-900/95 rounded-xl px-3.5 py-2 shadow-md border border-slate-200/80 dark:border-slate-700 max-w-[260px] sm:max-w-[320px]">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {player.username}
                          </span>
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                            PC VIP
                          </span>
                        </div>

                        {editingMotto ? (
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <input
                              type="text"
                              value={mottoDraft}
                              onChange={(e) => setMottoDraft(e.target.value)}
                              maxLength={48}
                              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-800 dark:text-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateMotto(
                                  mottoDraft.trim() || 'PIXL Beta Pioneer'
                                );
                                setEditingMotto(false);
                              }}
                              className="rounded-md bg-[#16a34a] px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                            <span className="truncate">{betaMotto}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setMottoDraft(betaMotto);
                                setEditingMotto(true);
                              }}
                              title="Edit Motto"
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer shrink-0"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Crisp White Rounded Pill Button "Go to PIXL" */}
                    <button
                      type="button"
                      data-testid="go-to-pixl-btn"
                      onClick={() => onEnterBetaHotel()}
                      className="relative z-10 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm px-6 py-2.5 rounded-full shadow-lg transition transform hover:scale-105 cursor-pointer"
                    >
                      Go to PIXL
                    </button>
                  </div>

                  {/* Bottom Online Friends Bar */}
                  <div className="px-4 py-2.5 flex items-center gap-3 overflow-x-auto no-scrollbar bg-white dark:bg-[#131c31] border-t border-slate-100 dark:border-slate-800">
                    <div className="bg-[#f1c40f] text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full shrink-0 flex items-center gap-1.5 shadow-2xs">
                      <Users className="h-3.5 w-3.5" />
                      <span>Online Friends</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {ONLINE_COMMUNITY_MEMBERS.map((friend) => (
                        <button
                          key={friend.username}
                          type="button"
                          onClick={() => setSelectedFriend(friend)}
                          title={`${friend.username} (${friend.role}) — Click to inspect or join room`}
                          className="group relative flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 pr-2.5 pl-1 py-0.5 border border-slate-200 dark:border-slate-700 transition cursor-pointer shrink-0"
                        >
                          <span className="inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                            <PixelAvatarCanvas
                              look={friend.look}
                              dir={2}
                              pose="stand"
                              scale={1}
                              className="translate-y-2"
                            />
                          </span>
                          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                            {friend.username}
                          </span>
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional Selected Friend Quick Bar */}
                  {selectedFriend && (
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <strong className="text-slate-900 dark:text-white">
                          {selectedFriend.username}
                        </strong>{' '}
                        <span className="text-slate-500 dark:text-slate-400">
                          ({selectedFriend.role}) · &ldquo;{selectedFriend.motto}&rdquo;
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onEnterBetaHotel(selectedFriend.roomId)
                          }
                          className="rounded-full bg-[#2563eb] hover:bg-blue-700 text-white font-bold px-3.5 py-1 text-[11px] cursor-pointer"
                        >
                          Follow to {selectedFriend.roomName} »
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedFriend(null)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-1.5 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}
                </section>

                {/* 2. User Referrals Card (Always visible on 'me' tab) */}
                {activeTab === 'me' && (
                  <section
                    className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800"
                    data-testid="beta-referrals-card"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                          <Award className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">
                            User Referrals ({referralCount}/5)
                          </h2>
                          <p className="text-xs text-slate-400">
                            Referral new users and be rewarded by in-game goods
                          </p>
                        </div>
                      </div>

                      {referralCount < 5 && (
                        <button
                          type="button"
                          onClick={() =>
                            setReferralCount((c) => Math.min(5, c + 1))
                          }
                          className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          +1 Simulate Referral
                        </button>
                      )}
                    </div>

                    {/* Info Box */}
                    <div className="mt-3 bg-slate-100 dark:bg-slate-800/70 rounded-lg p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                      <p>
                        Here at PIXL we have added a referral system, allowing you to obtain a bonus for every 5 users that registers through your referral link will allow you to claim a reward of 30 diamonds!
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-400">
                        Note: Boosting referrals using clone or duplicate accounts from the same household connection is monitored and will void referral eligibility.
                      </p>
                    </div>

                    {/* Referral Link & Copy code Button */}
                    <div className="mt-3 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        readOnly
                        value={referralUrl}
                        aria-label="Referral Link"
                        className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-200 select-all"
                      />
                      <button
                        type="button"
                        onClick={handleCopyReferral}
                        data-testid="copy-referral-btn"
                        className="bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs px-5 py-2 rounded-lg shrink-0 flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{referralCopied ? 'Copied!' : 'Copy code'}</span>
                      </button>
                    </div>

                    {/* Full-Width Claim / Progress Pill */}
                    {referralCount >= 5 ? (
                      <button
                        type="button"
                        onClick={handleClaimReferralReward}
                        data-testid="claim-referral-reward-btn"
                        className="mt-3 w-full py-2.5 px-4 rounded-full text-center text-xs font-extrabold bg-[#16a34a] hover:bg-[#15803d] text-white shadow-sm cursor-pointer transition"
                      >
                        Claim your referrals reward!
                      </button>
                    ) : (
                      <div
                        data-testid="referral-progress-pill"
                        className="mt-3 w-full py-2.5 px-4 rounded-full text-center text-xs font-extrabold bg-slate-400/80 text-white"
                      >
                        You need to refer {5 - referralCount} more users, before being able to claim your reward
                      </div>
                    )}

                    {referralFeedback && (
                      <div className="mt-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{referralFeedback}</span>
                      </div>
                    )}
                  </section>
                )}

                {/* TAB VIEW: COMMUNITY (Rooms & Camera Photo Stream) */}
                {activeTab === 'community' && (
                  <section
                    className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4"
                    data-testid="beta-community-section"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">
                          PIXL Active Beta Rooms & Camera Feed
                        </h2>
                        <p className="text-xs text-slate-400">
                          Jump straight into live isometric studios or like community snapshots
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {rooms.map((room) => (
                        <div
                          key={room.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-bold text-blue-600 dark:text-blue-400">
                              <span>{room.category}</span>
                              <span className="text-emerald-600 dark:text-emerald-400">
                                {(room.bots?.length ?? 0) + 1} in room
                              </span>
                            </div>
                            <h3 className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5">
                              {room.name}
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                              {room.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onEnterBetaHotel(room.id)}
                            className="w-full rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white font-bold text-xs py-1.5 cursor-pointer"
                          >
                            Enter Room »
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                        <Camera className="h-3.5 w-3.5" />
                        <span>Recent PIXL Camera Captures</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {photos.map((photo) => (
                          <div
                            key={photo.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-800/40"
                          >
                            <div
                              className="h-24 p-2.5 flex flex-col justify-between text-white"
                              style={{
                                background: `linear-gradient(135deg, ${photo.accentFrom}, ${photo.accentTo})`,
                              }}
                            >
                              <span className="text-[10px] font-bold bg-black/40 px-2 py-0.5 rounded-full w-fit">
                                {photo.roomName}
                              </span>
                              <span className="text-[10px] font-bold">
                                @{photo.photographer}
                              </span>
                            </div>
                            <div className="p-2.5 flex items-center justify-between text-xs">
                              <span className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                                {photo.caption}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleLikePhoto(photo.id)}
                                className="inline-flex items-center gap-1 font-bold text-rose-500 shrink-0 ml-2 cursor-pointer"
                              >
                                <Heart className="h-3.5 w-3.5 fill-current" />
                                <span>{photo.likes}</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                )}

                {/* TAB VIEW: STATISTICS & WIN-WIN QUESTS */}
                {activeTab === 'statistics' && (
                  <section
                    className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4"
                    data-testid="beta-quests-section"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">
                          PIXL Statistics & Win-Win Milestones
                        </h2>
                        <p className="text-xs text-slate-400">
                          Track your Builders Club blocks, Win-Win score, and claim quest rewards
                        </p>
                      </div>
                      <div className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-400">
                        Win-Win Score: {totalWinWinScore.toLocaleString()} pts · BC Blocks: {placedBcCount}/{wallet.bcLimit}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {quests.map((q) => {
                        const pct = Math.min(
                          100,
                          Math.round((q.progress / q.target) * 100)
                        );
                        const canClaim = q.progress >= q.target && !q.claimed;
                        return (
                          <div
                            key={q.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 flex flex-col justify-between gap-2.5"
                          >
                            <div>
                              <div className="flex items-center justify-between text-[11px] font-bold text-blue-600 dark:text-blue-400">
                                <span>{q.category}</span>
                                <span>+{q.winWinPoints} Win-Win</span>
                              </div>
                              <h3 className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5">
                                {q.title}
                              </h3>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {q.description}
                              </p>
                            </div>

                            <div className="space-y-1.5">
                              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full bg-[#16a34a]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-slate-500">
                                  +{q.rewardCredits}c · +{q.rewardDiamonds}♦
                                </span>
                                {q.claimed ? (
                                  <span className="font-bold text-emerald-600">
                                    Claimed ✓
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={!canClaim}
                                    onClick={() => onClaimQuest(q.id)}
                                    className={`rounded-full px-3 py-0.5 font-bold ${
                                      canClaim
                                        ? 'bg-[#16a34a] text-white cursor-pointer'
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                                    }`}
                                  >
                                    {canClaim
                                      ? 'Claim Reward'
                                      : `${q.progress}/${q.target}`}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* TAB VIEW: RARE VALUES & MARKETPLACE */}
                {activeTab === 'rare_values' && (
                  <section
                    className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4"
                    data-testid="beta-marketplace-section"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                          <TrendingUp className="h-4 w-4 text-amber-500" />
                          <span>PIXL Rare Values & Player Exchange</span>
                        </h2>
                        <p className="text-xs text-slate-400">
                          Live market valuations and instant buyout listings
                        </p>
                      </div>
                    </div>

                    {marketFeedback && (
                      <div className="rounded-lg bg-blue-500/10 border border-blue-500/30 px-3 py-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                        {marketFeedback}
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {marketplace.map((listing) => {
                        const def = findBetaFurniDef(listing.furniId);
                        return (
                          <div
                            key={listing.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                                <BetaFurniThumb def={def} />
                              </div>
                              <div>
                                <h3 className="text-xs font-extrabold text-slate-800 dark:text-white">
                                  {def.name}
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                  Seller: @{listing.seller} · Avg: {listing.avgPriceCredits} Credits
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                                {listing.priceCredits} Credits
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const res = onBuyMarketListing(listing.id);
                                  setMarketFeedback(res.message);
                                }}
                                className="rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs px-3.5 py-1.5 cursor-pointer"
                              >
                                Buy Now
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* TAB VIEW: SHOP & MARKETPLACE LISTING */}
                {activeTab === 'shop' && (
                  <section
                    className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-4"
                    data-testid="beta-shop-section"
                  >
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                      <h2 className="text-sm font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span>PIXL Club (PC) & Sell Inventory Furni</span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        Manage your PIXL Club membership ({wallet.pcDays} days active) or list items on the exchange
                      </p>
                    </div>

                    {marketFeedback && (
                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        {marketFeedback}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 space-y-2">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                          Select Inventory Furni to List
                        </label>
                        <select
                          value={sellFurniId}
                          onChange={(e) => setSellFurniId(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        >
                          {BETA_FURNI_CATALOG.map((item) => {
                            const owned =
                              inventory.find((i) => i.furniId === item.id)
                                ?.quantity ?? 0;
                            return (
                              <option key={item.id} value={item.id}>
                                {item.name} ({owned} owned)
                              </option>
                            );
                          })}
                        </select>

                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 pt-1">
                          Price (Credits)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={5000}
                          value={sellPrice}
                          onChange={(e) =>
                            setSellPrice(Number(e.target.value) || 50)
                          }
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                        />

                        <button
                          type="button"
                          data-testid="beta-market-create-listing-btn"
                          onClick={() => {
                            const res = onListOnMarketplace(
                              sellFurniId,
                              sellPrice
                            );
                            setMarketFeedback(res.message);
                          }}
                          className="w-full rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-xs py-2 mt-1 cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Publish Listing</span>
                        </button>
                      </div>

                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 flex flex-col justify-between">
                        <div>
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-600 dark:text-amber-400">
                            PIXL CLUB & BUILDERS CLUB
                          </span>
                          <h3 className="text-xs font-extrabold text-slate-800 dark:text-white mt-1.5">
                            1,000-Block Builders Club Warehouse
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            Your account includes active PIXL Club ({wallet.pcDays} days) and Builders Club free-building access inside the PIXL Beta Client.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onEnterBetaHotel()}
                          className="w-full rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white font-bold text-xs py-2 mt-3 cursor-pointer"
                        >
                          Open In-Game Shop in Beta Client »
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* TAB VIEW: ASSISTANCE */}
                {activeTab === 'assistance' && (
                  <section
                    className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3"
                    data-testid="beta-playing-section"
                  >
                    <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <ShieldAlert className="h-5 w-5 text-orange-500" />
                      <div>
                        <h2 className="text-sm font-extrabold text-slate-800 dark:text-white">
                          PIXL Assistance & Safety Center
                        </h2>
                        <p className="text-xs text-slate-400">
                          Guides for WIRED automation, Builders Club, and classic 2008 hotel switching
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200 dark:border-slate-800">
                        <h3 className="font-extrabold text-slate-800 dark:text-white">
                          WIRED Automation
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Double-click any placed WIRED Trigger or Effect inside the PIXL Beta Client to link keyword teleports and automated circuits.
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200 dark:border-slate-800">
                        <h3 className="font-extrabold text-slate-800 dark:text-white">
                          User Referrals
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Share your unique referral link with 5 friends to claim +30 Diamonds directly on your PIXL Beta profile page.
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200 dark:border-slate-800">
                        <h3 className="font-extrabold text-slate-800 dark:text-white">
                          Dual-Era Architecture
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          Switch back to the 2008 Shockwave Hotel at any time via the 2008 CLASSIC link in the top navigation bar.
                        </p>
                      </div>
                    </div>
                  </section>
                )}
              </div>

              {/* RIGHT COLUMN (lg:col-span-4) */}
              <div className="lg:col-span-4 flex flex-col gap-5">
                {/* 1. Featured News Card */}
                <section
                  className="bg-white dark:bg-[#131c31] rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
                  data-testid="beta-featured-news-card"
                >
                  {/* Top Artwork (h-[120px] w-full) */}
                  <div className="h-[120px] w-full relative overflow-hidden">
                    <SunnyPoolNewsArtwork slideIndex={newsSlideIdx} />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 text-white text-[10px] font-extrabold px-2.5 py-0.5">
                      {activeNews.tag}
                    </span>
                  </div>

                  {/* Details (p-3.5) */}
                  <div className="p-3.5">
                    <h2 className="text-sm font-extrabold text-slate-800 dark:text-white leading-snug">
                      {activeNews.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {activeNews.summary}
                    </p>

                    {/* Author Pill with Avatar Head + KrawattenManni */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 pr-3 pl-1 py-0.5 border border-slate-200 dark:border-slate-700">
                        <span className="inline-flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-white dark:bg-slate-900">
                          <PixelAvatarCanvas
                            look={ONLINE_COMMUNITY_MEMBERS[0].look}
                            dir={2}
                            pose="stand"
                            scale={1}
                            className="translate-y-2"
                          />
                        </span>
                        <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                          {activeNews.author}
                        </span>
                      </div>

                      {/* 3 Clickable Carousel Dots */}
                      <div
                        className="flex items-center gap-1.5"
                        role="tablist"
                        aria-label="Featured News Slides"
                      >
                        {INITIAL_BETA_NEWS.map((n, idx) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setNewsSlideIdx(idx)}
                            aria-label={`News slide ${idx + 1}`}
                            className={`h-2.5 rounded-full transition-all cursor-pointer ${
                              newsSlideIdx === idx
                                ? 'w-5 bg-[#2563eb]'
                                : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 2. Live Community / Online Members Card (Matching 167230.jpg) */}
                <section
                  className="bg-white dark:bg-[#131c31] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800"
                  data-testid="beta-community-card"
                >
                  {/* Header */}
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="w-9 h-9 rounded-full bg-[#2563eb] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 16 16"
                        shapeRendering="crispEdges"
                      >
                        <rect x="2" y="3" width="12" height="8" fill="#ffffff" />
                        <rect x="4" y="11" width="3" height="2" fill="#ffffff" />
                        <rect x="4" y="5" width="8" height="2" fill="#2563eb" />
                        <rect x="4" y="8" width="5" height="1" fill="#2563eb" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xs font-extrabold text-slate-800 dark:text-white">
                        PIXL Community
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        PIXL Official
                      </p>
                    </div>
                  </div>

                  {/* Online Members List */}
                  <div className="mt-3 space-y-2.5">
                    {ONLINE_COMMUNITY_MEMBERS.slice(0, 5).map((member) => (
                      <div
                        key={member.username}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                      >
                        <span className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                          <PixelAvatarCanvas
                            look={member.look}
                            dir={2}
                            pose="stand"
                            scale={1}
                            className="translate-y-2"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-800 dark:text-white truncate">
                            {member.username}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 truncate">
                            {member.role}
                          </div>
                        </div>
                        <span
                          className="w-2 h-2 rounded-full bg-emerald-500 ml-auto shrink-0 shadow-2xs"
                          title="Online now"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Compact Join PIXL Lobby » Button */}
                  <button
                    type="button"
                    onClick={() => onEnterBetaHotel('beta_nexus_plaza')}
                    className="mt-3.5 w-full rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-extrabold text-xs py-2 transition cursor-pointer"
                  >
                    Join PIXL Lobby »
                  </button>
                </section>
              </div>
            </div>
          </main>
        </div>

        {/* =====================================================================
            4. CENTERED BOTTOM FOOTER PILL
           ===================================================================== */}
        <footer className="mt-8 mb-3 px-3 flex justify-center">
          <div className="bg-white/95 dark:bg-[#131c31] border border-slate-200 dark:border-slate-800 rounded-full px-6 py-2 shadow-xs text-[11px] text-slate-500 dark:text-slate-400 text-center">
            © 2026 PIXL Hotel · Modern Beta Portal · Developed by KrawattenManni
          </div>
        </footer>
      </div>
    </div>
  );
}
