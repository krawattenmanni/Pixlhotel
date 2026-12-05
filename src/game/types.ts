export type CmsTab =
  | 'me'
  | 'mypage'
  | 'friends'
  | 'wardrobe'
  | 'community'
  | 'badges'
  | 'staff'
  | 'shop'
  | 'housekeeping'
  | 'beta';

export type LanguageCode = 'en' | 'de';

export type AppScreen = 'cms' | 'loading' | 'hotel';

export type Direction = 0 | 1 | 2 | 3; // 0: SE (front-right), 1: SW (front-left), 2: NW (back-left), 3: NE (back-right)
export type Direction8 = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7; // 0: SE, 1: S, 2: SW, 3: W, 4: NW, 5: N, 6: NE, 7: E

export type AvatarPose = 'stand' | 'walk' | 'sit' | 'wave' | 'dance' | 'lay';

export type HairStyle =
  | 'none'
  | 'bald'
  | 'spiky'
  | 'bob'
  | 'quiff'
  | 'long'
  | 'mohawk'
  | 'curls'
  | 'ponytail'
  | 'pigtails'
  | 'side_fringe'
  | 'braided_crown'
  | 'princess_bun'
  | 'messy'
  | 'buzzcut'
  | 'side_part'
  | 'pompadour'
  | 'dreadlocks'
  | 'bowl_cut';

export type ShirtStyle =
  | 'tee'
  | 'hoodie'
  | 'suit'
  | 'stripes'
  | 'tank'
  | 'dress'
  | 'offshoulder'
  | 'crop_cardigan'
  | 'halter'
  | 'sailor_blouse'
  | 'varsity'
  | 'leather_jacket'
  | 'track_jacket'
  | 'turtleneck'
  | 'vneck_sweater'
  | 'zip_hoodie';

export type BottomsStyle =
  | 'jeans'
  | 'cargo_pants'
  | 'chinos'
  | 'track_pants'
  | 'cargo_shorts'
  | 'pleated_skirt'
  | 'denim_skirt'
  | 'swim_trunks';

export type ShoesStyle =
  | 'sneakers'
  | 'boots'
  | 'loafers'
  | 'high_tops'
  | 'barefoot';

export type ExpressionStyle = 'happy' | 'cool' | 'cheeky' | 'serene' | 'wink' | 'surprised';

export type HatStyle =
  | 'none'
  | 'rasta_beanie'
  | 'skull_cap'
  | 'santa_hat'
  | 'reindeer_antlers'
  | 'bunny_ears'
  | 'paper_bag_mask'
  | 'top_hat'
  | 'wizard_hat'
  | 'knight_helmet'
  | 'army_helmet'
  | 'cowboy_hat'
  | 'sombrero'
  | 'pom_beanie'
  | 'crown'
  | 'headphones'
  | 'bear_earflap_hat'
  | 'cap'
  | 'beanie'
  | 'beret'
  | 'tiara'
  | 'devil_horns'
  | 'angel_halo'
  | 'cat_ears'
  | 'flower_clip';

export type GlassesStyle =
  | 'none'
  | 'sunglasses'
  | 'aviator_shades'
  | 'visor_shades'
  | 'nerd_glasses'
  | 'eye_patch'
  | 'monocle';

export type BeardMaskStyle =
  | 'none'
  | 'full_beard'
  | 'beard'
  | 'mustache'
  | 'goatee'
  | 'paper_bag_mask'
  | 'bandit_mask'
  | 'gas_mask';

export type AccessoryStyle =
  | 'none'
  | 'crown'
  | 'headphones'
  | 'sunglasses'
  | 'cap'
  | 'tiara'
  | 'beanie'
  | 'beret'
  | 'top_hat'
  | 'devil_horns'
  | 'angel_halo'
  | 'cat_ears'
  | 'flower_clip'
  | 'gold_chain'
  | 'scarf'
  | 'rasta_beanie'
  | 'skull_cap'
  | 'santa_hat'
  | 'reindeer_antlers'
  | 'bunny_ears'
  | 'paper_bag_mask'
  | 'wizard_hat'
  | 'knight_helmet'
  | 'army_helmet'
  | 'cowboy_hat'
  | 'sombrero'
  | 'pom_beanie'
  | 'bear_earflap_hat'
  | 'aviator_shades'
  | 'visor_shades'
  | 'nerd_glasses'
  | 'eye_patch'
  | 'monocle'
  | 'full_beard'
  | 'beard'
  | 'mustache'
  | 'goatee'
  | 'bandit_mask'
  | 'gas_mask'
  | 'bowtie'
  | 'necktie'
  | 'studded_belt'
  | 'hc_belt'
  | 'backpack'
  | 'messenger_bag'
  | 'angel_wings';

export interface LookConfig {
  gender?: 'M' | 'F';
  skinColor: string;
  hairStyle: HairStyle;
  hairColor: string;
  hairSecondaryColor?: string;
  expression: ExpressionStyle;
  shirtStyle: ShirtStyle;
  shirtColor: string;
  shirtSecondaryColor?: string;
  bottomsStyle?: BottomsStyle;
  pantsColor: string;
  pantsSecondaryColor?: string;
  shoesStyle?: ShoesStyle;
  shoesColor: string;
  shoesSecondaryColor?: string;
  hatStyle?: HatStyle;
  hatColor?: string;
  hatSecondaryColor?: string;
  glassesStyle?: GlassesStyle;
  glassesColor?: string;
  beardStyle?: BeardMaskStyle;
  beardColor?: string;
  neckStyle?: AccessoryStyle;
  beltStyle?: AccessoryStyle;
  backStyle?: AccessoryStyle;
  accessory: AccessoryStyle;
  accessoryColor?: string;
  accessorySecondaryColor?: string;
}

export type FurniCategory =
  | 'seating'
  | 'rares'
  | 'tables'
  | 'lighting'
  | 'decor'
  | 'trophies'
  | 'plants'
  | 'rugs';

export interface TrophyMetadata {
  inscription: string;
  engravedBy: string;
  engravedAt: string;
}

export type StickyNoteColor = 'yellow' | 'pink' | 'blue' | 'green';

export interface StickyNoteData {
  color: StickyNoteColor;
  text: string;
  author: string;
  updatedAt?: string;
}

export type WiredBoxKind = 'trigger' | 'effect' | 'condition';

export interface WiredBoxConfig {
  keyword?: string;
  intervalSec?: number;
  message?: string;
  targetFurniUid?: string;
  targetFurniLabel?: string;
  moveDir?: 'n' | 's' | 'e' | 'w' | 'rotate';
  requiredBadgeOrHand?: string;
}

export type AchievementCategoryId =
  | 'online_time'
  | 'master_trader'
  | 'lido_diver'
  | 'hotel_explorer'
  | 'pet_caretaker'
  | 'badge_collector';

export interface AchievementProgressState {
  counts: Record<AchievementCategoryId, number>;
  visitedRoomIds: string[];
  unlockedTiers: Record<AchievementCategoryId, number>; // 0..10
}

export interface MarketplaceOffer {
  id: string;
  furniId: string;
  sellerName: string;
  priceCredits: number;
  createdAt: string;
  status: 'active' | 'sold' | 'cancelled';
  buyerName?: string;
}

export type RoomAccessMode = 'open' | 'doorbell' | 'password';

export interface RoomSettingsPayload {
  accessMode: RoomAccessMode;
  password?: string;
  rights: string[];
  caption?: string;
  floorTheme?: RoomFloorTheme;
  wallTheme?: RoomWallTheme;
  wallpaperStyle?: string;
  floorStyle?: string;
  customLayout?: string[];
  customDoorPos?: { x: number; y: number };
}

export interface FurniItemDef {
  id: string;
  name: string;
  description: string;
  category: FurniCategory;
  costCredits: number;
  costDuckets: number;
  catalogAmount?: number;
  hcOnly?: boolean;
  walkable: boolean;
  sittable: boolean;
  layable?: boolean;
  stackable?: boolean;
  isSurface?: boolean;
  stackHeight?: number;
  seatHeight?: number;
  width: number;
  depth: number;
  isRare?: boolean;
  isLtd?: boolean;
  catalogSection?: string;
  animated?: boolean;
  engravable?: boolean;
  isStickyNote?: boolean;
  isWallItem?: boolean;
  redeemCredits?: number;
  wiredKind?: WiredBoxKind;
  minigameType?: 'battleship' | 'connect4';
  stageEffect?: 'disco' | 'confetti' | 'fog';
}

export interface CatalogPageRow {
  id: number;
  parent_id: number;
  caption: string;
  icon_image: number;
  visible: boolean;
  min_rank: number;
  order_num: number;
}

export interface CatalogItemRow {
  id: number;
  page_id: number;
  catalog_name: string;
  cost_credits: number;
  cost_duckets: number;
  amount: number;
  item_type: string;
}

export interface CatalogEntryView {
  dbId?: number;
  pageId: number;
  furniId: string;
  catalogName: string;
  description: string;
  costCredits: number;
  costDuckets: number;
  amount: number;
  category: FurniCategory;
  isRare?: boolean;
  isLtd?: boolean;
  hcOnly?: boolean;
  engravable?: boolean;
}

export interface HotelAlertPayload {
  id: string;
  title: string;
  message: string;
  sender: string;
  timestamp: string;
  roomId?: string;
  roomName?: string;
}

export interface RoomChatlogEntry {
  id: string;
  timestamp: string;
  username: string;
  text: string;
  mode?: 'say' | 'shout' | 'whisper';
}

export interface PlacedFurni {
  uid: string;
  itemId?: number;
  userId?: number;
  dbId?: string;
  owner?: string;
  furniId: string;
  x: number;
  y: number;
  z?: number;
  dir: Direction;
  state: number; // e.g., 0 off, 1 on/active
  customData?: TrophyMetadata;
  stickyNote?: StickyNoteData;
  wiredConfig?: WiredBoxConfig;
}

export interface InventoryEntry {
  furniId: string;
  quantity: number;
  itemIds?: number[];
}

export type PetSpecies = 'golden_terrier' | 'tabby_kitten' | 'baby_dragon';
export type PetAnim = 'stand' | 'walk' | 'sit' | 'lay' | 'jump' | 'speak';

export interface PetDef {
  species: PetSpecies;
  name: string;
  description: string;
  costCredits: number;
  costDuckets: number;
  reactionLine: string;
}

export interface OwnedPet {
  id: string;
  numericId?: number;
  species: PetSpecies;
  name: string;
  owner: string;
  roomId: string;
  x: number;
  y: number;
  dir: Direction;
  hunger: number;
  happiness: number;
  anim: PetAnim;
}

export interface CustomBadgeDef {
  id: string;
  code: string;
  name: string;
  description: string;
  pixels: (string | null)[]; // 16x16 = 256 hex colors or null
  createdBy: string;
  createdAt: string;
}

export interface TradeSlotItem {
  furniId: string;
  quantity: number;
}

export type BanzaiTeam = 'blue' | 'red' | 'yellow';

export interface BanzaiTileState {
  level: 0 | 1 | 2 | 3;
  team: BanzaiTeam | null;
}

export type RoomFloorTheme =
  | 'lido_deck'
  | 'wood_deck'
  | 'parquet'
  | 'marble'
  | 'rooftop'
  | 'disco'
  | 'park_grass'
  | 'tatami'
  | 'banzai'
  | 'wood'
  | 'club'
  | 'carpet'
  | 'grass'
  | 'slate'
  | 'red_carpet';

export type RoomWallTheme =
  | 'lido_sky'
  | 'rooftop_hotel'
  | 'cream'
  | 'navy'
  | 'brick'
  | 'nightsky'
  | 'neon'
  | 'park_hedge'
  | 'sandstone'
  | 'sky'
  | 'gold'
  | 'slate'
  | 'emerald';

export type RoomWallpaperStyle =
  | 'classic_cream'
  | 'sky_blue'
  | 'midnight_slate'
  | 'warm_terracotta'
  | 'royal_gold'
  | 'emerald_club';

export type RoomFloorStyle =
  | 'oak_parquet'
  | 'checkered_marble'
  | 'dark_slate'
  | 'plush_red_carpet'
  | 'lush_grass';

export interface RoomDef {
  id: string;
  numericId?: number;
  name: string;
  owner: string;
  description: string;
  category: 'public' | 'private';
  categoryNum?: number;
  modelName?: string;
  state?: string;
  accessMode?: RoomAccessMode;
  accessPassword?: string;
  roomRights?: string[];
  usersMax?: number;
  outdoor?: boolean;
  rooftopHotelFacade?: boolean;
  floorTheme: RoomFloorTheme;
  wallTheme: RoomWallTheme;
  wallpaperStyle?: string;
  floorStyle?: string;
  /** Row-major heightmap: 'x' void, 'w' sunken water, '0' flat floor, 'l' pool ladder, 'c' cobble path, '1' main deck, 's' stairs, '2' raised terrace, '3' cliff top, 'b' changing booth, 'd' diving board */
  layout: string[];
  heightmap?: number[][];
  spawn: { x: number; y: number };
  doorPos?: { x: number; y: number };
  initialFurni: PlacedFurni[];
  baseOccupancy: number;
}

export interface HabboNPC {
  id: string;
  name: string;
  motto: string;
  role: 'friend' | 'staff' | 'guest';
  roomId: string;
  look: LookConfig;
  x: number;
  y: number;
  dir: Direction;
  pose: AvatarPose;
  chatLines: string[];
  badge?: string;
  badges?: string[];
  respectCount?: number;
}

export interface SpeechBubble {
  id: string;
  senderId: string;
  senderName: string;
  look: LookConfig;
  text: string;
  timestamp: number;
  isWhisper?: boolean;
  mode?: 'say' | 'shout' | 'whisper';
  bubbleStyle?: string;
}

export interface NewsArticle {
  id: string;
  numericId?: number;
  title: string;
  date: string;
  tag: string;
  author?: string;
  summary: string;
  body: string[];
  bannerPalette: 'gold' | 'teal' | 'crimson';
}

export interface StaffMember {
  id: string;
  accountId?: string;
  name: string;
  role: string;
  department: 'Hotel Managers' | 'Moderators' | 'Event Team';
  motto: string;
  badgeCode: string;
  badgeLabel: string;
  online: boolean;
  roomId: string;
  look: LookConfig;
  badges?: string[];
  equippedBadges?: string[];
}

export interface RareValueItem {
  furniId: string;
  name: string;
  creditsValue: number;
  trend: 'up' | 'down' | 'stable';
  changePct: string;
  edition: string;
  category?: 'dragons_super' | 'thrones_trophies' | 'pc_club';
}

export type AccountRank = 1 | 2 | 3 | 4 | 5;
export type UserRole = 'admin' | 'player';

export type BadgeCategory =
  | 'Staff & VIP'
  | 'Achievements'
  | 'Games & Rooms'
  | 'Rares'
  | 'Events & Seasonal'
  | 'Custom'
  | 'Starter'
  | 'Collector'
  | 'Social'
  | 'VIP & Staff';

export interface BadgeDef {
  id: string;
  code: string;
  name: string;
  description: string;
  unlockHint: string;
  nameDe?: string;
  descriptionDe?: string;
  unlockHintDe?: string;
  category: BadgeCategory;
  shape?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  palette: {
    bg: string;
    border: string;
    accent: string;
  };
  customPixels?: (string | null)[];
}

export interface RankDef {
  id: AccountRank;
  name: string;
  badgeCode: string;
}

export interface BanRecord {
  id: number;
  bantype: string;
  value: string;
  reason: string;
  expire: string;
  addedBy: string;
  addedDate: string;
}

export interface VoucherDef {
  id: number;
  code: string;
  credits: number;
  duckets: number;
  hcDays: number;
  badgeId: string;
  uses: number;
}

export interface UserAccount {
  id: string;
  numericId?: number;
  displayId?: string;
  username: string;
  password: string;
  mail?: string;
  gender?: 'M' | 'F';
  rank: AccountRank;
  role: UserRole;
  banned: boolean;
  banReason?: string;
  online: boolean;
  createdAt: string;
  lastSeen: string;
  equippedBadges?: string[];
  playerState: PlayerState;
}

export interface RemotePlayerState {
  sessionId: string;
  username: string;
  motto: string;
  look: LookConfig;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  dir: Direction;
  pose: AvatarPose;
  danceStyle?: 1 | 2 | 3 | 4;
  activeSign?: string | null;
  carryItem: string;
  moonwalk: boolean;
  swimming?: boolean;
  swimwearColor?: string;
  badge?: string;
  badges: string[];
  rank: AccountRank;
  respectCount?: number;
  updatedAt: number;
}

export type DailyQuestId = 'lido_dive' | 'hotel_explorer' | 'friendly_pixl';

export interface DailyQuestProgress {
  dateKey: string;
  lidoDived?: boolean;
  visitedRoomIds?: string[];
  friendlyActionDone?: boolean;
  claimedQuestIds?: DailyQuestId[];
}

export interface PlayerState {
  numericId?: number;
  username: string;
  rank: AccountRank;
  role: UserRole;
  motto: string;
  credits: number;
  duckets: number;
  hcDays: number;
  look: LookConfig;
  inventory: InventoryEntry[];
  redeemedVouchers: string[];
  unlockedBadges: string[];
  equippedBadgeId: string;
  equippedBadges?: string[];
  friendIds: string[];
  incomingFriendRequests?: string[];
  outgoingFriendRequests?: string[];
  respectCount?: number;
  currentRoomId: string;
  pets: OwnedPet[];
  pendingEngravings: Record<string, TrophyMetadata[]>;
  dailyStreakCount?: number;
  lastDailyClaimAt?: number;
  dailyQuests?: DailyQuestProgress;
  wardrobeSlots?: (LookConfig | null)[];
  achievementProgress?: AchievementProgressState;
}

export interface PlayerProfileRecord {
  id: string;
  accountId?: string;
  numericUserId?: number;
  name: string;
  motto: string;
  look: LookConfig;
  badges: string[];
  equippedBadges?: string[];
  roleBadge?: string;
  roleLabel: string;
  rank?: AccountRank;
  banned?: boolean;
  online: boolean;
  roomId?: string;
  isStaff?: boolean;
  npcId?: string;
  respectCount?: number;
}

export interface VoucherResult {
  ok: boolean;
  message: string;
  player: PlayerState;
}

export type HelpTicketCategory = 'Bullying/Harassment' | 'Scamming' | 'Technical Bug' | 'Other';
export type HelpTicketStatus = 'open' | 'claimed' | 'resolved';

export interface HelpTicket {
  id: string;
  senderUsername: string;
  roomId?: string;
  roomName?: string;
  category: HelpTicketCategory;
  message: string;
  status: HelpTicketStatus;
  claimedBy?: string;
  staffNotes?: string;
  createdAt: string;
}

export type MyPageBackgroundId =
  | 'teal_grid'
  | 'gold_damask'
  | 'blueprint_grid'
  | 'lido_ripple'
  | 'starlight_night'
  | 'retro_brick';

export type MyPageThemeId = MyPageBackgroundId;

export type MyPageNoteSkin = 'spiral_notepad' | 'blue_memo' | 'yellow_bubble';

export type MyPageStickerType =
  | 'pixl_home'
  | 'pixl_wood'
  | 'gold_crown'
  | 'fire_dragon'
  | 'yellow_duck'
  | 'hibiscus'
  | 'cocktail'
  | 'palm_tree'
  | 'heart'
  | 'star'
  | 'guitar'
  | 'gold_trophy'
  | 'sunglasses'
  | 'dj_turntable'
  | 'golden_key'
  | 'neon_lightning';

export type MyPageWidgetId =
  | 'my_pixl'
  | 'my_badges'
  | 'my_friends'
  | 'my_rooms'
  | 'my_guestbook'
  | 'traxplayer'
  | 'high_scores';

export type MyPageWidgetType = MyPageWidgetId;
export type MyPageWidgetSkin =
  | 'metallic'
  | 'gold_frame'
  | 'steel_blue'
  | 'emerald'
  | 'crimson'
  | 'orange'
  | 'golden'
  | 'metal'
  | 'notepad'
  | 'default';

export interface MyPageWidgetDef {
  id: MyPageWidgetId;
  enabled: boolean;
  column: 'left' | 'right';
  order: number;
  skin: MyPageWidgetSkin;
}

export interface MyPageStickyNote {
  id: string;
  skin: MyPageNoteSkin;
  text: string;
  x: number;
  y: number;
}

export interface MyPageSticker {
  id: string;
  stickerId: MyPageStickerType;
  x: number;
  y: number;
  scale?: number;
}

export interface MyPageGuestbookEntry {
  id: string;
  authorUsername: string;
  authorLook: LookConfig;
  message: string;
  createdAt: string;
}

export interface MyPageLayout {
  background: MyPageBackgroundId;
  widgets: MyPageWidgetDef[];
  notes: MyPageStickyNote[];
  stickers: MyPageSticker[];
  guestbook: MyPageGuestbookEntry[];
  tags: string[];
  traxTrackId?: number;
}

