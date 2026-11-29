import React, { useEffect, useRef, useState } from 'react';
import {
  Wrench,
  Save,
  X,
  Plus,
  Trash2,
  UserPlus,
  UserCheck,
  DoorOpen,
  Music,
  Trophy,
  Search,
  MessageSquare,
  Sparkles,
  Home,
  Tag,
  Play,
  Square,
} from 'lucide-react';
import {
  LanguageCode,
  LookConfig,
  MyPageBackgroundId,
  MyPageLayout,
  MyPageNoteSkin,
  MyPageStickerType,
  MyPageWidgetId,
  MyPageWidgetSkin,
  PlayerProfileRecord,
  PlayerState,
  RoomDef,
  UserAccount,
} from '../../game/types';
import { BADGE_CATALOGUE, DEFAULT_LOOK } from '../../game/data';
import {
  loadUserMyPageLayout,
  saveUserMyPageLayout,
} from '../../game/supabaseSync';
import { PixelAvatarCanvas, PixelBadgeSprite, PixelHeadCanvas } from '../PixelSpriteCanvas';
import { t } from '../../game/i18n';
import { habboAudio } from '../../game/habboAudio';

interface MyPageTabProps {
  currentPlayer: PlayerState;
  viewingUsername: string;
  accounts: UserAccount[];
  directory: PlayerProfileRecord[];
  rooms: RoomDef[];
  onSelectUsername: (username: string) => void;
  onEnterRoom: (roomId: string) => void;
  onToggleFriend: (targetId: string) => void;
  notify: (msg: string) => void;
  lang?: LanguageCode;
}

const BACKGROUND_THEMES: Array<{
  id: MyPageBackgroundId;
  name: string;
  cssStyle: React.CSSProperties;
}> = [
  {
    id: 'teal_grid',
    name: 'Teal Grid (Classic 2008)',
    cssStyle: {
      backgroundColor: '#5c9aa8',
      backgroundImage:
        'linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px), radial-gradient(circle at 20% 20%, rgba(255,255,255,0.18), transparent 55%)',
      backgroundSize: '20px 20px, 20px 20px, 100% 100%',
    },
  },
  {
    id: 'gold_damask',
    name: 'Ornate Gold Damask',
    cssStyle: {
      backgroundColor: '#78521a',
      backgroundImage:
        'radial-gradient(#d4af37 1.5px, transparent 1.5px), radial-gradient(#b48327 1.5px, #78521a 1.5px)',
      backgroundSize: '24px 24px',
      backgroundPosition: '0 0, 12px 12px',
    },
  },
  {
    id: 'blueprint_grid',
    name: 'Blueprint Pixel Grid',
    cssStyle: {
      backgroundColor: '#1e3a5f',
      backgroundImage:
        'linear-gradient(rgba(147,197,253,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(147,197,253,0.18) 1px, transparent 1px)',
      backgroundSize: '16px 16px',
    },
  },
  {
    id: 'lido_ripple',
    name: 'Lido Pool Ripple',
    cssStyle: {
      backgroundColor: '#0284c7',
      backgroundImage:
        'repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 10px, transparent 10px, transparent 20px)',
    },
  },
  {
    id: 'starlight_night',
    name: 'Starlight Night',
    cssStyle: {
      backgroundColor: '#0f172a',
      backgroundImage:
        'radial-gradient(#facc15 1px, transparent 1px), radial-gradient(#38bdf8 1px, #0f172a 1px)',
      backgroundSize: '36px 36px',
      backgroundPosition: '0 0, 18px 18px',
    },
  },
  {
    id: 'retro_brick',
    name: 'Retro Brick Wall',
    cssStyle: {
      backgroundColor: '#7c2d12',
      backgroundImage:
        'linear-gradient(335deg, #9a3412 23px, transparent 23px), linear-gradient(155deg, #9a3412 23px, transparent 23px), linear-gradient(335deg, #9a3412 23px, transparent 23px), linear-gradient(155deg, #9a3412 23px, transparent 23px)',
      backgroundSize: '58px 58px',
      backgroundPosition: '0px 2px, 4px 35px, 29px 31px, 34px 6px',
    },
  },
];

const STICKER_CATALOG: Array<{
  id: MyPageStickerType;
  label: string;
}> = [
  { id: 'pixl_home', label: 'PIXL HOME Emblem' },
  { id: 'pixl_wood', label: 'PIXL WOOD Sign' },
  { id: 'gold_crown', label: 'Royal Gold Crown' },
  { id: 'fire_dragon', label: 'Rare Fire Dragon' },
  { id: 'yellow_duck', label: 'Classic Yellow Duck' },
  { id: 'hibiscus', label: 'Hibiscus Flower' },
  { id: 'cocktail', label: 'Tropical Cocktail' },
  { id: 'palm_tree', label: 'Lido Palm Tree' },
  { id: 'heart', label: 'Pixel Ruby Heart' },
  { id: 'star', label: 'Golden Superstar' },
  { id: 'guitar', label: 'Electric Rock Guitar' },
  { id: 'gold_trophy', label: 'Champion Gold Trophy' },
  { id: 'sunglasses', label: 'Deal With It Shades' },
  { id: 'dj_turntable', label: 'DJ Club Turntable' },
  { id: 'golden_key', label: 'VIP Golden Key' },
  { id: 'neon_lightning', label: 'Neon Lightning Bolt' },
];

const WIDGET_LABELS: Record<MyPageWidgetId, string> = {
  my_pixl: 'MY PIXL (Profile)',
  my_badges: 'MY BADGES',
  my_friends: 'MY FRIENDS',
  my_rooms: 'MY ROOMS',
  my_guestbook: 'MY GUESTBOOK',
  traxplayer: 'TRAXPLAYER',
  high_scores: 'HIGH SCORES',
};

const PixelStickerGraphic: React.FC<{ stickerId: MyPageStickerType }> = ({ stickerId }) => {
  switch (stickerId) {
    case 'pixl_home':
      return (
        <div className="px-2.5 py-1 rounded bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-slate-950 shadow-[2px_2px_0_#000] flex items-center gap-1.5 select-none">
          <span className="text-sm">🏠</span>
          <span className="font-black text-[11px] tracking-wider text-slate-950 uppercase">
            PIXL HOME
          </span>
        </div>
      );
    case 'pixl_wood':
      return (
        <div className="px-3 py-1 rounded bg-[#a16207] border-2 border-[#451a03] shadow-[2px_2px_0_#000] select-none">
          <span className="font-black text-xs tracking-widest text-amber-100 drop-shadow-[1px_1px_0_#000]">
            ★ PIXLWOOD ★
          </span>
        </div>
      );
    case 'gold_crown':
      return (
        <div className="w-11 h-11 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          👑
        </div>
      );
    case 'fire_dragon':
      return (
        <div className="px-2 py-1 rounded-lg bg-red-950/90 border-2 border-amber-400 shadow-[2px_2px_0_#000] flex items-center gap-1 select-none">
          <span className="text-xl">🐉</span>
          <span className="text-[9px] font-black text-amber-300 uppercase">RARE</span>
        </div>
      );
    case 'yellow_duck':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🦆
        </div>
      );
    case 'hibiscus':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🌺
        </div>
      );
    case 'cocktail':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🍹
        </div>
      );
    case 'palm_tree':
      return (
        <div className="w-11 h-11 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🌴
        </div>
      );
    case 'heart':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          ❤️
        </div>
      );
    case 'star':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          ⭐
        </div>
      );
    case 'guitar':
      return (
        <div className="w-11 h-11 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🎸
        </div>
      );
    case 'gold_trophy':
      return (
        <div className="w-11 h-11 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🏆
        </div>
      );
    case 'sunglasses':
      return (
        <div className="w-11 h-11 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🕶️
        </div>
      );
    case 'dj_turntable':
      return (
        <div className="px-2 py-1 rounded bg-slate-900 border-2 border-cyan-400 shadow-[2px_2px_0_#000] flex items-center gap-1 select-none">
          <span className="text-lg">🎧</span>
          <span className="text-[9px] font-black text-cyan-300">DJ</span>
        </div>
      );
    case 'golden_key':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          🔑
        </div>
      );
    case 'neon_lightning':
      return (
        <div className="w-10 h-10 flex items-center justify-center text-2xl drop-shadow-[2px_2px_0_#000] select-none">
          ⚡
        </div>
      );
  }
};

export const MyPageTab: React.FC<MyPageTabProps> = ({
  currentPlayer,
  viewingUsername,
  accounts,
  directory,
  rooms,
  onSelectUsername,
  onEnterRoom,
  onToggleFriend,
  notify,
  lang = 'en',
}) => {
  const targetUsername = viewingUsername || currentPlayer.username;
  const isOwnPage = targetUsername.toLowerCase() === currentPlayer.username.toLowerCase();
  const canEdit = isOwnPage || Number(currentPlayer.rank ?? 1) >= 5;

  // Resolve owner profile data
  const matchingAccount = accounts.find(
    (a) => a.username.toLowerCase() === targetUsername.toLowerCase()
  );
  const matchingDirectory = directory.find(
    (d) => d.name.toLowerCase() === targetUsername.toLowerCase()
  );

  const ownerUsername =
    matchingAccount?.username || matchingDirectory?.name || targetUsername;
  const ownerLook: LookConfig = isOwnPage
    ? currentPlayer.look
    : matchingAccount?.playerState.look || matchingDirectory?.look || DEFAULT_LOOK;
  const ownerMotto = isOwnPage
    ? currentPlayer.motto
    : matchingAccount?.playerState.motto ||
      matchingDirectory?.motto ||
      'Welcome to my PIXL Home!';
  const ownerOnline = isOwnPage
    ? true
    : Boolean(matchingDirectory?.online ?? false);
  const ownerCreatedOn = matchingAccount?.createdAt || 'Feb 2025';
  const ownerId =
    matchingAccount?.id || matchingDirectory?.id || `acc_${ownerUsername.toLowerCase()}`;

  // Strictly bind ONLY to actually equipped badges for MY PIXL widget
  const ownerEquippedBadges: string[] = isOwnPage
    ? currentPlayer.equippedBadges ?? []
    : matchingAccount
    ? matchingAccount.playerState.equippedBadges ?? []
    : matchingDirectory?.equippedBadges ?? [];

  // All unlocked badges for MY BADGES widget
  const ownerAllBadges: string[] = isOwnPage
    ? currentPlayer.unlockedBadges ?? []
    : matchingAccount
    ? matchingAccount.playerState.unlockedBadges ?? []
    : matchingDirectory?.badges ?? [];

  const ownerFriendIds: string[] = isOwnPage
    ? currentPlayer.friendIds ?? []
    : matchingAccount?.playerState.friendIds ?? [];

  const ownerRooms = rooms.filter(
    (r) => r.owner.toLowerCase() === ownerUsername.toLowerCase()
  );

  const [layout, setLayout] = useState<MyPageLayout>(() =>
    loadUserMyPageLayout(ownerUsername)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [drawerTab, setDrawerTab] = useState<
    'widgets' | 'stickers' | 'notes' | 'backgrounds'
  >('widgets');

  // Pagination & local states for widgets
  const [badgePage, setBadgePage] = useState(0);
  const [friendSearch, setFriendSearch] = useState('');
  const [friendPage, setFriendPage] = useState(0);
  const [newTagInput, setNewTagInput] = useState('');
  const [guestbookInput, setGuestbookInput] = useState('');
  const [newNoteText, setNewNoteText] = useState('Write a sticky note on my PIXL Home!');
  const [newNoteSkin, setNewNoteSkin] = useState<MyPageNoteSkin>('spiral_notepad');
  const [isPlayingTrax, setIsPlayingTrax] = useState(false);

  // Dragging state for stickers and notes
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [dragItem, setDragItem] = useState<{
    kind: 'sticker' | 'note';
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  useEffect(() => {
    setLayout(loadUserMyPageLayout(ownerUsername));
    setIsEditing(false);
    setBadgePage(0);
    setFriendPage(0);
  }, [ownerUsername]);

  const handleSaveLayout = async () => {
    await saveUserMyPageLayout(ownerUsername, layout, matchingAccount);
    setIsEditing(false);
    habboAudio.playUiClick();
    notify(`Saved ${ownerUsername}'s PIXL Home Page layout!`);
  };

  const handleCancelEdit = () => {
    setLayout(loadUserMyPageLayout(ownerUsername));
    setIsEditing(false);
  };

  const handleToggleWidget = (widgetId: MyPageWidgetId) => {
    setLayout((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) =>
        w.id === widgetId ? { ...w, enabled: !w.enabled } : w
      ),
    }));
  };

  const handleToggleWidgetSkin = (widgetId: MyPageWidgetId) => {
    setLayout((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) =>
        w.id === widgetId
          ? { ...w, skin: w.skin === 'metallic' ? 'gold_frame' : 'metallic' }
          : w
      ),
    }));
  };

  const handleToggleWidgetColumn = (widgetId: MyPageWidgetId) => {
    setLayout((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) =>
        w.id === widgetId
          ? { ...w, column: w.column === 'left' ? 'right' : 'left' }
          : w
      ),
    }));
  };

  const handleAddSticker = (stickerId: MyPageStickerType) => {
    const id = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const randomX = 60 + Math.floor(Math.random() * 520);
    const randomY = 30 + Math.floor(Math.random() * 240);
    setLayout((prev) => ({
      ...prev,
      stickers: [...prev.stickers, { id, stickerId, x: randomX, y: randomY }],
    }));
    habboAudio.playUiClick();
  };

  const handleRemoveSticker = (id: string) => {
    setLayout((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
    }));
  };

  const handleAddNote = () => {
    if (!newNoteText.trim()) return;
    const id = `note_${Date.now()}`;
    setLayout((prev) => ({
      ...prev,
      notes: [
        ...prev.notes,
        {
          id,
          skin: newNoteSkin,
          text: newNoteText.trim(),
          x: 40 + Math.floor(Math.random() * 340),
          y: 45 + Math.floor(Math.random() * 180),
        },
      ],
    }));
    habboAudio.playUiClick();
  };

  const handleRemoveNote = (id: string) => {
    setLayout((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTagInput
      .trim()
      .toLowerCase()
      .replace(/^#+/, '')
      .slice(0, 18);
    if (!cleaned) return;
    if (layout.tags.includes(cleaned)) {
      setNewTagInput('');
      return;
    }
    const nextLayout: MyPageLayout = {
      ...layout,
      tags: [...layout.tags, cleaned],
    };
    setLayout(nextLayout);
    saveUserMyPageLayout(ownerUsername, nextLayout, matchingAccount);
    setNewTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    const nextLayout: MyPageLayout = {
      ...layout,
      tags: layout.tags.filter((tItem) => tItem !== tag),
    };
    setLayout(nextLayout);
    saveUserMyPageLayout(ownerUsername, nextLayout, matchingAccount);
  };

  const handleSignGuestbook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestbookInput.trim()) return;
    const entry = {
      id: `gb_${Date.now()}`,
      authorUsername: currentPlayer.username,
      authorLook: currentPlayer.look,
      message: guestbookInput.trim().slice(0, 240),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    const nextLayout: MyPageLayout = {
      ...layout,
      guestbook: [entry, ...layout.guestbook],
    };
    setLayout(nextLayout);
    saveUserMyPageLayout(ownerUsername, nextLayout, matchingAccount);
    setGuestbookInput('');
    habboAudio.playChatPop();
    notify(`Signed ${ownerUsername}'s Guestbook!`);
  };

  const handleDeleteGuestbookEntry = (entryId: string) => {
    const nextLayout: MyPageLayout = {
      ...layout,
      guestbook: layout.guestbook.filter((g) => g.id !== entryId),
    };
    setLayout(nextLayout);
    saveUserMyPageLayout(ownerUsername, nextLayout, matchingAccount);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditing || !dragItem || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(rect.width - 100, Math.round(e.clientX - rect.left - dragItem.offsetX)));
    const y = Math.max(8, Math.min(rect.height - 60, Math.round(e.clientY - rect.top - dragItem.offsetY)));

    if (dragItem.kind === 'sticker') {
      setLayout((prev) => ({
        ...prev,
        stickers: prev.stickers.map((s) => (s.id === dragItem.id ? { ...s, x, y } : s)),
      }));
    } else {
      setLayout((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === dragItem.id ? { ...n, x, y } : n)),
      }));
    }
  };

  const handleCanvasMouseUp = () => {
    if (dragItem) setDragItem(null);
  };

  const activeBg =
    BACKGROUND_THEMES.find((b) => b.id === layout.background) || BACKGROUND_THEMES[0];

  // Friends list for MY FRIENDS widget
  const ownerFriendsList = directory.filter(
    (d) =>
      ownerFriendIds.includes(d.id) &&
      d.name.toLowerCase().includes(friendSearch.toLowerCase())
  );
  const BADGES_PER_PAGE = 16;
  const totalBadgePages = Math.max(1, Math.ceil(ownerAllBadges.length / BADGES_PER_PAGE));
  const visibleBadges = ownerAllBadges.slice(
    badgePage * BADGES_PER_PAGE,
    (badgePage + 1) * BADGES_PER_PAGE
  );

  const FRIENDS_PER_PAGE = 6;
  const totalFriendPages = Math.max(
    1,
    Math.ceil(ownerFriendsList.length / FRIENDS_PER_PAGE)
  );
  const visibleFriends = ownerFriendsList.slice(
    friendPage * FRIENDS_PER_PAGE,
    (friendPage + 1) * FRIENDS_PER_PAGE
  );

  const renderWidgetFrame = (
    widgetId: MyPageWidgetId,
    title: string,
    skin: MyPageWidgetSkin,
    children: React.ReactNode
  ) => {
    const isGold = skin === 'gold_frame';
    return (
      <div
        key={widgetId}
        className={`rounded-lg overflow-hidden shadow-[4px_4px_0_rgba(0,0,0,0.45)] transition ${
          isGold
            ? 'border-[3px] border-[#b48327] bg-[#fffdf7] ring-1 ring-[#fef08a]'
            : 'border-2 border-[#334155] bg-[#f8fafc]'
        }`}
      >
        {/* Classic 2008 Widget Header */}
        <div
          className={`px-3.5 py-2 flex items-center justify-between border-b-2 ${
            isGold
              ? 'bg-gradient-to-r from-[#ca8a04] via-[#eab308] to-[#a16207] border-[#713f12] text-slate-950'
              : 'bg-gradient-to-b from-[#64748b] via-[#475569] to-[#334155] border-[#1e293b] text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-xs border ${
                isGold ? 'bg-amber-100 border-amber-900' : 'bg-amber-400 border-slate-900'
              }`}
            />
            <span className="font-black text-xs tracking-wider uppercase drop-shadow-[0_1px_0_rgba(255,255,255,0.25)]">
              {title}
            </span>
          </div>

          {isEditing && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleToggleWidgetSkin(widgetId)}
                className="px-1.5 py-0.5 rounded bg-black/30 hover:bg-black/50 text-[9px] font-black text-white uppercase cursor-pointer"
                title="Switch Frame Style (Metallic / Ornate Gold)"
              >
                {isGold ? 'Gold' : 'Metal'}
              </button>
              <button
                type="button"
                onClick={() => handleToggleWidgetColumn(widgetId)}
                className="px-1.5 py-0.5 rounded bg-black/30 hover:bg-black/50 text-[9px] font-black text-white uppercase cursor-pointer"
                title="Move Column (Left / Right)"
              >
                ⇄
              </button>
              <button
                type="button"
                onClick={() => handleToggleWidget(widgetId)}
                className="px-1.5 py-0.5 rounded bg-red-600 hover:bg-red-500 text-[9px] font-black text-white cursor-pointer"
                title="Hide Widget"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <div className="p-3.5 text-slate-800">{children}</div>
      </div>
    );
  };

  const renderWidgetById = (widgetId: MyPageWidgetId, skin: MyPageWidgetSkin) => {
    switch (widgetId) {
      case 'my_pixl':
        return renderWidgetFrame(
          'my_pixl',
          'MY PIXL',
          skin,
          <div className="space-y-3">
            <div className="flex items-start gap-3.5">
              {/* Volumetric Avatar Pedestal */}
              <div className="w-24 h-28 rounded-xl bg-gradient-to-b from-slate-200 to-slate-300 border-2 border-slate-400 flex items-center justify-center shrink-0 relative shadow-inner">
                <PixelAvatarCanvas
                  look={ownerLook}
                  dir={0}
                  pose={ownerOnline ? 'wave' : 'stand'}
                  scale={2}
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-lg font-black text-slate-900 truncate">
                    {ownerUsername}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-black uppercase tracking-wider ${
                      ownerOnline
                        ? 'bg-emerald-500 text-slate-950 border-emerald-700'
                        : 'bg-slate-300 text-slate-700 border-slate-400'
                    }`}
                  >
                    {ownerOnline ? '● PIXL ONLINE' : '○ OFFLINE'}
                  </span>
                </div>

                <div className="text-[11px] font-bold text-slate-500">
                  {t(lang, 'mypage_created_on')}{' '}
                  <strong className="text-slate-800">{ownerCreatedOn}</strong>
                </div>

                <div className="p-2 rounded bg-slate-100 border border-slate-300 text-xs font-semibold italic text-slate-800">
                  "{ownerMotto}"
                </div>

                {/* Strictly Equipped Badges */}
                <div className="pt-1">
                  <div className="text-[10px] font-black uppercase text-slate-400 mb-1">
                    Equipped Badges ({ownerEquippedBadges.length}/5)
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap min-h-[34px]">
                    {ownerEquippedBadges.length > 0 ? (
                      ownerEquippedBadges.slice(0, 5).map((bId) => {
                        const badge = BADGE_CATALOGUE.find((b) => b.id === bId);
                        return (
                          <div
                            key={bId}
                            className="w-8 h-8 rounded bg-slate-900 border border-slate-700 flex items-center justify-center shadow-sm"
                            title={badge ? `${badge.name}: ${badge.description}` : bId}
                          >
                            <PixelBadgeSprite badgeId={bId} unlocked size={26} />
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-[11px] italic text-slate-400">
                        {t(lang, 'no_badges_equipped')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Ask to be a Friend button when viewing another citizen */}
            {!isOwnPage && (
              <div className="pt-2 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => onToggleFriend(ownerId)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    currentPlayer.friendIds.includes(ownerId)
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'habbo-btn-gold text-slate-950'
                  }`}
                >
                  {currentPlayer.friendIds.includes(ownerId) ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      {t(lang, 'mypage_friend_added')}
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      {t(lang, 'mypage_ask_friend')}
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Profile Tags */}
            <div className="pt-2 border-t border-slate-200">
              <div className="text-[10px] font-black uppercase text-slate-400 mb-1.5 flex items-center gap-1">
                <Tag className="w-3 h-3" /> PIXL Tags
              </div>
              <div className="flex flex-wrap gap-1.5">
                {layout.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-800"
                  >
                    #{tag}
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-blue-400 hover:text-red-600 font-black ml-0.5 cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {layout.tags.length === 0 && (
                  <span className="text-[11px] italic text-slate-400">
                    No tags added yet.
                  </span>
                )}
              </div>

              {canEdit && (
                <form onSubmit={handleAddTag} className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    placeholder="Add tag (e.g. rares)..."
                    className="flex-1 px-2.5 py-1 rounded bg-white border border-slate-300 text-xs font-semibold"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-black cursor-pointer"
                  >
                    + Add
                  </button>
                </form>
              )}
            </div>
          </div>
        );

      case 'my_badges': {
        const startIdx = ownerAllBadges.length === 0 ? 0 : badgePage * BADGES_PER_PAGE + 1;
        const endIdx = Math.min(ownerAllBadges.length, (badgePage + 1) * BADGES_PER_PAGE);
        return renderWidgetFrame(
          'my_badges',
          'MY BADGES',
          skin,
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 border-b border-slate-200 pb-1.5">
              <span>
                {startIdx} - {endIdx} / {ownerAllBadges.length}
              </span>
              <div className="flex items-center gap-1 text-blue-700 font-black">
                <button
                  type="button"
                  disabled={badgePage === 0}
                  onClick={() => setBadgePage(0)}
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  First
                </button>
                <span>|</span>
                <button
                  type="button"
                  disabled={badgePage === 0}
                  onClick={() => setBadgePage((p) => Math.max(0, p - 1))}
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  {'<<'}
                </button>
                <span>|</span>
                <button
                  type="button"
                  disabled={badgePage >= totalBadgePages - 1}
                  onClick={() =>
                    setBadgePage((p) => Math.min(totalBadgePages - 1, p + 1))
                  }
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  {'>>'}
                </button>
                <span>|</span>
                <button
                  type="button"
                  disabled={badgePage >= totalBadgePages - 1}
                  onClick={() => setBadgePage(totalBadgePages - 1)}
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  Last
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {visibleBadges.map((bId) => {
                const badge = BADGE_CATALOGUE.find((b) => b.id === bId);
                return (
                  <div
                    key={bId}
                    className="h-12 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shadow-inner hover:border-amber-400 transition"
                    title={badge ? `${badge.name}: ${badge.description}` : bId}
                  >
                    <PixelBadgeSprite badgeId={bId} unlocked size={30} />
                  </div>
                );
              })}
              {visibleBadges.length === 0 && (
                <div className="col-span-4 py-4 text-center text-xs italic text-slate-400">
                  No badges unlocked yet.
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'my_friends': {
        const fStart =
          ownerFriendsList.length === 0 ? 0 : friendPage * FRIENDS_PER_PAGE + 1;
        const fEnd = Math.min(
          ownerFriendsList.length,
          (friendPage + 1) * FRIENDS_PER_PAGE
        );
        return renderWidgetFrame(
          'my_friends',
          `MY FRIENDS (${ownerFriendsList.length})`,
          skin,
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500 border-b border-slate-200 pb-1.5">
              <span>
                {fStart} - {fEnd} / {ownerFriendsList.length}
              </span>
              <div className="flex items-center gap-1 text-blue-700 font-black">
                <button
                  type="button"
                  disabled={friendPage === 0}
                  onClick={() => setFriendPage(0)}
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  First
                </button>
                <span>|</span>
                <button
                  type="button"
                  disabled={friendPage === 0}
                  onClick={() => setFriendPage((p) => Math.max(0, p - 1))}
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  {'<<'}
                </button>
                <span>|</span>
                <button
                  type="button"
                  disabled={friendPage >= totalFriendPages - 1}
                  onClick={() =>
                    setFriendPage((p) => Math.min(totalFriendPages - 1, p + 1))
                  }
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  {'>>'}
                </button>
                <span>|</span>
                <button
                  type="button"
                  disabled={friendPage >= totalFriendPages - 1}
                  onClick={() => setFriendPage(totalFriendPages - 1)}
                  className="disabled:opacity-40 hover:underline cursor-pointer"
                >
                  Last
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {visibleFriends.map((fr) => (
                <div
                  key={fr.id}
                  onClick={() => onSelectUsername(fr.name)}
                  className="p-2 rounded-lg bg-white border border-slate-300 hover:border-blue-500 flex items-center gap-2 cursor-pointer transition"
                >
                  <div className="w-10 h-11 rounded bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    <PixelHeadCanvas look={fr.look} size={32} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black text-blue-700 hover:underline truncate">
                      {fr.name}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {fr.roleLabel}
                    </div>
                  </div>
                </div>
              ))}
              {visibleFriends.length === 0 && (
                <div className="col-span-2 py-4 text-center text-xs italic text-slate-400">
                  No friends matching filter.
                </div>
              )}
            </div>

            <div className="relative pt-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={friendSearch}
                onChange={(e) => {
                  setFriendSearch(e.target.value);
                  setFriendPage(0);
                }}
                placeholder="Search friends >"
                className="w-full pl-8 pr-2.5 py-1 rounded bg-white border border-slate-300 text-xs font-semibold"
              />
            </div>
          </div>
        );
      }

      case 'my_rooms':
        return renderWidgetFrame(
          'my_rooms',
          `MY ROOMS (${ownerRooms.length})`,
          skin,
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {ownerRooms.length > 0 ? (
              ownerRooms.map((r) => (
                <div
                  key={r.id}
                  className="p-2.5 rounded-lg bg-white border border-slate-300 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded border border-slate-400 bg-amber-100 flex items-center justify-center shrink-0 text-sm shadow-inner">
                      🚪
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-900 truncate">
                        {r.name}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {r.description}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterRoom(r.id)}
                    className="habbo-btn-green px-2.5 py-1 rounded text-[11px] font-black text-slate-950 flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <DoorOpen className="w-3 h-3" />
                    {t(lang, 'mypage_enter_room')}
                  </button>
                </div>
              ))
            ) : (
              <div className="py-4 text-center text-xs italic text-slate-400">
                {ownerUsername} has no custom rooms yet.
              </div>
            )}
          </div>
        );

      case 'my_guestbook':
        return renderWidgetFrame(
          'my_guestbook',
          `MY GUESTBOOK (${layout.guestbook.length})`,
          skin,
          <div className="space-y-3">
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {layout.guestbook.map((entry) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-lg bg-white border border-slate-300 flex items-start gap-2.5"
                >
                  <div
                    onClick={() => onSelectUsername(entry.authorUsername)}
                    className="w-10 h-11 rounded bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <PixelHeadCanvas
                      look={entry.authorLook || DEFAULT_LOOK}
                      size={32}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectUsername(entry.authorUsername)}
                        className="text-xs font-black text-blue-700 hover:underline cursor-pointer"
                      >
                        {entry.authorUsername}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {entry.createdAt}
                        </span>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleDeleteGuestbookEntry(entry.id)}
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                            title="Delete Entry"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 mt-1 break-words">
                      {entry.message}
                    </p>
                  </div>
                </div>
              ))}
              {layout.guestbook.length === 0 && (
                <div className="py-4 text-center text-xs italic text-slate-400">
                  No guestbook messages yet. Be the first to sign!
                </div>
              )}
            </div>

            <form
              onSubmit={handleSignGuestbook}
              className="pt-2 border-t border-slate-200 flex gap-1.5"
            >
              <input
                type="text"
                value={guestbookInput}
                onChange={(e) => setGuestbookInput(e.target.value)}
                placeholder={`Leave a guestbook message for ${ownerUsername}...`}
                className="flex-1 px-2.5 py-1.5 rounded bg-white border border-slate-300 text-xs font-semibold"
              />
              <button
                type="submit"
                className="habbo-btn-blue px-3 py-1.5 rounded text-xs font-black text-white flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {t(lang, 'mypage_sign_guestbook')}
              </button>
            </form>
          </div>
        );

      case 'traxplayer':
        return renderWidgetFrame(
          'traxplayer',
          'TRAXPLAYER',
          skin,
          <div className="flex items-center justify-between gap-3 bg-slate-900 text-white p-2.5 rounded-lg border border-slate-700">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded bg-cyan-500/20 border border-cyan-400 flex items-center justify-center">
                <Music className="w-4 h-4 text-cyan-300" />
              </div>
              <div>
                <div className="text-xs font-black text-cyan-300">
                  PIXL Sunset Groove #{layout.traxTrackId || 1}
                </div>
                <div className="text-[10px] text-slate-400">
                  4-Channel Chiptune Anthem
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = habboAudio.toggleTraxMusic(isPlayingTrax ? null : 0);
                setIsPlayingTrax(next !== null);
              }}
              className={`px-3 py-1.5 rounded text-xs font-black flex items-center gap-1 cursor-pointer ${
                isPlayingTrax
                  ? 'bg-red-500 text-white'
                  : 'bg-emerald-400 text-slate-950'
              }`}
            >
              {isPlayingTrax ? (
                <>
                  <Square className="w-3 h-3 fill-current" /> Stop
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" /> Play
                </>
              )}
            </button>
          </div>
        );

      case 'high_scores':
        return renderWidgetFrame(
          'high_scores',
          'HIGH SCORES',
          skin,
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2 rounded-lg bg-amber-50 border border-amber-200">
              <Trophy className="w-4 h-4 text-amber-600 mx-auto mb-0.5" />
              <div className="text-[10px] font-bold text-amber-800 uppercase">
                Wobble Squabble
              </div>
              <div className="text-sm font-black text-amber-950">1,450 pts</div>
            </div>
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200">
              <Sparkles className="w-4 h-4 text-blue-600 mx-auto mb-0.5" />
              <div className="text-[10px] font-bold text-blue-800 uppercase">
                Battle Banzai
              </div>
              <div className="text-sm font-black text-blue-950">2,890 pts</div>
            </div>
          </div>
        );
    }
  };

  const leftWidgets = layout.widgets
    .filter((w) => w.enabled && w.column === 'left')
    .sort((a, b) => a.order - b.order);
  const rightWidgets = layout.widgets
    .filter((w) => w.enabled && w.column === 'right')
    .sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      {/* Classic 2008 PIXL Home Sub-Bar */}
      <div className="habbo-card px-4 py-3 bg-gradient-to-r from-[#1e3a5f] via-[#152844] to-[#0f172a] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-xs shadow">
            <Home className="w-3.5 h-3.5" />
            <span>{ownerUsername}'s PIXL Home</span>
          </div>

          {canEdit && !isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-400/60 text-amber-300 text-xs font-black cursor-pointer transition shadow"
            >
              <Wrench className="w-3.5 h-3.5" />
              {t(lang, 'mypage_edit')}
            </button>
          )}

          {isEditing && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveLayout}
                className="habbo-btn-green px-3 py-1 rounded-lg text-xs font-black text-slate-950 flex items-center gap-1 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {t(lang, 'mypage_save')}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                {t(lang, 'mypage_cancel')}
              </button>
            </div>
          )}
        </div>

        {/* Citizen Switcher / Back to Own Page */}
        <div className="flex items-center gap-2">
          {!isOwnPage && (
            <button
              type="button"
              onClick={() => onSelectUsername(currentPlayer.username)}
              className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
            >
              ← {t(lang, 'mypage_back_own')}
            </button>
          )}
          <select
            value={ownerUsername}
            onChange={(e) => onSelectUsername(e.target.value)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300"
          >
            <option value={currentPlayer.username}>
              {currentPlayer.username} (My Page)
            </option>
            {directory
              .filter(
                (d) =>
                  d.name.toLowerCase() !==
                  currentPlayer.username.toLowerCase()
              )
              .map((d) => (
                <option key={d.id} value={d.name}>
                  Visit: {d.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* PIXL Home Inventory Drawer (Edit Mode) */}
      {isEditing && (
        <div className="habbo-card overflow-hidden border-2 border-amber-400">
          <div className="bg-slate-900 px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-2 border-b border-slate-700">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-400" />
              <span className="font-black text-xs uppercase tracking-wider text-amber-300">
                PIXL Home Inventory & Web-Store Drawer
              </span>
            </div>
            <div className="flex gap-1.5">
              {(['widgets', 'stickers', 'notes', 'backgrounds'] as const).map(
                (tabKey) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setDrawerTab(tabKey)}
                    className={`px-3 py-1 rounded text-xs font-black capitalize cursor-pointer ${
                      drawerTab === tabKey
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {tabKey}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="p-4 bg-slate-100">
            {drawerTab === 'widgets' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {layout.widgets.map((w) => (
                  <div
                    key={w.id}
                    className={`p-2.5 rounded-xl border-2 flex items-center justify-between gap-2 bg-white ${
                      w.enabled ? 'border-emerald-500' : 'border-slate-300 opacity-70'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-black text-slate-900">
                        {WIDGET_LABELS[w.id]}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">
                        {w.enabled ? `Visible (${w.column})` : 'Hidden'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleWidget(w.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-black cursor-pointer ${
                        w.enabled
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {w.enabled ? 'Hide' : 'Place'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'stickers' && (
              <div>
                <div className="text-xs font-bold text-slate-600 mb-2">
                  Click any pixel sticker to place it onto your PIXL Home canvas, then drag it anywhere!
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                  {STICKER_CATALOG.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleAddSticker(st.id)}
                      className="p-2 rounded-xl bg-white border-2 border-slate-300 hover:border-amber-500 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition shadow-sm"
                    >
                      <PixelStickerGraphic stickerId={st.id} />
                      <span className="text-[10px] font-black text-slate-700 text-center leading-tight">
                        {st.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {drawerTab === 'notes' && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <select
                  value={newNoteSkin}
                  onChange={(e) => setNewNoteSkin(e.target.value as MyPageNoteSkin)}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-black text-slate-800"
                >
                  <option value="spiral_notepad">Spiral Notepad Paper</option>
                  <option value="blue_memo">Pinned Blue Memo Note</option>
                  <option value="yellow_bubble">Yellow Speech-Bubble Note</option>
                </select>
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Enter sticky note message..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={handleAddNote}
                  className="habbo-btn-gold px-4 py-2 rounded-xl text-xs font-black text-slate-950 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Place Sticky Note
                </button>
              </div>
            )}

            {drawerTab === 'backgrounds' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {BACKGROUND_THEMES.map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() =>
                      setLayout((prev) => ({ ...prev, background: bg.id }))
                    }
                    className={`p-2 rounded-xl border-2 text-left cursor-pointer transition ${
                      layout.background === bg.id
                        ? 'border-amber-500 ring-2 ring-amber-400 bg-amber-50'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className="w-full h-12 rounded-lg border border-slate-400 mb-1.5"
                      style={bg.cssStyle}
                    />
                    <div className="text-[11px] font-black text-slate-800 leading-tight">
                      {bg.name}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main 2008 PIXL Home Canvas */}
      <div
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
        style={activeBg.cssStyle}
        className="relative rounded-2xl border-4 border-[#1e293b] shadow-2xl p-5 min-h-[760px] overflow-hidden"
      >
        {/* Top Floating Sticky Notes & Free-Form Stickers Layer */}
        {layout.notes.map((note) => {
          const skinClasses =
            note.skin === 'spiral_notepad'
              ? 'bg-[#fef9c3] border-[#ca8a04] text-slate-900'
              : note.skin === 'blue_memo'
              ? 'bg-[#e0f2fe] border-[#0284c7] text-slate-900'
              : 'bg-[#fef08a] border-[#1e293b] text-slate-950';

          return (
            <div
              key={note.id}
              style={{ left: note.x, top: note.y }}
              onMouseDown={(e) => {
                if (!isEditing) return;
                const rect = e.currentTarget.getBoundingClientRect();
                setDragItem({
                  kind: 'note',
                  id: note.id,
                  offsetX: e.clientX - rect.left,
                  offsetY: e.clientY - rect.top,
                });
              }}
              className={`z-20 max-w-xs p-3 rounded-lg border-2 shadow-[3px_3px_0_rgba(0,0,0,0.45)] ${skinClasses} ${
                isEditing ? 'cursor-move ring-2 ring-amber-400' : ''
              } mb-3 inline-block mr-3`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-black/15 pb-1 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider opacity-75">
                  📌 Sticky Note
                </span>
                {isEditing && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveNote(note.id);
                    }}
                    className="w-4 h-4 rounded bg-red-600 text-white text-[10px] font-black flex items-center justify-center cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
              <p className="text-xs font-bold leading-relaxed whitespace-pre-wrap">
                {note.text}
              </p>
            </div>
          );
        })}

        {/* Floating Pixel Stickers */}
        {layout.stickers.map((st) => (
          <div
            key={st.id}
            style={{ position: 'absolute', left: st.x, top: st.y }}
            onMouseDown={(e) => {
              if (!isEditing) return;
              const rect = e.currentTarget.getBoundingClientRect();
              setDragItem({
                kind: 'sticker',
                id: st.id,
                offsetX: e.clientX - rect.left,
                offsetY: e.clientY - rect.top,
              });
            }}
            className={`z-30 ${
              isEditing ? 'cursor-move ring-2 ring-amber-300 rounded' : ''
            }`}
          >
            <div className="relative group">
              <PixelStickerGraphic stickerId={st.stickerId} />
              {isEditing && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveSticker(st.id);
                  }}
                  className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shadow cursor-pointer"
                  title="Remove Sticker"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        ))}

        {/* 2-Column Classic Widget Layout */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">
          <div className="lg:col-span-6 space-y-5">
            {leftWidgets.map((w) => renderWidgetById(w.id, w.skin))}
          </div>
          <div className="lg:col-span-6 space-y-5">
            {rightWidgets.map((w) => renderWidgetById(w.id, w.skin))}
          </div>
        </div>
      </div>
    </div>
  );
};
