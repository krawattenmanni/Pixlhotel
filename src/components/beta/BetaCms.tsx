import {
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  Crown,
  Diamond,
  Edit3,
  Flame,
  Hammer,
  Heart,
  Layers,
  Play,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { getRankBadgeCode, getRankLabel } from '../../game/accountsDb';
import { STAFF_MEMBERS } from '../../game/data';
import type { LanguageCode, LookConfig, PlayerState } from '../../game/types';
import { PixelAvatarCanvas } from '../PixelSpriteCanvas';
import {
  BETA_FURNI_CATALOG,
  countPlacedBcBlocks,
  findBetaFurniDef,
  INITIAL_BETA_NEWS,
  type BetaCameraFilter,
  type BetaCmsSection,
  type BetaCommunityPhoto,
  type BetaCurrencyWallet,
  type BetaInventoryStack,
  type BetaMarketListing,
  type BetaNewsItem,
  type BetaQuest,
  type BetaRoom,
} from './betaData';

interface BetaCmsProps {
  player: PlayerState;
  betaLook: LookConfig;
  betaMotto: string;
  onUpdateMotto: (motto: string) => void;
  wallet: BetaCurrencyWallet;
  rooms: BetaRoom[];
  quests: BetaQuest[];
  onClaimQuest: (questId: string) => void;
  photos: BetaCommunityPhoto[];
  onToggleLikePhoto: (photoId: string) => void;
  marketplace: BetaMarketListing[];
  inventory: BetaInventoryStack[];
  onBuyMarketListing: (listingId: string) => { ok: boolean; message: string };
  onListOnMarketplace: (furniId: string, priceCredits: number) => { ok: boolean; message: string };
  onEnterBetaHotel: (roomId?: string) => void;
  onExitBeta: () => void;
  lang: LanguageCode;
}

export function BetaCms({
  player,
  betaLook,
  betaMotto,
  onUpdateMotto,
  wallet,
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
  const [section, setSection] = useState<BetaCmsSection>('home');
  const [editingMotto, setEditingMotto] = useState(false);
  const [mottoDraft, setMottoDraft] = useState(betaMotto);
  const [activeNews, setActiveNews] = useState<BetaNewsItem>(INITIAL_BETA_NEWS[0]);
  const [photoFilter, setPhotoFilter] = useState<BetaCameraFilter | 'all'>('all');
  const [marketSearch, setMarketSearch] = useState('');
  const [sellFurniId, setSellFurniId] = useState<string>(
    inventory[0]?.furniId ?? 'beta_diamond_throne'
  );
  const [sellPrice, setSellPrice] = useState<number>(140);
  const [marketFeedback, setMarketFeedback] = useState<string | null>(null);

  const bcPlacedCount = countPlacedBcBlocks(rooms);
  const rankCode = getRankBadgeCode(player.rank);
  const rankTitle = getRankLabel(player.rank);
  const totalWinWinScore = quests.reduce(
    (sum, q) => sum + (q.claimed ? q.winWinPoints : Math.floor((q.progress / q.target) * q.winWinPoints)),
    420
  );

  const filteredPhotos =
    photoFilter === 'all'
      ? photos
      : photos.filter((p) => p.filter === photoFilter);

  const filteredMarketplace = marketplace.filter((m) => {
    const def = findBetaFurniDef(m.furniId);
    const q = marketSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      def.name.toLowerCase().includes(q) ||
      m.seller.toLowerCase().includes(q) ||
      def.category.toLowerCase().includes(q)
    );
  });

  const navItems: { id: BetaCmsSection; label: string; labelDe: string }[] = [
    { id: 'home', label: 'Home', labelDe: 'Startseite' },
    { id: 'community', label: 'Community', labelDe: 'Community' },
    { id: 'marketplace', label: 'Marketplace', labelDe: 'Flohmarkt' },
    { id: 'quests', label: 'Quests & Win-Win', labelDe: 'Quests & Win-Win' },
    { id: 'playing', label: 'Playing PIXL', labelDe: 'PIXL Beta Guide' },
  ];

  return (
    <div
      className="min-h-screen w-full bg-[#0b1622] text-slate-100 font-sans selection:bg-[#00a8e8] selection:text-white"
      data-testid="pixl-beta-cms"
    >
      {/* 1. MODERN STICKY TOP NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-cyan-500/20 bg-[#0b1622]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Left: Glowing PIXL BETA Emblem + Links */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setSection('home')}
              className="group flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00a8e8] to-[#0284c7] shadow-[0_0_20px_rgba(0,168,232,0.45)] border border-cyan-300/40">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black tracking-tight text-white">
                    PIXL
                  </span>
                  <span className="rounded-md bg-gradient-to-r from-[#00a8e8] to-[#38b000] px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    BETA
                  </span>
                </div>
                <p className="text-[11px] text-cyan-300/80">
                  Modern Unity / HTML5 Architecture
                </p>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-5" aria-label="PIXL Beta navigation">
              {navItems.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`beta-nav-${item.id}`}
                    onClick={() => setSection(item.id)}
                    className={`relative py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'text-[#00a8e8]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lang === 'de' ? item.labelDe : item.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#00a8e8]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Staff Role Indicator, Classic 2008 Exit Button, Enter PIXL Beta Button */}
          <div className="flex items-center gap-2.5">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300"
              data-testid="beta-staff-rank-label"
            >
              <ShieldCheck className="h-4 w-4 text-[#00a8e8]" />
              <span>
                {rankCode} · {rankTitle}
              </span>
            </span>

            <button
              type="button"
              data-testid="beta-exit-to-classic-btn"
              onClick={onExitBeta}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-[#132337] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 hover:bg-[#1c324c] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-cyan-400" />
              <span>
                {lang === 'de' ? '← Klassisches 2008 Hotel' : '← Classic 2008 Hotel'}
              </span>
            </button>

            <button
              type="button"
              data-testid="beta-enter-client-btn"
              onClick={() => onEnterBetaHotel()}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#38b000] to-[#2b9348] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-[0_0_20px_rgba(56,176,0,0.4)] hover:brightness-110 transition-all cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{lang === 'de' ? 'PIXL Beta starten' : 'Enter PIXL Beta'}</span>
            </button>
          </div>
        </div>

        {/* Mobile sub-navbar */}
        <div className="flex md:hidden items-center gap-3 overflow-x-auto border-t border-white/5 px-4 py-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`text-xs font-semibold whitespace-nowrap px-2.5 py-1 rounded-md cursor-pointer ${
                section === item.id
                  ? 'bg-[#00a8e8]/20 text-[#00a8e8]'
                  : 'text-slate-300'
              }`}
            >
              {lang === 'de' ? item.labelDe : item.label}
            </button>
          ))}
        </div>
      </header>

      {/* 2. MODERN HERO STAGE & WALLET BAR */}
      <section className="relative overflow-hidden border-b border-cyan-500/20 bg-gradient-to-b from-[#132337] via-[#0f1d2e] to-[#0b1622]">
        {/* Modern Isometric Cityscape Backdrop SVG */}
        <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
          <svg
            className="h-full w-full"
            viewBox="0 0 1440 320"
            preserveAspectRatio="xMidYMax slice"
          >
            <defs>
              <linearGradient id="betaCityGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#00a8e8" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#38b000" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <rect width="1440" height="320" fill="url(#betaCityGrad)" />
            {/* Modern Cyber Towers */}
            <polygon points="140,320 140,120 220,90 220,320" fill="#1c324c" />
            <polygon points="220,320 220,90 290,120 290,320" fill="#132337" />
            <polygon points="420,320 420,80 520,45 520,320" fill="#1e3a5f" />
            <polygon points="520,320 520,45 610,80 610,320" fill="#152842" />
            <polygon points="880,320 880,60 980,25 980,320" fill="#1e3a5f" />
            <polygon points="980,320 980,25 1070,60 1070,320" fill="#132337" />
            <polygon points="1160,320 1160,110 1260,80 1260,320" fill="#1c324c" />
            {/* Glowing cyan window lines */}
            <rect x="445" y="100" width="50" height="4" fill="#00a8e8" />
            <rect x="445" y="125" width="50" height="4" fill="#00a8e8" />
            <rect x="445" y="150" width="50" height="4" fill="#38b000" />
            <rect x="905" y="75" width="55" height="4" fill="#00a8e8" />
            <rect x="905" y="100" width="55" height="4" fill="#ec4899" />
            <rect x="905" y="125" width="55" height="4" fill="#00a8e8" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            {/* Avatar Showcase & Live Motto Editor */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="relative flex h-28 w-24 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/40 bg-gradient-to-b from-[#1c324c] to-[#0f1c2e] shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
                <PixelAvatarCanvas
                  look={betaLook}
                  dir={0}
                  pose="wave"
                  scale={2}
                />
                <span className="absolute -bottom-2 rounded-md bg-[#00a8e8] px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
                  {rankCode}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-cyan-300">
                  <span className="font-semibold uppercase tracking-wider">
                    PIXL Beta Staff Preview
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Win-Win Score: {totalWinWinScore.toLocaleString()} pts</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {player.username}
                </h1>

                {editingMotto ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={mottoDraft}
                      maxLength={64}
                      onChange={(e) => setMottoDraft(e.target.value)}
                      data-testid="beta-motto-input"
                      className="w-64 rounded-lg border border-cyan-400/50 bg-[#0b1622] px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#00a8e8]"
                    />
                    <button
                      type="button"
                      data-testid="beta-motto-save-btn"
                      onClick={() => {
                        onUpdateMotto(mottoDraft.trim() || 'Exploring PIXL Beta!');
                        setEditingMotto(false);
                      }}
                      className="rounded-lg bg-[#00a8e8] px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-400 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <span data-testid="beta-current-motto">"{betaMotto}"</span>
                    <button
                      type="button"
                      data-testid="beta-edit-motto-btn"
                      onClick={() => {
                        setMottoDraft(betaMotto);
                        setEditingMotto(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00a8e8] hover:underline cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit Motto</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modern Currency & Builders Club Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-2xl border border-white/10 bg-[#0b1622]/85 p-3.5 backdrop-blur-md">
              <div className="px-2.5 py-1">
                <div className="text-[11px] font-medium text-slate-400">Credits</div>
                <div
                  className="mt-0.5 text-base font-extrabold text-amber-400 font-mono-num"
                  data-testid="beta-wallet-credits"
                >
                  {wallet.credits.toLocaleString()}
                </div>
              </div>

              <div className="border-l border-white/10 px-2.5 py-1">
                <div className="text-[11px] font-medium text-slate-400">Duckets</div>
                <div
                  className="mt-0.5 text-base font-extrabold text-purple-300 font-mono-num"
                  data-testid="beta-wallet-duckets"
                >
                  {wallet.duckets.toLocaleString()}
                </div>
              </div>

              <div className="border-l border-white/10 px-2.5 py-1">
                <div className="text-[11px] font-medium text-slate-400">Diamonds</div>
                <div
                  className="mt-0.5 flex items-center gap-1 text-base font-extrabold text-cyan-300 font-mono-num"
                  data-testid="beta-wallet-diamonds"
                >
                  <Diamond className="h-3.5 w-3.5 text-[#00a8e8]" />
                  <span>{wallet.diamonds.toLocaleString()}</span>
                </div>
              </div>

              <div className="border-l border-white/10 px-2.5 py-1">
                <div className="text-[11px] font-medium text-slate-400">PIXL Club</div>
                <div className="mt-0.5 flex items-center gap-1 text-base font-extrabold text-yellow-300 font-mono-num">
                  <Crown className="h-3.5 w-3.5 text-yellow-400" />
                  <span>{wallet.pcDays}d PC</span>
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l border-white/10 px-2.5 py-1">
                <div className="text-[11px] font-medium text-slate-400">Builders Club</div>
                <div
                  className="mt-0.5 flex items-center gap-1 text-base font-extrabold text-[#38b000] font-mono-num"
                  data-testid="beta-wallet-bc"
                >
                  <Hammer className="h-3.5 w-3.5" />
                  <span>
                    {bcPlacedCount} / {wallet.bcLimit}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SWITCHABLE MODERN CMS SECTIONS */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {section === 'home' && (
          <div className="space-y-8">
            {/* Top Grid: Featured News Hero & Active Daily Quests */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Featured News Hero Grid (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold tracking-tight text-white">
                    Featured PIXL Beta News
                  </h2>
                  <div className="flex items-center gap-2">
                    {INITIAL_BETA_NEWS.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => setActiveNews(n)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          activeNews.id === n.id
                            ? 'bg-[#00a8e8] text-white'
                            : 'bg-[#132337] text-slate-300 hover:bg-[#1c324c]'
                        }`}
                      >
                        {n.tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="relative overflow-hidden rounded-2xl border border-cyan-400/25 p-6 shadow-xl"
                  style={{
                    background: `linear-gradient(135deg, ${activeNews.accentFrom}28 0%, #132337 55%, #0b1622 100%)`,
                  }}
                >
                  <div className="text-xs font-semibold text-cyan-300">
                    {activeNews.tag} · {activeNews.date} · By {activeNews.author}
                  </div>
                  <h3 className="mt-2 text-2xl font-black text-white">
                    {activeNews.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                    {activeNews.summary}
                  </p>
                  <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-300 leading-relaxed">
                    {activeNews.body.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onEnterBetaHotel('beta_nexus_plaza')}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#38b000] px-4 py-2 text-xs font-extrabold text-white hover:brightness-110 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Test in Nexus Plaza</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEnterBetaHotel('beta_wired_arena')}
                      className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-[#1c324c] px-4 py-2 text-xs font-bold text-cyan-200 hover:bg-[#254263] cursor-pointer"
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      <span>Open WIRED Automation Lab</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Daily Quests Widget (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold tracking-tight text-white">
                    Active Daily Quests & Win-Win
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection('quests')}
                    className="text-xs font-bold text-[#00a8e8] hover:underline cursor-pointer"
                  >
                    View All ({quests.length}) →
                  </button>
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#132337] p-4">
                  {quests.slice(0, 4).map((q) => {
                    const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                    const canClaim = q.progress >= q.target && !q.claimed;
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-white/10 bg-[#1c324c]/80 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-white">
                              {q.title}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-300">
                              {q.description}
                            </p>
                          </div>
                          {q.claimed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                              <CheckCircle2 className="h-4 w-4" />
                              Claimed
                            </span>
                          ) : canClaim ? (
                            <button
                              type="button"
                              data-testid={`beta-claim-quest-${q.id}`}
                              onClick={() => onClaimQuest(q.id)}
                              className="rounded-lg bg-[#38b000] px-3 py-1.5 text-xs font-extrabold text-white shadow hover:brightness-110 cursor-pointer"
                            >
                              Claim +{q.rewardCredits}c / +{q.rewardDiamonds}♦
                            </button>
                          ) : (
                            <span className="text-xs font-mono-num text-cyan-300">
                              {q.progress}/{q.target}
                            </span>
                          )}
                        </div>
                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0b1622]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#00a8e8] to-[#38b000]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Hot Rooms Quick-Launch Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-400" />
                  <span>Hot PIXL Beta Rooms — Instant Launch</span>
                </h2>
                <span className="text-xs text-slate-400">
                  Isolated Realtime Sync · Full BC & WIRED Support
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#132337] p-5 hover:border-cyan-400/40 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-cyan-300">
                        <span>{room.category}</span>
                        <span>★ {room.rating}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-extrabold text-white">
                        {room.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                        {room.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-xs text-slate-400">
                        Owner: <strong className="text-slate-200">{room.owner}</strong> ·{' '}
                        {room.placedFurni.length} Furni
                      </span>
                      <button
                        type="button"
                        data-testid={`beta-launch-room-${room.id}`}
                        onClick={() => onEnterBetaHotel(room.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a8e8] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-cyan-400 cursor-pointer"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>Enter Room</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Latest Community Photos Strip */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                  <Camera className="h-5 w-5 text-[#00a8e8]" />
                  <span>Latest Community Camera Snaps</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setSection('community')}
                  className="text-xs font-bold text-[#00a8e8] hover:underline cursor-pointer"
                >
                  Open Photo Feed →
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {photos.slice(0, 3).map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#132337]"
                  >
                    <div
                      className="relative flex h-40 items-center justify-center p-4"
                      style={{
                        background: photo.previewDataUrl
                          ? undefined
                          : `linear-gradient(135deg, ${photo.accentFrom} 0%, ${photo.accentTo} 100%)`,
                      }}
                    >
                      {photo.previewDataUrl ? (
                        <img
                          src={photo.previewDataUrl}
                          alt={photo.caption}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="text-center">
                          <Camera className="mx-auto h-8 w-8 text-white/80" />
                          <p className="mt-1 text-xs font-extrabold text-white">
                            {photo.roomName}
                          </p>
                          <p className="text-[11px] text-white/80">
                            Filter: {photo.filter.toUpperCase()}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>By {photo.photographer}</span>
                        <span>{photo.timestamp}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-200 line-clamp-2">
                        {photo.caption}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[11px] text-cyan-300">
                          {photo.roomName}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleLikePhoto(photo.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                            photo.likedByMe
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-[#1c324c] text-slate-300 hover:text-white'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              photo.likedByMe ? 'fill-rose-400 text-rose-400' : ''
                            }`}
                          />
                          <span>{photo.likes}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'community' && (
          <div className="space-y-8" data-testid="beta-community-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-white">
                  PIXL Beta Community & Live Photo Feed
                </h2>
                <p className="text-sm text-slate-300">
                  Photos snapped with the Beta In-Room Camera publish here immediately.
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#132337] p-1.5 border border-white/10">
                {(['all', 'normal', 'vibrant', 'cyberpunk', 'vintage', 'bw'] as const).map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setPhotoFilter(f)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors cursor-pointer ${
                        photoFilter === f
                          ? 'bg-[#00a8e8] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {f === 'all' ? 'All Snaps' : f}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#132337]"
                >
                  <div
                    className="relative flex h-44 items-center justify-center p-4"
                    style={{
                      background: photo.previewDataUrl
                        ? undefined
                        : `linear-gradient(135deg, ${photo.accentFrom} 0%, ${photo.accentTo} 100%)`,
                    }}
                  >
                    {photo.previewDataUrl ? (
                      <img
                        src={photo.previewDataUrl}
                        alt={photo.caption}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <Camera className="mx-auto h-9 w-9 text-white/85" />
                        <p className="mt-1.5 text-sm font-extrabold text-white">
                          {photo.roomName}
                        </p>
                        <p className="text-xs text-white/80">
                          Filter: {photo.filter.toUpperCase()}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>By {photo.photographer}</span>
                      <span>
                        {photo.filter.toUpperCase()} · {photo.timestamp}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-white">{photo.caption}</p>
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => onEnterBetaHotel(photo.roomId)}
                        className="text-xs font-bold text-[#00a8e8] hover:underline cursor-pointer"
                      >
                        Visit {photo.roomName} →
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLikePhoto(photo.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold cursor-pointer ${
                          photo.likedByMe
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-[#1c324c] text-slate-300 hover:text-white'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            photo.likedByMe ? 'fill-rose-400 text-rose-400' : ''
                          }`}
                        />
                        <span>{photo.likes}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Staff Showcase & Win-Win Leaderboards */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#132337] p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#00a8e8]" />
                  <h3 className="text-base font-extrabold text-white">
                    PIXL Beta Staff & Architects
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STAFF_MEMBERS.slice(0, 6).map((staff) => (
                    <div
                      key={staff.id}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#1c324c]/70 p-3"
                    >
                      <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b1622]">
                        <PixelAvatarCanvas
                          look={staff.look}
                          dir={0}
                          pose="stand"
                          scale={1}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-white">
                          {staff.name}
                        </div>
                        <div className="text-xs text-cyan-300">{staff.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#132337] p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-400" />
                  <h3 className="text-base font-extrabold text-white">
                    Top Wealth & Win-Win Achievement Leaderboard
                  </h3>
                </div>
                <div className="space-y-2.5">
                  {[
                    {
                      rank: 1,
                      name: player.username,
                      winWin: totalWinWinScore,
                      diamonds: wallet.diamonds,
                    },
                    { rank: 2, name: 'Krawattenmanni', winWin: 2450, diamonds: 450 },
                    { rank: 3, name: 'HotelManager_Kai', winWin: 1980, diamonds: 310 },
                    { rank: 4, name: 'LadyClover', winWin: 1740, diamonds: 275 },
                    { rank: 5, name: 'MOD-Vega', winWin: 1490, diamonds: 190 },
                  ].map((row) => (
                    <div
                      key={`${row.rank}-${row.name}`}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1c324c]/70 px-4 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num font-extrabold text-amber-400">
                          #{row.rank}
                        </span>
                        <span className="font-bold text-white">{row.name}</span>
                      </div>
                      <div className="flex items-center gap-4 font-mono-num">
                        <span className="text-cyan-300">{row.winWin} Win-Win</span>
                        <span className="text-amber-300">{row.diamonds} ♦</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {section === 'marketplace' && (
          <div className="space-y-8" data-testid="beta-marketplace-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <ShoppingBag className="h-6 w-6 text-[#00a8e8]" />
                  <span>PIXL Beta Marketplace — Player-to-Player Rare Exchange</span>
                </h2>
                <p className="text-sm text-slate-300">
                  Buy player-listed Rares & Furni with historical price charts, or list items from your Beta Inventory.
                </p>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={marketSearch}
                  onChange={(e) => setMarketSearch(e.target.value)}
                  placeholder="Search Marketplace listings..."
                  className="w-64 rounded-xl border border-white/15 bg-[#132337] pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#00a8e8]"
                />
              </div>
            </div>

            {marketFeedback && (
              <div className="rounded-xl border border-cyan-400/40 bg-[#1c324c] px-4 py-3 text-xs font-bold text-cyan-200">
                {marketFeedback}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Listings Table / Cards (8 cols) */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMarketplace.map((listing) => {
                  const def = findBetaFurniDef(listing.furniId);
                  return (
                    <div
                      key={listing.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#132337] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Seller: {listing.seller}</span>
                          <span>{listing.listedAt}</span>
                        </div>
                        <h3 className="mt-1.5 text-base font-extrabold text-white">
                          {def.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-300">
                          {def.description}
                        </p>

                        {/* Price History Mini Sparkline */}
                        <div className="mt-4 rounded-xl bg-[#0b1622] p-3 border border-white/5">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <TrendingUp className="h-3.5 w-3.5 text-[#00a8e8]" />
                              Avg Market Price: {listing.avgPriceCredits}c
                            </span>
                            <span className="text-emerald-400 font-mono-num">
                              6-Trade Trend
                            </span>
                          </div>
                          <div className="mt-2 flex items-end gap-1.5 h-8">
                            {listing.priceHistory.map((pt, idx) => {
                              const max = Math.max(...listing.priceHistory, 1);
                              const hPct = Math.max(25, Math.round((pt / max) * 100));
                              return (
                                <div
                                  key={idx}
                                  className="flex-1 rounded-t bg-gradient-to-t from-[#00a8e8]/40 to-[#00a8e8]"
                                  style={{ height: `${hPct}%` }}
                                  title={`${pt} Credits`}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                        <div>
                          <div className="text-[11px] text-slate-400">Asking Price</div>
                          <div className="text-lg font-black text-amber-400 font-mono-num">
                            {listing.priceCredits} Credits
                          </div>
                        </div>
                        <button
                          type="button"
                          data-testid={`beta-market-buy-${listing.id}`}
                          onClick={() => {
                            const res = onBuyMarketListing(listing.id);
                            setMarketFeedback(res.message);
                          }}
                          className="rounded-xl bg-[#38b000] px-4 py-2 text-xs font-extrabold text-white hover:brightness-110 cursor-pointer"
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* List Item from Beta Inventory Form (4 cols) */}
              <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#132337] p-5 space-y-4 h-fit">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#00a8e8]" />
                  <span>List Item on Marketplace</span>
                </h3>
                <p className="text-xs text-slate-300">
                  Select an item from your Beta Inventory to list on the live player exchange.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Select Furni
                    </label>
                    <select
                      value={sellFurniId}
                      onChange={(e) => setSellFurniId(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-xs text-white"
                    >
                      {BETA_FURNI_CATALOG.map((item) => {
                        const owned =
                          inventory.find((i) => i.furniId === item.id)?.quantity ?? 0;
                        return (
                          <option key={item.id} value={item.id}>
                            {item.name} ({owned} in bag)
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Asking Price (Credits)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={5000}
                      value={sellPrice}
                      onChange={(e) => setSellPrice(Number(e.target.value) || 50)}
                      className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-xs text-white font-mono-num"
                    />
                  </div>

                  <button
                    type="button"
                    data-testid="beta-market-create-listing-btn"
                    onClick={() => {
                      const res = onListOnMarketplace(sellFurniId, sellPrice);
                      setMarketFeedback(res.message);
                    }}
                    className="w-full rounded-xl bg-[#00a8e8] py-2.5 text-xs font-extrabold text-white hover:bg-cyan-400 cursor-pointer"
                  >
                    Publish Marketplace Listing
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {section === 'quests' && (
          <div className="space-y-6" data-testid="beta-quests-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <Award className="h-6 w-6 text-amber-400" />
                  <span>Quests & Win-Win Achievements</span>
                </h2>
                <p className="text-sm text-slate-300">
                  Complete Beta milestones to earn Credits, Duckets, Diamonds, and permanent Win-Win prestige.
                </p>
              </div>
              <div className="rounded-xl border border-cyan-400/30 bg-[#132337] px-4 py-2.5 text-sm font-extrabold text-cyan-300">
                Total Win-Win Score: {totalWinWinScore.toLocaleString()} pts
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {quests.map((q) => {
                const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                const canClaim = q.progress >= q.target && !q.claimed;
                return (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#132337] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-cyan-300">
                        <span>
                          {q.category} · [{q.code}]
                        </span>
                        <span>+{q.winWinPoints} Win-Win</span>
                      </div>
                      <h3 className="mt-1 text-base font-extrabold text-white">
                        {q.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-300">
                        {q.description}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          Rewards: <strong className="text-amber-400">+{q.rewardCredits}c</strong> ·{' '}
                          <strong className="text-purple-300">+{q.rewardDuckets}d</strong> ·{' '}
                          <strong className="text-cyan-300">+{q.rewardDiamonds}♦</strong>
                        </span>
                        <span className="font-mono-num text-white">
                          {q.progress} / {q.target}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b1622]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#00a8e8] to-[#38b000]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-end">
                        {q.claimed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            Reward Claimed
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onClaimQuest(q.id)}
                            disabled={!canClaim}
                            className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                              canClaim
                                ? 'bg-[#38b000] text-white hover:brightness-110'
                                : 'bg-[#1c324c] text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {canClaim ? 'Claim Reward Now' : 'In Progress'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'playing' && (
          <div className="space-y-6" data-testid="beta-playing-section">
            <div>
              <h2 className="text-2xl font-black text-white">
                Playing PIXL Beta — Next-Gen Architecture Guide
              </h2>
              <p className="text-sm text-slate-300">
                Everything included in the modern Unity/HTML5 PIXL Beta client.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#132337] p-5 space-y-2">
                <Hammer className="h-6 w-6 text-[#38b000]" />
                <h3 className="text-base font-extrabold text-white">
                  Builders Club (BC) 1,000-Block Warehouse
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Toggle BC Free Building Mode in the client to place architectural blocks, marble stairs, frosted glass dividers, and neon floor strips without spending Credits.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#132337] p-5 space-y-2">
                <Zap className="h-6 w-6 text-amber-400" />
                <h3 className="text-base font-extrabold text-white">
                  Functional WIRED Automation
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Double-click any placed WIRED Trigger (Keyword, Walk On Furni, Repeat Timer) or WIRED Effect (Teleport, Toggle State, Whisper, Give Points) to build interactive games.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#132337] p-5 space-y-2">
                <Layers className="h-6 w-6 text-[#00a8e8]" />
                <h3 className="text-base font-extrabold text-white">
                  Floorplan & Moodlight Room Dimmer
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Customize ambient lighting presets (Sunset Amber, Cyber Cyan, Midnight Club, Cozy Warm), brightness, and toggle room floor tiles on or off in real time.
                </p>
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => onEnterBetaHotel('beta_nexus_plaza')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#38b000] to-[#00a8e8] px-6 py-3 text-sm font-black text-white shadow-lg hover:brightness-110 cursor-pointer"
              >
                <Compass className="h-5 w-5" />
                <span>Launch Full-Viewport PIXL Beta Client Now</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
