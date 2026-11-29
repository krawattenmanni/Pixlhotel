import { useState } from 'react';

export function getRoomOccupancyFill(current: number, max = 25): 1 | 2 | 3 | 4 | 5 {
  if (current <= 0) return 1;
  const pct = (current / Math.max(1, max)) * 100;
  if (pct <= 32) return 2;
  if (pct <= 65) return 3;
  if (pct < 99) return 4;
  return 5;
}

export interface RoomOccupancyIconProps {
  fill?: 1 | 2 | 3 | 4 | 5;
  current?: number;
  max?: number;
  className?: string;
}

/**
 * 18x16 crisp integer pixel-art 2:1 isometric room occupancy cube (room_icon_1 - 5)
 * 1 (Empty 0%): Light grey isometric room walls & white floor (#b8b8b8 / #efefef)
 * 2 (Low 1-32%): Bright green isometric room (#4ab501) with 2 tiny pixel avatars
 * 3 (Medium 33-65%): Golden-yellow isometric room (#f5b800) with 5 tiny pixel avatars
 * 4 (High 66-98%): Deep orange isometric room (#e86500) with 10 tiny pixel avatars
 * 5 (Full 99-100%): Crimson red isometric room (#cc1b1b) packed full of 14 tiny pixel avatars
 */
export function RoomOccupancyIcon({
  fill,
  current = 0,
  max = 25,
  className = '',
}: RoomOccupancyIconProps) {
  const level: 1 | 2 | 3 | 4 | 5 = fill ?? getRoomOccupancyFill(current, max);

  const palettes: Record<
    1 | 2 | 3 | 4 | 5,
    { leftWall: string; rightWall: string; floor: string; rim: string }
  > = {
    1: { leftWall: '#b8b8b8', rightWall: '#9e9e9e', floor: '#efefef', rim: '#dcdcdc' },
    2: { leftWall: '#4ab501', rightWall: '#3a8f00', floor: '#a3e635', rim: '#84cc16' },
    3: { leftWall: '#f5b800', rightWall: '#d19900', floor: '#fde047', rim: '#facc15' },
    4: { leftWall: '#e86500', rightWall: '#c25200', floor: '#fdba74', rim: '#fb923c' },
    5: { leftWall: '#cc1b1b', rightWall: '#991b1b', floor: '#fca5a5', rim: '#f87171' },
  };

  const pal = palettes[level];

  // Coordinates of tiny 2px avatars inside the isometric room cube (up to 14 avatars)
  const avatarCoords: [number, number][] = [
    [8, 7],
    [10, 8],
    [6, 8],
    [8, 9],
    [11, 7],
    [5, 7],
    [7, 6],
    [9, 6],
    [12, 8],
    [7, 10],
    [9, 10],
    [4, 8],
    [10, 6],
    [6, 9],
  ];

  const avatarCounts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 2,
    3: 5,
    4: 10,
    5: 14,
  };

  const count = avatarCounts[level];

  return (
    <span
      className={`room-occupancy-${level} inline-flex items-center justify-center shrink-0 ${className}`}
      title={
        fill
          ? `Occupancy level ${level}/5`
          : `${current}/${max} PIXLs in room`
      }
      data-testid={`room-occupancy-icon-${level}`}
    >
      <svg
        width="18"
        height="16"
        viewBox="0 0 18 16"
        shapeRendering="crispEdges"
        className="pixelated block"
        aria-hidden="true"
      >
        {/* Outer 1px #141414 isometric silhouette */}
        <rect x="8" y="1" width="2" height="1" fill="#141414" />
        <rect x="6" y="2" width="6" height="1" fill="#141414" />
        <rect x="4" y="3" width="10" height="1" fill="#141414" />
        <rect x="2" y="4" width="14" height="1" fill="#141414" />
        <rect x="1" y="5" width="16" height="6" fill="#141414" />
        <rect x="2" y="11" width="14" height="1" fill="#141414" />
        <rect x="4" y="12" width="10" height="1" fill="#141414" />
        <rect x="6" y="13" width="6" height="1" fill="#141414" />
        <rect x="8" y="14" width="2" height="1" fill="#141414" />

        {/* Back Left Isometric Wall */}
        <rect x="8" y="2" width="1" height="5" fill={pal.leftWall} />
        <rect x="6" y="3" width="2" height="5" fill={pal.leftWall} />
        <rect x="4" y="4" width="2" height="5" fill={pal.leftWall} />
        <rect x="2" y="5" width="2" height="5" fill={pal.leftWall} />

        {/* Back Right Isometric Wall */}
        <rect x="9" y="2" width="1" height="5" fill={pal.rightWall} />
        <rect x="10" y="3" width="2" height="5" fill={pal.rightWall} />
        <rect x="12" y="4" width="2" height="5" fill={pal.rightWall} />
        <rect x="14" y="5" width="2" height="5" fill={pal.rightWall} />

        {/* Specular Top Wall Rim */}
        <rect x="8" y="2" width="2" height="1" fill={pal.rim} />
        <rect x="6" y="3" width="2" height="1" fill={pal.rim} />
        <rect x="10" y="3" width="2" height="1" fill={pal.rim} />
        <rect x="4" y="4" width="2" height="1" fill={pal.rim} />
        <rect x="12" y="4" width="2" height="1" fill={pal.rim} />

        {/* Isometric Floor Diamond */}
        <rect x="7" y="7" width="4" height="1" fill={pal.floor} />
        <rect x="5" y="8" width="8" height="1" fill={pal.floor} />
        <rect x="3" y="9" width="12" height="1" fill={pal.floor} />
        <rect x="4" y="10" width="10" height="1" fill={pal.floor} />
        <rect x="6" y="11" width="6" height="1" fill={pal.floor} />
        <rect x="8" y="12" width="2" height="1" fill={pal.floor} />

        {/* Tiny Pixel Avatars standing inside */}
        {avatarCoords.slice(0, count).map(([ax, ay], i) => (
          <g key={i}>
            <rect x={ax} y={ay - 1} width="1" height="1" fill="#ffffff" />
            <rect x={ax} y={ay} width="1" height="1" fill="#141414" />
          </g>
        ))}
      </svg>
    </span>
  );
}

/* ============================================================================
   COMPLETE 16x16 info_icons.png SPRITE LIBRARY
   ============================================================================ */

/** <IconTshirt />: Crisp white/grey pixel T-shirt */
export function IconTshirt({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="4" y="2" width="8" height="1" fill="#141414" />
      <rect x="2" y="3" width="3" height="1" fill="#141414" />
      <rect x="11" y="3" width="3" height="1" fill="#141414" />
      <rect x="1" y="4" width="1" height="4" fill="#141414" />
      <rect x="14" y="4" width="1" height="4" fill="#141414" />
      <rect x="2" y="8" width="2" height="1" fill="#141414" />
      <rect x="12" y="8" width="2" height="1" fill="#141414" />
      <rect x="3" y="8" width="1" height="6" fill="#141414" />
      <rect x="12" y="8" width="1" height="6" fill="#141414" />
      <rect x="4" y="13" width="8" height="1" fill="#141414" />
      {/* Shirt fill */}
      <rect x="4" y="3" width="8" height="10" fill="#ffffff" />
      <rect x="2" y="4" width="2" height="4" fill="#ffffff" />
      <rect x="12" y="4" width="2" height="4" fill="#e2e8f0" />
      <rect x="10" y="3" width="2" height="10" fill="#e2e8f0" />
      {/* Collar */}
      <rect x="6" y="3" width="4" height="2" fill="#94a3b8" />
      <rect x="7" y="3" width="2" height="1" fill="#141414" />
    </svg>
  );
}

/** <IconCoin />: Shiny gold pixel Taler coin */
export function IconCoin({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="5" y="2" width="6" height="1" fill="#141414" />
      <rect x="3" y="3" width="2" height="1" fill="#141414" />
      <rect x="11" y="3" width="2" height="1" fill="#141414" />
      <rect x="2" y="4" width="1" height="8" fill="#141414" />
      <rect x="13" y="4" width="1" height="8" fill="#141414" />
      <rect x="3" y="12" width="2" height="1" fill="#141414" />
      <rect x="11" y="12" width="2" height="1" fill="#141414" />
      <rect x="5" y="13" width="6" height="1" fill="#141414" />
      {/* Gold coin interior */}
      <rect x="5" y="3" width="6" height="10" fill="#f5b800" />
      <rect x="3" y="4" width="10" height="8" fill="#ffd400" />
      {/* Specular & inner ring */}
      <rect x="4" y="4" width="3" height="2" fill="#fef08a" />
      <rect x="7" y="5" width="2" height="6" fill="#b45309" />
      <rect x="6" y="6" width="1" height="4" fill="#fef08a" />
    </svg>
  );
}

/** <IconPurse />: Brown leather purse with gold clasp */
export function IconPurse({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Gold clasp at top */}
      <rect x="6" y="2" width="4" height="1" fill="#141414" />
      <rect x="5" y="3" width="6" height="2" fill="#ffd400" />
      <rect x="7" y="3" width="2" height="1" fill="#ffffff" />
      {/* Purse outline */}
      <rect x="3" y="5" width="10" height="1" fill="#141414" />
      <rect x="2" y="6" width="1" height="7" fill="#141414" />
      <rect x="13" y="6" width="1" height="7" fill="#141414" />
      <rect x="3" y="13" width="10" height="1" fill="#141414" />
      {/* Brown leather fill */}
      <rect x="3" y="6" width="10" height="7" fill="#92400e" />
      <rect x="4" y="6" width="4" height="5" fill="#b45309" />
      <rect x="4" y="7" width="2" height="2" fill="#d97706" />
      {/* Gold buckle */}
      <rect x="7" y="8" width="2" height="2" fill="#ffd400" />
    </svg>
  );
}

/** <IconPcBadge />: Ornate gold-and-red PC (PIXL Club) pixel crest */
export function IconPcBadge({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="12" height="1" fill="#141414" />
      <rect x="1" y="3" width="1" height="9" fill="#141414" />
      <rect x="14" y="3" width="1" height="9" fill="#141414" />
      <rect x="2" y="12" width="3" height="1" fill="#141414" />
      <rect x="11" y="12" width="3" height="1" fill="#141414" />
      <rect x="5" y="13" width="6" height="1" fill="#141414" />
      {/* Gold frame & Red shield */}
      <rect x="2" y="3" width="12" height="9" fill="#ffd400" />
      <rect x="5" y="12" width="6" height="1" fill="#ffd400" />
      <rect x="3" y="4" width="10" height="7" fill="#cc1b1b" />
      {/* Crisp white "PC" pixel letters */}
      {/* P */}
      <rect x="4" y="5" width="1" height="5" fill="#ffffff" />
      <rect x="5" y="5" width="2" height="1" fill="#ffffff" />
      <rect x="6" y="6" width="1" height="1" fill="#ffffff" />
      <rect x="5" y="7" width="2" height="1" fill="#ffffff" />
      {/* C */}
      <rect x="9" y="5" width="3" height="1" fill="#ffffff" />
      <rect x="9" y="6" width="1" height="3" fill="#ffffff" />
      <rect x="9" y="9" width="3" height="1" fill="#ffffff" />
    </svg>
  );
}

/** <IconConsole alert={boolean} />: Iconic yellow 2008 PIXL Console handheld icon */
export function IconConsole({
  alert = false,
  className = '',
}: {
  alert?: boolean;
  className?: string;
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="3" y="1" width="9" height="1" fill="#141414" />
      <rect x="2" y="2" width="1" height="12" fill="#141414" />
      <rect x="12" y="2" width="1" height="12" fill="#141414" />
      <rect x="3" y="14" width="9" height="1" fill="#141414" />
      {/* Yellow console shell */}
      <rect x="3" y="2" width="9" height="12" fill="#ffd400" />
      <rect x="3" y="2" width="2" height="11" fill="#fef08a" />
      {/* Screen */}
      <rect x="4" y="3" width="7" height="5" fill="#141414" />
      <rect x="5" y="4" width="5" height="3" fill="#38bdf8" />
      <rect x="5" y="4" width="2" height="1" fill="#bae6fd" />
      {/* Keypad buttons */}
      <rect x="4" y="9" width="2" height="2" fill="#cc1b1b" />
      <rect x="7" y="9" width="2" height="1" fill="#141414" />
      <rect x="10" y="9" width="1" height="1" fill="#141414" />
      <rect x="7" y="11" width="2" height="1" fill="#141414" />
      <rect x="10" y="11" width="1" height="1" fill="#141414" />
      {/* Red ! alert badge */}
      {alert && (
        <g>
          <rect x="10" y="0" width="6" height="7" fill="#141414" />
          <rect x="11" y="1" width="4" height="5" fill="#e2001a" />
          <rect x="12" y="1" width="2" height="2" fill="#ffffff" />
          <rect x="12" y="4" width="2" height="1" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}

/** <IconFollowFriend />: Blue-shirt pixel avatar with a bright green right-arrow */
export function IconFollowFriend({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Avatar head */}
      <rect x="3" y="2" width="4" height="1" fill="#141414" />
      <rect x="2" y="3" width="6" height="4" fill="#141414" />
      <rect x="3" y="3" width="4" height="3" fill="#fcd34d" />
      <rect x="3" y="2" width="4" height="2" fill="#78350f" />
      {/* Blue shirt body */}
      <rect x="1" y="7" width="8" height="6" fill="#141414" />
      <rect x="2" y="8" width="6" height="4" fill="#2767a7" />
      <rect x="3" y="8" width="2" height="3" fill="#528dc9" />
      {/* Bright green right-arrow */}
      <rect x="9" y="8" width="4" height="3" fill="#141414" />
      <rect x="11" y="6" width="2" height="7" fill="#141414" />
      <rect x="13" y="7" width="2" height="5" fill="#141414" />
      <rect x="15" y="9" width="1" height="1" fill="#141414" />
      <rect x="9" y="9" width="5" height="1" fill="#4ab501" />
      <rect x="12" y="7" width="1" height="5" fill="#4ab501" />
      <rect x="13" y="8" width="1" height="3" fill="#84cc16" />
    </svg>
  );
}

/** <IconEnterRoom />: Isometric gold-and-white room tile with a bright green right-arrow */
export function IconEnterRoom({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Isometric gold-and-white room tile */}
      <rect x="5" y="3" width="4" height="1" fill="#141414" />
      <rect x="3" y="4" width="8" height="1" fill="#141414" />
      <rect x="1" y="5" width="12" height="4" fill="#141414" />
      <rect x="3" y="9" width="8" height="1" fill="#141414" />
      <rect x="5" y="10" width="4" height="1" fill="#141414" />
      <rect x="5" y="4" width="4" height="1" fill="#ffffff" />
      <rect x="3" y="5" width="8" height="2" fill="#ffffff" />
      <rect x="2" y="6" width="10" height="1" fill="#f5b800" />
      <rect x="3" y="7" width="8" height="2" fill="#d97706" />
      <rect x="5" y="9" width="4" height="1" fill="#b45309" />
      {/* Bright green right-arrow */}
      <rect x="8" y="9" width="5" height="3" fill="#141414" />
      <rect x="11" y="7" width="2" height="7" fill="#141414" />
      <rect x="13" y="8" width="2" height="5" fill="#141414" />
      <rect x="15" y="10" width="1" height="1" fill="#141414" />
      <rect x="9" y="10" width="5" height="1" fill="#4ab501" />
      <rect x="12" y="8" width="1" height="5" fill="#4ab501" />
      <rect x="13" y="9" width="1" height="3" fill="#84cc16" />
    </svg>
  );
}

/** <IconGuestbook />: Open pixel book with yellow pencil */
export function IconGuestbook({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="1" y="3" width="13" height="10" fill="#141414" />
      {/* Left & right open pages */}
      <rect x="2" y="4" width="5" height="8" fill="#ffffff" />
      <rect x="8" y="4" width="5" height="8" fill="#f1f5f9" />
      <rect x="7" y="4" width="1" height="8" fill="#94a3b8" />
      {/* Page text lines */}
      <rect x="3" y="6" width="3" height="1" fill="#64748b" />
      <rect x="3" y="8" width="3" height="1" fill="#64748b" />
      <rect x="9" y="6" width="3" height="1" fill="#64748b" />
      {/* Diagonal yellow pencil */}
      <rect x="11" y="1" width="3" height="3" fill="#141414" />
      <rect x="10" y="3" width="3" height="3" fill="#ffd400" />
      <rect x="9" y="5" width="3" height="3" fill="#f59e0b" />
      <rect x="8" y="8" width="2" height="2" fill="#fca5a5" />
    </svg>
  );
}

/** <IconFeedAlert />: Red ! notification badge */
export function IconFeedAlert({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="4" y="2" width="8" height="1" fill="#141414" />
      <rect x="2" y="3" width="12" height="10" fill="#141414" />
      <rect x="4" y="13" width="8" height="1" fill="#141414" />
      <rect x="3" y="3" width="10" height="10" fill="#e2001a" />
      <rect x="4" y="3" width="3" height="2" fill="#f87171" />
      <rect x="7" y="4" width="2" height="5" fill="#ffffff" />
      <rect x="7" y="10" width="2" height="2" fill="#ffffff" />
    </svg>
  );
}

/** <IconGroup />: 3-avatar pixel group badge */
export function IconGroup({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Back left & right heads */}
      <rect x="2" y="4" width="3" height="3" fill="#141414" />
      <rect x="2" y="4" width="2" height="2" fill="#fcd34d" />
      <rect x="11" y="4" width="3" height="3" fill="#141414" />
      <rect x="12" y="4" width="2" height="2" fill="#fcd34d" />
      {/* Back shoulders */}
      <rect x="1" y="7" width="4" height="5" fill="#2767a7" />
      <rect x="11" y="7" width="4" height="5" fill="#4ab501" />
      {/* Front center avatar */}
      <rect x="6" y="3" width="4" height="4" fill="#141414" />
      <rect x="6" y="3" width="3" height="3" fill="#fde68a" />
      <rect x="4" y="7" width="8" height="7" fill="#141414" />
      <rect x="5" y="8" width="6" height="5" fill="#fc6204" />
    </svg>
  );
}

/** <IconLock />: Silver padlock */
export function IconLock({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="5" y="2" width="6" height="1" fill="#141414" />
      <rect x="4" y="3" width="2" height="4" fill="#94a3b8" />
      <rect x="10" y="3" width="2" height="4" fill="#94a3b8" />
      <rect x="3" y="7" width="10" height="7" fill="#141414" />
      <rect x="4" y="8" width="8" height="5" fill="#cbd5e1" />
      <rect x="4" y="8" width="3" height="4" fill="#ffffff" />
      <rect x="7" y="9" width="2" height="3" fill="#141414" />
    </svg>
  );
}

/** <IconKey />: Silver skeleton key */
export function IconKey({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="2" y="5" width="5" height="6" fill="#141414" />
      <rect x="3" y="6" width="3" height="4" fill="#cbd5e1" />
      <rect x="4" y="7" width="1" height="2" fill="#141414" />
      <rect x="7" y="7" width="7" height="3" fill="#141414" />
      <rect x="7" y="8" width="6" height="1" fill="#ffffff" />
      <rect x="10" y="10" width="2" height="2" fill="#94a3b8" />
      <rect x="12" y="10" width="2" height="3" fill="#94a3b8" />
    </svg>
  );
}

/* ============================================================================
   COMPLETE 16x16 myhabbo_icons.png SPRITE LIBRARY
   ============================================================================ */

/**
 * <PixlHomeIcon />: Isometric golden-framed room tile with green lawn corner,
 * white speech bubble on the left, and red heart floating above.
 */
export function PixlHomeIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Floating red heart top-right */}
      <rect x="9" y="1" width="2" height="1" fill="#141414" />
      <rect x="12" y="1" width="2" height="1" fill="#141414" />
      <rect x="8" y="2" width="7" height="3" fill="#141414" />
      <rect x="9" y="2" width="2" height="2" fill="#e2001a" />
      <rect x="12" y="2" width="2" height="2" fill="#e2001a" />
      <rect x="10" y="3" width="3" height="2" fill="#e2001a" />
      <rect x="11" y="5" width="1" height="1" fill="#141414" />
      <rect x="9" y="2" width="1" height="1" fill="#ffffff" />

      {/* White speech bubble on the left */}
      <rect x="1" y="3" width="6" height="5" fill="#141414" />
      <rect x="2" y="4" width="4" height="3" fill="#ffffff" />
      <rect x="3" y="5" width="2" height="1" fill="#94a3b8" />

      {/* Isometric golden-framed room tile with green lawn corner */}
      <rect x="5" y="7" width="6" height="1" fill="#141414" />
      <rect x="3" y="8" width="10" height="1" fill="#141414" />
      <rect x="2" y="9" width="12" height="4" fill="#141414" />
      <rect x="4" y="13" width="8" height="1" fill="#141414" />
      <rect x="6" y="14" width="4" height="1" fill="#141414" />
      {/* Gold frame */}
      <rect x="5" y="8" width="6" height="1" fill="#ffd400" />
      <rect x="3" y="9" width="10" height="3" fill="#f5b800" />
      <rect x="5" y="12" width="6" height="1" fill="#d97706" />
      {/* Green lawn corner */}
      <rect x="6" y="9" width="4" height="2" fill="#4ab501" />
      <rect x="7" y="9" width="2" height="1" fill="#84cc16" />
    </svg>
  );
}

/**
 * <WebstoreStickersIcon />: Open grey/black pixel folder showing colorful
 * blue/green/pink/grey sticker squares topped with a red starburst badge.
 */
export function WebstoreStickersIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Folder back tab */}
      <rect x="1" y="3" width="6" height="2" fill="#141414" />
      <rect x="2" y="4" width="4" height="1" fill="#94a3b8" />
      <rect x="1" y="5" width="14" height="10" fill="#141414" />
      <rect x="2" y="6" width="12" height="8" fill="#64748b" />
      {/* Colorful sticker squares popping out */}
      <rect x="3" y="4" width="3" height="3" fill="#38bdf8" />
      <rect x="6" y="5" width="3" height="3" fill="#4ab501" />
      <rect x="9" y="4" width="3" height="3" fill="#f472b6" />
      <rect x="4" y="8" width="8" height="5" fill="#cbd5e1" />
      {/* Red starburst badge on top-right */}
      <rect x="11" y="1" width="4" height="4" fill="#e2001a" />
      <rect x="12" y="2" width="2" height="2" fill="#fde047" />
    </svg>
  );
}

/** <RedBindersIcon />: Trio of upright bright-red pixel ring-binders with white spine labels */
export function RedBindersIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="1" y="2" width="14" height="12" fill="#141414" />
      {/* Binder 1 */}
      <rect x="2" y="3" width="3" height="10" fill="#cc1b1b" />
      <rect x="3" y="5" width="1" height="3" fill="#ffffff" />
      <rect x="3" y="10" width="1" height="1" fill="#ffd400" />
      {/* Binder 2 */}
      <rect x="6" y="3" width="4" height="10" fill="#e2001a" />
      <rect x="7" y="5" width="2" height="3" fill="#ffffff" />
      <rect x="7" y="10" width="2" height="1" fill="#ffd400" />
      {/* Binder 3 */}
      <rect x="11" y="3" width="3" height="10" fill="#b91c1c" />
      <rect x="12" y="5" width="1" height="3" fill="#ffffff" />
      <rect x="12" y="10" width="1" height="1" fill="#ffd400" />
    </svg>
  );
}

/** <PixelPlusIcon />: Crisp bright-green pixel + cross */
export function PixelPlusIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="5" y="1" width="4" height="12" fill="#141414" />
      <rect x="1" y="5" width="12" height="4" fill="#141414" />
      <rect x="6" y="2" width="2" height="10" fill="#4ab501" />
      <rect x="2" y="6" width="10" height="2" fill="#4ab501" />
      <rect x="6" y="2" width="1" height="4" fill="#a3e635" />
      <rect x="2" y="6" width="4" height="1" fill="#a3e635" />
    </svg>
  );
}

/** <PixelMinusIcon />: Crisp red pixel - bar */
export function PixelMinusIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="1" y="5" width="12" height="4" fill="#141414" />
      <rect x="2" y="6" width="10" height="2" fill="#e2001a" />
      <rect x="2" y="6" width="10" height="1" fill="#f87171" />
    </svg>
  );
}

/** <PixelWrenchIcon />: Diagonal silver-grey pixel mechanic wrench with dark outline and metallic highlight */
export function PixelWrenchIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Wrench head top-right */}
      <rect x="9" y="1" width="5" height="2" fill="#141414" />
      <rect x="8" y="2" width="7" height="5" fill="#141414" />
      <rect x="9" y="2" width="4" height="4" fill="#cbd5e1" />
      <rect x="12" y="2" width="3" height="2" fill="#141414" />
      {/* Diagonal shaft */}
      <rect x="6" y="6" width="4" height="4" fill="#141414" />
      <rect x="4" y="8" width="4" height="4" fill="#141414" />
      <rect x="2" y="10" width="4" height="4" fill="#141414" />
      <rect x="7" y="7" width="2" height="2" fill="#94a3b8" />
      <rect x="5" y="9" width="2" height="2" fill="#cbd5e1" />
      <rect x="3" y="11" width="2" height="2" fill="#ffffff" />
    </svg>
  );
}

/** <PixelHeartIcon />: Glossy red pixel heart with white specular pixel */
export function PixelHeartIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="4" height="1" fill="#141414" />
      <rect x="10" y="2" width="4" height="1" fill="#141414" />
      <rect x="1" y="3" width="14" height="5" fill="#141414" />
      <rect x="2" y="8" width="12" height="2" fill="#141414" />
      <rect x="4" y="10" width="8" height="2" fill="#141414" />
      <rect x="6" y="12" width="4" height="1" fill="#141414" />
      <rect x="7" y="13" width="2" height="1" fill="#141414" />
      {/* Red heart fill */}
      <rect x="2" y="3" width="4" height="5" fill="#e2001a" />
      <rect x="10" y="3" width="4" height="5" fill="#cc1b1b" />
      <rect x="6" y="4" width="4" height="4" fill="#e2001a" />
      <rect x="3" y="8" width="10" height="2" fill="#e2001a" />
      <rect x="5" y="10" width="6" height="2" fill="#cc1b1b" />
      <rect x="7" y="12" width="2" height="1" fill="#991b1b" />
      {/* White specular pixel */}
      <rect x="3" y="4" width="2" height="2" fill="#ffffff" />
    </svg>
  );
}

/** <PixelBrokenHeartIcon />: Split/cracked red pixel heart */
export function PixelBrokenHeartIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="4" height="1" fill="#141414" />
      <rect x="10" y="2" width="4" height="1" fill="#141414" />
      <rect x="1" y="3" width="14" height="5" fill="#141414" />
      <rect x="2" y="8" width="12" height="2" fill="#141414" />
      <rect x="4" y="10" width="8" height="2" fill="#141414" />
      <rect x="6" y="12" width="4" height="1" fill="#141414" />
      {/* Red heart fill */}
      <rect x="2" y="3" width="5" height="5" fill="#e2001a" />
      <rect x="9" y="3" width="5" height="5" fill="#cc1b1b" />
      <rect x="3" y="8" width="10" height="2" fill="#cc1b1b" />
      <rect x="5" y="10" width="6" height="2" fill="#991b1b" />
      {/* Jagged crack down the center */}
      <rect x="7" y="3" width="2" height="2" fill="#141414" />
      <rect x="6" y="5" width="2" height="2" fill="#141414" />
      <rect x="8" y="7" width="2" height="2" fill="#141414" />
      <rect x="7" y="9" width="2" height="4" fill="#141414" />
      <rect x="3" y="4" width="1" height="1" fill="#ffffff" />
    </svg>
  );
}

/**
 * <PixelTrashIcon open={boolean} />: Silver-grey ribbed pixel trash can
 * whose lid lifts open when open={true} or when hovered!
 */
export function PixelTrashIcon({
  open,
  className = '',
}: {
  open?: boolean;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const isOpen = open ?? hovered;

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {isOpen ? (
        /* Tilted / lifted open lid */
        <g>
          <rect x="2" y="0" width="9" height="2" fill="#141414" />
          <rect x="3" y="1" width="7" height="1" fill="#cbd5e1" />
          <rect x="10" y="1" width="3" height="2" fill="#141414" />
        </g>
      ) : (
        /* Closed flat lid */
        <g>
          <rect x="6" y="1" width="4" height="1" fill="#141414" />
          <rect x="2" y="2" width="12" height="3" fill="#141414" />
          <rect x="3" y="3" width="10" height="1" fill="#cbd5e1" />
        </g>
      )}
      {/* Ribbed trash can body */}
      <rect x="3" y="5" width="10" height="10" fill="#141414" />
      <rect x="4" y="6" width="8" height="8" fill="#94a3b8" />
      <rect x="4" y="6" width="2" height="8" fill="#e2e8f0" />
      {/* Vertical ribs */}
      <rect x="6" y="7" width="1" height="6" fill="#475569" />
      <rect x="8" y="7" width="1" height="6" fill="#475569" />
      <rect x="10" y="7" width="1" height="6" fill="#475569" />
    </svg>
  );
}

/* ============================================================================
   PROCEDURAL 2:1 ISOMETRIC htlview PERSONAL STAGE (#new-personal-info)
   ============================================================================ */

export function HtlViewIsometricStage({ isDark = false }: { isDark?: boolean }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 460 135"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Sky & Ocean Horizon */}
      <rect
        x="0"
        y="0"
        width="460"
        height="135"
        fill={isDark ? '#0c1829' : '#65b7f3'}
      />

      {/* Stars (Dunkel Hotel) or Fluffy Pixel Clouds (Tag Hotel) */}
      {isDark ? (
        <>
          <rect x="130" y="12" width="3" height="3" fill="#fde047" />
          <rect x="186" y="8" width="2" height="2" fill="#ffffff" />
          <rect x="242" y="16" width="3" height="3" fill="#38bdf8" />
          <rect x="310" y="10" width="2" height="2" fill="#fde047" />
          <rect x="396" y="14" width="3" height="3" fill="#ffffff" />
        </>
      ) : (
        <>
          <rect x="150" y="10" width="54" height="10" fill="#ffffff" opacity="0.9" />
          <rect x="160" y="5" width="32" height="6" fill="#ffffff" opacity="0.9" />
          <rect x="275" y="12" width="60" height="9" fill="#ffffff" opacity="0.85" />
          <rect x="288" y="7" width="34" height="6" fill="#ffffff" opacity="0.85" />
        </>
      )}

      {/* TOP-RIGHT: Golden Sandy Beach, Striped Beach Towels, Parasols & Blue Ocean Waves */}
      <rect x="310" y="34" width="150" height="46" fill={isDark ? '#075985' : '#0284c7'} />
      <rect x="320" y="40" width="140" height="36" fill={isDark ? '#0369a1' : '#38bdf8'} />
      {/* White ocean wave crests */}
      <rect x="335" y="46" width="26" height="2" fill="#e0f2fe" />
      <rect x="385" y="54" width="32" height="2" fill="#bae6fd" />
      <rect x="422" y="44" width="22" height="2" fill="#e0f2fe" />
      {/* Golden Sandy Beach shoreline */}
      <rect x="290" y="56" width="170" height="34" fill={isDark ? '#854d0e' : '#fcd34d'} />
      <rect x="304" y="54" width="156" height="4" fill={isDark ? '#a16207' : '#fef08a'} />
      {/* Colorful Striped Beach Towels */}
      <rect x="328" y="64" width="14" height="8" fill="#141414" />
      <rect x="329" y="65" width="12" height="2" fill="#e2001a" />
      <rect x="329" y="67" width="12" height="2" fill="#ffffff" />
      <rect x="329" y="69" width="12" height="2" fill="#e2001a" />
      <rect x="358" y="68" width="14" height="8" fill="#141414" />
      <rect x="359" y="69" width="12" height="2" fill="#2767a7" />
      <rect x="359" y="71" width="12" height="2" fill="#fde047" />
      <rect x="359" y="73" width="12" height="2" fill="#2767a7" />
      {/* Beach Parasol */}
      <rect x="348" y="54" width="2" height="14" fill="#78350f" />
      <rect x="340" y="50" width="18" height="5" fill="#141414" />
      <rect x="341" y="51" width="8" height="3" fill="#fc6204" />
      <rect x="349" y="51" width="8" height="3" fill="#ffffff" />

      {/* CENTER / FOREGROUND: Green Pixel Lawn */}
      <rect
        x="0"
        y="72"
        width="460"
        height="63"
        fill={isDark ? '#14532d' : '#4ab501'}
      />
      <rect
        x="0"
        y="72"
        width="460"
        height="4"
        fill={isDark ? '#166534' : '#65cf1b'}
      />

      {/* Curved Grey Asphalt Road lined with Round Green Bushes */}
      <rect x="115" y="96" width="345" height="24" fill="#141414" />
      <rect x="115" y="98" width="345" height="20" fill="#64748b" />
      <rect x="115" y="98" width="345" height="2" fill="#cbd5e1" />
      {/* Dashed white road markings */}
      {[135, 175, 215, 255, 295, 335, 375, 415].map((rx) => (
        <rect key={rx} x={rx} y="107" width="18" height="2" fill="#f8fafc" />
      ))}

      {/* Round Green Bushes along the road */}
      {[128, 162, 268, 304, 382].map((bx) => (
        <g key={bx}>
          <rect x={bx} y="88" width="12" height="8" fill="#141414" />
          <rect x={bx + 1} y="89" width="10" height="6" fill="#15803d" />
          <rect x={bx + 2} y="89" width="4" height="3" fill="#4ab501" />
        </g>
      ))}

      {/* Flower Beds */}
      <rect x="144" y="78" width="26" height="8" fill="#166534" />
      <rect x="147" y="79" width="3" height="3" fill="#e2001a" />
      <rect x="154" y="80" width="3" height="3" fill="#fde047" />
      <rect x="161" y="79" width="3" height="3" fill="#f472b6" />

      {/* Round Turquoise Water Fountain with Bubbling White-Blue Water Spout */}
      <rect x="192" y="72" width="54" height="22" fill="#141414" />
      <rect x="194" y="74" width="50" height="18" fill="#cbd5e1" />
      <rect x="198" y="76" width="42" height="14" fill="#0284c7" />
      <rect x="200" y="78" width="38" height="10" fill="#38bdf8" />
      {/* Fountain center pedestal & bubbling water spout */}
      <rect x="215" y="64" width="8" height="16" fill="#94a3b8" />
      <rect x="217" y="52" width="4" height="14" fill="#e0f2fe" />
      <rect x="211" y="56" width="16" height="4" fill="#bae6fd" />
      <rect x="206" y="79" width="10" height="2" fill="#ffffff" />
      <rect x="224" y="82" width="10" height="2" fill="#e0f2fe" />

      {/* Swaying Coconut Palm Trees */}
      {[178, 256, 318].map((px) => (
        <g key={px}>
          {/* Trunk */}
          <rect x={px} y="50" width="4" height="26" fill="#141414" />
          <rect x={px + 1} y="51" width="2" height="24" fill="#92400e" />
          {/* Coconuts */}
          <rect x={px - 1} y="50" width="6" height="3" fill="#78350f" />
          {/* Fronds */}
          <rect x={px - 10} y="44" width="24" height="4" fill="#141414" />
          <rect x={px - 9} y="45" width="22" height="2" fill="#4ab501" />
          <rect x={px - 6} y="41" width="16" height="4" fill="#15803d" />
          <rect x={px - 4} y="42" width="12" height="2" fill="#84cc16" />
        </g>
      ))}

      {/* LEFT: Sun-Drenched Gold/Amber PIXL Hotel Tower + Blue-Glass Atrium + Red Canopy + Globe Monument */}
      <rect x="8" y="4" width="102" height="108" fill="#141414" />
      <rect x="10" y="6" width="98" height="104" fill="#f59e0b" />
      <rect x="12" y="8" width="46" height="100" fill="#fbbf24" />
      {/* Tall Vertical Blue-Glass Atrium */}
      <rect x="48" y="12" width="22" height="82" fill="#141414" />
      <rect x="50" y="14" width="18" height="78" fill="#0284c7" />
      <rect x="52" y="16" width="6" height="74" fill="#38bdf8" />
      <rect x="53" y="18" width="2" height="70" fill="#bae6fd" />
      {/* Rows of Dark-Framed Pixel Windows */}
      {[16, 28, 40, 52, 64, 76].map((wy) => (
        <g key={wy}>
          <rect x="18" y={wy} width="10" height="8" fill="#141414" />
          <rect x="19" y={wy + 1} width="8" height="6" fill="#fef08a" />
          <rect x="32" y={wy} width="10" height="8" fill="#141414" />
          <rect x="33" y={wy + 1} width="8" height="6" fill="#fef08a" />
          <rect x="76" y={wy} width="10" height="8" fill="#141414" />
          <rect x="77" y={wy + 1} width="8" height="6" fill="#fde047" />
          <rect x="90" y={wy} width="10" height="8" fill="#141414" />
          <rect x="91" y={wy + 1} width="8" height="6" fill="#38bdf8" />
        </g>
      ))}
      {/* Red Entrance Canopy with Steps */}
      <rect x="42" y="92" width="34" height="8" fill="#141414" />
      <rect x="44" y="93" width="30" height="6" fill="#e2001a" />
      <rect x="46" y="94" width="26" height="2" fill="#fca5a5" />
      <rect x="46" y="100" width="26" height="10" fill="#e2e8f0" />
      <rect x="46" y="103" width="26" height="2" fill="#94a3b8" />
      <rect x="46" y="107" width="26" height="2" fill="#94a3b8" />
      {/* Stone Globe Monument on Pedestal */}
      <rect x="114" y="80" width="12" height="14" fill="#141414" />
      <rect x="115" y="81" width="10" height="12" fill="#94a3b8" />
      <rect x="113" y="68" width="14" height="12" fill="#141414" />
      <rect x="115" y="70" width="10" height="8" fill="#cbd5e1" />
      <rect x="116" y="71" width="4" height="3" fill="#ffffff" />
    </svg>
  );
}
