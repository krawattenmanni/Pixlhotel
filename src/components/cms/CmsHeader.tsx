import {
  Award,
  Globe,
  LogOut,
  Shield,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { getRankBadgeCode } from '../../game/accountsDb';
import { formatOnlineCountLabel } from '../../game/clientFeatures';
import { t, type AppTheme } from '../../game/i18n';
import type { AccountRank, CmsTab, LanguageCode } from '../../game/types';
import { PixlHomeIcon } from '../PixelCmsIcons';
import { PixelBadge } from '../PixelSpriteCanvas';

interface CmsHeaderProps {
  activeTab: CmsTab;
  onSelectTab: (tab: CmsTab) => void;
  communitySubView?: 'community' | 'news' | 'rares' | 'leaderboard' | 'badges';
  onSelectCommunitySubView?: (sub: 'community' | 'news' | 'rares' | 'leaderboard' | 'badges') => void;
  onOpenNews?: () => void;
  onEnterHotel: () => void;
  onlineCount: number;
  username: string;
  rank: AccountRank;
  credits?: number;
  duckets?: number;
  hcDays?: number;
  friendsCount?: number;
  muted?: boolean;
  onToggleMute?: () => void;
  lang?: LanguageCode;
  onChangeLang?: (lang: LanguageCode) => void;
  theme?: AppTheme;
  onToggleTheme?: () => void;
  onSignOut: () => void;
}

const BASE_TABS: {
  id: CmsTab;
  labelKey:
    | 'nav_me'
    | 'nav_mypage'
    | 'nav_friends'
    | 'nav_wardrobe'
    | 'nav_community'
    | 'nav_badges'
    | 'nav_staff'
    | 'nav_shop';
  icon: 'me' | 'mypage' | 'friends' | 'wardrobe' | 'community' | 'badges' | 'staff' | 'shop';
}[] = [
  { id: 'me', labelKey: 'nav_me', icon: 'me' },
  { id: 'mypage', labelKey: 'nav_mypage', icon: 'mypage' },
  { id: 'friends', labelKey: 'nav_friends', icon: 'friends' },
  { id: 'wardrobe', labelKey: 'nav_wardrobe', icon: 'wardrobe' },
  { id: 'community', labelKey: 'nav_community', icon: 'community' },
  { id: 'badges', labelKey: 'nav_badges', icon: 'badges' },
  { id: 'staff', labelKey: 'nav_staff', icon: 'staff' },
  { id: 'shop', labelKey: 'nav_shop', icon: 'shop' },
];

function TabIcon({ icon }: { icon: (typeof BASE_TABS)[number]['icon'] }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  if (icon === 'me') return <User className={cls} />;
  if (icon === 'mypage') return <PixlHomeIcon />;
  if (icon === 'community') return <Globe className={cls} />;
  if (icon === 'badges') return <Award className={cls} />;
  if (icon === 'staff') return <ShieldCheck className={cls} />;
  if (icon === 'friends') return <Users className={cls} />;
  if (icon === 'wardrobe') return <Shirt className={cls} />;
  return <ShoppingBag className={cls} />;
}

export function CmsHeader({
  activeTab,
  onSelectTab,
  communitySubView = 'community',
  onSelectCommunitySubView,
  onOpenNews,
  onlineCount,
  username,
  rank,
  credits = 0,
  duckets = 0,
  hcDays = 0,
  friendsCount = 0,
  lang = 'en',
  onChangeLang,
  theme = 'light',
  onSignOut,
}: CmsHeaderProps) {
  const showHousekeeping = rank >= 4;
  const showBeta = Number(rank) >= 3;
  const rankBadge = rank >= 2 ? getRankBadgeCode(rank) : null;
  const onlineLabel = formatOnlineCountLabel(onlineCount);

  const isDark = theme === 'dark';

  const handleOpenNews = () => {
    if (onOpenNews) {
      onOpenNews();
      return;
    }
    onSelectTab('community');
    onSelectCommunitySubView?.('news');
  };

  return (
    <header
      id="header-container"
      data-testid="cms-header-banner"
      className={`relative w-full max-w-full overflow-hidden ${
        isDark
          ? 'bg-gradient-to-b from-[#09111e] via-[#0f1d32] to-[#132238]'
          : 'bg-[#bce0ee]'
      }`}
    >
      {/* Top Status Bar (bg-[#0f172a] text-white px-3 py-1.5 — NO Dark Hotel button here so username + rank badge never truncate) */}
      <div className="relative z-20 border-b border-[#000000] bg-[#0f172a] text-white">
        <div className="mx-auto flex w-full max-w-[930px] items-center justify-between gap-2 px-3 py-1.5 text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="hidden sm:inline font-pixel text-[10px] tracking-wider text-[#ffd400] shrink-0">
              PIXL HOTEL
            </span>
            <span className="hidden sm:inline text-sky-300/60 shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-sky-100 whitespace-nowrap">
              {t(lang, 'welcome_user')}, <strong className="text-white">{username}</strong>
            </span>
            {rankBadge && (
              <span className="shrink-0">
                <PixelBadge code={rankBadge} />
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2.5 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 font-mono-num text-[#fde047]">
                <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#78350f] bg-[#ffd400]" />
                {credits.toLocaleString()}c
              </span>
              <span className="text-sky-300/40" aria-hidden="true">
                |
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-[#e9d5ff]">
                <span className="inline-block h-2.5 w-2.5 rotate-45 border border-[#581c87] bg-[#c084fc]" />
                {duckets.toLocaleString()}d
              </span>
              <span className="text-sky-300/40" aria-hidden="true">
                |
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-amber-200">
                {hcDays}d PC
              </span>
            </div>

            {onChangeLang && (
              <div
                className="inline-flex items-center rounded-[2px] border border-[#000000] bg-[#1e293b] p-0.5 text-[10px] font-bold"
                title="Switch Language (EN / DE)"
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`px-1.5 py-0.2 rounded-[1px] cursor-pointer ${
                    lang === 'en' ? 'bg-[#ffd400] text-black' : 'text-sky-200 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('de')}
                  className={`px-1.5 py-0.2 rounded-[1px] cursor-pointer ${
                    lang === 'de' ? 'bg-[#ffd400] text-black' : 'text-sky-200 hover:text-white'
                  }`}
                >
                  DE
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onSignOut}
              aria-label="Logout / Switch Account"
              title={t(lang, 'sign_out')}
              className="inline-flex items-center gap-1 rounded-[2px] border border-[#000000] bg-[#245987] px-2 py-0.5 text-[10px] font-bold text-white hover:bg-[#2f6ea4] whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3 w-3 shrink-0" />
              <span>{t(lang, 'sign_out')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Decorative Pixel Clouds / Starry Night Sky & Detailed Pixel-Art PIXL Skyline */}
      <div className="pointer-events-none absolute inset-x-0 top-7 bottom-8 overflow-hidden" aria-hidden="true">
        {isDark ? (
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 1200 90"
            preserveAspectRatio="xMidYMin slice"
            shapeRendering="crispEdges"
          >
            <rect x="92" y="8" width="16" height="20" fill="#fde047" />
            <rect x="88" y="12" width="24" height="12" fill="#fde047" />
            <rect x="98" y="10" width="12" height="16" fill="#0b1526" />
            <rect x="46" y="14" width="3" height="3" fill="#ffffff" />
            <rect x="164" y="10" width="4" height="4" fill="#fef08a" />
            <rect x="238" y="22" width="3" height="3" fill="#bae6fd" />
            <rect x="342" y="12" width="4" height="4" fill="#ffffff" />
            <rect x="450" y="18" width="3" height="3" fill="#fde047" />
            <rect x="536" y="8" width="4" height="4" fill="#ffffff" />
            <rect x="780" y="14" width="3" height="3" fill="#fef08a" />
            <rect x="860" y="10" width="4" height="4" fill="#bae6fd" />
            <rect x="970" y="18" width="3" height="3" fill="#ffffff" />
            <rect x="1084" y="12" width="4" height="4" fill="#fde047" />
            <rect x="1150" y="20" width="3" height="3" fill="#ffffff" />
          </svg>
        ) : (
          <>
            <svg className="absolute left-6 top-2 h-9 w-36 opacity-90" viewBox="0 0 120 32" shapeRendering="crispEdges">
              <rect x="20" y="8" width="60" height="16" fill="#ffffff" />
              <rect x="8" y="14" width="84" height="12" fill="#ffffff" />
              <rect x="32" y="2" width="32" height="10" fill="#ffffff" />
              <rect x="8" y="24" width="84" height="3" fill="#d8efff" />
            </svg>
            <svg className="absolute left-1/3 top-1 h-8 w-32 opacity-85 hidden md:block" viewBox="0 0 120 32" shapeRendering="crispEdges">
              <rect x="24" y="10" width="52" height="14" fill="#ffffff" />
              <rect x="12" y="15" width="76" height="11" fill="#ffffff" />
              <rect x="36" y="4" width="24" height="8" fill="#ffffff" />
            </svg>
            <svg className="absolute right-8 top-2 h-10 w-44 opacity-90" viewBox="0 0 140 32" shapeRendering="crispEdges">
              <rect x="30" y="6" width="72" height="16" fill="#ffffff" />
              <rect x="14" y="13" width="104" height="13" fill="#ffffff" />
              <rect x="48" y="1" width="34" height="8" fill="#ffffff" />
              <rect x="14" y="24" width="104" height="3" fill="#d8efff" />
            </svg>
          </>
        )}

        <svg
          className="absolute bottom-0 left-0 h-14 w-full"
          viewBox="0 0 1200 56"
          preserveAspectRatio="xMidYMax slice"
          shapeRendering="crispEdges"
        >
          <rect x="0" y="42" width="1200" height="14" fill={isDark ? '#0b1626' : '#89bee8'} />
          <rect x="24" y="26" width="36" height="30" fill={isDark ? '#112236' : '#77b0de'} />
          <rect x="68" y="18" width="44" height="38" fill={isDark ? '#162a42' : '#68a3d3'} />
          <rect x="124" y="30" width="32" height="26" fill={isDark ? '#112236' : '#77b0de'} />
          <rect x="240" y="22" width="48" height="34" fill={isDark ? '#162a42' : '#68a3d3'} />
          <rect x="310" y="28" width="36" height="28" fill={isDark ? '#112236' : '#77b0de'} />
          <rect x="415" y="16" width="56" height="40" fill={isDark ? '#162a42' : '#68a3d3'} />
          <rect x="492" y="26" width="34" height="30" fill={isDark ? '#112236' : '#77b0de'} />
          <rect x="570" y="20" width="44" height="36" fill={isDark ? '#1d3552' : '#4f83ae'} />
          <rect x="620" y="6" width="68" height="50" fill={isDark ? '#9a3412' : '#d9660b'} />
          <rect x="624" y="8" width="60" height="48" fill={isDark ? '#c2410c' : '#f58220'} />
          <rect x="638" y="2" width="32" height="6" fill="#1d4e78" />
          <rect x="630" y="14" width="8" height="6" fill="#fde047" />
          <rect x="644" y="14" width="8" height="6" fill="#fde047" />
          <rect x="658" y="14" width="8" height="6" fill="#38bdf8" />
          <rect x="630" y="24" width="8" height="6" fill="#38bdf8" />
          <rect x="644" y="24" width="8" height="6" fill="#fde047" />
          <rect x="658" y="24" width="8" height="6" fill="#fde047" />
          <rect x="694" y="24" width="58" height="32" fill={isDark ? '#1e3a5f' : '#2b6ca3'} />
          <rect x="768" y="14" width="46" height="42" fill={isDark ? '#1a304c' : '#5b8db8'} />
          <rect x="910" y="18" width="54" height="38" fill={isDark ? '#1a304c' : '#5b8db8'} />
          <rect x="1060" y="16" width="52" height="40" fill={isDark ? '#162a42' : '#68a3d3'} />
        </svg>
      </div>

      {/* Main Banner Row (#header): Beveled Gold PIXL HOTEL Logo on Left + White #pixls-online Box on Right (NO duplicate Enter Hotel button here) */}
      <div
        id="header"
        className="relative z-10 mx-auto flex w-full max-w-[930px] items-center justify-between gap-2 px-3 pt-3 pb-2.5"
      >
        <button
          type="button"
          onClick={() => onSelectTab('me')}
          className="group relative flex items-center gap-2 rounded-[3px] border border-[#000000] bg-gradient-to-b from-[#ffe259] via-[#ffd400] to-[#f59e0b] px-3 py-1.5 shadow-[inset_0_1px_0_#fff9c4,0_3px_0_#78350f] cursor-pointer shrink-0"
        >
          <svg className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="6" y="2" width="12" height="3" fill="#dc2626" />
            <rect x="4" y="5" width="16" height="14" fill="#1e3a8a" />
            <rect x="6" y="7" width="12" height="10" fill="#38bdf8" />
            <rect x="8" y="9" width="4" height="4" fill="#fef08a" />
            <rect x="12" y="13" width="4" height="3" fill="#ffffff" />
          </svg>
          <div className="flex items-baseline gap-1.5">
            <span className="font-pixel text-base tracking-wider text-[#111827] drop-shadow-[1px_1px_0_#ffffff] sm:text-xl">
              PIXL
            </span>
            <span className="rounded-[2px] border border-[#000000] bg-[#991b1b] px-1.5 py-0.5 font-pixel text-[8px] font-bold text-[#fef08a]">
              HOTEL
            </span>
          </div>
        </button>

        {/* Crisp White #pixls-online Counter Box on Right */}
        <div
          id="pixls-online"
          className={`relative inline-flex items-center gap-1.5 rounded-[3px] border border-[#000000] px-2.5 py-1.5 text-[10px] sm:text-[11px] font-bold shadow-[0_2px_0_rgba(0,0,0,0.22)] shrink-0 ${
            isDark
              ? 'bg-[#1e293b] text-[#f1f5f9]'
              : 'bg-[#ffffff] text-[#000000]'
          }`}
        >
          <span className="inline-block h-2.5 w-2.5 rounded-[1px] border border-[#14532d] bg-[#22c55e] shrink-0" />
          <span data-testid="cms-online-count-label" className="whitespace-nowrap">
            {onlineLabel}
          </span>
        </div>
      </div>

      {/* Row 1 (#navi): Smooth horizontally scrollable two-tone 2008 tabs */}
      <nav
        id="navi"
        aria-label="CMS sections"
        className="relative z-10 w-full max-w-full border-b border-[#000000]"
      >
        <div className="mx-auto flex w-full max-w-[930px] overflow-x-auto no-scrollbar items-end gap-1 px-2 pt-1">
          {BASE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`nav-${tab.id}-tab`}
                onClick={() => {
                  if (tab.id === 'community') {
                    onSelectCommunitySubView?.('community');
                  }
                  onSelectTab(tab.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3 text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'holo-nav-tab-selected relative -mb-[1px]'
                    : 'holo-nav-tab-blue'
                }`}
              >
                <TabIcon icon={tab.icon} />
                <span>{t(lang, tab.labelKey)}</span>
                {tab.id === 'friends' && friendsCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-[2px] border border-[#000000]/30 px-1 py-0.2 font-mono-num text-[10px] font-bold ${
                      active
                        ? 'bg-[#e3e3db] text-[#000000]'
                        : 'bg-[#164977] text-sky-100'
                    }`}
                  >
                    {friendsCount}
                  </span>
                )}
              </button>
            );
          })}

          {showHousekeeping && (
            <button
              key="housekeeping"
              type="button"
              data-testid="nav-housekeeping-tab"
              onClick={() => onSelectTab('housekeeping')}
              className={`ml-auto inline-flex items-center gap-1.5 px-3 text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'housekeeping'
                  ? 'holo-nav-tab-selected relative -mb-[1px]'
                  : 'holo-nav-tab-crimson'
              }`}
            >
              <Shield className={`h-3.5 w-3.5 ${activeTab === 'housekeeping' ? 'text-[#e2001a]' : 'text-[#fde047]'}`} />
              <span>{t(lang, 'nav_housekeeping')}</span>
            </button>
          )}

          {showBeta && (
            <button
              key="beta"
              type="button"
              data-testid="nav-beta-tab"
              onClick={() => onSelectTab('beta')}
              className={`${
                !showHousekeeping ? 'ml-auto ' : ''
              }inline-flex h-[28px] items-center gap-1.5 rounded-t-[4px] border-t border-x border-[#000000] px-3 text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'beta'
                  ? 'relative -mb-[1px] border-b border-b-[#0b1622] bg-[#0b1622] text-[#00a8e8]'
                  : 'bg-gradient-to-b from-[#00a8e8] to-[#0369a1] text-white shadow-[inset_0_1px_0_#7dd3fc] hover:from-[#38bdf8] hover:to-[#0284c7]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#fde047]" />
              <span>{t(lang, 'nav_beta')}</span>
            </button>
          )}
        </div>
      </nav>

      {/* Row 2 (#navi2): Crisp white sub-bar directly flush under #navi containing News, Badges, Rare Values, PIXL Club & Credits, and Staff */}
      <div
        id="navi2-container"
        className={`w-full border-b border-gray-300 ${
          isDark ? 'bg-[#141d2b] border-[#000000]' : 'bg-white'
        }`}
      >
        <div
          id="navi2"
          data-testid="cms-sub-navi"
          className="mx-auto flex w-full max-w-[930px] overflow-x-auto no-scrollbar items-center gap-3 px-3 py-1.5 text-xs"
        >
          <button
            type="button"
            data-testid="subnav-news-link"
            onClick={handleOpenNews}
            className={`shrink-0 whitespace-nowrap cursor-pointer hover:underline ${
              activeTab === 'community' && communitySubView === 'news'
                ? isDark
                  ? 'font-bold text-white'
                  : 'font-bold text-[#000000]'
                : isDark
                ? 'text-sky-300'
                : 'text-[#134787]'
            }`}
          >
            News
          </button>

          <span className="text-gray-300 shrink-0" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            data-testid="subnav-badges-link"
            onClick={() => onSelectTab('badges')}
            className={`shrink-0 whitespace-nowrap cursor-pointer hover:underline ${
              activeTab === 'badges'
                ? isDark
                  ? 'font-bold text-white'
                  : 'font-bold text-[#000000]'
                : isDark
                ? 'text-sky-300'
                : 'text-[#134787]'
            }`}
          >
            Badges
          </button>

          <span className="text-gray-300 shrink-0" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            data-testid="subnav-rares-link"
            onClick={() => {
              onSelectTab('community');
              onSelectCommunitySubView?.('rares');
            }}
            className={`shrink-0 whitespace-nowrap cursor-pointer hover:underline ${
              activeTab === 'community' && communitySubView === 'rares'
                ? isDark
                  ? 'font-bold text-white'
                  : 'font-bold text-[#000000]'
                : isDark
                ? 'text-sky-300'
                : 'text-[#134787]'
            }`}
          >
            Rare Values
          </button>

          <span className="text-gray-300 shrink-0" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            data-testid="subnav-shop-link"
            onClick={() => onSelectTab('shop')}
            className={`shrink-0 whitespace-nowrap cursor-pointer hover:underline ${
              activeTab === 'shop'
                ? isDark
                  ? 'font-bold text-white'
                  : 'font-bold text-[#000000]'
                : isDark
                ? 'text-sky-300'
                : 'text-[#134787]'
            }`}
          >
            PIXL Club &amp; Credits
          </button>

          <span className="text-gray-300 shrink-0" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            data-testid="subnav-staff-link"
            onClick={() => onSelectTab('staff')}
            className={`shrink-0 whitespace-nowrap cursor-pointer hover:underline ${
              activeTab === 'staff'
                ? isDark
                  ? 'font-bold text-white'
                  : 'font-bold text-[#000000]'
                : isDark
                ? 'text-sky-300'
                : 'text-[#134787]'
            }`}
          >
            Staff
          </button>
        </div>
      </div>
    </header>
  );
}
