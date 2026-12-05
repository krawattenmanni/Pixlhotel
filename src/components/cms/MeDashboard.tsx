import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Heart,
  Mail,
  Search,
  Send,
  Sparkles,
  Tag,
  Utensils,
  X,
} from 'lucide-react';
import { getRankBadgeCode, RANK_META } from '../../game/accountsDb';
import {
  addPlayerTag,
  DEFAULT_PLAYER_TAGS,
  HOT_HOTEL_TAGS,
  removePlayerTag,
} from '../../game/clientFeatures';
import { findBadgeDefById, getAllBadgeDefs } from '../../game/customBadges';
import { getEquippedBadges, PROMO_VOUCHERS } from '../../game/data';
import {
  DAILY_QUEST_DEFS,
  DAILY_STREAK_REWARDS,
  getDailyQuestStepCount,
  getDailyStreakStatus,
  getNormalizedDailyQuests,
  isDailyQuestCompleted,
} from '../../game/economy';
import { habboAudio } from '../../game/habboAudio';
import { getLocalizedBadgeMeta, type AppTheme } from '../../game/i18n';
import { getPetDef } from '../../game/pets';
import type {
  CmsTab,
  CustomBadgeDef,
  DailyQuestId,
  LanguageCode,
  NewsArticle,
  PlayerProfileRecord,
  PlayerState,
  RoomDef,
} from '../../game/types';
import { BadgeInfoModal } from '../BadgeInfoModal';
import {
  getRoomOccupancyFill,
  GroupPixelCrest24,
  HtlViewIsometricStage,
  IconCoin,
  IconConsole,
  IconEnterRoom,
  IconFeedAlert,
  IconFollowFriend,
  IconGuestbook,
  IconPcBadge,
  IconPurse,
  IconTshirt,
  NewsPromoScene2008,
  PixelPlusIcon,
  PixlHomeIcon,
  RedBindersIcon,
  RoomOccupancyIcon,
  RoomTrafficLightPill,
} from '../PixelCmsIcons';
import {
  PixelAvatarCanvas,
  PixelBadge,
  PixelBadgeSprite,
  PixelFurniCanvas,
  PixelHeadCanvas,
  PixelPetCanvas,
} from '../PixelSpriteCanvas';

export interface MeDashboardProps {
  player: PlayerState;
  rooms: RoomDef[];
  roomOccupancyMap?: Record<string, number>;
  friends: PlayerProfileRecord[];
  directory?: PlayerProfileRecord[];
  news: NewsArticle[];
  customBadges?: CustomBadgeDef[];
  openHelpTicketsCount?: number;
  lang?: LanguageCode;
  theme?: AppTheme;
  onSaveMotto: (motto: string) => void;
  onEnterHotel: (roomId?: string) => void;
  onRedeemVoucher: (code: string) => { ok: boolean; message: string };
  onExtendHC: (days?: number, cost?: number) => { ok: boolean; message: string };
  onOpenWardrobe: () => void;
  onViewMyPage?: (username?: string) => void;
  onEquipBadge?: (badgeId: string) => void;
  onCarePet?: (petId: string, kind: 'feed' | 'play') => void;
  onInspectPlayer: (profileId: string) => void;
  onToggleFriend?: (profileId: string) => { action: 'added' | 'removed' };
  onNavigateTab?: (tab: CmsTab) => void;
  onOpenNewsArticle?: (articleId?: string) => void;
  onClaimDailyStreak?: () => { ok: boolean; message: string };
  onClaimDailyQuest?: (questId: DailyQuestId) => { ok: boolean; message: string };
  onFriendlyAction?: () => void;
}

interface MinimailMessage {
  id: string;
  sender: string;
  subject: string;
  body: string;
  date: string;
  unread: boolean;
  isStaff?: boolean;
}

interface HotelGroupClub {
  id: string;
  name: string;
  members: number;
  badgeId: string;
  desc: string;
  roomId: string;
}

const INITIAL_MINIMAIL: MinimailMessage[] = [
  {
    id: 'mm-1',
    sender: 'KrawattenManni',
    subject: 'Welcome to PIXL Hotel 2008!',
    body: 'Welcome to PIXL Hotel! Check out the 13 public rooms, 12 room floorplan models, and 64 custom pixel-art badges. Have fun at the Lido Deck!',
    date: 'Today',
    unread: true,
    isStaff: true,
  },
  {
    id: 'mm-2',
    sender: 'PIXL Club Desk',
    subject: 'Your PIXL Club (PC) Perks',
    body: 'As a PIXL Club member, you have access to exclusive split-level staircase room models (Models E, F, I, J, K, L), PC dances, and rare monthly furniture!',
    date: 'Yesterday',
    unread: false,
    isStaff: true,
  },
  {
    id: 'mm-3',
    sender: 'Frank',
    subject: 'Safety Reminder: The PIXL Way',
    body: 'Never share your password with anyone inside a room. Official PIXL Staff always carry the ADM or MOD badge!',
    date: '2 days ago',
    unread: false,
    isStaff: true,
  },
];

const HOTEL_GROUPS: HotelGroupClub[] = [
  {
    id: 'grp_pc_vips',
    name: 'PIXL Club VIPs',
    members: 148,
    badgeId: 'badge_hc',
    desc: 'Official club for PIXL Club VIP members & multi-floor penthouse builders.',
    roomId: 'rooftop_rumble',
  },
  {
    id: 'grp_lido_lifeguards',
    name: 'Lido Pool Lifeguards',
    members: 94,
    badgeId: 'badge_lido_diver',
    desc: 'Keeping the Lido Swimming Pool & high diving board safe since 2008!',
    roomId: 'the_lido',
  },
  {
    id: 'grp_rare_traders',
    name: 'Dragon Lamp & Rare Traders',
    members: 112,
    badgeId: 'badge_dragon',
    desc: 'Official Rare Trading Floor society for Thrones, Dragon Lamps & Petals.',
    roomId: 'trading_floor',
  },
  {
    id: 'grp_welcome_committee',
    name: 'PIXL Welcome Committee',
    members: 76,
    badgeId: 'badge_welcome',
    desc: 'Helping new PIXLs find their way around the Welcome Lounge.',
    roomId: 'welcome_lounge',
  },
  {
    id: 'grp_banzai_league',
    name: 'Battle Banzai Champions',
    members: 63,
    badgeId: 'badge_gamer',
    desc: 'Competitive tile-locking tournaments in the Battle Banzai Arena!',
    roomId: 'battle_banzai',
  },
  {
    id: 'grp_tea_society',
    name: 'Oriental Tea & Zen Society',
    members: 51,
    badgeId: 'badge_vip',
    desc: 'Relaxing conversations by the indoor koi pond & bonsai garden.',
    roomId: 'oriental_tearoom',
  },
];

const HOLOCMS_TAG_QUESTIONS = [
  'What is your favourite food?',
  'Cats, dogs, or something more exotic?',
  'What is your favorite room in PIXL Hotel?',
  'Which Dragon Lamp color is the best?',
  'What music do you listen to while building?',
];

export { getRoomOccupancyFill as getRoomOccupancyLevel, RoomOccupancyIcon };

function NewsPixelBanner({ article }: { article: NewsArticle }) {
  const isBanzai =
    article.id.includes('banzai') || article.tag.toLowerCase().includes('game');
  const isRare =
    article.id.includes('rare') ||
    article.title.toLowerCase().includes('dragon') ||
    article.tag.toLowerCase().includes('catalogue');

  return (
    <div
      className={`relative h-full w-full overflow-hidden flex items-center justify-between px-4 py-3 ${
        isBanzai
          ? 'bg-gradient-to-r from-[#1e1b4b] via-[#311042] to-[#0f172a]'
          : isRare
          ? 'bg-gradient-to-r from-[#451a03] via-[#7c2d12] to-[#1c1917]'
          : 'bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7]'
      }`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 320 120"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <rect x="0" y="96" width="320" height="24" fill="#000000" />
        <rect x="18" y="18" width="4" height="4" fill="#fde047" />
        <rect x="86" y="12" width="3" height="3" fill="#ffffff" />
        <rect x="240" y="20" width="4" height="4" fill="#38bdf8" />
      </svg>

      <div className="relative z-10 flex items-center gap-2 ml-auto">
        {isBanzai ? (
          <>
            <PixelFurniCanvas furniId="banzai_pyramid" size={56} />
            <PixelFurniCanvas furniId="score_counter" size={56} />
          </>
        ) : isRare ? (
          <>
            <PixelFurniCanvas furniId="fire_dragon" state={1} size={58} />
            <PixelFurniCanvas furniId="throne" size={56} />
          </>
        ) : (
          <>
            <PixelFurniCanvas furniId="lido_parasol" size={56} />
            <PixelFurniCanvas furniId="palm_tree" size={56} />
          </>
        )}
      </div>
    </div>
  );
}

export function MeDashboard({
  player,
  rooms,
  roomOccupancyMap = {},
  friends,
  directory = [],
  news,
  customBadges = [],
  openHelpTicketsCount = 0,
  lang = 'en',
  theme = 'light',
  onSaveMotto,
  onEnterHotel,
  onRedeemVoucher,
  onExtendHC,
  onOpenWardrobe,
  onViewMyPage,
  onEquipBadge,
  onCarePet,
  onInspectPlayer,
  onToggleFriend,
  onNavigateTab,
  onOpenNewsArticle,
  onClaimDailyStreak,
  onClaimDailyQuest,
  onFriendlyAction,
}: MeDashboardProps) {
  // Personal Info Card State (#new-personal-info)
  const [editingMotto, setEditingMotto] = useState(false);
  const [mottoDraft, setMottoDraft] = useState(player.motto);
  const [avatarAction, setAvatarAction] = useState<'stand' | 'wave' | 'dance'>('wave');
  const [showHcExtendRow, setShowHcExtendRow] = useState(false);
  const [hcFeedback, setHcFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Daily Check-In Streak & Quests State (.cbb.orange "Daily Taler & Quests")
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [dailyFeedback, setDailyFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const streakStatus = useMemo(
    () => getDailyStreakStatus(player, nowMs),
    [player, nowMs]
  );
  const dailyQuestProgress = useMemo(
    () => getNormalizedDailyQuests(player),
    [player]
  );

  const formatCooldownTimer = (ms: number): string => {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleClaimStreakClick = () => {
    if (!onClaimDailyStreak) return;
    const res = onClaimDailyStreak();
    setDailyFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      habboAudio.playCoinsPurchase();
      setNowMs(Date.now());
    } else {
      habboAudio.playError();
    }
  };

  const handleClaimQuestClick = (questId: DailyQuestId) => {
    if (!onClaimDailyQuest) return;
    const res = onClaimDailyQuest(questId);
    setDailyFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      habboAudio.playCoinsPurchase();
    } else {
      habboAudio.playError();
    }
  };

  // Minimail State (.cbb.blue "My Messages")
  const [minimails, setMinimails] = useState<MinimailMessage[]>(INITIAL_MINIMAIL);
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [composingMail, setComposingMail] = useState(false);
  const [mailTo, setMailTo] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [mailToast, setMailToast] = useState<string | null>(null);

  // PIXLs Search & Invite Box (.cbb.default "PIXLs")
  const [pixlsBoxTab, setPixlsBoxTab] = useState<'search' | 'invite'>('search');
  const [pixlSearchQuery, setPixlSearchQuery] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Events Box (.cbb.darkred "Events")
  const [eventCategory, setEventCategory] = useState<
    'parties' | 'trading' | 'games' | 'guides' | 'help'
  >('parties');

  // News Promo Box (#newspromo)
  const [featuredNewsIdx, setFeaturedNewsIdx] = useState(0);
  const [openArticle, setOpenArticle] = useState<NewsArticle | null>(null);

  // Tags Box (.cbb.green "Tags")
  const [tagsBoxTab, setTagsBoxTab] = useState<'my_tags' | 'others_like'>('my_tags');
  const [tags, setTags] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`pixl_tags_${player.username}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_PLAYER_TAGS;
  });
  const [newTagInput, setNewTagInput] = useState('');
  const [tagQuestionIdx, setTagQuestionIdx] = useState(0);

  // Groups Box (.cbb.blue "Groups")
  const [groupsBoxTab, setGroupsBoxTab] = useState<'my_groups' | 'hot_groups'>('my_groups');
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([
    'grp_pc_vips',
    'grp_lido_lifeguards',
  ]);
  const [favouriteGroupId, setFavouriteGroupId] = useState<string>(() => {
    try {
      return localStorage.getItem(`pixl_fav_group_${player.username}`) || 'grp_pc_vips';
    } catch {
      return 'grp_pc_vips';
    }
  });

  // Voucher & Badge Inspection
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherFeedback, setVoucherFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [inspectBadgeId, setInspectBadgeId] = useState<string | null>(null);

  const rankMeta = RANK_META[player.rank] ?? RANK_META[1];
  const rankBadgeCode = player.rank >= 2 ? getRankBadgeCode(player.rank) : null;
  const equippedBadges = getEquippedBadges(player);
  const allBadgeDefs = useMemo(() => getAllBadgeDefs(customBadges), [customBadges]);
  const ownedPets = player.pets ?? [];
  const pendingFriendRequestsCount = (player.incomingFriendRequests ?? []).length;

  const updateAndSaveTags = (nextTags: string[]) => {
    setTags(nextTags);
    try {
      localStorage.setItem(`pixl_tags_${player.username}`, JSON.stringify(nextTags));
    } catch {
      // ignore storage errors
    }
  };

  const handleAddTag = (e: FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    habboAudio.playUiClick();
    const next = addPlayerTag(tags, newTagInput);
    updateAndSaveTags(next);
    setNewTagInput('');
    setTagQuestionIdx((prev) => (prev + 1) % HOLOCMS_TAG_QUESTIONS.length);
  };

  const commitInlineMotto = () => {
    setEditingMotto(false);
    const trimmed = mottoDraft.trim();
    if (trimmed && trimmed !== player.motto) {
      habboAudio.playUiClick();
      onSaveMotto(trimmed);
    } else {
      setMottoDraft(player.motto);
    }
  };

  const handleQuickHcPurchase = (days: number, cost: number) => {
    habboAudio.playUiClick();
    const res = onExtendHC(days, cost);
    setHcFeedback({ ok: res.ok, text: res.message });
  };

  const handleSendMinimail = (e: FormEvent) => {
    e.preventDefault();
    const recipient = mailTo.trim() || (friends[0]?.name ?? 'Frank');
    const subject = mailSubject.trim() || 'Hello from PIXL!';
    const body = mailBody.trim();
    if (!body) return;
    habboAudio.playChatPop();
    const newMsg: MinimailMessage = {
      id: `mm-${Date.now()}`,
      sender: `To: ${recipient}`,
      subject,
      body,
      date: 'Just now',
      unread: false,
    };
    setMinimails((prev) => [newMsg, ...prev]);
    setComposingMail(false);
    setMailSubject('');
    setMailBody('');
    setMailToast(`Minimail sent to ${recipient}!`);
    onFriendlyAction?.();
    setTimeout(() => setMailToast(null), 3500);
  };

  const handleCopyInviteLink = () => {
    habboAudio.playUiClick();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin).catch(() => {});
    }
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  const handleVoucherSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!voucherCode.trim()) return;
    const res = onRedeemVoucher(voucherCode);
    setVoucherFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      habboAudio.playCoinsPurchase();
      setVoucherCode('');
    } else {
      habboAudio.playError();
    }
  };

  const handleQuickVoucher = (code: string) => {
    const res = onRedeemVoucher(code);
    setVoucherFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      habboAudio.playCoinsPurchase();
    } else {
      habboAudio.playError();
    }
  };

  // Filtered directory for "Search PIXLs" box
  const searchedProfiles = useMemo(() => {
    const q = pixlSearchQuery.trim().toLowerCase();
    const pool = directory.length > 0 ? directory : friends;
    if (!q) return pool.slice(0, 5);
    return pool.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 8);
  }, [directory, friends, pixlSearchQuery]);

  // Filtered Events rooms by category
  const eventRooms = useMemo(() => {
    const mapCategory: Record<typeof eventCategory, string[]> = {
      parties: ['the_lido', 'rooftop_rumble', 'club_mammoth', 'sunset_cafe'],
      trading: ['trading_floor', 'emp_penthouse', ' gothic_library'],
      games: ['battle_banzai', 'ice_cafe', 'habbo_cinema'],
      guides: ['welcome_lounge', 'oriental_tearoom'],
      help: ['welcome_lounge', 'the_lido'],
    };
    const preferredIds = mapCategory[eventCategory] ?? [];
    const matched = rooms.filter((r) => preferredIds.includes(r.id));
    return (matched.length > 0 ? matched : rooms).slice(0, 5);
  }, [eventCategory, rooms]);

  // Active room visitor count (live human occupancy + ambient room population)
  const getActiveRoomOccupancy = (room: RoomDef, fallbackIndex: number): number => {
    const live = roomOccupancyMap[room.id] ?? 0;
    const baseByRoom: Record<string, number> = {
      welcome_lounge: 12,
      the_lido: 18,
      lido_deck: 9,
      club_mammoth: 17,
      battle_banzai: 11,
      trading_floor: 14,
      sunset_cafe: 7,
      rooftop_rumble: 16,
      emp_penthouse: 6,
      oriental_tearoom: 5,
      ice_cafe: 8,
      habbo_cinema: 7,
      gothic_library: 4,
    };
    const ambient = baseByRoom[room.id] ?? ([7, 18, 4, 11, 9][fallbackIndex % 5] ?? 7);
    const maxCap = room.usersMax || 25;
    return Math.min(maxCap, live + ambient);
  };

  // Recommended rooms
  const recommendedRooms = useMemo(() => {
    return [...rooms]
      .sort(
        (a, b) =>
          (roomOccupancyMap[b.id] ?? 0) +
          (b.category === 'public' ? 2 : 0) -
          ((roomOccupancyMap[a.id] ?? 0) + (a.category === 'public' ? 2 : 0))
      )
      .slice(0, 5);
  }, [roomOccupancyMap, rooms]);

  const featuredArticle = news[featuredNewsIdx % Math.max(1, news.length)] ?? news[0];
  const selectedMail = minimails.find((m) => m.id === selectedMailId) ?? null;

  return (
    <div id="me-dashboard" className="w-full max-w-full overflow-x-hidden">
      {/* =================================================================== */}
      {/* EXACT 2008 HOLOCMS TABLET & DESKTOP 12-COLUMN GRID:                 */}
      {/* #column1 (md:col-span-7) | #column2 (md:col-span-5)                 */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        {/* ================================================================= */}
        {/* LEFT COLUMN (#column1 — md:col-span-7):                           */}
        {/* 1. #new-personal-info  2. .cbb.blue My Messages                   */}
        {/* 3. .cbb.default PIXLs  4. .cbb.darkred Events  5. Badges          */}
        {/* ================================================================= */}
        <div id="column1" className="w-full md:col-span-7 min-w-0 space-y-3.5">
          {/* 1. #new-personal-info (HoloCMS Personal Info & Hotel View Card) */}
          <section
            id="new-personal-info"
            className="cbb overflow-hidden"
            data-testid="me-personal-info-card"
          >
            {/* Isometric 2008 Hotel View Stage (htlview) — Sunny 2:1 Courtyard & Fountain Terrace */}
            <div className="relative min-h-[168px] p-3 overflow-hidden flex items-stretch justify-between gap-2 bg-[#65b7f3] text-white border-b border-[#b5b5b5]">
              {/* Procedural 2:1 Isometric htlview Stage Backdrop */}
              <HtlViewIsometricStage isDark={theme === 'dark'} />

              {/* Left Column (w-[84px] shrink-0): Avatar standing DIRECTLY on sunny 2:1 courtyard (NO dark box overlay!) + oval pixel shadow + crisp white Looks button */}
              <div
                id="habbo-plate"
                className="w-[84px] shrink-0 flex flex-col items-center justify-end z-10 pt-1"
              >
                <div
                  onClick={onOpenWardrobe}
                  title="Click to open Wardrobe & change looks"
                  className="relative flex flex-col items-center justify-end cursor-pointer group"
                >
                  {/* Soft oval pixel shadow under avatar's feet on the courtyard tiles */}
                  <svg
                    width="44"
                    height="12"
                    viewBox="0 0 44 12"
                    shapeRendering="crispEdges"
                    className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 opacity-40"
                    aria-hidden="true"
                  >
                    <rect x="8" y="4" width="28" height="4" fill="#000000" />
                    <rect x="4" y="5" width="36" height="2" fill="#000000" />
                    <rect x="12" y="3" width="20" height="6" fill="#000000" />
                  </svg>
                  <div className="relative z-10 transition-transform group-hover:-translate-y-0.5">
                    <PixelAvatarCanvas
                      look={player.look}
                      pose={avatarAction}
                      scale={1.3}
                      width={64}
                      height={110}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenWardrobe}
                  className="mt-1 inline-flex items-center justify-center gap-1 rounded-[4px] border border-[#888888] bg-white px-2 py-0.5 text-[10px] font-bold text-[#111827] shadow-[inset_0_1px_0_#ffffff,0_1px_2px_rgba(0,0,0,0.2)] hover:bg-[#f8fafc] cursor-pointer w-full"
                >
                  <IconTshirt />
                  <span>Looks</span>
                </button>
              </div>

              {/* Right Column (flex-1): Top-right 3D double-bevel Enter PIXL Hotel » button + White 2008 pointed speech bubble motto */}
              <div className="flex-1 flex flex-col justify-between items-end z-10 pl-1 min-w-0 gap-1.5">
                {/* Top-right: Iconic 2008 3D Double-Bevel Green "Enter PIXL Hotel »" Button */}
                <div id="enter-hotel">
                  <button
                    type="button"
                    data-start="true"
                    data-testid="me-enter-hotel-btn"
                    onClick={() => onEnterHotel()}
                    style={{
                      background:
                        'linear-gradient(180deg, #74c918 0%, #5cb00c 50%, #489604 51%, #3d8202 100%)',
                      textShadow: '1px 1px 0 rgba(0, 0, 0, 0.45)',
                    }}
                    className="habbo-pulse rounded-[6px] border-2 border-[#265201] px-4 py-2 text-sm font-bold text-white shadow-[inset_0_1px_0_#b2f26b,0_3px_0_#1e4201] hover:brightness-105 active:translate-y-[1px] cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <IconEnterRoom />
                    <span>Enter PIXL Hotel &raquo;</span>
                  </button>
                </div>

                {/* White 2008 Pointed Motto Speech Bubble positioned directly next to the avatar */}
                <div className="relative w-full max-w-[325px] self-start">
                  {/* Left-pointing pixel speech tail */}
                  <svg
                    width="8"
                    height="12"
                    viewBox="0 0 8 12"
                    shapeRendering="crispEdges"
                    className="pointer-events-none absolute -left-[7px] top-2.5 z-20"
                    aria-hidden="true"
                  >
                    <rect x="5" y="2" width="3" height="8" fill="#ffffff" />
                    <rect x="3" y="4" width="2" height="4" fill="#ffffff" />
                    <rect x="1" y="5" width="2" height="2" fill="#ffffff" />
                    <rect x="5" y="1" width="2" height="1" fill="#b5b5b5" />
                    <rect x="3" y="3" width="2" height="1" fill="#b5b5b5" />
                    <rect x="0" y="5" width="1" height="2" fill="#b5b5b5" />
                    <rect x="1" y="7" width="2" height="1" fill="#b5b5b5" />
                    <rect x="3" y="8" width="2" height="1" fill="#b5b5b5" />
                    <rect x="5" y="10" width="2" height="1" fill="#b5b5b5" />
                  </svg>

                  <div className="rounded-lg border border-[#b5b5b5] bg-white px-3 py-1.5 text-[#111827] shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-pixel text-[11px] font-bold text-[#134787] truncate">
                          {player.username}
                        </span>
                        {rankBadgeCode && <PixelBadge code={rankBadgeCode} />}
                        <span className="rounded-[3px] border border-[#b5b5b5] bg-[#f4f4f0] px-1.5 py-0.2 text-[9px] font-bold text-[#333333] shrink-0">
                          {rankMeta.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {(['stand', 'wave', 'dance'] as const).map((pose) => (
                          <button
                            key={pose}
                            type="button"
                            onClick={() => {
                              habboAudio.playUiClick();
                              setAvatarAction(pose);
                            }}
                            className={`rounded-[3px] border px-1.5 py-0.2 text-[8px] font-bold uppercase cursor-pointer ${
                              avatarAction === pose
                                ? 'border-[#c95200] bg-[#fa7d00] text-white'
                                : 'border-[#b5b5b5] bg-[#f4f4f0] text-[#333333] hover:bg-[#e5e5e0]'
                            }`}
                          >
                            {pose}
                          </button>
                        ))}
                        {onViewMyPage && (
                          <button
                            type="button"
                            data-testid="me-open-mypage-btn"
                            onClick={() => {
                              habboAudio.playUiClick();
                              onViewMyPage(player.username);
                            }}
                            className="inline-flex items-center gap-0.5 rounded-[3px] border border-[#1b4b78] bg-[#3371a8] px-1.5 py-0.2 text-[9px] font-bold text-white hover:brightness-110 cursor-pointer shrink-0"
                          >
                            <PixlHomeIcon />
                            <span>My Page &raquo;</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Editable Motto inside the White 2008 Speech Bubble */}
                    <div id="motto-container" className="mt-1 flex items-center gap-1.5">
                      {editingMotto ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitInlineMotto();
                          }}
                          className="flex flex-1 items-center gap-1"
                        >
                          <input
                            id="motto-input"
                            data-testid="me-motto-input"
                            type="text"
                            value={mottoDraft}
                            maxLength={42}
                            autoFocus
                            onChange={(e) => setMottoDraft(e.target.value)}
                            onBlur={commitInlineMotto}
                            className="w-full rounded-[3px] border border-[#3371a8] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-bold text-[#000000] focus:border-[#fc6204] focus:outline-none"
                          />
                          <button
                            type="submit"
                            data-testid="me-save-motto-btn"
                            className="habbo-btn-green px-2 py-0.5 text-[10px] font-bold shrink-0 cursor-pointer"
                          >
                            Save
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          data-testid="me-edit-motto-trigger"
                          onClick={() => {
                            setMottoDraft(player.motto);
                            setEditingMotto(true);
                          }}
                          title="Click here to edit your motto"
                          className="group flex w-full items-center justify-between gap-1.5 truncate rounded-[3px] border border-dashed border-transparent px-1 py-0.5 text-left text-[11px] font-semibold italic text-[#111827] hover:border-[#b5b5b5] hover:bg-[#f8fafc] cursor-pointer"
                        >
                          <span className="truncate">
                            &ldquo;{player.motto || 'Click here to enter your motto'}&rdquo;
                          </span>
                          <Edit3 className="h-3 w-3 text-[#fc6204] shrink-0" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* #link-bar: Change looks » | Credits | Duckets | PC days */}
            <div
              id="link-bar"
              className="flex flex-wrap items-center justify-between gap-2 border-b border-[#cccccc] bg-[#ffffff] px-3 py-2 text-[11px] font-bold"
            >
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="inline-flex items-center gap-1.5 text-[#fc6204] hover:underline cursor-pointer"
              >
                <IconTshirt />
                <span>Change looks &raquo;</span>
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <span
                  data-testid="me-credits-value"
                  className="inline-flex items-center gap-1 text-[#000000]"
                >
                  <IconCoin />
                  <IconPurse />
                  <span>{player.credits.toLocaleString()} Credits</span>
                </span>

                <span
                  data-testid="me-duckets-value"
                  className="inline-flex items-center gap-1 text-[#6b21a8]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" />
                  <span>{player.duckets.toLocaleString()} Duckets</span>
                </span>

                <button
                  type="button"
                  data-testid="me-extend-hc-toggle"
                  onClick={() => setShowHcExtendRow((v) => !v)}
                  className="inline-flex items-center gap-1 text-[#d64242] hover:underline cursor-pointer"
                >
                  <IconPcBadge />
                  <span>
                    {player.hcDays > 0 ? `${player.hcDays} PC days` : 'Join PIXL Club »'}
                  </span>
                </button>
              </div>
            </div>

            {/* #habbo-feed (ul#feed-items) */}
            <div id="habbo-feed" className="bg-[#ececec] px-3 py-2 text-[11px] text-[#000000]">
              <ul id="feed-items" className="space-y-1.5 list-none m-0 p-0">
                {/* PC Club Quick-Extend Feed Item */}
                <li className="contributed flex flex-col gap-1 border-b border-[#d4d4d4] pb-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <IconPcBadge />
                      <span>
                        PIXL Club: <strong>{player.hcDays} days</strong> active
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHcExtendRow((v) => !v)}
                      className="text-[10px] font-bold text-[#fc6204] hover:underline cursor-pointer"
                    >
                      {showHcExtendRow ? 'Hide plans ▲' : 'Subscribe / Extend PC »'}
                    </button>
                  </div>

                  {showHcExtendRow && (
                    <div
                      id="hc-buy-buttons"
                      className="mt-1 flex flex-wrap items-center gap-1.5 rounded-[2px] border border-[#888888] bg-[#FFE8B7] p-2"
                    >
                      <span className="text-[10px] font-bold text-[#3b1900]">
                        Quick Extend:
                      </span>
                      <button
                        type="button"
                        data-testid="hc-extend-1m"
                        onClick={() => handleQuickHcPurchase(31, 20)}
                        className="habbo-btn-gold px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                      >
                        1 month (20c)
                      </button>
                      <button
                        type="button"
                        data-testid="hc-extend-3m"
                        onClick={() => handleQuickHcPurchase(93, 50)}
                        className="habbo-btn-gold px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                      >
                        3 months (50c)
                      </button>
                      <button
                        type="button"
                        data-testid="hc-extend-6m"
                        onClick={() => handleQuickHcPurchase(186, 80)}
                        className="habbo-btn-gold px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                      >
                        6 months (80c)
                      </button>
                    </div>
                  )}

                  {hcFeedback && (
                    <p
                      className={`text-[10px] font-bold ${
                        hcFeedback.ok ? 'text-[#15803d]' : 'text-[#e2001a]'
                      }`}
                    >
                      {hcFeedback.text}
                    </p>
                  )}
                </li>

                {/* Staff Alert (rank >= 4) */}
                {player.rank >= 4 && (
                  <li className="small flex items-center justify-between gap-2 border-b border-[#d4d4d4] pb-1.5 text-[#991b1b]">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <IconFeedAlert />
                      There are {openHelpTicketsCount} help queries open.
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('housekeeping')}
                      className="font-bold text-[#fc6204] hover:underline cursor-pointer shrink-0"
                    >
                      Click here to go to Housekeeping &raquo;
                    </button>
                  </li>
                )}

                {/* Pending Friend Requests Alert */}
                {pendingFriendRequestsCount > 0 && (
                  <li className="small flex items-center justify-between gap-2 border-b border-[#d4d4d4] pb-1.5">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#15803d]">
                      <IconConsole alert />
                      You have {pendingFriendRequestsCount} pending friend request(s)!
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.('friends')}
                      className="font-bold text-[#fc6204] hover:underline cursor-pointer"
                    >
                      View Friends &raquo;
                    </button>
                  </li>
                )}

                {/* #feed-lastlogin */}
                <li
                  id="feed-lastlogin"
                  className="small flex items-center justify-between text-[10px] text-[#555555]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <IconGuestbook />
                    <span>Last signed in: Online now</span>
                  </span>
                  <span>Respect: {player.respectCount ?? 0}</span>
                </li>
              </ul>
            </div>
          </section>

          {/* 2. .cbb.blue (#2767a7 header) — "My Messages" (HoloCMS Minimail Box #mail) */}
          <section id="mail" className="cbb blue" data-testid="me-minimail-box">
            <h2 className="title">My Messages</h2>

            <div className="flex items-center justify-between border-b border-[#528dc9] bg-[#f4f4f0] px-2.5 py-1 text-[10px] font-bold">
              <span>
                Inbox ({minimails.filter((m) => m.unread).length} unread / {minimails.length} total)
              </span>
              <button
                type="button"
                data-testid="minimail-compose-btn"
                onClick={() => {
                  habboAudio.playUiClick();
                  setComposingMail((v) => !v);
                  setSelectedMailId(null);
                }}
                className="habbo-btn-blue px-2 py-0.5 text-[10px] font-bold cursor-pointer"
              >
                {composingMail ? 'Back to Inbox' : '+ Compose'}
              </button>
            </div>

            {mailToast && (
              <div className="bg-[#dafdc2] border-b border-[#3ba800] px-3 py-1 text-[10px] font-bold text-[#14532d]">
                {mailToast}
              </div>
            )}

            {composingMail ? (
              <form onSubmit={handleSendMinimail} className="p-3 space-y-2 bg-white">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold">To Friend:</label>
                    <input
                      type="text"
                      list="minimail-friends-list"
                      value={mailTo}
                      onChange={(e) => setMailTo(e.target.value)}
                      placeholder={friends[0]?.name ?? 'Enter username...'}
                      className="login-field mt-0.5 w-full rounded-[2px]"
                    />
                    <datalist id="minimail-friends-list">
                      {friends.map((f) => (
                        <option key={f.id} value={f.name} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold">Subject:</label>
                    <input
                      type="text"
                      value={mailSubject}
                      onChange={(e) => setMailSubject(e.target.value)}
                      placeholder="Room party at Lido!"
                      className="login-field mt-0.5 w-full rounded-[2px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold">Message:</label>
                  <textarea
                    rows={2}
                    value={mailBody}
                    onChange={(e) => setMailBody(e.target.value)}
                    placeholder="Write your Minimail message..."
                    className="login-field mt-0.5 w-full rounded-[2px]"
                  />
                </div>
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setComposingMail(false)}
                    className="habbo-btn-silver px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="habbo-btn-green inline-flex items-center gap-1 px-3 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    <Send className="h-3 w-3" /> Send Message
                  </button>
                </div>
              </form>
            ) : selectedMail ? (
              <div className="p-3 space-y-2 bg-white">
                <div className="flex items-center justify-between border-b border-[#cccccc] pb-1.5">
                  <div>
                    <p className="text-[12px] font-bold text-[#2767a7]">{selectedMail.subject}</p>
                    <p className="text-[10px] text-[#555555]">
                      From: <strong>{selectedMail.sender}</strong> · {selectedMail.date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMailId(null)}
                    className="habbo-btn-silver px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                  >
                    &laquo; Inbox
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed">{selectedMail.body}</p>
              </div>
            ) : (
              <div className="divide-y divide-[#cccccc]">
                {minimails.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      habboAudio.playUiClick();
                      setSelectedMailId(item.id);
                      setMinimails((prev) =>
                        prev.map((m) => (m.id === item.id ? { ...m, unread: false } : m))
                      );
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left cursor-pointer ${
                      idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail
                        className={`h-3.5 w-3.5 shrink-0 ${
                          item.unread ? 'text-[#fc6204]' : 'text-[#6b6b6b]'
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`truncate text-[11px] ${
                            item.unread ? 'font-bold text-[#000000]' : 'font-semibold text-[#333333]'
                          }`}
                        >
                          {item.subject}
                        </p>
                        <p className="truncate text-[10px] text-[#555555]">
                          {item.sender}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#555555] shrink-0">{item.date}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 3. .cbb.default (#fc6204 header) — "PIXLs" Search & Invite Box */}
          <section className="cbb default" data-testid="me-pixls-search-box">
            <h2 className="title">PIXLs</h2>

            <ul className="box-tabs">
              <li className={pixlsBoxTab === 'search' ? 'selected' : ''}>
                <button
                  type="button"
                  onClick={() => setPixlsBoxTab('search')}
                >
                  Search PIXLs
                </button>
              </li>
              <li className={pixlsBoxTab === 'invite' ? 'selected' : ''}>
                <button
                  type="button"
                  onClick={() => setPixlsBoxTab('invite')}
                >
                  Invite Friends
                </button>
              </li>
            </ul>

            {pixlsBoxTab === 'search' ? (
              <div className="p-2.5 space-y-2">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    data-testid="me-search-pixls-input"
                    value={pixlSearchQuery}
                    onChange={(e) => setPixlSearchQuery(e.target.value)}
                    placeholder="Enter PIXL name to search..."
                    className="login-field w-full rounded-[2px]"
                  />
                  <span className="habbo-btn-orange inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold shrink-0">
                    <Search className="h-3 w-3" /> Search
                  </span>
                </div>

                <div className="divide-y divide-[#cccccc] border border-[#cccccc] rounded-[2px] overflow-hidden">
                  {searchedProfiles.map((prof, idx) => {
                    const isFriend = player.friendIds.includes(prof.id);
                    const isMe = prof.name.toLowerCase() === player.username.toLowerCase();
                    return (
                      <div
                        key={prof.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 ${
                          idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="rounded-[2px] border border-[#000000] bg-[#e8f4fc] p-0.5 shrink-0">
                            <PixelHeadCanvas look={prof.look} size={24} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-bold">
                              {prof.name}{' '}
                              <span
                                className={`inline-block h-2 w-2 rounded-full ${
                                  prof.online ? 'bg-[#4ab501]' : 'bg-[#888888]'
                                }`}
                              />
                            </p>
                            <p className="truncate text-[10px] text-[#555555] italic">
                              &ldquo;{prof.motto}&rdquo;
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {(isFriend || isMe) && onViewMyPage ? (
                            <button
                              type="button"
                              onClick={() => onViewMyPage(prof.name)}
                              className="habbo-btn-blue inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              <PixlHomeIcon />
                              <span>Visit My Page</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                habboAudio.playUiClick();
                                if (onToggleFriend) {
                                  onToggleFriend(prof.id);
                                } else {
                                  onInspectPlayer(prof.id);
                                }
                              }}
                              className="habbo-btn-green inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              <PixelPlusIcon />
                              <span>Add Friend</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-3 flex items-center justify-between gap-3 bg-[#fff6ee]">
                <div className="space-y-1">
                  <p className="text-[12px] font-bold text-[#fc6204]">
                    Enjoy PIXL more with real life friends!
                  </p>
                  <p className="text-[10px] leading-snug text-[#333333]">
                    Invite your friends to PIXL Hotel and hang out together at the Lido Pool or Battle Banzai Arena!
                  </p>
                  <button
                    type="button"
                    data-testid="copy-invite-link-btn"
                    onClick={handleCopyInviteLink}
                    className="habbo-btn-orange mt-1 inline-flex items-center gap-1 px-3 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="h-3 w-3" /> Invitation Link Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copy Invitation Link
                      </>
                    )}
                  </button>
                </div>
                <PixelAvatarCanvas look={player.look} pose="wave" scale={1.25} />
              </div>
            )}
          </section>

          {/* 4. .cbb.darkred (#c73c3c header) — "Events" Box */}
          <section id="current-events" className="cbb darkred" data-testid="me-events-box">
            <h2 className="title">Events</h2>

            <div className="border-b border-[#cccccc] bg-[#f4f4f0] px-2.5 py-1.5 flex items-center justify-between gap-2">
              <label htmlFor="event-category-select" className="text-[10px] font-bold">
                Category:
              </label>
              <select
                id="event-category-select"
                value={eventCategory}
                onChange={(e) =>
                  setEventCategory(e.target.value as typeof eventCategory)
                }
                className="rounded-[2px] border border-[#555555] bg-white px-2 py-0.5 text-[10px] font-bold text-[#000000]"
              >
                <option value="parties">Parties &amp; Music</option>
                <option value="trading">Trading &amp; Rares</option>
                <option value="games">Games &amp; Banzai</option>
                <option value="guides">PIXL Guides</option>
                <option value="help">Help Desk</option>
              </select>
            </div>

            <ul className="divide-y divide-[#cccccc] list-none m-0 p-0">
              {eventRooms.map((room, idx) => {
                const occ = getActiveRoomOccupancy(room, idx);
                return (
                  <li
                    key={room.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 ${
                      idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <RoomOccupancyIcon current={occ} max={room.usersMax || 25} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="truncate text-[11px] font-bold text-[#000000]">
                            {room.name}
                          </p>
                          <RoomTrafficLightPill current={occ} max={room.usersMax || 25} />
                        </div>
                        <p className="truncate text-[10px] text-[#555555]">
                          {room.description} · Host: <strong>{room.owner}</strong>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid={`event-enter-room-${room.id}`}
                      onClick={() => onEnterHotel(room.id)}
                      className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      <IconEnterRoom />
                      <span>Go there &raquo;</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 5. Equipped Badges & Badge Collection (.cbb.blue) */}
          <section className="cbb blue" data-testid="me-badges-section">
            <h2 className="title">
              My PIXL Badges ({player.unlockedBadges.length}/{allBadgeDefs.length})
            </h2>

            <div className="p-2.5 space-y-2.5">
              {/* 5 Equipped Slots Bar */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#528dc9] bg-[#f1f8ff] px-2.5 py-1.5"
                data-testid="equipped-badges-bar"
              >
                <span className="text-[10px] font-bold text-[#134787]">
                  Active Slots ({equippedBadges.length}/5):
                </span>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2, 3, 4].map((slotIdx) => {
                    const bId = equippedBadges[slotIdx];
                    const def = bId ? findBadgeDefById(bId, customBadges) : null;
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        disabled={!bId}
                        onClick={() => bId && setInspectBadgeId(bId)}
                        title={
                          def ? `${def.name} (Click to inspect)` : `Empty Badge Slot #${slotIdx + 1}`
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-[2px] border ${
                          bId
                            ? 'border-[#2767a7] bg-white cursor-pointer'
                            : 'border-dashed border-[#94a3b8] bg-[#ececec] cursor-default'
                        }`}
                      >
                        {bId ? (
                          <PixelBadgeSprite
                            badgeId={bId}
                            unlocked
                            size={28}
                            customBadges={customBadges}
                          />
                        ) : (
                          <span className="text-[9px] font-bold text-[#888888]">#{slotIdx + 1}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Compact Unlocked Badges Grid */}
              <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
                {allBadgeDefs.slice(0, 16).map((b) => {
                  const unlocked = player.unlockedBadges.includes(b.id);
                  const equipped = equippedBadges.includes(b.id);
                  const localized = getLocalizedBadgeMeta(b, lang);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        habboAudio.playUiClick();
                        setInspectBadgeId(b.id);
                      }}
                      title={`${localized.name} — ${localized.description}`}
                      className={`relative flex flex-col items-center justify-center rounded-[2px] border p-1 cursor-pointer ${
                        equipped
                          ? 'border-[#fc6204] bg-[#fff6ee]'
                          : unlocked
                          ? 'border-[#888888] bg-white hover:bg-[#f1f8ff]'
                          : 'border-[#cccccc] bg-[#ececec] opacity-65'
                      }`}
                    >
                      <PixelBadgeSprite
                        badgeId={b.id}
                        unlocked={unlocked}
                        size={28}
                        customBadges={customBadges}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('badges')}
                  className="text-[10px] font-bold text-[#fc6204] hover:underline cursor-pointer"
                >
                  View all {allBadgeDefs.length} badges &raquo;
                </button>
              </div>
            </div>
          </section>

          {/* 6. Compact Vouchers & My PIXL Pets Row in Left Column */}
          <div className={`grid grid-cols-1 ${player.rank >= 4 ? 'sm:grid-cols-2' : ''} gap-3`}>
            {/* Staff Voucher Code Box (rank >= 4) */}
            {player.rank >= 4 && (
              <section className="cbb blue" data-testid="voucher-code-box">
                <h2 className="title">Vouchers</h2>
                <div className="p-2.5 space-y-1.5">
                  <div className="grid grid-cols-1 gap-1">
                    {PROMO_VOUCHERS.map((v) => {
                      const claimed =
                        player.redeemedVouchers.includes(v.code) ||
                        (v.code === 'PIXL2026' && player.redeemedVouchers.includes('PIXLHOTEL'));
                      return (
                        <button
                          key={v.code}
                          type="button"
                          disabled={claimed}
                          onClick={() => handleQuickVoucher(v.code)}
                          className={`flex items-center justify-between rounded-[2px] border px-1.5 py-1 text-left text-[9px] ${
                            claimed
                              ? 'border-[#cccccc] bg-[#ececec] text-[#888888] cursor-default'
                              : 'border-[#000000] bg-[#ebffd9] text-[#000000] hover:bg-[#dafdc2] cursor-pointer'
                          }`}
                        >
                          <span className="font-mono-num font-bold">{v.code}</span>
                          <span>{claimed ? '✓' : 'Claim'}</span>
                        </button>
                      );
                    })}
                  </div>

                  <form onSubmit={handleVoucherSubmit} className="space-y-1">
                    <input
                      id="voucher-input"
                      type="text"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="Code..."
                      className="login-field w-full rounded-[2px] uppercase"
                    />
                    <button
                      type="submit"
                      className="habbo-btn-green w-full py-1 text-[10px] font-bold cursor-pointer"
                    >
                      Redeem
                    </button>
                  </form>

                  {voucherFeedback && (
                    <p
                      role="status"
                      className={`rounded-[2px] border p-1 text-[9px] font-bold ${
                        voucherFeedback.ok
                          ? 'border-[#3ba800] bg-[#ebffd9] text-[#14532d]'
                          : 'border-[#000000] bg-[#e2001a] text-white'
                      }`}
                    >
                      {voucherFeedback.text}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* My PIXL Pets (.cbb.default) */}
            <section className="cbb default">
              <h2 className="title">My Pets ({ownedPets.length})</h2>
              <div className="p-2.5 space-y-1.5">
                {ownedPets.length === 0 ? (
                  <div className="text-center space-y-1.5">
                    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#000000] bg-[#fff6ee]">
                      <PixelPetCanvas species="golden_terrier" size={30} />
                    </div>
                    <p className="text-[9px] text-[#555555]">
                      Adopt a Terrier, Kitten, or Dragon in the Catalogue!
                    </p>
                  </div>
                ) : (
                  ownedPets.map((pet) => {
                    const def = getPetDef(pet.species);
                    return (
                      <div key={pet.id} className="rounded-[2px] border border-[#cccccc] p-1.5 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 min-w-0">
                            <PixelPetCanvas species={pet.species} size={24} />
                            <div className="min-w-0">
                              <p className="truncate text-[10px] font-bold">{pet.name}</p>
                              <p className="truncate text-[8px] text-[#555555]">{def.name}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onCarePet?.(pet.id, 'feed')}
                            className="habbo-btn-green px-1.5 py-0.5 text-[9px] font-bold cursor-pointer"
                          >
                            Feed
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-[#555555]">
                          <span>
                            <Utensils className="inline h-2.5 w-2.5 text-[#fc6204]" /> {pet.hunger}%
                          </span>
                          <span>
                            <Heart className="inline h-2.5 w-2.5 text-[#e2001a]" /> {pet.happiness}%
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT COLUMN (#column2 — md:col-span-5):                          */}
        {/* 1. #newspromo  2. Daily Taler  3. Recommended  4. Tags            */}
        {/* 5. Groups      6. PIXL Club & Friends                             */}
        {/* ================================================================= */}
        <div id="column2" className="w-full md:col-span-5 min-w-0 space-y-3.5">
          {/* 1. Rich Full-Frame 2008 News Promo Box (#newspromo / #promo-box) */}
          {featuredArticle && (
            <section id="newspromo" className="cbb orange news-promo" data-testid="me-newspromo-box">
              {/* Full-Frame 150px 2:1 Isometric Pixel-Art Campaign Banner with Semi-Transparent Dark Bottom Strip */}
              <div
                id="topstories"
                className="relative h-[150px] w-full overflow-hidden border-b border-[#b5b5b5] bg-[#1e3a5f]"
              >
                <NewsPromoScene2008 sceneIndex={featuredNewsIdx} />

                {/* Top-right category tag pill & story switcher dots */}
                <div className="relative z-10 flex items-center justify-between px-2.5 pt-2">
                  <span className="rounded-[3px] border border-black/70 bg-black/65 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#fde047]">
                    {featuredArticle.tag} · {featuredArticle.date}
                  </span>
                  <div className="flex items-center gap-1">
                    {news.slice(0, 4).map((art, i) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => setFeaturedNewsIdx(i)}
                        className={`h-2.5 w-2.5 rounded-[2px] border border-black cursor-pointer ${
                          i === featuredNewsIdx % news.length ? 'bg-[#fa7d00]' : 'bg-white/90'
                        }`}
                        aria-label={`Story ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Semi-transparent dark gradient strip inside the bottom of the 150px banner */}
                <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-3 pt-5 pb-2 text-white">
                  <h3 className="truncate text-[12px] font-bold leading-snug text-white drop-shadow-[1px_1px_0_#000000]">
                    {featuredArticle.title}
                  </h3>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="line-clamp-1 flex-1 text-[10px] text-slate-200">
                      {featuredArticle.summary}
                    </p>
                    <button
                      type="button"
                      data-testid="me-news-read-more-btn"
                      onClick={() => {
                        habboAudio.playUiClick();
                        if (onOpenNewsArticle) {
                          onOpenNewsArticle(featuredArticle.id);
                        } else {
                          setOpenArticle(featuredArticle);
                        }
                      }}
                      style={{
                        background:
                          'linear-gradient(180deg, #74c918 0%, #5cb00c 50%, #489604 51%, #3d8202 100%)',
                        textShadow: '1px 1px 0 rgba(0,0,0,0.45)',
                      }}
                      className="shrink-0 rounded-[4px] border border-[#265201] px-2 py-0.5 text-[10px] font-bold text-white shadow-[inset_0_1px_0_#b2f26b] hover:brightness-110 cursor-pointer"
                    >
                      Read more &raquo;
                    </button>
                  </div>
                </div>
              </div>

              {/* Clickable 2008 Headline Tabs (#ffffff active row with orange left indicator vs #f3f3ef inactive rows) */}
              <ul className="widelist divide-y divide-[#d4d4d4] list-none m-0 p-0">
                {news.slice(0, 3).map((article, idx) => {
                  const isActiveRow = idx === featuredNewsIdx % news.length;
                  return (
                    <li
                      key={article.id}
                      style={{
                        backgroundColor: isActiveRow ? '#ffffff' : '#f3f3ef',
                        borderLeft: isActiveRow ? '4px solid #fa7d00' : '4px solid transparent',
                      }}
                      className="px-2.5 py-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          data-testid={`me-news-headline-${article.id}`}
                          onClick={() => {
                            habboAudio.playUiClick();
                            setFeaturedNewsIdx(idx);
                            if (onOpenNewsArticle) {
                              onOpenNewsArticle(article.id);
                            } else {
                              setOpenArticle(article);
                            }
                          }}
                          className="min-w-0 flex-1 text-left cursor-pointer group"
                        >
                          <p
                            className={`truncate text-[11px] font-bold ${
                              isActiveRow
                                ? 'text-[#fa7d00]'
                                : 'text-[#134787] group-hover:text-[#fa7d00] group-hover:underline'
                            }`}
                          >
                            {article.title} &raquo;
                          </p>
                          <span className="text-[9px] text-[#555555]">
                            {article.date} · {article.tag}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            habboAudio.playUiClick();
                            if (onOpenNewsArticle) {
                              onOpenNewsArticle(article.id);
                            } else {
                              setOpenArticle(article);
                            }
                          }}
                          className="shrink-0 text-[9px] font-bold text-[#134787] hover:underline cursor-pointer"
                        >
                          Read &raquo;
                        </button>
                      </div>
                    </li>
                  );
                })}
                <li className="bg-[#f3f3ef] px-3 py-1.5 text-right">
                  <button
                    type="button"
                    data-testid="me-more-news-link"
                    onClick={() => {
                      habboAudio.playUiClick();
                      if (onOpenNewsArticle) {
                        onOpenNewsArticle();
                      } else if (news[0]) {
                        setOpenArticle(news[0]);
                      }
                    }}
                    className="text-[10px] font-bold text-[#fa7d00] hover:underline cursor-pointer"
                  >
                    More news &raquo;
                  </button>
                </li>
              </ul>
            </section>
          )}

          {/* 1B. .cbb.orange (#f66200 header) — "Daily Taler & Quests" (7-Day Streak & 3 Daily Quests) */}
          <section
            id="daily-taler-quests"
            className="cbb orange"
            data-testid="me-daily-taler-quests-box"
          >
            <h2 className="title">Daily Taler &amp; Quests</h2>

            <div className="p-2.5 space-y-2.5">
              {/* 7-Day Daily Check-In Streak (24h Cooldown) */}
              <div className="rounded-[2px] border border-[#cccccc] bg-[#fff9f2] p-2 space-y-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#000000]">
                    <IconCoin />
                    <span>7-Day Check-In Streak</span>
                  </span>
                  <span
                    className="rounded-[2px] border border-[#fc6204] bg-[#fc6204] px-1.5 py-0.5 text-[9px] font-bold text-white"
                    data-testid="daily-streak-badge"
                  >
                    Day {streakStatus.nextDayNumber}/7
                  </span>
                </div>

                {/* 7-Day Pixel Reward Track */}
                <div
                  className="grid grid-cols-7 gap-1"
                  data-testid="daily-streak-track"
                >
                  {DAILY_STREAK_REWARDS.map((r) => {
                    const isCompleted =
                      !streakStatus.canClaim
                        ? r.day <= (player.dailyStreakCount ?? 0)
                        : r.day < streakStatus.nextDayNumber;
                    const isCurrent =
                      streakStatus.canClaim && r.day === streakStatus.nextDayNumber;
                    return (
                      <div
                        key={r.day}
                        title={`Day ${r.day}: ${r.label}`}
                        className={`flex flex-col items-center justify-center rounded-[2px] border px-0.5 py-1 text-center ${
                          isCompleted
                            ? 'border-[#3ba800] bg-[#dafdc2] text-[#14532d]'
                            : isCurrent
                            ? 'border-[#fc6204] bg-[#ffe8b7] text-[#000000] shadow-[inset_0_0_0_1px_#fc6204]'
                            : 'border-[#cccccc] bg-white text-[#555555]'
                        }`}
                      >
                        <span className="text-[8px] font-bold">D{r.day}</span>
                        <span className="text-[8px] font-extrabold leading-tight">
                          {r.day === 7 ? '500c+' : `${r.credits}c`}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[9px] text-[#555555] leading-tight">
                  Day 7 Bonus: <strong>500 Taler + 50 Duckets</strong>! Resets if missed for 48h.
                </p>

                {/* One-tap Beveled Green "Claim Daily Reward »" Button */}
                {streakStatus.canClaim ? (
                  <button
                    type="button"
                    data-testid="claim-daily-streak-btn"
                    onClick={handleClaimStreakClick}
                    className="habbo-btn-green w-full py-1.5 text-[11px] font-bold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <IconCoin />
                    <span>
                      Claim Daily Reward (+{streakStatus.nextReward.label}) &raquo;
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    data-testid="claim-daily-streak-cooldown"
                    className="habbo-btn-silver w-full py-1.5 text-[10px] font-bold text-[#555555] cursor-default flex items-center justify-center gap-1"
                  >
                    <span>
                      ✓ Claimed! Next in {formatCooldownTimer(streakStatus.remainingCooldownMs)}
                    </span>
                  </button>
                )}
              </div>

              {/* 3 Rotating Daily Hotel Quests (+35c each) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#9a3412]">
                    Daily Hotel Quests (+35c each)
                  </span>
                  <span className="text-[9px] font-bold text-[#555555]">
                    {(dailyQuestProgress.claimedQuestIds ?? []).length}/3 Claimed
                  </span>
                </div>

                <div className="divide-y divide-[#cccccc] rounded-[2px] border border-[#cccccc] overflow-hidden">
                  {DAILY_QUEST_DEFS.map((quest, qIdx) => {
                    const stepCount = getDailyQuestStepCount(
                      dailyQuestProgress,
                      quest.id
                    );
                    const completed = isDailyQuestCompleted(
                      dailyQuestProgress,
                      quest.id
                    );
                    const claimed = (
                      dailyQuestProgress.claimedQuestIds ?? []
                    ).includes(quest.id);

                    return (
                      <div
                        key={quest.id}
                        data-testid={`daily-quest-row-${quest.id}`}
                        className={`flex items-center justify-between gap-2 px-2 py-1.5 ${
                          qIdx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-[10px] font-bold text-[#000000]">
                              {quest.title}
                            </p>
                            <span className="rounded-[2px] bg-[#ffe8b7] border border-[#d97706] px-1 py-0.2 text-[8px] font-bold text-[#78350f] shrink-0">
                              +{quest.rewardCredits}c
                            </span>
                          </div>
                          <p className="truncate text-[9px] text-[#555555]">
                            {quest.description}
                          </p>
                        </div>

                        <div className="shrink-0">
                          {claimed ? (
                            <span
                              data-testid={`daily-quest-claimed-${quest.id}`}
                              className="inline-flex items-center gap-0.5 rounded-[2px] border border-[#3ba800] bg-[#dafdc2] px-2 py-0.5 text-[9px] font-bold text-[#14532d]"
                            >
                              ✓ +35c
                            </span>
                          ) : completed ? (
                            <button
                              type="button"
                              data-testid={`claim-daily-quest-${quest.id}`}
                              onClick={() => handleClaimQuestClick(quest.id)}
                              className="habbo-btn-green px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              Claim +35c
                            </button>
                          ) : (
                            <span
                              data-testid={`daily-quest-progress-${quest.id}`}
                              className="inline-block rounded-[2px] border border-[#cccccc] bg-[#ececec] px-2 py-0.5 text-[9px] font-bold text-[#555555]"
                            >
                              {stepCount}/{quest.targetCount}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {dailyFeedback && (
                <p
                  role="status"
                  data-testid="daily-taler-feedback"
                  className={`rounded-[2px] border px-2 py-1 text-[10px] font-bold ${
                    dailyFeedback.ok
                      ? 'border-[#3ba800] bg-[#dafdc2] text-[#14532d]'
                      : 'border-[#000000] bg-[#e2001a] text-white'
                  }`}
                >
                  {dailyFeedback.text}
                </p>
              )}
            </div>
          </section>

          {/* 2. .cbb.blue (#2767a7 header) — "Recommended" Rooms & Communities */}
          <section className="cbb blue" data-testid="me-recommended-box">
            <h2 className="title">Recommended</h2>

            <div className="divide-y divide-[#cccccc]">
              {recommendedRooms.map((room, idx) => {
                const occ = getActiveRoomOccupancy(room, idx + 1);
                return (
                  <div
                    key={room.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 ${
                      idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <RoomOccupancyIcon current={occ} max={room.usersMax || 25} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="truncate text-[11px] font-bold text-[#000000]">
                            {room.name}
                          </p>
                          <RoomTrafficLightPill current={occ} max={room.usersMax || 25} />
                        </div>
                        <p className="truncate text-[9px] text-[#555555]">
                          Owner: <strong>{room.owner}</strong>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid={`recommended-enter-room-${room.id}`}
                      onClick={() => onEnterHotel(room.id)}
                      className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      <IconEnterRoom />
                      <span>Go there &raquo;</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. .cbb.green (#4ab501 header) — "Tags" Box (2 Tabs: My Tags | Others Like...) */}
          <section className="cbb green" data-testid="me-tags-box">
            <h2 className="title">Tags</h2>

            <ul className="box-tabs">
              <li className={tagsBoxTab === 'my_tags' ? 'selected' : ''}>
                <button
                  type="button"
                  onClick={() => setTagsBoxTab('my_tags')}
                >
                  My Tags ({tags.length})
                </button>
              </li>
              <li className={tagsBoxTab === 'others_like' ? 'selected' : ''}>
                <button
                  type="button"
                  onClick={() => setTagsBoxTab('others_like')}
                >
                  Others Like...
                </button>
              </li>
            </ul>

            <div className="p-2.5 space-y-2">
              {tagsBoxTab === 'my_tags' ? (
                <>
                  <div className="flex flex-wrap items-center gap-1">
                    {tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => updateAndSaveTags(removePlayerTag(tags, tag))}
                        title={`Remove tag "${tag}"`}
                        className="inline-flex items-center gap-1 rounded-[2px] border border-[#3ba800] bg-[#ebffd9] px-2 py-0.5 text-[10px] font-bold text-[#14532d] hover:bg-[#fef2f2] hover:text-[#e2001a] cursor-pointer"
                      >
                        <span>{tag}</span>
                        <span className="text-[9px]">[x]</span>
                      </button>
                    ))}
                  </div>

                  {/* Rotating HoloCMS Random Tag Question */}
                  <div className="rounded-[2px] border border-[#cccccc] bg-[#f4f4f0] p-2">
                    <p className="text-[10px] font-bold text-[#333333]">
                      <Tag className="inline h-3 w-3 text-[#4ab501] mr-1" />
                      {HOLOCMS_TAG_QUESTIONS[tagQuestionIdx % HOLOCMS_TAG_QUESTIONS.length]}
                    </p>
                    <form onSubmit={handleAddTag} className="mt-1.5 flex gap-1">
                      <input
                        type="text"
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        maxLength={18}
                        placeholder="Add tag..."
                        className="login-field w-full rounded-[2px]"
                      />
                      <button
                        type="submit"
                        className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        <PixelPlusIcon />
                        <span>Add tag</span>
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  {HOT_HOTEL_TAGS.map((ht) => (
                    <button
                      key={ht.tag}
                      type="button"
                      onClick={() => {
                        habboAudio.playUiClick();
                        updateAndSaveTags(addPlayerTag(tags, ht.tag));
                        setTagsBoxTab('my_tags');
                      }}
                      className="rounded-[2px] border border-[#888888] bg-[#f4f4f0] px-2 py-0.5 text-[10px] font-bold text-[#134787] hover:text-[#fc6204] cursor-pointer"
                    >
                      +{ht.tag} ({ht.count})
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 4. .cbb.blue (#2767a7 header) — "Groups" Box (2 Tabs: My Groups | Hot Groups) */}
          <section className="cbb blue" data-testid="me-groups-box">
            <h2 className="title flex items-center justify-between">
              <span>Groups</span>
              <RedBindersIcon />
            </h2>

            <ul className="box-tabs">
              <li className={groupsBoxTab === 'my_groups' ? 'selected' : ''}>
                <button
                  type="button"
                  onClick={() => setGroupsBoxTab('my_groups')}
                >
                  My Groups ({joinedGroupIds.length})
                </button>
              </li>
              <li className={groupsBoxTab === 'hot_groups' ? 'selected' : ''}>
                <button
                  type="button"
                  onClick={() => setGroupsBoxTab('hot_groups')}
                >
                  Hot Groups
                </button>
              </li>
            </ul>

            <div className="divide-y divide-[#cccccc]">
              {(groupsBoxTab === 'my_groups'
                ? HOTEL_GROUPS.filter((g) => joinedGroupIds.includes(g.id))
                : HOTEL_GROUPS
              ).map((grp, idx) => {
                const isMember = joinedGroupIds.includes(grp.id);
                const isFav = favouriteGroupId === grp.id;
                return (
                  <div
                    key={grp.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 ${
                      idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#b5b5b5] bg-white shadow-xs shrink-0">
                        <GroupPixelCrest24 groupId={grp.id} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 min-w-0">
                          <p className="truncate text-[11px] font-bold text-[#134787]">
                            {grp.name}
                          </p>
                          {isFav && (
                            <span
                              className="rounded-[2px] border border-[#d97706] bg-[#fef08a] px-1 py-0.2 text-[8px] font-bold text-[#78350f] shrink-0"
                              title="Favourite Group"
                            >
                              ★ Fav
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[9px] text-[#555555]">
                          {grp.members + (isMember ? 1 : 0)} members
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title={isFav ? 'Favourite Group' : 'Make favourite'}
                        onClick={() => {
                          habboAudio.playUiClick();
                          setFavouriteGroupId(grp.id);
                          try {
                            localStorage.setItem(`pixl_fav_group_${player.username}`, grp.id);
                          } catch {
                            // ignore storage errors
                          }
                        }}
                        className={`rounded-[3px] border px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                          isFav
                            ? 'border-[#d97706] bg-[#fde047] text-[#78350f]'
                            : 'border-[#b5b5b5] bg-white text-[#6b7280] hover:text-[#d97706]'
                        }`}
                      >
                        ★
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          habboAudio.playUiClick();
                          setJoinedGroupIds((prev) =>
                            prev.includes(grp.id)
                              ? prev.filter((id) => id !== grp.id)
                              : [...prev, grp.id]
                          );
                        }}
                        className={`${
                          isMember ? 'habbo-btn-silver' : 'habbo-btn-blue'
                        } inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold cursor-pointer`}
                      >
                        {!isMember && <PixelPlusIcon />}
                        <span>{isMember ? 'Leave' : 'Join'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEnterHotel(grp.roomId)}
                        className="habbo-btn-green px-2 py-0.5 text-[9px] font-bold cursor-pointer"
                      >
                        HQ
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          {/* 6. PIXL Club & Friends Online Sub-Grid inside Right Column */}
          <aside id="column3" className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            {/* 1. .cbb.hcred (#d64242 header, #FFE8B7 warm cream body) — PIXL Club */}
            <section className="cbb hcred" data-testid="me-pixl-club-box">
              <h2 className="title">PIXL Club</h2>
              <div className="box-content p-2.5 space-y-2 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#000000] bg-white">
                  <PixelBadgeSprite
                    badgeId="badge_hc"
                    unlocked
                    size={30}
                    customBadges={customBadges}
                  />
                </div>
                <p className="text-[11px] font-bold text-[#991b1b]">
                  {player.hcDays} PC Days Left
                </p>
                <p className="text-[9px] leading-snug">
                  Includes 6 split-level PC room models, VIP dances &amp; Club Sofa!
                </p>
                <button
                  type="button"
                  data-testid="me-extend-hc-btn"
                  onClick={() => handleQuickHcPurchase(31, 50)}
                  className="habbo-btn-gold w-full py-1 text-[10px] font-bold cursor-pointer"
                >
                  +31d PC (50c)
                </button>
              </div>
            </section>

            {/* 2. .cbb.green (#4ab501 header) — Friends Online */}
            <section className="cbb green">
              <h2 className="title">
                Friends ({friends.filter((f) => f.online).length}/{friends.length})
              </h2>
              <div className="p-2 space-y-1.5">
                {friends.length === 0 ? (
                  <p className="text-[10px] text-[#555555]">
                    No friends yet. Search PIXLs to add friends!
                  </p>
                ) : (
                  friends.slice(0, 5).map((friend) => (
                    <div
                      key={friend.id}
                      className="flex items-center justify-between gap-1 rounded-[2px] border border-[#cccccc] bg-[#f8fafc] p-1.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onViewMyPage ? onViewMyPage(friend.name) : onInspectPlayer(friend.id)
                        }
                        className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer group"
                      >
                        <PixelHeadCanvas look={friend.look} size={22} />
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-bold group-hover:underline">
                            {friend.name}
                          </p>
                          <span
                            className={`text-[8px] font-bold ${
                              friend.online ? 'text-[#4ab501]' : 'text-[#888888]'
                            }`}
                          >
                            {friend.online ? '● Online' : '○ Offline'}
                          </span>
                        </div>
                      </button>
                      {friend.online && friend.roomId && (
                        <button
                          type="button"
                          onClick={() => onEnterHotel(friend.roomId)}
                          className="habbo-btn-blue inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-bold shrink-0 cursor-pointer"
                        >
                          <IconFollowFriend />
                          <span>Go</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* =================================================================== */}
      {/* FULL-WIDTH 2008 HOLOCMS "INSIDE PIXL HOTEL" 3-COLUMN FEATURE STRIP  */}
      {/* Flush directly above #footer — eliminates empty bottom whitespace   */}
      {/* =================================================================== */}
      <section
        id="inside-pixl-hotel"
        data-testid="me-inside-pixl-strip"
        className="mt-3.5 grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch"
      >
        {/* 1. PIXL Safety & Way — Classic 2008 Frank Pixel Tip Card */}
        <article className="cbb blue flex flex-col">
          <h2 className="title">PIXL Safety &amp; Way</h2>
          <div className="p-2.5 flex flex-1 items-start gap-2.5 bg-white">
            <div className="flex h-16 w-12 shrink-0 items-end justify-center overflow-hidden rounded-[2px] border border-[#000000] bg-gradient-to-b from-[#dbeafe] to-[#bfdbfe] pb-0.5">
              <PixelAvatarCanvas
                look={{
                  skinColor: '#f3c6a5',
                  hairStyle: 'side_part',
                  hairColor: '#5c3a21',
                  expression: 'happy',
                  shirtStyle: 'suit',
                  shirtColor: '#1e3a5f',
                  pantsColor: '#1f2937',
                  shoesColor: '#111827',
                  accessory: 'top_hat',
                }}
                dir={0}
                pose="wave"
                scale={0.72}
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[10px] font-bold text-[#134787]">
                Frank&apos;s 2008 Hotel Tip:
              </p>
              <p className="text-[10px] leading-snug text-[#333333]">
                Never share your password, use <strong>Safe Trading</strong> for Rares, and report issues via the <strong>?</strong> button in-game.
              </p>
            </div>
          </div>
        </article>

        {/* 2. Economy & Free Taler */}
        <article className="cbb orange flex flex-col">
          <h2 className="title">Economy &amp; Free Taler</h2>
          <div className="p-2.5 flex flex-1 flex-col justify-between gap-1.5 bg-white">
            <div className="flex items-start gap-2">
              <div className="mt-0.5 shrink-0">
                <IconCoin />
              </div>
              <p className="text-[10px] leading-snug text-[#333333]">
                Earn free Taler every session with the <strong>15-Min Payday (+50c)</strong>, <strong>Daily Check-In Streak</strong>, and <strong>Redeemable Gold Bars</strong>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              <span className="rounded-[2px] border border-[#d97706] bg-[#fef9c3] px-1.5 py-0.5 text-[9px] font-bold text-[#78350f]">
                Payday +50c
              </span>
              <span className="rounded-[2px] border border-[#3ba800] bg-[#ebffd9] px-1.5 py-0.5 text-[9px] font-bold text-[#14532d]">
                Daily Streak
              </span>
              <span className="rounded-[2px] border border-[#2767a7] bg-[#e0f2fe] px-1.5 py-0.5 text-[9px] font-bold text-[#0c4a6e]">
                Gold Bars
              </span>
            </div>
          </div>
        </article>

        {/* 3. Community & Events */}
        <article className="cbb green flex flex-col">
          <h2 className="title">Community &amp; Events</h2>
          <div className="p-2.5 flex flex-1 flex-col justify-between gap-2 bg-white">
            <p className="text-[10px] leading-snug text-[#333333]">
              Dive into <strong>Lido Pool &amp; Lido Deck</strong>, compete in <strong>Battle Banzai</strong>, mix beats on <strong>Traxmachine</strong>, and join <strong>Custom Groups</strong>.
            </p>
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[9px] font-bold text-[#4ab501]">
                ● Live 2008 Hotel Client
              </span>
              <button
                type="button"
                data-testid="inside-pixl-enter-hotel-btn"
                onClick={() => {
                  habboAudio.playUiClick();
                  onEnterHotel('the_lido');
                }}
                className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
              >
                <IconEnterRoom />
                <span>Enter Hotel &raquo;</span>
              </button>
            </div>
          </div>
        </article>
      </section>

      {/* Fallback News Article Modal if onOpenNewsArticle isn't provided */}
      {openArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
        >
          <div className="client-window w-full max-w-lg overflow-hidden">
            <div className="client-window-bar flex items-center justify-between px-3 py-1.5">
              <span className="text-[11px] font-bold">{openArticle.tag}</span>
              <button
                type="button"
                onClick={() => setOpenArticle(null)}
                aria-label="Close news article"
                className="client-close-btn"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <div className="h-28 w-full border-b border-[#000000] overflow-hidden">
              <NewsPixelBanner article={openArticle} />
            </div>
            <div className="bg-white p-4 text-[#000000]">
              <p className="text-[11px] font-bold text-[#64748b]">{openArticle.date}</p>
              <h2 id="news-modal-title" className="mt-1 text-[16px] font-bold text-[#FF6600]">
                {openArticle.title}
              </h2>
              <div className="mt-2.5 space-y-2.5 text-[11px] leading-relaxed">
                {openArticle.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenArticle(null)}
                  className="habbo-btn-silver px-3.5 py-1 text-[11px] font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenArticle(null);
                    onEnterHotel();
                  }}
                  className="habbo-btn-green px-3.5 py-1 text-[11px] font-bold cursor-pointer"
                >
                  Enter Hotel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BadgeInfoModal
        badgeId={inspectBadgeId}
        unlocked={inspectBadgeId ? player.unlockedBadges.includes(inspectBadgeId) : false}
        equipped={inspectBadgeId ? equippedBadges.includes(inspectBadgeId) : false}
        customBadges={customBadges}
        onEquip={(id) => onEquipBadge?.(id)}
        onClose={() => setInspectBadgeId(null)}
      />
    </div>
  );
}
