import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  roomName: string;
  onComplete: () => void;
}

const DOT_FRAMES = [
  'opening PIXL   ',
  'opening PIXL.  ',
  'opening PIXL.. ',
  'opening PIXL...',
];

export function LoadingScreen({ roomName, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(12);
  const [dotIdx, setDotIdx] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1250;
    let raf = 0;
    let completed = false;

    const advance = (now: number) => {
      if (completed) return;
      const elapsed = now - start;
      const pct = Math.min(100, Math.round(12 + (elapsed / duration) * 88));
      setProgress(pct);
      setDotIdx(Math.floor(elapsed / 260) % DOT_FRAMES.length);
      if (elapsed < duration) {
        raf = requestAnimationFrame(advance);
      } else {
        completed = true;
        onComplete();
      }
    };

    raf = requestAnimationFrame(advance);
    const interval = window.setInterval(() => {
      advance(performance.now());
    }, 50);

    return () => {
      completed = true;
      cancelAnimationFrame(raf);
      window.clearInterval(interval);
    };
  }, [onComplete]);

  return (
    <div
      id="clientembed-loader"
      data-testid="hotel-loading-screen"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#000000] text-white select-none p-4"
    >
      {/* Classic 2008 Shockwave Preloader Emblem */}
      <div className="mb-5 flex flex-col items-center">
        <div className="mb-4 border border-[#333333] bg-[#0f1722] p-3 rounded-[2px] shadow-[inset_0_0_0_1px_#27415c]">
          <svg className="h-28 w-44" viewBox="0 0 180 120" shapeRendering="crispEdges">
            <rect x="0" y="0" width="180" height="120" fill="#09131f" />
            <rect x="0" y="104" width="180" height="16" fill="#173e62" />
            {/* Isometric PIXL Hotel Tower */}
            <rect x="56" y="16" width="68" height="90" fill="#d97706" stroke="#000000" strokeWidth="1" />
            <rect x="64" y="8" width="52" height="8" fill="#b45309" stroke="#000000" strokeWidth="1" />
            <rect x="76" y="2" width="28" height="6" fill="#ffd400" stroke="#000000" strokeWidth="1" />
            {/* Lit Hotel Windows */}
            <rect x="68" y="24" width="9" height="9" fill="#fef08a" />
            <rect x="85" y="24" width="9" height="9" fill="#fef08a" />
            <rect x="102" y="24" width="9" height="9" fill="#38bdf8" />
            <rect x="68" y="40" width="9" height="9" fill="#38bdf8" />
            <rect x="85" y="40" width="9" height="9" fill="#fef08a" />
            <rect x="102" y="40" width="9" height="9" fill="#fef08a" />
            <rect x="68" y="56" width="9" height="9" fill="#fef08a" />
            <rect x="85" y="56" width="9" height="9" fill="#38bdf8" />
            <rect x="102" y="56" width="9" height="9" fill="#fef08a" />
            {/* Entrance Canopy */}
            <rect x="74" y="82" width="32" height="6" fill="#e2001a" />
            <rect x="78" y="88" width="24" height="18" fill="#0f2336" />
            {/* Side Atrium Wings */}
            <rect x="22" y="50" width="34" height="56" fill="#2767a7" stroke="#000000" strokeWidth="1" />
            <rect x="124" y="44" width="34" height="62" fill="#2767a7" stroke="#000000" strokeWidth="1" />
          </svg>
        </div>

        <div className="flex items-center gap-2 border border-[#000000] bg-gradient-to-b from-[#ffe259] via-[#ffd400] to-[#f59e0b] px-4 py-1.5 rounded-[2px] shadow-[inset_0_1px_0_#fff7b2,0_2px_0_#78350f]">
          <span className="font-pixel text-2xl text-[#111827] tracking-tight">PIXL</span>
          <span className="border border-[#000000] bg-[#9e1b1b] px-1.5 py-0.5 font-pixel text-[10px] font-bold text-[#fef08a] rounded-[2px]">
            HOTEL
          </span>
        </div>
      </div>

      {/* Authentic 2008 Orange/Gold Pixel Progress Bar & Cycling "opening PIXL..." Text */}
      <div className="w-72 sm:w-80 border border-[#444444] bg-[#161616] p-3 rounded-[2px] shadow-[inset_0_0_0_1px_#2a2a2a]">
        <div className="h-5 w-full border border-[#ffffff] bg-[#000000] p-0.5">
          <div
            className="h-full bg-gradient-to-b from-[#fde047] via-[#fc6204] to-[#b45309] transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-[#ffffff]">
          <span
            data-testid="loader-opening-pixl-text"
            className="font-mono whitespace-pre tracking-wide text-[#fde047]"
          >
            {DOT_FRAMES[dotIdx]}
          </span>
          <span className="font-mono-num text-[#ffffff]">{progress}%</span>
        </div>
        <p className="mt-1 text-center text-[10px] text-[#9ca3af] truncate">
          Destination: <strong className="text-[#ffffff]">{roomName}</strong>
        </p>
      </div>
    </div>
  );
}
