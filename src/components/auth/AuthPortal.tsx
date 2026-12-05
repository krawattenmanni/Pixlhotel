import { AlertTriangle, Check, HelpCircle, Sparkles, Tag } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { formatOnlineCountLabel } from '../../game/clientFeatures';
import { AVATAR_LOOK_PRESETS } from '../../game/data';
import { habboAudio } from '../../game/habboAudio';
import { t, type AppTheme } from '../../game/i18n';
import type { LanguageCode, LookConfig } from '../../game/types';
import { LegalModal, PixlFooterBar, type LegalModalTab } from '../LegalModal';
import {
  GroupPixelCrest24,
  IconCoin,
  IconEnterRoom,
  IconTshirt,
  IsoHotelSkylineHeader,
} from '../PixelCmsIcons';
import {
  PixelAvatarCanvas,
  PixelBadge,
  PixelFurniCanvas,
  PixelHeadCanvas,
} from '../PixelSpriteCanvas';

interface AuthPortalProps {
  onlineCount?: number;
  lang?: LanguageCode;
  onChangeLang?: (lang: LanguageCode) => void;
  theme?: AppTheme;
  onToggleTheme?: () => void;
  onLogin: (
    username: string,
    password: string,
    rememberMe?: boolean
  ) =>
    | { ok: boolean; message: string; banInfo?: { reason: string; addedBy: string } }
    | Promise<{ ok: boolean; message: string; banInfo?: { reason: string; addedBy: string } }>;
  onRegister: (
    username: string,
    password: string,
    confirmPassword: string,
    motto: string,
    look?: LookConfig,
    mail?: string,
    gender?: 'M' | 'F'
  ) => { ok: boolean; message: string } | Promise<{ ok: boolean; message: string }>;
  onContinueAsGuest: () => void | Promise<void>;
}

const FRONTPAGE_HOTEL_TAGS: { tag: string; sizeClass: string; desc: string }[] = [
  { tag: 'lido-pool', sizeClass: 'text-[13px] font-extrabold', desc: 'Dive off the high board & splash with friends at the Lido Pool & Lido Deck!' },
  { tag: 'dragon-lamps', sizeClass: 'text-[12px] font-bold', desc: 'Collect Fire, Jade, Gold, Silver & Frost Dragon Lamps!' },
  { tag: 'thrones', sizeClass: 'text-[14px] font-extrabold', desc: 'The iconic red velvet & gold PIXL Throne!' },
  { tag: 'pixl-club', sizeClass: 'text-[12px] font-bold', desc: 'Unlock exclusive PC hairstyles, dances & multi-floor room models!' },
  { tag: 'battle-banzai', sizeClass: 'text-[11px] font-semibold', desc: 'Lock tiles in the neon Battle Banzai Arena!' },
  { tag: 'rare-trading', sizeClass: 'text-[13px] font-bold', desc: 'Trade rares & redeemable Gold Bars safely in the Rare Trading Floor!' },
  { tag: 'rooftop-cafe', sizeClass: 'text-[11px] font-semibold', desc: 'Sunset drinks overlooking the 2008 pixel skyline!' },
  { tag: 'welcome-lounge', sizeClass: 'text-[12px] font-bold', desc: 'Meet new PIXLs in the official Welcome Lounge!' },
  { tag: 'traxmachine', sizeClass: 'text-[11px] font-semibold', desc: 'Mix 4-channel 2008 chiptune beats on the interactive Traxmachine!' },
  { tag: 'badges', sizeClass: 'text-[13px] font-extrabold', desc: 'Earn and display up to 5 custom 2008 pixel-art badges from 66+ designs!' },
  { tag: 'freeze-arena', sizeClass: 'text-[11px] font-semibold', desc: 'Throw snowballs & freeze opponents in the 60s Ice Freeze Arena!' },
  { tag: 'infobus', sizeClass: 'text-[12px] font-bold', desc: 'Board the yellow PIXL Infobus in the park & vote in live community polls!' },
];

export function AuthPortal({
  onlineCount = 1,
  lang = 'en',
  onChangeLang,
  theme = 'light',
  onToggleTheme,
  onLogin,
  onRegister,
}: AuthPortalProps) {
  const isDark = theme === 'dark';

  // Login Form State (HoloCMS index.php #loginbox)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showRememberBubble, setShowRememberBubble] = useState(false);
  const [showForgotHelper, setShowForgotHelper] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<{
    ok: boolean;
    text: string;
    banInfo?: { reason: string; addedBy: string };
  } | null>(null);

  // Registration Form State (HoloCMS inline register panel)
  const [regHighlighted, setRegHighlighted] = useState(false);
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regMail, setRegMail] = useState('');
  const [regGender, setRegGender] = useState<'M' | 'F'>('M');
  const [regMotto, setRegMotto] = useState('New in PIXL Hotel!');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [regBusy, setRegBusy] = useState(false);
  const [regFeedback, setRegFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Footer Tag Cloud & Legal Modal
  const [selectedTagInfo, setSelectedTagInfo] = useState<{ tag: string; desc: string } | null>(null);
  const [legalModalTab, setLegalModalTab] = useState<LegalModalTab | null>(null);

  const regUsernameRef = useRef<HTMLInputElement | null>(null);
  const regSectionRef = useRef<HTMLDivElement | null>(null);

  const selectedLook = AVATAR_LOOK_PRESETS[selectedPresetIndex]?.look ?? AVATAR_LOOK_PRESETS[0].look;

  const focusRegistrationForm = () => {
    habboAudio.playUiClick();
    setRegHighlighted(true);
    regSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => {
      regUsernameRef.current?.focus();
    }, 80);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loginBusy) return;
    setLoginBusy(true);
    setLoginFeedback(null);
    try {
      const res = await onLogin(loginUsername, loginPassword, rememberMe);
      setLoginFeedback({ ok: res.ok, text: res.message, banInfo: res.banInfo });
    } finally {
      setLoginBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (regBusy) return;
    setRegBusy(true);
    setRegFeedback(null);
    try {
      const res = await onRegister(
        regUsername,
        regPassword,
        regConfirm,
        regMotto,
        selectedLook,
        regMail,
        regGender
      );
      setRegFeedback({ ok: res.ok, text: res.message });
    } finally {
      setRegBusy(false);
    }
  };

  return (
    <div
      id="frontpage-wrapper"
      className={`holocms-page-bg min-h-[100dvh] w-full max-w-full overflow-x-hidden flex flex-col ${
        isDark ? 'bg-[#0a0f18] text-[#f1f5f9]' : 'bg-[#e3e3db] text-[#000000]'
      }`}
    >
      {/* ===================================================================== */}
      {/* 1. TOP #header-container: SKY-BLUE GRADIENT BANNER + #pixls-online    */}
      {/* ===================================================================== */}
      <header
        id="header-container"
        data-testid="auth-header-banner"
        className={`relative w-full overflow-hidden border-b border-[#193b5c] shrink-0 ${
          isDark
            ? 'bg-gradient-to-b from-[#09111e] via-[#102038] to-[#162944]'
            : 'bg-gradient-to-b from-[#4b9cd9] via-[#7ec2f2] to-[#a7d8fa]'
        }`}
      >
        {/* Top HoloCMS Utility Strip (bg-[#0f172a] text-white px-3 py-1.5 — Dark Hotel toggle lives in bottom footer) */}
        <div className="relative z-20 border-b border-[#000000] bg-[#0f172a] text-white">
          <div className="mx-auto flex w-full max-w-[980px] items-center justify-between gap-2 px-3 py-1.5 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-pixel text-[10px] tracking-wider text-[#ffd400] shrink-0">
                PIXL HOTEL
              </span>
              <span className="text-sky-300/60 shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="truncate font-semibold text-sky-100">
                {t(lang, 'auth_subtitle')}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onChangeLang && (
                <div
                  className="inline-flex items-center rounded-[2px] border border-[#000000] bg-[#1e293b] p-0.5 text-[10px] font-bold"
                  title="Switch Language (EN / DE)"
                >
                  <button
                    type="button"
                    data-testid="auth-lang-en"
                    onClick={() => onChangeLang('en')}
                    className={`px-1.5 py-0.2 rounded-[1px] cursor-pointer ${
                      lang === 'en' ? 'bg-[#ffd400] text-black' : 'text-sky-200 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    data-testid="auth-lang-de"
                    onClick={() => onChangeLang('de')}
                    className={`px-1.5 py-0.2 rounded-[1px] cursor-pointer ${
                      lang === 'de' ? 'bg-[#ffd400] text-black' : 'text-sky-200 hover:text-white'
                    }`}
                  >
                    DE
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* True 2:1 Isometric 2008 PIXL Hotel Tower Skyline & Drifting Pixel Clouds */}
        <div className="pointer-events-none absolute inset-x-0 top-6 bottom-0 overflow-hidden" aria-hidden="true">
          <IsoHotelSkylineHeader isDark={isDark} />
        </div>

        {/* Main Header Content inside 980px container: Beveled Gold PIXL HOTEL Logo Left + Crisp White #pixls-online Counter Box Right */}
        <div id="header" className="relative z-10 mx-auto flex w-full max-w-[980px] flex-wrap items-center justify-between gap-3 px-3 pt-4 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-[3px] border border-[#000000] bg-gradient-to-b from-[#ffe259] via-[#ffd400] to-[#f59e0b] px-3.5 py-1.5 shadow-[inset_0_1px_0_#fff9c4,0_3px_0_#78350f]">
              <svg className="h-6 w-6 shrink-0" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
                <rect x="6" y="2" width="12" height="3" fill="#dc2626" />
                <rect x="4" y="5" width="16" height="14" fill="#1e3a8a" />
                <rect x="6" y="7" width="12" height="10" fill="#38bdf8" />
                <rect x="8" y="9" width="4" height="4" fill="#fef08a" />
                <rect x="12" y="13" width="4" height="3" fill="#ffffff" />
              </svg>
              <div className="flex items-baseline gap-1.5">
                <span className="font-pixel text-lg tracking-wider text-[#111827] drop-shadow-[1px_1px_0_#ffffff] sm:text-2xl">
                  PIXL
                </span>
                <span className="rounded-[2px] border border-[#000000] bg-[#991b1b] px-1.5 py-0.5 font-pixel text-[8px] font-bold text-[#fef08a] sm:text-[10px]">
                  HOTEL
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Crisp White #pixls-online Counter Box (#ffffff rounded pixel container) */}
            <div
              id="pixls-online"
              className={`relative inline-flex items-center gap-2 rounded-[3px] border border-[#000000] px-3 py-1.5 text-[11px] font-bold shadow-[0_2px_0_rgba(0,0,0,0.22)] ${
                isDark
                  ? 'bg-[#1e293b] text-[#f8fafc]'
                  : 'bg-[#ffffff] text-[#000000]'
              }`}
            >
              <span className="inline-block h-2.5 w-2.5 rounded-[1px] border border-[#14532d] bg-[#22c55e]" />
              <span data-testid="auth-online-count-label">
                {formatOnlineCountLabel(onlineCount)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* MAIN 2008 HOLOCMS 980px FULL-HEIGHT CONTAINER (#container -> #content)*/}
      {/* ===================================================================== */}
      <main
        id="container"
        className={`max-w-[980px] w-full mx-auto flex-1 flex flex-col justify-between border-x shadow-xs ${
          isDark
            ? 'bg-[#141d2b] border-[#2b3a52] text-[#f1f5f9]'
            : 'bg-white border-[#c4c4bc] text-[#000000]'
        }`}
      >
        <div id="content" className="flex-1 flex flex-col gap-3 p-3">
          {/* Responsive Mobile / Tablet / Desktop Column Flow:
              Mobile (< 768px): Sign in (order-1), Register (order-2), Panorama & Rare Showcase (order-3).
              Tablet & Desktop (md: >= 768px): 12-column grid (col-span-7 left / col-span-5 right) */}
          <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-stretch">
            {/* =============================================================== */}
            {/* 2. LEFT COLUMN (#column1 — col-span-7):                         */}
            {/*    PIXL Hotel Panorama + "Join now, it's free »" + Inline Reg   */}
            {/* =============================================================== */}
            <div id="column1" className="contents md:col-span-7 md:flex md:flex-col md:gap-3 min-w-0">
              {/* #frontpage-image: Large 2008 Pixel-Art PIXL Hotel Panorama */}
              <div
                id="frontpage-image"
                data-testid="auth-panoramic-showcase"
                className="order-3 md:order-1 relative overflow-hidden rounded-[6px] border border-[#000000] bg-[#1e3a5f] shadow-[0_2px_0_rgba(0,0,0,0.2)]"
              >
                {/* Detailed 2008 Isometric PIXL Hotel Panorama Scene */}
                <div
                  className={`relative min-h-[245px] sm:min-h-[275px] w-full overflow-hidden p-3.5 flex flex-col justify-between ${
                    isDark
                      ? 'bg-gradient-to-b from-[#0b172a] via-[#132a4a] to-[#1a365d]'
                      : 'bg-gradient-to-b from-[#3b82f6] via-[#60a5fa] to-[#93c5fd]'
                  }`}
                >
                  {/* Pixel Art Panoramic Isometric Cutaway Backdrop SVG */}
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    viewBox="0 0 680 300"
                    preserveAspectRatio="xMidYMid slice"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    {isDark ? (
                      <>
                        <rect x="40" y="20" width="4" height="4" fill="#fde047" />
                        <rect x="140" y="34" width="3" height="3" fill="#ffffff" />
                        <rect x="290" y="18" width="4" height="4" fill="#bae6fd" />
                        <rect x="460" y="28" width="3" height="3" fill="#fde047" />
                        <rect x="610" y="22" width="4" height="4" fill="#ffffff" />
                      </>
                    ) : (
                      <>
                        <rect x="30" y="20" width="84" height="14" fill="#ffffff" opacity="0.85" />
                        <rect x="44" y="12" width="52" height="10" fill="#ffffff" opacity="0.85" />
                        <rect x="470" y="18" width="96" height="14" fill="#ffffff" opacity="0.85" />
                        <rect x="490" y="10" width="56" height="10" fill="#ffffff" opacity="0.85" />
                      </>
                    )}

                    {/* Isometric Checkered Terrace & Lido Pool Deck */}
                    <rect x="0" y="176" width="680" height="124" fill={isDark ? '#1e293b' : '#d97706'} />
                    <rect x="0" y="176" width="680" height="6" fill="#000000" />
                    <rect x="0" y="182" width="680" height="8" fill={isDark ? '#334155' : '#fbbf24'} />

                    {/* Lido Swimming Pool Basin on Right */}
                    <rect x="360" y="196" width="295" height="90" fill="#000000" />
                    <rect x="364" y="200" width="287" height="82" fill="#0284c7" />
                    <rect x="368" y="204" width="279" height="74" fill="#38bdf8" />
                    <rect x="386" y="218" width="36" height="4" fill="#bae6fd" />
                    <rect x="462" y="236" width="48" height="4" fill="#e0f2fe" />
                    <rect x="548" y="222" width="42" height="4" fill="#bae6fd" />
                    <rect x="420" y="256" width="52" height="4" fill="#bae6fd" />

                    {/* Iconic Orange 2008 PIXL Hotel Citadel Building */}
                    <rect x="220" y="42" width="164" height="140" fill="#000000" />
                    <rect x="224" y="46" width="156" height="132" fill="#ea580c" />
                    <rect x="228" y="50" width="148" height="124" fill="#f97316" />
                    <rect x="252" y="28" width="100" height="16" fill="#000000" />
                    <rect x="256" y="32" width="92" height="12" fill="#1d4e78" />
                    {[62, 86, 110, 134].map((wy) =>
                      [242, 268, 294, 320, 346].map((wx, idx) => (
                        <rect
                          key={`${wx}-${wy}`}
                          x={wx}
                          y={wy}
                          width="14"
                          height="14"
                          fill={(wx + wy + idx) % 3 === 0 ? '#38bdf8' : '#fef08a'}
                          stroke="#000000"
                          strokeWidth="2"
                        />
                      ))
                    )}

                    {/* Left VIP Lounge Wing */}
                    <rect x="26" y="96" width="196" height="86" fill="#000000" />
                    <rect x="30" y="100" width="188" height="78" fill="#1e3a8a" />
                    <rect x="34" y="104" width="180" height="70" fill="#2563eb" />
                    <rect x="46" y="116" width="38" height="26" fill="#fef08a" stroke="#000000" strokeWidth="2" />
                    <rect x="98" y="116" width="38" height="26" fill="#7dd3fc" stroke="#000000" strokeWidth="2" />
                    <rect x="150" y="116" width="38" height="26" fill="#fef08a" stroke="#000000" strokeWidth="2" />
                  </svg>

                  {/* Top Headline Banner Overlay */}
                  <div className="relative z-10 flex flex-wrap items-start justify-between gap-2.5">
                    <div className="max-w-sm rounded-[3px] border border-[#000000] bg-[#111827]/90 px-3 py-2 text-white shadow-[0_2px_0_rgba(0,0,0,0.45)]">
                      <div className="flex items-center gap-1.5">
                        <PixelBadge code="ADM" />
                        <span className="font-pixel text-[9px] uppercase tracking-wider text-[#fde047]">
                          2008 SHOCKWAVE EDITION
                        </span>
                      </div>
                      <h1 className="mt-1 font-pixel text-xs sm:text-sm font-bold leading-snug text-white">
                        Make friends, join the fun, get noticed!
                      </h1>
                      <p className="mt-1 text-[11px] leading-snug text-sky-100">
                        Design your own isometric pixel rooms, collect rare Dragon Lamps &amp; Thrones, trade with friends, and hang out at the Lido Pool!
                      </p>
                    </div>

                    {/* Signature Beveled Green "Join now, it's free »" CTA Button */}
                    <button
                      type="button"
                      id="join-now-button"
                      data-testid="frontpage-join-now-btn"
                      onClick={focusRegistrationForm}
                      style={{
                        background: 'linear-gradient(180deg, #4cd137 0%, #2b8a1e 100%)',
                        boxShadow: 'inset 0 2px 0 #a3e635, 0 3px 0 #000000',
                      }}
                      className="rounded-[3px] border-2 border-[#000000] px-3.5 py-2.5 text-left text-white hover:brightness-105 active:translate-y-[1px] cursor-pointer transition-transform shrink-0"
                    >
                      <span className="block font-pixel text-xs sm:text-sm font-bold tracking-wide drop-shadow-[0_1px_0_#000000]">
                        Join now, it&apos;s free &raquo;
                      </span>
                      <span className="mt-0.5 block text-[10px] font-bold text-[#ecfccb]">
                        2,500 Credits + 31d PIXL Club Free!
                      </span>
                    </button>
                  </div>

                  {/* Bottom Animated Pixel Scene: Avatare + Dragon Lamp + Throne + Speech Bubbles */}
                  <div className="relative z-10 mt-4 flex flex-wrap items-end justify-between gap-2 pt-2">
                    <div className="flex items-end gap-1.5 sm:gap-2.5">
                      <div className="flex flex-col items-center">
                        <div className="mb-1 rounded-[2px] border border-[#000000] bg-white px-2 py-0.5 text-[10px] font-bold text-[#111827] shadow-[0_1px_0_#000]">
                          Welcome to PIXL!
                        </div>
                        <PixelAvatarCanvas
                          look={AVATAR_LOOK_PRESETS[0].look}
                          pose="wave"
                          scale={1.4}
                        />
                      </div>

                      <div className="hidden sm:flex items-end gap-1 pb-1">
                        <PixelFurniCanvas furniId="throne" size={52} />
                        <PixelFurniCanvas furniId="fire_dragon" state={1} size={52} />
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="mb-1 rounded-[2px] border border-[#000000] bg-[#fef08a] px-2 py-0.5 text-[10px] font-bold text-[#111827] shadow-[0_1px_0_#000]">
                          Lido Pool party! ♪
                        </div>
                        <PixelAvatarCanvas
                          look={AVATAR_LOOK_PRESETS[1].look}
                          pose="dance"
                          scale={1.4}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-[2px] border border-[#000000] bg-[#0f172a]/90 px-2.5 py-1 text-[10px] font-bold text-white">
                      <span className="inline-flex items-center gap-1 text-[#fde047]">
                        <IconCoin /> 2,500c
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="inline-flex items-center gap-1 text-[#e9d5ff]">
                        <Sparkles className="h-3.5 w-3.5 text-[#c084fc]" /> 1,200d
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="inline-flex items-center gap-1 text-[#86efac]">
                        <PixelBadge code="PC" /> 31d PC
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ============================================================= */}
              {/* INLINE 2008 HOLOCMS REGISTRATION BOX (.cbb.green)             */}
              {/* ============================================================= */}
              <div
                ref={regSectionRef}
                id="inline-registration-box"
                className={`order-2 md:order-2 flex-1 cbb green transition-shadow ${
                  regHighlighted ? 'ring-2 ring-[#4ab501]' : ''
                }`}
              >
                <h2 className="title">Register Your Free PIXL Avatar</h2>

                <form onSubmit={handleRegisterSubmit} className="p-3 space-y-2.5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    {/* Left: Account Credentials */}
                    <div className="sm:col-span-7 space-y-2">
                      <div>
                        <label
                          htmlFor="reg-username"
                          className={`block text-[10px] font-bold uppercase ${
                            isDark ? 'text-slate-200' : 'text-[#000000]'
                          }`}
                        >
                          1. Choose PIXL Username (3-18 chars)
                        </label>
                        <input
                          ref={regUsernameRef}
                          id="reg-username"
                          type="text"
                          value={regUsername}
                          onChange={(e) => setRegUsername(e.target.value)}
                          placeholder="e.g. PixelKing"
                          maxLength={18}
                          className="login-field mt-0.5 w-full rounded-[2px] font-bold"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="reg-password"
                            className={`block text-[10px] font-bold uppercase ${
                              isDark ? 'text-slate-200' : 'text-[#000000]'
                            }`}
                          >
                            2. Password
                          </label>
                          <input
                            id="reg-password"
                            type="password"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Min 4 chars"
                            className="login-field mt-0.5 w-full rounded-[2px] font-bold"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="reg-confirm"
                            className={`block text-[10px] font-bold uppercase ${
                              isDark ? 'text-slate-200' : 'text-[#000000]'
                            }`}
                          >
                            3. Confirm
                          </label>
                          <input
                            id="reg-confirm"
                            type="password"
                            value={regConfirm}
                            onChange={(e) => setRegConfirm(e.target.value)}
                            placeholder="Repeat password"
                            className="login-field mt-0.5 w-full rounded-[2px] font-bold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="reg-mail"
                            className={`block text-[10px] font-bold uppercase ${
                              isDark ? 'text-slate-200' : 'text-[#000000]'
                            }`}
                          >
                            4. E-Mail Address
                          </label>
                          <input
                            id="reg-mail"
                            type="email"
                            value={regMail}
                            onChange={(e) => setRegMail(e.target.value)}
                            placeholder="you@pixlhotel.ch"
                            className="login-field mt-0.5 w-full rounded-[2px]"
                          />
                        </div>

                        <div>
                          <span
                            id="reg-gender-label"
                            className={`block text-[10px] font-bold uppercase ${
                              isDark ? 'text-slate-200' : 'text-[#000000]'
                            }`}
                          >
                            5. Gender
                          </span>
                          <input id="reg-gender" type="hidden" value={regGender} readOnly />
                          <div
                            className="mt-0.5 grid grid-cols-2 gap-1.5"
                            role="group"
                            aria-labelledby="reg-gender-label"
                          >
                            <button
                              type="button"
                              data-testid="reg-gender-m-btn"
                              onClick={() => {
                                habboAudio.playUiClick();
                                setRegGender('M');
                              }}
                              className={`rounded-[2px] border border-[#000000] py-1 text-[11px] font-bold cursor-pointer ${
                                regGender === 'M'
                                  ? 'bg-[#2767a7] text-white'
                                  : 'bg-white text-[#1e293b] hover:bg-slate-100'
                              }`}
                            >
                              ♂ Boy (M)
                            </button>
                            <button
                              type="button"
                              data-testid="reg-gender-f-btn"
                              onClick={() => {
                                habboAudio.playUiClick();
                                setRegGender('F');
                              }}
                              className={`rounded-[2px] border border-[#000000] py-1 text-[11px] font-bold cursor-pointer ${
                                regGender === 'F'
                                  ? 'bg-[#c73c3c] text-white'
                                  : 'bg-white text-[#1e293b] hover:bg-slate-100'
                              }`}
                            >
                              ♀ Girl (F)
                            </button>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="reg-motto"
                          className={`block text-[10px] font-bold uppercase ${
                            isDark ? 'text-slate-200' : 'text-[#000000]'
                          }`}
                        >
                          6. Starter Motto
                        </label>
                        <input
                          id="reg-motto"
                          type="text"
                          value={regMotto}
                          onChange={(e) => setRegMotto(e.target.value)}
                          maxLength={42}
                          className="login-field mt-0.5 w-full rounded-[2px]"
                        />
                      </div>
                    </div>

                    {/* Right: 2008 Avatar Preset Selector */}
                    <div className="sm:col-span-5 flex flex-col justify-between rounded-[2px] border border-[#000000] bg-[#ececec] p-2.5 text-[#000000]">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase">
                          7. Avatar Look
                        </span>
                        <button
                          type="button"
                          data-testid="reg-cycle-preset-btn"
                          onClick={() => {
                            habboAudio.playUiClick();
                            setSelectedPresetIndex((prev) => (prev + 1) % AVATAR_LOOK_PRESETS.length);
                          }}
                          className="habbo-btn-blue px-2 py-0.5 text-[10px] font-bold cursor-pointer"
                        >
                          Next Look &raquo;
                        </button>
                      </div>

                      <div className="my-1.5 flex items-center justify-center gap-2 rounded-[2px] border border-[#888888] bg-white py-1.5">
                        <PixelAvatarCanvas look={selectedLook} pose="wave" scale={1.3} />
                        <div className="text-left">
                          <p className="text-[11px] font-bold text-[#000000]">
                            {AVATAR_LOOK_PRESETS[selectedPresetIndex]?.name}
                          </p>
                          <p className="text-[9px] text-[#555555]">
                            Full wardrobe in-hotel!
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-6 gap-1">
                        {AVATAR_LOOK_PRESETS.map((preset, idx) => {
                          const active = idx === selectedPresetIndex;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                habboAudio.playUiClick();
                                setSelectedPresetIndex(idx);
                              }}
                              title={preset.name}
                              className={`flex flex-col items-center justify-center rounded-[2px] border p-0.5 cursor-pointer ${
                                active
                                  ? 'border-[#000000] bg-[#dafdc2]'
                                  : 'border-[#888888] bg-white hover:bg-[#f1f5f9]'
                              }`}
                            >
                              <PixelHeadCanvas look={preset.look} size={22} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {regFeedback && (
                    <div
                      role="status"
                      className={`rounded-[2px] border px-3 py-1.5 text-[11px] font-bold ${
                        regFeedback.ok
                          ? 'border-[#1f4f09] bg-[#ecfdf5] text-[#14532d]'
                          : 'border-[#000000] bg-[#e2001a] text-white'
                      }`}
                    >
                      {regFeedback.text}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#cccccc]">
                    <span className="text-[10px] text-[#555555]">
                      Instant check-in · Saved to PostgreSQL database
                    </span>
                    <button
                      type="submit"
                      disabled={regBusy}
                      className="habbo-btn-green px-4 py-1.5 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                    >
                      {regBusy ? 'Creating PIXL...' : 'Create Avatar & Enter Hotel »'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* =============================================================== */}
            {/* 3. RIGHT COLUMN (#column2 — col-span-5 flex flex-col gap-3):    */}
            {/*    .action-error.flash-message + .cbb.loginbox + Promo Banner   */}
            {/* =============================================================== */}
            <aside
              id="column2"
              className="contents md:col-span-5 md:flex md:flex-col md:gap-3 min-w-0"
            >
              <div className="order-1 md:order-1 space-y-2.5">
                {/* .action-error.flash-message (#e2001a with white text) */}
                {loginFeedback && !loginFeedback.ok && (
                  <div
                    role="alert"
                    data-testid={loginFeedback.banInfo ? 'login-ban-alert' : 'login-feedback'}
                    className="action-error flash-message p-2.5 text-white shadow-[0_2px_0_rgba(0,0,0,0.2)]"
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#fef08a] mt-0.5" />
                      <div className="text-[11px] font-bold">
                        {loginFeedback.banInfo ? (
                          <div>
                            <p className="uppercase tracking-wider text-[#fef08a]">
                              Account Suspended by Hotel Staff
                            </p>
                            <p className="mt-1">{loginFeedback.text}</p>
                            <p className="mt-1 text-[10px] text-red-100">
                              Reason: <strong>{loginFeedback.banInfo.reason}</strong> · Moderator:{' '}
                              <strong>{loginFeedback.banInfo.addedBy}</strong>
                            </p>
                          </div>
                        ) : (
                          <p>{loginFeedback.text}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {loginFeedback && loginFeedback.ok && (
                  <div
                    role="status"
                    data-testid="login-feedback"
                    className="action-confirmation flash-message rounded-[3px] border border-[#000000] bg-[#4ab501] p-2.5 text-[11px] font-bold text-white"
                  >
                    {loginFeedback.text}
                  </div>
                )}

                {/* .cbb.loginbox: Exact 2008 HoloCMS Login Box (#6b6b6b header, #b4b4ae .i3 body) */}
                <div id="loginbox" className="cbb loginbox">
                  <h2 className="title">Sign in</h2>

                  <div className="i3 box-content p-3 space-y-2.5">
                    <form onSubmit={handleLoginSubmit} className="login-form space-y-2.5">
                      <div>
                        <label
                          htmlFor="login-username"
                          className="block text-[11px] font-bold"
                        >
                          Username:
                        </label>
                        <input
                          id="login-username"
                          type="text"
                          value={loginUsername}
                          onChange={(e) => setLoginUsername(e.target.value)}
                          placeholder="Enter your PIXL username"
                          autoComplete="username"
                          className="login-field mt-1 w-full rounded-[2px] font-bold"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="login-password"
                          className="block text-[11px] font-bold"
                        >
                          Password:
                        </label>
                        <input
                          id="login-password"
                          type="password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          className="login-field mt-1 w-full rounded-[2px] font-bold"
                        />
                      </div>

                      {/* Remember Me Checkbox + Sign In Button Row */}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <label
                          htmlFor="_login_remember_me"
                          className="inline-flex items-center gap-1.5 cursor-pointer select-none"
                        >
                          <input
                            id="_login_remember_me"
                            data-testid="remember-me-toggle"
                            type="checkbox"
                            checked={rememberMe}
                            onFocus={() => setShowRememberBubble(true)}
                            onChange={(e) => {
                              setRememberMe(e.target.checked);
                              setShowRememberBubble(e.target.checked);
                            }}
                            className="h-3.5 w-3.5 rounded-[1px] border border-[#000000] accent-[#2767a7]"
                          />
                          <span className="text-[11px] font-bold">
                            {t(lang, 'auth_remember_me')}
                          </span>
                        </label>

                        <button
                          type="submit"
                          id="login-submit-button"
                          disabled={loginBusy}
                          className="habbo-btn-green px-3.5 py-1 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                        >
                          {loginBusy ? 'Signing in...' : 'Sign in'}
                        </button>
                      </div>

                      {/* Classic 2008 HoloCMS #remember-me-notification Speech Bubble Warning */}
                      {(rememberMe || showRememberBubble) && (
                        <div
                          id="remember-me-notification"
                          data-testid="remember-me-notification"
                          className="relative mt-2 w-full rounded-[3px] border border-[#000000] bg-[#fef9c3] p-2 text-[10px] leading-snug text-[#713f12] shadow-[0_2px_0_rgba(0,0,0,0.18)]"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute -top-1.5 left-4 h-2.5 w-2.5 rotate-45 border-l border-t border-[#000000] bg-[#fef9c3]"
                          />
                          <p className="font-bold">
                            If you check &ldquo;Remember me&rdquo;, you will stay signed in on this computer until you click &ldquo;Sign out&rdquo;.
                          </p>
                          <p className="mt-0.5 text-[10px] font-semibold text-[#854d0e]">
                            Do not check this on a public or shared computer!
                          </p>
                        </div>
                      )}
                    </form>

                    {/* Bottom Links inside Loginbox: Register for free + I forgot my password/username */}
                    <div className="border-t border-[#8e8e88] pt-2 space-y-1 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span>New to PIXL?</span>
                        <button
                          type="button"
                          data-testid="loginbox-register-free-link"
                          onClick={focusRegistrationForm}
                          className="font-bold text-[#fc6204] bg-white border border-[#555555] rounded-[2px] px-2 py-0.5 hover:underline cursor-pointer"
                        >
                          Register for free &raquo;
                        </button>
                      </div>

                      <div>
                        <button
                          type="button"
                          data-testid="forgot-password-link"
                          onClick={() => setShowForgotHelper((v) => !v)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold underline cursor-pointer"
                        >
                          <HelpCircle className="h-3 w-3" />
                          I forgot my password/username
                        </button>

                        {showForgotHelper && (
                          <div
                            data-testid="forgot-password-helper"
                            className="mt-1.5 rounded-[2px] border border-[#000000] bg-white p-2 text-[10px] text-[#000000]"
                          >
                            <p className="font-bold text-[#2767a7]">
                              Account Recovery Help:
                            </p>
                            <p className="mt-0.5 leading-snug">
                              Contact a PIXL Hotel Administrator or Moderator via Support (admin@pixlhotel.ch) or register a new PIXL avatar on the left!
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom 2008 Pixel-Art Promo Landing Banner Card (.cbb.hcred) below the Login Box — aligned cleanly to match left column height */}
              <div
                id="frontpage-promo-card"
                data-testid="frontpage-promo-card"
                className="order-3 md:order-2 cbb hcred flex-1 flex flex-col"
              >
                <h2 className="title">PIXL Club &amp; Rare Showcase</h2>

                <div className="box-content flex-1 p-3 flex flex-col justify-between gap-2.5">
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-[12px] font-bold text-[#991b1b]">
                        12 Room Models &amp; 66 Pixel Badges!
                      </h3>
                      <p className="text-[10px] leading-snug">
                        Build multi-level split staircase lofts, stack rare furniture, swim at the Lido Deck, and unlock custom 2008 pixel badges!
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-bold text-[#14532d]">
                        <span className="inline-flex items-center gap-0.5">
                          <Check className="h-3 w-3" /> 14 Public Rooms
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-0.5">
                          <Check className="h-3 w-3" /> Live Trading
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center rounded-[3px] border border-[#000000] bg-white p-1.5 shrink-0">
                      <PixelFurniCanvas furniId="majestic_chair" size={54} />
                      <span className="mt-0.5 font-pixel text-[8px] text-[#d64242]">RARE</span>
                    </div>
                  </div>

                  {/* Classic 2008 Collector Strip inside Rare Showcase to balance column height */}
                  <div className="grid grid-cols-3 gap-1.5 rounded-[4px] border border-[#c9a363] bg-white/80 p-2 text-center text-[#3b1900]">
                    <div className="flex flex-col items-center">
                      <PixelFurniCanvas furniId="fire_dragon" state={1} size={36} />
                      <span className="mt-0.5 text-[9px] font-bold">Dragon Lamps</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <PixelFurniCanvas furniId="throne" size={36} />
                      <span className="mt-0.5 text-[9px] font-bold">PIXL Throne</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <PixelFurniCanvas furniId="hc_sofa" size={36} />
                      <span className="mt-0.5 text-[9px] font-bold">PC Club Sofa</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#c9a363] pt-2 text-[10px]">
                    <span className="font-bold text-[#78350f]">
                      Free Starter Pack: 2,500c + 31d PC
                    </span>
                    <button
                      type="button"
                      onClick={focusRegistrationForm}
                      className="habbo-btn-gold px-2.5 py-0.5 text-[10px] font-bold cursor-pointer shrink-0"
                    >
                      Claim Free PC &raquo;
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* ================================================================= */}
          {/* 4. FULL-WIDTH BOTTOM FRONTPAGE HABBLETS (Fills Tablet Portrait)   */}
          {/* ================================================================= */}
          <div className="space-y-3">
            {/* 4A. Classic 2008 "PIXLs like..." Tag Cloud Habblet */}
            <div
              id="tag-cloud-slim"
              data-testid="tag-cloud-slim"
              className="cbb default px-3 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#000000] bg-[#fc6204] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
                  <Tag className="h-3 w-3" />
                  PIXLs like...
                </span>

                <ul className="tag-list inline-flex flex-wrap items-center gap-x-3 gap-y-1 list-none m-0 p-0">
                  {FRONTPAGE_HOTEL_TAGS.map((item) => {
                    const isSelected = selectedTagInfo?.tag === item.tag;
                    return (
                      <li key={item.tag} className="inline">
                        <button
                          type="button"
                          onClick={() => {
                            habboAudio.playUiClick();
                            setSelectedTagInfo(item);
                            setRegMotto(`I love #${item.tag} in PIXL Hotel!`);
                          }}
                          className={`${item.sizeClass} cursor-pointer hover:underline ${
                            isSelected
                              ? 'text-[#fc6204] underline'
                              : isDark
                              ? 'text-sky-300 hover:text-[#fde047]'
                              : 'text-[#134787] hover:text-[#fc6204]'
                          }`}
                        >
                          {item.tag}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {selectedTagInfo && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-[3px] border border-[#888888] bg-[#fff6ee] px-2.5 py-1 text-[11px] font-bold text-[#000000]">
                  <span>
                    <strong className="text-[#fc6204]">#{selectedTagInfo.tag}:</strong>{' '}
                    {selectedTagInfo.desc}
                  </span>
                  <button
                    type="button"
                    onClick={focusRegistrationForm}
                    className="habbo-btn-green px-2 py-0.5 text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    Join &amp; Tag &raquo;
                  </button>
                </div>
              )}
            </div>

            {/* 4B. 3-Column "Inside PIXL Hotel" Feature Strip (grid-cols-1 sm:grid-cols-3 gap-3) */}
            <div
              id="inside-pixl-feature-strip"
              data-testid="inside-pixl-feature-strip"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {/* Card 1: 14 Isometric Public Rooms */}
              <div className="cbb blue flex flex-col">
                <h2 className="title">14 Isometric Public Rooms</h2>
                <div className="p-2.5 flex-1 flex items-start gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#2767a7] bg-[#f1f8ff]">
                    <IconEnterRoom />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-bold text-[#134787]">
                      Authentic 2008 2:1 Architecture
                    </p>
                    <p className="text-[10px] leading-snug text-[#444444]">
                      Explore <strong>Lido Pool &amp; Lido Deck</strong>, <strong>Welcome Lounge</strong>, <strong>Infobus Park</strong>, and <strong>Battle Banzai</strong>!
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: 100% Free-to-Play Economy */}
              <div className="cbb orange flex flex-col">
                <h2 className="title">100% Free-to-Play Economy</h2>
                <div className="p-2.5 flex-1 flex items-start gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#d97706] bg-[#fff6ee]">
                    <IconCoin />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-bold text-[#c85808]">
                      Earn Taler &amp; Duckets Daily
                    </p>
                    <p className="text-[10px] leading-snug text-[#444444]">
                      Includes <strong>15-Min Payday</strong>, <strong>Daily Quests</strong>, and <strong>Tradeable Gold Bars &amp; Safe Trading</strong>!
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: 2008 Visual Wardrobe & Groups */}
              <div className="cbb green flex flex-col">
                <h2 className="title">2008 Visual Wardrobe &amp; Groups</h2>
                <div className="p-2.5 flex-1 flex items-start gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#3ba800] bg-[#ebffd9] gap-0.5">
                    <IconTshirt />
                    <GroupPixelCrest24 groupId="grp_hc" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-bold text-[#286100]">
                      Express Your PIXL Style
                    </p>
                    <p className="text-[10px] leading-snug text-[#444444]">
                      Customize with <strong>Pixel Hats &amp; Accessories</strong>, <strong>66 Badges</strong>, and our <strong>Custom Group Editor</strong>!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Bottom Dark-Blue #footer Bar inside #container (mt-auto) */}
        <PixlFooterBar
          lang={lang}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenLegal={(tab) => setLegalModalTab(tab)}
        />
      </main>

      {legalModalTab && (
        <LegalModal
          lang={lang}
          theme={theme}
          initialTab={legalModalTab}
          onClose={() => setLegalModalTab(null)}
        />
      )}
    </div>
  );
}
