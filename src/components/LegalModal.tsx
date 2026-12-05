import { useState } from 'react';
import { t, type AppTheme } from '../game/i18n';
import type { LanguageCode } from '../game/types';

export type LegalModalTab = 'impressum' | 'agb' | 'privacy';

export function PixlBeveledLogoBadge() {
  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#000000] bg-gradient-to-b from-[#ffe259] via-[#ffd400] to-[#f59e0b] px-2.5 py-1 shadow-[inset_0_1px_0_#fff9c4,0_2px_0_#78350f]"
      data-testid="footer-pixl-logo"
    >
      <svg
        className="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="6" y="2" width="12" height="3" fill="#dc2626" />
        <rect x="4" y="5" width="16" height="14" fill="#1e3a8a" />
        <rect x="6" y="7" width="12" height="10" fill="#38bdf8" />
        <rect x="8" y="9" width="4" height="4" fill="#fef08a" />
        <rect x="12" y="13" width="4" height="3" fill="#ffffff" />
      </svg>
      <div className="flex items-baseline gap-1">
        <span className="font-pixel text-xs tracking-wider text-[#111827] drop-shadow-[1px_1px_0_#ffffff]">
          PIXL
        </span>
        <span className="rounded-[2px] border border-[#000000] bg-[#991b1b] px-1 py-0.2 font-pixel text-[7px] font-bold text-[#fef08a]">
          HOTEL
        </span>
      </div>
    </div>
  );
}

interface PixlFooterBarProps {
  lang?: LanguageCode;
  theme?: AppTheme;
  onToggleTheme?: () => void;
  onOpenLegal: (tab: LegalModalTab) => void;
}

export function PixlFooterBar({
  lang = 'en',
  theme = 'light',
  onToggleTheme,
  onOpenLegal,
}: PixlFooterBarProps) {
  const isDark = theme === 'dark';

  return (
    <div
      id="footer"
      className="mt-auto w-full border-t border-[#000000] bg-[#173e62] text-white"
      data-testid="pixl-footer-bar"
    >
      <div className="mx-auto flex w-full max-w-[980px] flex-col items-center justify-between gap-2 px-3 py-2.5 text-[11px] sm:flex-row sm:px-4">
        {/* Left: Dark Hotel / Light Hotel toggle button + mini PIXL badge */}
        <div className="flex items-center gap-2 shrink-0">
          {onToggleTheme && (
            <button
              type="button"
              data-testid="footer-theme-toggle-btn"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1 rounded-[3px] border border-[#000000] bg-[#0f2942] px-2.5 py-1 text-[10px] font-bold text-[#ffd400] hover:bg-[#1e4368] cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
            >
              <span>{isDark ? '☀️' : '🌙'}</span>
              <span>{isDark ? (lang === 'de' ? 'Light Hotel' : 'Light Hotel') : (lang === 'de' ? 'Dark Hotel' : 'Dark Hotel')}</span>
            </button>
          )}
          <PixlBeveledLogoBadge />
        </div>

        {/* Center: © 2026 PIXL Hotel · Developed by KrawattenManni */}
        <div className="text-center text-sky-100">
          {lang === 'de' ? (
            <>
              © 2026 PIXL Hotel · Entwickelt von{' '}
              <strong className="font-extrabold text-[#ffd400]">
                KrawattenManni
              </strong>
            </>
          ) : (
            <>
              © 2026 PIXL Hotel · Developed by{' '}
              <strong className="font-extrabold text-[#ffd400]">
                KrawattenManni
              </strong>
            </>
          )}
        </div>

        {/* Right: Impressum | AGB */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold shrink-0">
          <button
            type="button"
            data-testid="footer-impressum-btn"
            onClick={() => onOpenLegal('impressum')}
            className="text-sky-200 hover:text-[#ffd400] hover:underline cursor-pointer"
          >
            {t(lang, 'legal_impressum')}
          </button>
          <span className="text-sky-300/50" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            data-testid="footer-agb-btn"
            onClick={() => onOpenLegal('agb')}
            className="text-sky-200 hover:text-[#ffd400] hover:underline cursor-pointer"
          >
            AGB
          </button>
          <span className="text-sky-300/50" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            data-testid="footer-privacy-btn"
            onClick={() => onOpenLegal('privacy')}
            className="text-sky-200 hover:text-[#ffd400] hover:underline cursor-pointer"
          >
            {t(lang, 'legal_privacy')}
          </button>
        </div>
      </div>
    </div>
  );
}

interface LegalModalProps {
  lang?: LanguageCode;
  theme?: AppTheme;
  initialTab?: LegalModalTab;
  onClose: () => void;
}

export function LegalModal({
  lang = 'en',
  initialTab = 'impressum',
  onClose,
}: LegalModalProps) {
  const [tab, setTab] = useState<LegalModalTab>(initialTab);

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4"
      data-testid="legal-modal"
    >
      <div className="client-window w-full max-w-xl overflow-hidden border border-[#000000] bg-[#ececec] text-[#111827]">
        <div
          className="client-window-bar flex items-center justify-between px-3 py-1.5"
          style={{
            background: 'linear-gradient(180deg, #3a75a8 0%, #1d4e78 100%)',
          }}
        >
          <span className="font-pixel text-[11px] font-bold text-white">
            PIXL Hotel — {t(lang, 'legal_impressum')} &amp; {t(lang, 'legal_agb')}
          </span>
          <button
            type="button"
            data-testid="legal-modal-close"
            onClick={onClose}
            className="client-close-btn"
          >
            ×
          </button>
        </div>

        <div className="flex border-b border-[#000000] bg-[#d4d4d8] px-3 pt-2 gap-1">
          {(
            [
              { id: 'impressum', label: t(lang, 'legal_impressum') },
              { id: 'agb', label: t(lang, 'legal_agb') },
              { id: 'privacy', label: t(lang, 'legal_privacy') },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-t-[3px] border-t border-x border-[#000000] px-3 py-1 text-[11px] font-bold cursor-pointer ${
                tab === item.id
                  ? 'bg-[#ffffff] text-[#0f3454]'
                  : 'bg-[#cbd5e1] text-[#334155] hover:bg-[#e2e8f0]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="max-h-[65vh] overflow-y-auto bg-white p-4 text-xs leading-relaxed space-y-3 text-[#1f2937]">
          {tab === 'impressum' && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#0f3454]">
                Impressum — PIXL Hotel (Non-Commercial Fan &amp; Portfolio Project)
              </h3>
              <p>
                <strong>Lead Developer &amp; Project Owner:</strong> KrawattenManni
              </p>
              <p>
                <strong>Contact:</strong> admin@pixlhotel.ch
              </p>
              <p>
                PIXL Hotel is an independent, non-commercial retro isometric virtual world and technical showcase developed by KrawattenManni. All pixel sprites, audio synthesis, and room engines are procedurally rendered in HTML5 Canvas &amp; Web Audio API.
              </p>
            </div>
          )}

          {tab === 'agb' && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#0f3454]">
                Terms of Service (AGB) &amp; The PIXL Way
              </h3>
              <p>
                <strong>§ 1 Scope &amp; Free Virtual World:</strong> PIXL Hotel is 100% free to play. Virtual currencies (Credits, Duckets, Diamonds, PIXL Club, and Builders Club) have no real-world monetary value.
              </p>
              <p>
                <strong>§ 2 Community Conduct (The PIXL Way):</strong> Respect all PIXL citizens. Harassment, scamming, or sharing personal data is strictly prohibited and moderated by our Staff Team.
              </p>
              <p>
                <strong>§ 3 Account Responsibility:</strong> Keep your password secure. Hotel Management will never ask for your password inside a room.
              </p>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#0f3454]">
                Copyright &amp; Data Privacy (CH-DSG / GDPR)
              </h3>
              <p>
                PIXL Hotel stores only your chosen avatar nickname, pixel outfit configuration, virtual room furniture layout, and session preferences required for gameplay synchronization.
              </p>
              <p>
                © 2026 PIXL Hotel · Developed by <strong>KrawattenManni</strong>.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-[#8f8f8f] bg-[#ececec] px-4 py-2">
          <button
            type="button"
            onClick={onClose}
            className="habbo-btn-blue px-4 py-1 text-[11px] font-bold cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
