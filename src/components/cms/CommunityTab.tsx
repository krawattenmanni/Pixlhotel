import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  Coins,
  Crown,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { RANK_META } from '../../game/accountsDb';
import { HOT_HOTEL_TAGS } from '../../game/clientFeatures';
import { habboAudio } from '../../game/habboAudio';
import type { AppTheme } from '../../game/i18n';
import type {
  CustomBadgeDef,
  LanguageCode,
  LookConfig,
  NewsArticle,
  PlayerProfileRecord,
  PlayerState,
  RareValueItem,
  RoomDef,
  UserAccount,
} from '../../game/types';
import {
  GroupPixelCrest24,
  IconEnterRoom,
  NewsPromoScene2008,
  PixelBrokenHeartIcon,
  PixelHeartIcon,
  PixelPlusIcon,
  PixlHomeIcon,
  RedBindersIcon,
  RoomOccupancyIcon,
  RoomTrafficLightPill,
} from '../PixelCmsIcons';
import {
  FurniPreviewImg,
  PixelAvatarCanvas,
  PixelBadge,
  PixelBadgeSprite,
  PixelFurniCanvas,
  PixelHeadCanvas,
} from '../PixelSpriteCanvas';
import { BadgesPage } from './BadgesPage';

export type CommunitySubView = 'community' | 'news' | 'rares' | 'leaderboard' | 'badges';

export interface CommunityTabProps {
  rareValues: RareValueItem[];
  news: NewsArticle[];
  player: PlayerState;
  accounts?: UserAccount[];
  directory?: PlayerProfileRecord[];
  rooms?: RoomDef[];
  roomOccupancyMap?: Record<string, number>;
  customBadges?: CustomBadgeDef[];
  lang?: LanguageCode;
  theme?: AppTheme;
  initialSubView?: CommunitySubView;
  initialArticleId?: string | null;
  onSelectSubView?: (view: CommunitySubView) => void;
  onEnterRoom?: (roomId: string) => void;
  onViewMyPage?: (username: string) => void;
  onToggleFriend?: (profileId: string) => { action: 'added' | 'removed' };
  onEquipBadge: (badgeId: string) => void;
}

interface DiscussionPost {
  id: string;
  author: string;
  look: LookConfig;
  date: string;
  text: string;
}

interface DiscussionTopic {
  id: string;
  title: string;
  groupName: string;
  groupBadgeId: string;
  author: string;
  lastPostDate: string;
  posts: DiscussionPost[];
}

interface CommunityGroupItem {
  id: string;
  name: string;
  members: number;
  badgeId: string;
  desc: string;
  roomId: string;
}

function makeForumLook(
  skinColor: string,
  hairColor: string,
  shirtColor: string,
  pantsColor: string
): LookConfig {
  return {
    skinColor,
    hairStyle: 'spiky',
    hairColor,
    expression: 'happy',
    shirtStyle: 'hoodie',
    shirtColor,
    pantsColor,
    shoesColor: '#111827',
    accessory: 'none',
  };
}

const INITIAL_DISCUSSIONS: DiscussionTopic[] = [
  {
    id: 'topic-1',
    title: 'Official 2008 Rare Dragon Lamp Value Guide & Trading Rules',
    groupName: 'Dragon Lamp & Rare Traders',
    groupBadgeId: 'badge_dragon',
    author: 'KrawattenManni',
    lastPostDate: '12 mins ago',
    posts: [
      {
        id: 'p-1',
        author: 'KrawattenManni',
        look: makeForumLook('#f5c298', '#451a03', '#dc2626', '#1e293b'),
        date: 'Today, 14:20',
        text: 'Welcome to the official Rare Trading Floor discussion! Fire Dragon Lamps are trading steady at 150c and Thrones at 420c. Always verify prices in the Rare Values tab!',
      },
      {
        id: 'p-2',
        author: 'PixelQueen',
        look: makeForumLook('#fde0c8', '#facc15', '#ec4899', '#1e3a8a'),
        date: 'Today, 14:35',
        text: 'Trading 2 Silver Dragon Lamps + 1 Petal Patch on the Rare Trading Floor right now!',
      },
    ],
  },
  {
    id: 'topic-2',
    title: 'Tonight at 20:00: Lido High-Dive & Pool Party Competition!',
    groupName: 'Lido Pool Lifeguards',
    groupBadgeId: 'badge_lido_diver',
    author: 'DJ_Shockwave',
    lastPostDate: '28 mins ago',
    posts: [
      {
        id: 'p-3',
        author: 'DJ_Shockwave',
        look: makeForumLook('#e0a370', '#111827', '#0284c7', '#334155'),
        date: 'Today, 13:50',
        text: 'Put on your swimwear in the Wardrobe and head to The Lido Deck! Best dive from the high tower wins a rare Lido Diver badge and 200 Credits.',
      },
    ],
  },
  {
    id: 'topic-3',
    title: 'Tips for Decorating Split-Level PIXL Club Penthouse Models (E-L)',
    groupName: 'PIXL Club VIPs',
    groupBadgeId: 'badge_hc',
    author: 'ArchitectLeo',
    lastPostDate: '1 hour ago',
    posts: [
      {
        id: 'p-4',
        author: 'ArchitectLeo',
        look: makeForumLook('#f5c298', '#78350f', '#16a34a', '#1e293b'),
        date: 'Today, 12:10',
        text: 'Model J (Grand Atrium) and Model L (Split-Level Theater) look amazing when you place Imperial Teleporters and Majestic Chairs along the upper z=1 balcony!',
      },
    ],
  },
  {
    id: 'topic-4',
    title: 'Battle Banzai Weekend League — Sign up your 4-PIXL Squad!',
    groupName: 'Battle Banzai Champions',
    groupBadgeId: 'badge_gamer',
    author: 'BanzaiPro',
    lastPostDate: '2 hours ago',
    posts: [
      {
        id: 'p-5',
        author: 'BanzaiPro',
        look: makeForumLook('#f5c298', '#1e3a8a', '#7c3aed', '#0f172a'),
        date: 'Today, 11:00',
        text: 'Lock tiles 3 times to score points in the Battle Banzai Arena! Reply below with your squad name.',
      },
    ],
  },
  {
    id: 'topic-5',
    title: 'Welcome New PIXLs! Ask your questions about rooms & badges here',
    groupName: 'PIXL Welcome Committee',
    groupBadgeId: 'badge_welcome',
    author: 'Frank',
    lastPostDate: '3 hours ago',
    posts: [
      {
        id: 'p-6',
        author: 'Frank',
        look: makeForumLook('#f5c298', '#451a03', '#b91c1c', '#111827'),
        date: 'Today, 09:45',
        text: 'Hello PIXLs! Use the Navigator inside the client to visit all 13 public rooms or build your own private room with 12 floorplan models.',
      },
    ],
  },
  {
    id: 'topic-6',
    title: 'Show off your My Page Sticker & Guestbook Layouts!',
    groupName: 'PIXL Home Designers',
    groupBadgeId: 'badge_artist',
    author: 'RetroVibe',
    lastPostDate: '5 hours ago',
    posts: [
      {
        id: 'p-7',
        author: 'RetroVibe',
        look: makeForumLook('#fde0c8', '#b91c1c', '#f59e0b', '#1e293b'),
        date: 'Yesterday',
        text: 'Add me as a friend in-game or via Random PIXLs to visit my PIXL Home and sign my Guestbook!',
      },
    ],
  },
  {
    id: 'topic-7',
    title: 'Late Night Tea & Trivia at the Oriental Tearoom Koi Pond',
    groupName: 'Oriental Tea & Zen Society',
    groupBadgeId: 'badge_vip',
    author: 'ZenMaster',
    lastPostDate: 'Yesterday',
    posts: [
      {
        id: 'p-8',
        author: 'ZenMaster',
        look: makeForumLook('#f5c298', '#111827', '#15803d', '#1f2937'),
        date: 'Yesterday',
        text: 'Come relax by the indoor koi pond and cherry blossom bonsai trees.',
      },
    ],
  },
];

const HOT_COMMUNITY_GROUPS: CommunityGroupItem[] = [
  {
    id: 'grp_pc_vips',
    name: 'PIXL Club VIPs',
    members: 148,
    badgeId: 'badge_hc',
    desc: 'Official club for PIXL Club VIP members & multi-floor penthouse builders.',
    roomId: 'rooftop_rumble',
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
    id: 'grp_lido_lifeguards',
    name: 'Lido Pool Lifeguards',
    members: 94,
    badgeId: 'badge_lido_diver',
    desc: 'Keeping the Lido Swimming Pool & high diving board safe since 2008!',
    roomId: 'the_lido',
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

function NewsBannerGraphic({ article }: { article: NewsArticle }) {
  const isBanzai =
    article.id.includes('banzai') || article.tag.toLowerCase().includes('game');
  const isRare =
    article.id.includes('rare') ||
    article.title.toLowerCase().includes('dragon') ||
    article.tag.toLowerCase().includes('catalogue');

  return (
    <div
      className={`relative h-28 w-full overflow-hidden flex items-center justify-between px-4 py-3 ${
        isBanzai
          ? 'bg-gradient-to-r from-[#1e1b4b] via-[#311042] to-[#0f172a]'
          : isRare
          ? 'bg-gradient-to-r from-[#451a03] via-[#7c2d12] to-[#1c1917]'
          : 'bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7]'
      }`}
    >
      <div className="relative z-10 max-w-[65%]">
        <span className="inline-block rounded-[2px] border border-black bg-[#fc6204] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
          {article.tag}
        </span>
        <p className="mt-1 font-pixel text-xs font-bold text-white drop-shadow-[0_1px_0_#000000] line-clamp-2">
          {article.title}
        </p>
      </div>
      <div className="relative z-10 flex items-center gap-1.5">
        {isBanzai ? (
          <>
            <PixelFurniCanvas furniId="banzai_pyramid" size={52} />
            <PixelFurniCanvas furniId="score_counter" size={52} />
          </>
        ) : isRare ? (
          <>
            <PixelFurniCanvas furniId="fire_dragon" state={1} size={56} />
            <PixelFurniCanvas furniId="throne" size={52} />
          </>
        ) : (
          <>
            <PixelFurniCanvas furniId="lido_parasol" size={52} />
            <PixelFurniCanvas furniId="palm_tree" size={52} />
          </>
        )}
      </div>
    </div>
  );
}

export function CommunityTab({
  rareValues,
  news,
  player,
  accounts = [],
  directory = [],
  rooms = [],
  roomOccupancyMap = {},
  customBadges = [],
  initialSubView = 'community',
  initialArticleId = null,
  onSelectSubView,
  onEnterRoom,
  onViewMyPage,
  onToggleFriend,
  onEquipBadge,
}: CommunityTabProps) {
  const [subView, setSubView] = useState<CommunitySubView>(initialSubView);

  // Sync when parent changes initialSubView or initialArticleId (e.g. from #navi2 or MeDashboard)
  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  // PART 1 (community.php) state:
  // 1. Rooms box (.cbb.green)
  const [roomsTab, setRoomsTab] = useState<'recommended' | 'top_rated'>('recommended');
  const [showMoreRooms, setShowMoreRooms] = useState(false);

  // 2. Groups box (.cbb.blue)
  const [groupsTab, setGroupsTab] = useState<'recent_topics' | 'hot_groups'>('recent_topics');
  const [discussions, setDiscussions] = useState<DiscussionTopic[]>(INITIAL_DISCUSSIONS);
  const [showMoreDiscussions, setShowMoreDiscussions] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>([
    'grp_pc_vips',
    'grp_lido_lifeguards',
  ]);

  // 3. Random PIXLs plaza (.cbb.activehomes)
  const [selectedPlazaPixlId, setSelectedPlazaPixlId] = useState<string | null>(null);

  // 4. Right Column: News promo & Tags search
  const [featuredStoryIdx, setFeaturedStoryIdx] = useState(0);
  const [tagSearchQuery, setTagSearchQuery] = useState('');
  const [activeFilterTag, setActiveFilterTag] = useState<string | null>(null);

  // PART 2 (news.php) state:
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    initialArticleId || news[0]?.id || 'news-1'
  );
  const [showNewsArchive, setShowNewsArchive] = useState(false);
  const [archiveCategoryFilter, setArchiveCategoryFilter] = useState<string | null>(null);

  useEffect(() => {
    if (initialArticleId) {
      setSelectedArticleId(initialArticleId);
      setShowNewsArchive(false);
    }
  }, [initialArticleId]);

  const switchSubView = (next: CommunitySubView) => {
    habboAudio.playUiClick();
    setSubView(next);
    onSelectSubView?.(next);
  };

  // Rooms sorted for Recommended vs Top Rated
  const recommendedRoomsList = useMemo(() => {
    return [...rooms].sort(
      (a, b) => (roomOccupancyMap[b.id] ?? 0) - (roomOccupancyMap[a.id] ?? 0)
    );
  }, [roomOccupancyMap, rooms]);

  const topRatedRoomsList = useMemo(() => {
    return [...rooms].sort((a, b) => {
      const scoreA = (a.baseOccupancy ?? 4) * 14 + (roomOccupancyMap[a.id] ?? 0) * 8 + 32;
      const scoreB = (b.baseOccupancy ?? 4) * 14 + (roomOccupancyMap[b.id] ?? 0) * 8 + 32;
      return scoreB - scoreA;
    });
  }, [roomOccupancyMap, rooms]);

  const displayedRooms = useMemo(() => {
    const list = roomsTab === 'recommended' ? recommendedRoomsList : topRatedRoomsList;
    return showMoreRooms ? list.slice(0, 10) : list.slice(0, 4);
  }, [recommendedRoomsList, roomsTab, showMoreRooms, topRatedRoomsList]);

  // Plaza Avatars (up to 18 registered PIXLs)
  const plazaPixls = useMemo(() => {
    const list: Array<{
      id: string;
      name: string;
      motto: string;
      look: PlayerState['look'];
      online: boolean;
      createdDate: string;
    }> = [];

    const seen = new Set<string>();
    for (const acc of accounts) {
      if (acc.banned) continue;
      const key = acc.username.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        id: acc.id,
        name: acc.username,
        motto: acc.playerState.motto || 'Welcome to PIXL Hotel!',
        look: acc.playerState.look,
        online:
          acc.username.toLowerCase() === player.username.toLowerCase() ||
          directory.some(
            (d) => d.name.toLowerCase() === acc.username.toLowerCase() && d.online
          ),
        createdDate: acc.createdAt
          ? new Date(acc.createdAt).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '14 Aug 2008',
      });
      if (list.length >= 18) break;
    }

    for (const dir of directory) {
      if (list.length >= 18) break;
      const key = dir.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        id: dir.id,
        name: dir.name,
        motto: dir.motto || 'Hanging out at the Lido!',
        look: dir.look,
        online: dir.online,
        createdDate: '21 Sep 2008',
      });
    }

    return list.slice(0, 18);
  }, [accounts, directory, player.username]);

  const selectedPlazaPixl = useMemo(() => {
    if (!selectedPlazaPixlId) return plazaPixls[0] ?? null;
    return plazaPixls.find((p) => p.id === selectedPlazaPixlId) ?? plazaPixls[0] ?? null;
  }, [plazaPixls, selectedPlazaPixlId]);

  // Tag search matches
  const tagSearchResults = useMemo(() => {
    const q = (activeFilterTag || tagSearchQuery).trim().replace(/^#/, '').toLowerCase();
    if (!q) return null;
    const matchedRooms = rooms
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      )
      .slice(0, 4);
    const matchedPixls = plazaPixls
      .filter(
        (p) => p.name.toLowerCase().includes(q) || p.motto.toLowerCase().includes(q)
      )
      .slice(0, 5);
    return { tag: q, matchedRooms, matchedPixls };
  }, [activeFilterTag, plazaPixls, rooms, tagSearchQuery]);

  // Hall of Fame leaderboards
  const richestCitizens = useMemo(
    () =>
      [...accounts]
        .filter((a) => !a.banned)
        .sort((a, b) => b.playerState.credits - a.playerState.credits)
        .slice(0, 8),
    [accounts]
  );

  const topBadgeCollectors = useMemo(
    () =>
      [...accounts]
        .filter((a) => !a.banned)
        .sort(
          (a, b) =>
            b.playerState.unlockedBadges.length - a.playerState.unlockedBadges.length ||
            b.playerState.duckets - a.playerState.duckets
        )
        .slice(0, 8),
    [accounts]
  );

  const activeTopic = discussions.find((d) => d.id === activeTopicId) ?? null;
  const featuredArticle = news[featuredStoryIdx % Math.max(1, news.length)] ?? news[0];
  const currentNewsArticle =
    news.find((n) => n.id === selectedArticleId) ?? news[0] ?? null;

  // Player Comments for News Articles (persisted in localStorage per article ID)
  interface NewsCommentItem {
    id: string;
    author: string;
    look: LookConfig;
    date: string;
    text: string;
  }

  const NEWS_COMMENTS_STORAGE_KEY = 'pixl_news_comments_v1';
  const [newsCommentsMap, setNewsCommentsMap] = useState<Record<string, NewsCommentItem[]>>(() => {
    try {
      const raw = localStorage.getItem(NEWS_COMMENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });
  const [newsCommentDraft, setNewsCommentDraft] = useState('');

  const getArticleComments = (articleId: string): NewsCommentItem[] => {
    if (newsCommentsMap[articleId] && newsCommentsMap[articleId].length > 0) {
      return newsCommentsMap[articleId];
    }
    return [
      {
        id: `seed-${articleId}-1`,
        author: 'LidoDiver',
        look: {
          skinColor: '#f3c6a5',
          hairStyle: 'spiky',
          hairColor: '#d97706',
          expression: 'cool',
          shirtStyle: 'tee',
          shirtColor: '#0284c7',
          pantsColor: '#1e293b',
          shoesColor: '#0f172a',
          accessory: 'sunglasses',
        },
        date: '2 hours ago',
        text: 'Awesome update! Already jumped into The Lido rooftop pool with the crew!',
      },
      {
        id: `seed-${articleId}-2`,
        author: 'DragonDealer',
        look: {
          skinColor: '#e8b48a',
          hairStyle: 'bob',
          hairColor: '#232024',
          expression: 'happy',
          shirtStyle: 'hoodie',
          shirtColor: '#b91c1c',
          pantsColor: '#1f2937',
          shoesColor: '#111827',
          accessory: 'crown',
        },
        date: '45 mins ago',
        text: 'Checking the Rare Values chart right now — Dragon Lamps are climbing fast!',
      },
    ];
  };

  const handlePostNewsComment = (e: FormEvent) => {
    e.preventDefault();
    if (!currentNewsArticle || !newsCommentDraft.trim()) return;
    habboAudio.playChatPop();
    const articleId = currentNewsArticle.id;
    const existing = getArticleComments(articleId);
    const created: NewsCommentItem = {
      id: `cmt-${Date.now()}`,
      author: player.username,
      look: player.look,
      date: 'Just now',
      text: newsCommentDraft.trim().slice(0, 260),
    };
    const nextMap = {
      ...newsCommentsMap,
      [articleId]: [created, ...existing],
    };
    setNewsCommentsMap(nextMap);
    try {
      localStorage.setItem(NEWS_COMMENTS_STORAGE_KEY, JSON.stringify(nextMap));
    } catch {
      // ignore storage errors
    }
    setNewsCommentDraft('');
  };

  const handleReplyDiscussion = (e: FormEvent) => {
    e.preventDefault();
    if (!activeTopic || !replyDraft.trim()) return;
    habboAudio.playChatPop();
    const newPost: DiscussionPost = {
      id: `post-${Date.now()}`,
      author: player.username,
      look: player.look,
      date: 'Just now',
      text: replyDraft.trim(),
    };
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === activeTopic.id
          ? {
              ...d,
              lastPostDate: 'Just now',
              posts: [...d.posts, newPost],
            }
          : d
      )
    );
    setReplyDraft('');
  };

  const handleTagSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    habboAudio.playUiClick();
    if (tagSearchQuery.trim()) {
      setActiveFilterTag(tagSearchQuery.trim());
    }
  };

  return (
    <div id="community-page" className="w-full max-w-full overflow-x-hidden space-y-3.5">
      {/* Sub-navigation bar inside Community Page */}
      <div className="cbb notitle flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white px-2.5 py-2">
        <div className="flex overflow-x-auto no-scrollbar items-center gap-1.5">
          <button
            type="button"
            data-testid="community-subtab-overview"
            onClick={() => switchSubView('community')}
            className={`shrink-0 whitespace-nowrap rounded-[2px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              subView === 'community'
                ? 'border-[#000000] bg-[#2767a7] text-white'
                : 'border-[#888888] bg-[#f4f4f0] text-[#000000] hover:bg-[#e8e8e8]'
            }`}
          >
            Community Plaza (2008)
          </button>
          <button
            type="button"
            data-testid="community-subtab-news"
            onClick={() => switchSubView('news')}
            className={`shrink-0 whitespace-nowrap rounded-[2px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              subView === 'news'
                ? 'border-[#000000] bg-[#fc6204] text-white'
                : 'border-[#888888] bg-[#f4f4f0] text-[#000000] hover:bg-[#e8e8e8]'
            }`}
          >
            PIXL News ({news.length})
          </button>
          <button
            type="button"
            data-testid="community-subtab-rares"
            onClick={() => switchSubView('rares')}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              subView === 'rares'
                ? 'border-[#000000] bg-[#4ab501] text-white'
                : 'border-[#888888] bg-[#f4f4f0] text-[#000000] hover:bg-[#e8e8e8]'
            }`}
          >
            <TrendingUp className="h-3 w-3" />
            Rare Values
          </button>
          <button
            type="button"
            data-testid="community-hall-of-fame-btn"
            onClick={() => switchSubView('leaderboard')}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              subView === 'leaderboard'
                ? 'border-[#000000] bg-[#c73c3c] text-white'
                : 'border-[#888888] bg-[#f4f4f0] text-[#000000] hover:bg-[#e8e8e8]'
            }`}
          >
            <Trophy className="h-3 w-3" />
            PIXL Hall of Fame
          </button>
          <button
            type="button"
            data-testid="community-subtab-badges"
            onClick={() => switchSubView('badges')}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
              subView === 'badges'
                ? 'border-[#000000] bg-[#365672] text-white'
                : 'border-[#888888] bg-[#f4f4f0] text-[#000000] hover:bg-[#e8e8e8]'
            }`}
          >
            <Award className="h-3 w-3" />
            Badges ({player.unlockedBadges.length})
          </button>
        </div>

        <span className="hidden lg:inline text-[10px] font-bold text-[#555555] shrink-0">
          PIXL Community · Rooms, Groups, Random PIXLs &amp; News Archive
        </span>
      </div>

      {/* ===================================================================== */}
      {/* PART 1: EXACT 2008 HOLOCMS community.php 2-COLUMN ARCHITECTURE        */}
      {/* #column1 (w-full md:w-[460px]) + #column2 (w-full md:w-[310px]/1fr)   */}
      {/* ===================================================================== */}
      {subView === 'community' && (
        <div
          id="community-columns"
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
        >
          {/* LEFT COLUMN (#column1 — md:col-span-7): 1. Rooms (.cbb.green) 2. Groups (.cbb.blue) 3. Random PIXLs (.cbb.activehomes) */}
          <div id="column1" className="w-full md:col-span-7 min-w-0 space-y-3.5">
            {/* 1. .cbb.green — "Rooms" Box (Recommended Rooms | Top Rated) */}
            <section className="cbb green" data-testid="community-rooms-box">
              <h2 className="title">Rooms</h2>

              <ul className="box-tabs">
                <li className={roomsTab === 'recommended' ? 'selected' : ''}>
                  <button
                    type="button"
                    data-testid="community-rooms-tab-recommended"
                    onClick={() => setRoomsTab('recommended')}
                  >
                    Recommended Rooms
                  </button>
                </li>
                <li className={roomsTab === 'top_rated' ? 'selected' : ''}>
                  <button
                    type="button"
                    data-testid="community-rooms-tab-toprated"
                    onClick={() => setRoomsTab('top_rated')}
                  >
                    Top Rated
                  </button>
                </li>
              </ul>

              <div className="divide-y divide-[#cccccc]">
                {displayedRooms.map((room, idx) => {
                  const occ = roomOccupancyMap[room.id] ?? 0;
                  const votes = (room.baseOccupancy ?? 4) * 14 + occ * 5 + 32;
                  return (
                    <div
                      key={room.id}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2 ${
                        idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <RoomOccupancyIcon current={occ} max={room.usersMax || 25} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="room-name truncate text-[11px] font-bold text-[#000000]">
                              {room.name}
                            </p>
                            <RoomTrafficLightPill current={occ} max={room.usersMax || 25} />
                          </div>
                          <p className="room-description truncate text-[10px] text-[#555555]">
                            {room.description}
                          </p>
                          <p className="text-[9px] text-[#555555]">
                            Owner: <strong>{room.owner}</strong>
                            {roomsTab === 'top_rated' && (
                              <span className="ml-2 font-bold text-[#3ba800]">
                                ★ {votes} votes
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`community-enter-room-${room.id}`}
                        onClick={() => onEnterRoom?.(room.id)}
                        className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        <IconEnterRoom />
                        <span>Go there &raquo;</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {rooms.length > 4 && (
                <div className="border-t border-[#cccccc] bg-[#f4f4f0] px-3 py-1.5 text-right">
                  <button
                    type="button"
                    id="room-toggle-more-data"
                    data-testid="room-toggle-more-data"
                    onClick={() => {
                      habboAudio.playUiClick();
                      setShowMoreRooms((v) => !v);
                    }}
                    className="text-[10px] font-bold text-[#fc6204] hover:underline cursor-pointer"
                  >
                    {showMoreRooms ? 'Show fewer rooms «' : 'Show more rooms »'}
                  </button>
                </div>
              )}
            </section>

            {/* 2. .cbb.blue — "Groups" Box (Recent topics | Hot Groups) */}
            <section className="cbb blue" data-testid="community-groups-box">
              <h2 className="title flex items-center justify-between">
                <span>Groups</span>
                <RedBindersIcon />
              </h2>

              <ul className="box-tabs">
                <li className={groupsTab === 'recent_topics' ? 'selected' : ''}>
                  <button
                    type="button"
                    data-testid="community-groups-tab-topics"
                    onClick={() => {
                      setGroupsTab('recent_topics');
                      setActiveTopicId(null);
                    }}
                  >
                    Recent topics
                  </button>
                </li>
                <li className={groupsTab === 'hot_groups' ? 'selected' : ''}>
                  <button
                    type="button"
                    data-testid="community-groups-tab-hot"
                    onClick={() => setGroupsTab('hot_groups')}
                  >
                    Hot Groups
                  </button>
                </li>
              </ul>

              {groupsTab === 'recent_topics' ? (
                activeTopic ? (
                  <div className="p-3 space-y-2.5 bg-white">
                    <div className="flex items-center justify-between gap-2 border-b border-[#cccccc] pb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <PixelBadgeSprite
                          badgeId={activeTopic.groupBadgeId}
                          unlocked
                          size={26}
                          customBadges={customBadges}
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-[12px] font-bold text-[#134787]">
                            {activeTopic.title}
                          </h3>
                          <p className="text-[10px] text-[#555555]">
                            Group: <strong>{activeTopic.groupName}</strong> ·{' '}
                            {activeTopic.posts.length} posts
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTopicId(null)}
                        className="habbo-btn-silver px-2 py-0.5 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        &laquo; All Topics
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {activeTopic.posts.map((post, i) => (
                        <div
                          key={post.id}
                          className={`rounded-[2px] border border-[#cccccc] p-2 ${
                            i % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className="inline-flex items-center gap-1.5 text-[#134787]">
                              <PixelHeadCanvas look={post.look} size={20} />
                              <span>{post.author}</span>
                            </span>
                            <span className="text-[9px] text-[#666666]">{post.date}</span>
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-[#000000]">
                            {post.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleReplyDiscussion} className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder="Write a reply to this group thread..."
                        className="login-field flex-1 rounded-[2px]"
                      />
                      <button
                        type="submit"
                        className="habbo-btn-green inline-flex items-center gap-1 px-3 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
                      >
                        <Send className="h-3 w-3" /> Post Reply
                      </button>
                    </form>
                  </div>
                ) : (
                  <>
                    <ul className="active-discussions-toplist divide-y divide-[#cccccc] list-none m-0 p-0">
                      {(showMoreDiscussions
                        ? discussions
                        : discussions.slice(0, 5)
                      ).map((topic, idx) => (
                        <li
                          key={topic.id}
                          className={`px-3 py-2 ${
                            idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              habboAudio.playUiClick();
                              setActiveTopicId(topic.id);
                            }}
                            className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <MessageSquare className="post-icon h-3.5 w-3.5 text-[#2767a7] shrink-0" />
                              <div className="min-w-0">
                                <p className="truncate text-[11px] font-bold text-[#134787] group-hover:text-[#fc6204] group-hover:underline">
                                  {topic.title}{' '}
                                  <span className="text-[10px] font-normal text-[#555555]">
                                    (1 {Math.max(2, topic.posts.length)})
                                  </span>
                                </p>
                                <p className="truncate text-[9px] text-[#555555]">
                                  in <strong>{topic.groupName}</strong> · Last post by{' '}
                                  {topic.posts[topic.posts.length - 1]?.author ?? topic.author} (
                                  {topic.lastPostDate})
                                </p>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold text-[#fc6204] shrink-0">
                              Read &raquo;
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-[#cccccc] bg-[#f4f4f0] px-3 py-1.5 text-right">
                      <button
                        type="button"
                        data-testid="discussions-toggle-more"
                        onClick={() => {
                          habboAudio.playUiClick();
                          setShowMoreDiscussions((v) => !v);
                        }}
                        className="text-[10px] font-bold text-[#fc6204] hover:underline cursor-pointer"
                      >
                        {showMoreDiscussions
                          ? 'Show fewer discussions «'
                          : 'Show more discussions »'}
                      </button>
                    </div>
                  </>
                )
              ) : (
                <div className="divide-y divide-[#cccccc]">
                  {HOT_COMMUNITY_GROUPS.map((grp, idx) => {
                    const isMember = joinedGroupIds.includes(grp.id);
                    return (
                      <div
                        key={grp.id}
                        className={`flex items-center justify-between gap-2.5 px-3 py-2 ${
                          idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#b5b5b5] bg-white shadow-xs shrink-0">
                            <GroupPixelCrest24 groupId={grp.id} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-bold text-[#134787]">
                              {grp.name}
                            </p>
                            <p className="truncate text-[10px] text-[#555555]">{grp.desc}</p>
                            <p className="text-[9px] font-bold text-[#666666]">
                              {grp.members + (isMember ? 1 : 0)} members
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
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
                            } inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold cursor-pointer`}
                          >
                            {isMember ? <PixelBrokenHeartIcon /> : <PixelPlusIcon />}
                            <span>{isMember ? 'Leave' : 'Join'}</span>
                          </button>
                          {onEnterRoom && (
                            <button
                              type="button"
                              onClick={() => onEnterRoom(grp.roomId)}
                              className="habbo-btn-green inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                            >
                              <IconEnterRoom />
                              <span>HQ</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 3. .cbb.activehomes (#51a5d5 header, #99cadb striped plaza) — "Random PIXLs - Click Us!" */}
            <section
              className="cbb activehomes overflow-hidden"
              data-testid="community-random-pixls-box"
            >
              <h2 className="title">Random PIXLs - Click Us!</h2>

              <div
                id="homes-habblet-list-container"
                className="relative min-h-[230px] w-full max-w-full overflow-hidden p-2.5 sm:p-3 flex flex-col justify-between"
              >
                {/* Isometric Staggered Avatar Plaza Stage (3 cols on phone, 6 cols on desktop) */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-x-1 gap-y-2 place-items-center py-1">
                  {plazaPixls.map((pixl, idx) => {
                    const isSelected = selectedPlazaPixl?.id === pixl.id;
                    const rowOffset = Math.floor(idx / 6) % 2 === 1 ? 'sm:translate-x-2' : '';
                    return (
                      <button
                        key={pixl.id}
                        type="button"
                        data-testid={`random-pixl-avatar-${pixl.name}`}
                        onClick={() => {
                          habboAudio.playUiClick();
                          setSelectedPlazaPixlId(pixl.id);
                        }}
                        onMouseEnter={() => setSelectedPlazaPixlId(pixl.id)}
                        title={`${pixl.name} — Click to inspect`}
                        className={`group relative flex flex-col items-center justify-end rounded-[3px] p-1 transition-transform cursor-pointer ${rowOffset} ${
                          isSelected
                            ? 'bg-white/45 ring-2 ring-[#000000]'
                            : 'hover:bg-white/25'
                        }`}
                      >
                        <PixelAvatarCanvas
                          look={pixl.look}
                          pose={isSelected ? 'wave' : 'stand'}
                          scale={1.05}
                        />
                        <span className="mt-0.5 max-w-[66px] truncate rounded-[2px] bg-[#000000]/75 px-1 text-[9px] font-bold text-white">
                          {pixl.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 2008 .bubbletip Popup Card for Clicked / Hovered Avatar (clamped inside mobile screen edges) */}
                {selectedPlazaPixl && (
                  <div
                    className="bubbletip mt-2 w-full max-w-full overflow-hidden rounded-[3px] border border-[#000000] bg-white p-2.5 text-[#000000] shadow-[0_2px_0_rgba(0,0,0,0.3)]"
                    data-testid="random-pixl-bubbletip"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="rounded-[2px] border border-[#000000] bg-[#bce0ee] p-1 shrink-0">
                          <PixelHeadCanvas look={selectedPlazaPixl.look} size={30} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12px] font-bold text-[#134787] truncate">
                              {selectedPlazaPixl.name}
                            </span>
                            <span
                              className={`inline-block h-2.5 w-2.5 rounded-full border border-black shrink-0 ${
                                selectedPlazaPixl.online ? 'bg-[#4ab501]' : 'bg-[#888888]'
                              }`}
                              title={selectedPlazaPixl.online ? 'Online now' : 'Offline'}
                            />
                            <span className="text-[9px] font-bold text-[#555555] shrink-0">
                              {selectedPlazaPixl.online ? 'Online' : 'Offline'}
                            </span>
                          </div>
                          <p className="text-[10px] text-[#555555]">
                            PIXL created on: <strong>{selectedPlazaPixl.createdDate}</strong>
                          </p>
                          <p className="truncate text-[10px] italic text-[#333333]">
                            &ldquo;{selectedPlazaPixl.motto}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Friends-Only My Page Rule: Visit My Page if friend/self, otherwise Add Friend */}
                      <div className="shrink-0">
                        {player.friendIds.includes(selectedPlazaPixl.id) ||
                        selectedPlazaPixl.name.toLowerCase() ===
                          player.username.toLowerCase() ? (
                          <button
                            type="button"
                            data-testid="plaza-visit-mypage-btn"
                            onClick={() => onViewMyPage?.(selectedPlazaPixl.name)}
                            className="habbo-btn-blue inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                          >
                            <PixlHomeIcon />
                            <span>Visit My Page</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-testid="plaza-add-friend-btn"
                            onClick={() => {
                              habboAudio.playUiClick();
                              onToggleFriend?.(selectedPlazaPixl.id);
                            }}
                            className="habbo-btn-green inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                          >
                            <PixelHeartIcon />
                            <span>Add Friend</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (#column2 — md:col-span-5): 1. #newspromo 2. .cbb.green "Tags" */}
          <div id="column2" className="w-full md:col-span-5 min-w-0 space-y-3.5">
            {/* 1. Rich Full-Frame 2008 News Promo Box (#newspromo) */}
            {featuredArticle && (
              <section
                id="newspromo"
                className="cbb orange news-promo"
                data-testid="community-newspromo"
              >
                <div
                  id="topstories"
                  className="relative h-[150px] w-full overflow-hidden border-b border-[#b5b5b5] bg-[#1e3a5f]"
                >
                  <NewsPromoScene2008 sceneIndex={featuredStoryIdx} />

                  <div className="relative z-10 flex items-center justify-between px-2.5 pt-2">
                    <span className="rounded-[3px] border border-black/70 bg-black/65 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#fde047]">
                      {featuredArticle.tag} · {featuredArticle.date}
                    </span>
                    <div className="flex items-center gap-1">
                      {news.slice(0, 4).map((art, i) => (
                        <button
                          key={art.id}
                          type="button"
                          onClick={() => setFeaturedStoryIdx(i)}
                          className={`h-2.5 w-2.5 rounded-[2px] border border-black cursor-pointer ${
                            i === featuredStoryIdx % news.length
                              ? 'bg-[#fa7d00]'
                              : 'bg-white/90'
                          }`}
                          aria-label={`Featured story ${i + 1}`}
                        />
                      ))}
                    </div>
                  </div>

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
                        onClick={() => {
                          setSelectedArticleId(featuredArticle.id);
                          setShowNewsArchive(false);
                          switchSubView('news');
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

                <ul className="widelist divide-y divide-[#d4d4d4] list-none m-0 p-0">
                  {news.slice(0, 4).map((art, idx) => {
                    const isActiveRow = idx === featuredStoryIdx % news.length;
                    return (
                      <li
                        key={art.id}
                        style={{
                          backgroundColor: isActiveRow ? '#ffffff' : '#f3f3ef',
                          borderLeft: isActiveRow ? '4px solid #fa7d00' : '4px solid transparent',
                        }}
                        className="px-2.5 py-1.5 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setFeaturedStoryIdx(idx);
                            setSelectedArticleId(art.id);
                            setShowNewsArchive(false);
                            switchSubView('news');
                          }}
                          className="w-full text-left cursor-pointer group"
                        >
                          <p
                            className={`truncate text-[11px] font-bold ${
                              isActiveRow
                                ? 'text-[#fa7d00]'
                                : 'text-[#134787] group-hover:text-[#fa7d00] group-hover:underline'
                            }`}
                          >
                            {art.title} &raquo;
                          </p>
                          <span className="text-[9px] text-[#555555]">
                            {art.date} · {art.tag}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  <li className="bg-[#f3f3ef] px-3 py-1.5 text-right">
                    <button
                      type="button"
                      data-testid="community-more-news-btn"
                      onClick={() => switchSubView('news')}
                      className="text-[10px] font-bold text-[#fa7d00] hover:underline cursor-pointer"
                    >
                      More news &raquo;
                    </button>
                  </li>
                </ul>
              </section>
            )}

            {/* 2. .cbb.green — "Tags" Cloud & Search Form */}
            <section className="cbb green" data-testid="community-tags-box">
              <h2 className="title">Tags</h2>

              <div className="p-3 space-y-2.5">
                <ul className="tag-list flex flex-wrap items-center gap-1.5 list-none m-0 p-0">
                  {HOT_HOTEL_TAGS.map((item) => {
                    const isSelected = activeFilterTag === item.tag;
                    const fontSize =
                      item.count > 90
                        ? 'text-[14px]'
                        : item.count > 65
                        ? 'text-[12px]'
                        : 'text-[10px]';
                    return (
                      <li key={item.tag}>
                        <button
                          type="button"
                          onClick={() => {
                            habboAudio.playUiClick();
                            setActiveFilterTag(isSelected ? null : item.tag);
                            setTagSearchQuery(isSelected ? '' : item.tag);
                          }}
                          className={`rounded-[2px] px-1.5 py-0.5 font-bold cursor-pointer ${fontSize} ${
                            isSelected
                              ? 'bg-[#4ab501] text-white'
                              : 'text-[#134787] hover:text-[#fc6204] hover:underline'
                          }`}
                        >
                          #{item.tag}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <form
                  onSubmit={handleTagSearchSubmit}
                  className="tag-search-form flex items-center gap-1.5 pt-1 border-t border-[#cccccc]"
                >
                  <input
                    id="search_query"
                    data-testid="community-tag-search-input"
                    type="text"
                    value={tagSearchQuery}
                    onChange={(e) => {
                      setTagSearchQuery(e.target.value);
                      if (!e.target.value.trim()) setActiveFilterTag(null);
                    }}
                    placeholder="Search tag (e.g. lido, rares, 2008)..."
                    className="login-field flex-1 rounded-[2px]"
                  />
                  <button
                    type="submit"
                    className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    <Search className="h-3 w-3" /> Search
                  </button>
                </form>

                {tagSearchResults && (
                  <div className="rounded-[2px] border border-[#3ba800] bg-[#f4f4f0] p-2 space-y-1.5 text-[10px]">
                    <div className="flex items-center justify-between font-bold text-[#14532d]">
                      <span>Matches for &ldquo;#{tagSearchResults.tag}&rdquo;:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveFilterTag(null);
                          setTagSearchQuery('');
                        }}
                        className="text-[#e2001a] hover:underline cursor-pointer"
                      >
                        Clear [x]
                      </button>
                    </div>

                    {tagSearchResults.matchedRooms.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-bold text-[#333333]">Rooms:</p>
                        {tagSearchResults.matchedRooms.map((r) => (
                          <div
                            key={r.id}
                            className="flex items-center justify-between rounded-[2px] bg-white px-2 py-1 border border-[#cccccc]"
                          >
                            <span className="font-bold truncate">{r.name}</span>
                            {onEnterRoom && (
                              <button
                                type="button"
                                onClick={() => onEnterRoom(r.id)}
                                className="habbo-btn-green inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold cursor-pointer"
                              >
                                <IconEnterRoom />
                                <span>Enter</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {tagSearchResults.matchedPixls.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-bold text-[#333333]">PIXLs:</p>
                        {tagSearchResults.matchedPixls.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between rounded-[2px] bg-white px-2 py-1 border border-[#cccccc]"
                          >
                            <span className="font-bold truncate">{p.name}</span>
                            <button
                              type="button"
                              onClick={() => setSelectedPlazaPixlId(p.id)}
                              className="text-[#134787] font-bold hover:underline cursor-pointer"
                            >
                              Inspect &raquo;
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {tagSearchResults.matchedRooms.length === 0 &&
                      tagSearchResults.matchedPixls.length === 0 && (
                        <p className="text-[#555555]">
                          No rooms or PIXLs matched that tag yet.
                        </p>
                      )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PART 2: EXACT 2008 HOLOCMS news.php 2-COLUMN ARCHITECTURE             */}
      {/* #column1 (210px Left Sidebar .cbb.default) + #column2 (560px/1fr)     */}
      {/* ===================================================================== */}
      {subView === 'news' && (
        <div
          id="news-columns"
          data-testid="holocms-news-view"
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
        >
          {/* LEFT COLUMN (#column1 — md:col-span-4, .cbb.default Orange #fc6204 header "News") */}
          <aside id="column1" className="w-full md:col-span-4 min-w-0">
            <section className="cbb default">
              <h2 className="title">News</h2>

              <div id="article-archive" className="p-2.5 space-y-3 text-[11px]">
                <div>
                  <h2 className="border-b border-[#cccccc] pb-1 text-[11px] font-bold text-[#000000]">
                    News Headlines
                  </h2>
                  <ul className="mt-1.5 space-y-1.5 list-none m-0 p-0">
                    {news.slice(0, 10).map((item) => {
                      const active = !showNewsArchive && item.id === currentNewsArticle?.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            data-testid={`news-headline-link-${item.id}`}
                            onClick={() => {
                              habboAudio.playUiClick();
                              setSelectedArticleId(item.id);
                              setShowNewsArchive(false);
                            }}
                            className={`w-full text-left leading-snug cursor-pointer ${
                              active
                                ? 'font-bold text-[#fc6204]'
                                : 'text-[#134787] hover:text-[#fc6204] hover:underline'
                            }`}
                          >
                            {item.title} &raquo;
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <h2 className="border-b border-[#cccccc] pb-1 text-[11px] font-bold text-[#000000]">
                    More news?
                  </h2>
                  <div className="mt-1.5 space-y-1">
                    <button
                      type="button"
                      data-testid="news-view-archive-btn"
                      onClick={() => {
                        habboAudio.playUiClick();
                        setShowNewsArchive((v) => !v);
                      }}
                      className="font-bold text-[#fc6204] hover:underline cursor-pointer"
                    >
                      {showNewsArchive
                        ? 'Back to current article »'
                        : 'View our news archive »'}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </aside>

          {/* RIGHT COLUMN (#column2 — md:col-span-8, .cbb.notitle white article card) */}
          <div id="column2" className="w-full md:col-span-8 min-w-0">
            <section className="cbb notitle bg-white p-4">
              {showNewsArchive ? (
                <div id="article-wrapper" data-testid="news-archive-list">
                  <h2 className="text-[16px] font-bold text-[#FF6600]">
                    PIXL Hotel News Archive
                  </h2>
                  <div className="article-meta mt-1 border-t border-[#FF6600] pt-1.5 pb-2 text-[10px] text-[#777777] flex flex-wrap items-center gap-2">
                    <span>Filter by Category:</span>
                    <button
                      type="button"
                      onClick={() => setArchiveCategoryFilter(null)}
                      className={`font-bold cursor-pointer ${
                        archiveCategoryFilter === null
                          ? 'text-[#fc6204] underline'
                          : 'text-[#134787]'
                      }`}
                    >
                      All ({news.length})
                    </button>
                    {Array.from(new Set(news.map((n) => n.tag))).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setArchiveCategoryFilter(cat)}
                        className={`font-bold cursor-pointer ${
                          archiveCategoryFilter === cat
                            ? 'text-[#fc6204] underline'
                            : 'text-[#134787]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <ul className="mt-2 divide-y divide-[#cccccc] list-none m-0 p-0">
                    {news
                      .filter(
                        (n) => !archiveCategoryFilter || n.tag === archiveCategoryFilter
                      )
                      .map((item, idx) => (
                        <li
                          key={item.id}
                          className={`px-2.5 py-2 ${
                            idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              habboAudio.playUiClick();
                              setSelectedArticleId(item.id);
                              setShowNewsArchive(false);
                            }}
                            className="w-full text-left text-[11px] cursor-pointer group"
                          >
                            <span className="font-mono-num text-[#555555]">
                              {item.date}
                            </span>{' '}
                            -{' '}
                            <span className="font-bold text-[#134787] group-hover:text-[#fc6204] group-hover:underline">
                              {item.title} &raquo;
                            </span>
                            <span className="ml-2 rounded-[2px] border border-[#cccccc] bg-white px-1.5 py-0.2 text-[9px] font-bold text-[#555555]">
                              {item.tag}
                            </span>
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : currentNewsArticle ? (
                <article id="article-wrapper" data-testid="news-article-reader">
                  <h2 className="text-[16px] font-bold leading-snug text-[#FF6600]">
                    {currentNewsArticle.title}
                  </h2>

                  <div className="article-meta mt-1 border-t border-[#FF6600] pt-1.5 text-[10px] text-[#777777]">
                    Posted {currentNewsArticle.date} |{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setArchiveCategoryFilter(currentNewsArticle.tag);
                        setShowNewsArchive(true);
                      }}
                      className="font-bold text-[#134787] hover:underline cursor-pointer"
                    >
                      {currentNewsArticle.tag}
                    </button>
                  </div>

                  <div className="my-3 overflow-hidden rounded-[2px] border border-[#000000]">
                    <NewsBannerGraphic article={currentNewsArticle} />
                  </div>

                  <p className="summary my-[15px] text-[11px] font-bold leading-relaxed text-[#000000]">
                    {currentNewsArticle.summary}
                  </p>

                  <div className="article-body space-y-3 text-[11px] leading-relaxed text-[#222222]">
                    {currentNewsArticle.body.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  {/* Classic 2008 Staff Author Card */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#b5b5b5] bg-[#f4f6f9] p-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#000000] bg-[#dbeafe] shrink-0">
                        <PixelHeadCanvas
                          look={{
                            skinColor: '#f3c6a5',
                            hairStyle: 'side_part',
                            hairColor: '#4b2c20',
                            expression: 'happy',
                            shirtStyle: 'suit',
                            shirtColor: '#1d4ed8',
                            pantsColor: '#1f2937',
                            shoesColor: '#111827',
                            accessory: 'crown',
                          }}
                          size={34}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-[#000000]">
                            KrawattenManni
                          </span>
                          <PixelBadge code="ADM" label="Hotel Manager" />
                        </div>
                        <p className="text-[10px] text-[#555555]">
                          PIXL Hotel Management · Official Press Desk
                        </p>
                      </div>
                    </div>
                    {onEnterRoom && (
                      <button
                        type="button"
                        onClick={() => onEnterRoom('welcome_lounge')}
                        className="habbo-btn-green inline-flex items-center gap-1 px-3 py-1 text-[10px] font-bold cursor-pointer shrink-0"
                      >
                        <IconEnterRoom />
                        <span>Enter PIXL Hotel &raquo;</span>
                      </button>
                    )}
                  </div>
                </article>
              ) : null}
            </section>

            {/* Player Comments Section for Current News Article */}
            {!showNewsArchive && currentNewsArticle && (
              <section
                className="cbb blue mt-3.5"
                data-testid="news-comments-section"
              >
                <h2 className="title flex items-center justify-between">
                  <span>
                    Player Comments ({getArticleComments(currentNewsArticle.id).length})
                  </span>
                  <span className="text-[10px] font-normal text-white/90">
                    Signed in as {player.username}
                  </span>
                </h2>

                <div className="p-3 bg-white space-y-3">
                  {/* Post a Comment Form */}
                  <form
                    onSubmit={handlePostNewsComment}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-[2px] border border-[#cccccc] bg-[#f4f4f0] p-2"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#888888] bg-white shrink-0">
                        <PixelHeadCanvas look={player.look} size={28} />
                      </div>
                      <input
                        type="text"
                        data-testid="news-comment-input"
                        value={newsCommentDraft}
                        onChange={(e) => setNewsCommentDraft(e.target.value)}
                        maxLength={260}
                        placeholder="Write a comment about this PIXL news article..."
                        className="login-field w-full rounded-[2px] bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      data-testid="news-comment-submit"
                      className="habbo-btn-green inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                      <span>Post Comment</span>
                    </button>
                  </form>

                  {/* Comments Feed */}
                  <ul
                    className="divide-y divide-[#cccccc] list-none m-0 p-0 border border-[#d4d4d4] rounded-[2px]"
                    data-testid="news-comments-list"
                  >
                    {getArticleComments(currentNewsArticle.id).map((cmt, idx) => (
                      <li
                        key={cmt.id}
                        className={`flex items-start gap-2.5 p-2.5 ${
                          idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                        }`}
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#999999] bg-white shrink-0">
                          <PixelHeadCanvas look={cmt.look} size={30} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onViewMyPage?.(cmt.author)}
                              className="text-[11px] font-bold text-[#134787] hover:underline cursor-pointer"
                            >
                              {cmt.author}
                            </button>
                            <span className="text-[9px] text-[#666666]">{cmt.date}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#222222] leading-snug break-words">
                            {cmt.text}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TABS: BADGES, HALL OF FAME & RARE VALUES                          */}
      {/* ===================================================================== */}
      {subView === 'badges' && (
        <BadgesPage player={player} customBadges={customBadges} onEquipBadge={onEquipBadge} />
      )}

      {subView === 'leaderboard' && (
        <div
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-12"
          data-testid="community-hall-of-fame"
        >
          <section className="cbb default lg:col-span-6">
            <h2 className="title">Richest PIXL Citizens (Credits)</h2>
            <div className="divide-y divide-[#cccccc]">
              {richestCitizens.map((acc, index) => {
                const rankMeta = RANK_META[acc.rank];
                return (
                  <div
                    key={acc.id}
                    className={`flex items-center justify-between gap-3 p-2.5 ${
                      index % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-[2px] border font-mono-num text-[11px] font-bold shrink-0 ${
                          index === 0
                            ? 'bg-[#ffd400] text-[#111827] border-[#000000]'
                            : index === 1
                            ? 'bg-[#e2e8f0] text-[#1f2937] border-[#000000]'
                            : index === 2
                            ? 'bg-[#fde68a] text-[#78350f] border-[#000000]'
                            : 'bg-[#f1f5f9] text-[#475569] border-[#94a3b8]'
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <div className="rounded-[2px] border border-[#000000] bg-[#e8f4fc] p-0.5 shrink-0">
                        <PixelHeadCanvas look={acc.playerState.look} size={30} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[12px] font-bold">
                            {acc.username}
                          </span>
                          <PixelBadge code={rankMeta.badgeCode} />
                        </div>
                        <p className="truncate text-[10px] italic text-[#555555]">
                          &ldquo;{acc.playerState.motto}&rdquo;
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PixelBadgeSprite
                        badgeId={acc.playerState.equippedBadgeId}
                        unlocked
                        size={30}
                        customBadges={customBadges}
                      />
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 font-mono-num text-[12px] font-bold text-[#92400e]">
                          <Coins className="h-3.5 w-3.5 text-[#d97706]" />
                          {acc.playerState.credits.toLocaleString()}c
                        </span>
                        <p className="font-mono-num text-[10px] font-bold text-[#64748b]">
                          {acc.playerState.hcDays}d PC
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="cbb blue lg:col-span-6">
            <h2 className="title">Top Badge &amp; Ducket Collectors</h2>
            <div className="divide-y divide-[#cccccc]">
              {topBadgeCollectors.map((acc, index) => {
                const rankMeta = RANK_META[acc.rank];
                return (
                  <div
                    key={acc.id}
                    className={`flex items-center justify-between gap-3 p-2.5 ${
                      index % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-[2px] border font-mono-num text-[11px] font-bold shrink-0 ${
                          index === 0
                            ? 'bg-[#2767a7] text-white border-[#000000]'
                            : 'bg-[#f1f5f9] text-[#334155] border-[#94a3b8]'
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <div className="rounded-[2px] border border-[#000000] bg-[#e8f4fc] p-0.5 shrink-0">
                        <PixelHeadCanvas look={acc.playerState.look} size={30} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[12px] font-bold">
                            {acc.username}
                          </span>
                          <PixelBadge code={rankMeta.badgeCode} />
                        </div>
                        <p className="truncate text-[10px] text-[#555555]">
                          {rankMeta.label}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PixelBadgeSprite
                        badgeId={acc.playerState.equippedBadgeId}
                        unlocked
                        size={30}
                        customBadges={customBadges}
                      />
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 font-mono-num text-[12px] font-bold text-[#134787]">
                          <Crown className="h-3.5 w-3.5 text-[#d97706]" />
                          {acc.playerState.unlockedBadges.length} badges
                        </span>
                        <p className="inline-flex items-center justify-end gap-1 w-full font-mono-num text-[10px] font-bold text-[#64748b]">
                          <Sparkles className="h-2.5 w-2.5 text-[#7c3aed]" />
                          {acc.playerState.duckets.toLocaleString()}d
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {subView === 'rares' && (
        <div
          className="grid grid-cols-1 gap-3.5 lg:grid-cols-12"
          data-testid="community-rare-values"
        >
          <div className="space-y-3.5 lg:col-span-8">
            {(
              [
                {
                  key: 'dragons_super' as const,
                  title: 'Dragon Lamps & Super Rares',
                  boxClass: 'cbb darkred',
                  matcher: (r: RareValueItem) =>
                    r.category === 'dragons_super' ||
                    (!r.category &&
                      (r.furniId.includes('dragon') ||
                        r.furniId.includes('frank') ||
                        r.furniId.includes('amber'))),
                },
                {
                  key: 'thrones_trophies' as const,
                  title: 'Thrones & Trophies',
                  boxClass: 'cbb orange',
                  matcher: (r: RareValueItem) =>
                    r.category === 'thrones_trophies' ||
                    (!r.category &&
                      (r.furniId.includes('throne') || r.furniId.includes('trophy'))),
                },
                {
                  key: 'pc_club' as const,
                  title: 'PC Club Rares',
                  boxClass: 'cbb blue',
                  matcher: (r: RareValueItem) =>
                    r.category === 'pc_club' ||
                    (!r.category &&
                      (r.furniId.startsWith('hc_') ||
                        r.furniId.includes('majestic') ||
                        r.furniId.includes('imperial'))),
                },
              ] as const
            ).map((cat) => {
              const items = rareValues.filter(cat.matcher);
              return (
                <section
                  key={cat.key}
                  className={cat.boxClass}
                  data-testid={`rare-category-${cat.key}`}
                >
                  <h2 className="title flex items-center justify-between">
                    <span>{cat.title}</span>
                    <span className="font-mono-num text-[10px] text-white/95">
                      {items.length} Rares
                    </span>
                  </h2>

                  <div className="divide-y divide-[#cccccc] bg-white">
                    {items.map((rare, idx) => (
                      <div
                        key={rare.furniId}
                        className={`flex items-center justify-between gap-3 px-3 py-2.5 ${
                          idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-12 w-12 items-center justify-center rounded-[2px] border border-[#000000] bg-[#f8fafc] shrink-0">
                            <FurniPreviewImg itemType={rare.furniId} alt={rare.name} size={42} />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate text-[12px] font-bold text-[#000000]">
                              {rare.name}
                            </h3>
                            <p className="truncate text-[10px] font-semibold text-[#555555]">
                              {rare.edition}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="flex items-center justify-end gap-1">
                            <Coins className="h-3.5 w-3.5 text-[#d97706]" />
                            <span className="font-mono-num text-[14px] font-bold text-[#000000]">
                              {rare.creditsValue}
                            </span>
                            <span className="text-[10px] font-bold text-[#555555]">Taler</span>
                          </div>
                          <div
                            className={`mt-0.5 inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.2 text-[10px] font-bold ${
                              rare.trend === 'up'
                                ? 'border-[#15803d] bg-[#dcfce7] text-[#15803d]'
                                : rare.trend === 'down'
                                ? 'border-[#b91c1c] bg-[#fee2e2] text-[#b91c1c]'
                                : 'border-[#64748b] bg-[#f1f5f9] text-[#475569]'
                            }`}
                          >
                            <span>
                              {rare.trend === 'up'
                                ? '▲'
                                : rare.trend === 'down'
                                ? '▼'
                                : '▬'}
                            </span>
                            <span className="font-mono-num">{rare.changePct}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="space-y-3.5 lg:col-span-4">
            <section className="cbb blue">
              <h2 className="title">Recent PIXL Bulletins</h2>
              <div className="divide-y divide-[#cccccc]">
                {news.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`p-2.5 ${idx % 2 === 0 ? 'holo-row-odd' : 'holo-row-even'}`}
                  >
                    <span className="text-[9px] font-bold text-[#555555]">
                      {item.tag} · {item.date}
                    </span>
                    <h3 className="mt-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedArticleId(item.id);
                          setShowNewsArchive(false);
                          switchSubView('news');
                        }}
                        className="text-left text-[#134787] hover:text-[#fc6204] hover:underline cursor-pointer"
                      >
                        {item.title} &raquo;
                      </button>
                    </h3>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#444444]">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="cbb green">
              <h2 className="title">The PIXL Way</h2>
              <div className="p-3 text-[10px] leading-relaxed space-y-1.5">
                <p>
                  <strong>1. Chat &amp; Make Friends:</strong> Welcome new PIXLs in The Lido or
                  Welcome Lounge.
                </p>
                <p>
                  <strong>2. Trade Fairly:</strong> Check Rare Values before swapping Thrones or
                  Dragon Lamps.
                </p>
                <p>
                  <strong>3. Respect Staff:</strong> Hotel Managers &amp; Moderators carry official
                  pixel badges.
                </p>
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
