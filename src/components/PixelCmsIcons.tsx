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
      viewBox="0 0 460 155"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Sky & Ocean Horizon */}
      <rect
        x="0"
        y="0"
        width="460"
        height="155"
        fill={isDark ? '#0c1829' : '#65b7f3'}
      />
      <rect
        x="0"
        y="36"
        width="460"
        height="48"
        fill={isDark ? '#112238' : '#8ed0fa'}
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
          <rect x="148" y="10" width="54" height="10" fill="#ffffff" opacity="0.92" />
          <rect x="158" y="5" width="32" height="6" fill="#ffffff" opacity="0.92" />
          <rect x="275" y="12" width="60" height="9" fill="#ffffff" opacity="0.88" />
          <rect x="288" y="7" width="34" height="6" fill="#ffffff" opacity="0.88" />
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
        y="74"
        width="460"
        height="81"
        fill={isDark ? '#14532d' : '#4ab501'}
      />
      <rect
        x="0"
        y="74"
        width="460"
        height="4"
        fill={isDark ? '#166534' : '#65cf1b'}
      />

      {/* 2:1 ISOMETRIC SUNNY COURTYARD & FOUNTAIN TERRACE UNDER AVATAR (x: 0..175, y: 80..155) */}
      <polygon
        points="0,92 88,78 192,110 92,155 0,155"
        fill={isDark ? '#334155' : '#f5e6c8'}
      />
      <polygon
        points="4,94 88,80 184,110 88,152 4,152"
        fill={isDark ? '#475569' : '#fdf3dc'}
      />
      {/* 2:1 Isometric diamond courtyard tiles under avatar */}
      {[
        { cx: 42, cy: 108 },
        { cx: 74, cy: 100 },
        { cx: 106, cy: 108 },
        { cx: 58, cy: 118 },
        { cx: 90, cy: 118 },
        { cx: 122, cy: 118 },
        { cx: 42, cy: 128 },
        { cx: 74, cy: 128 },
        { cx: 106, cy: 128 },
      ].map((tile, idx) => (
        <polygon
          key={idx}
          points={`${tile.cx},${tile.cy - 6} ${tile.cx + 14},${tile.cy} ${tile.cx},${tile.cy + 6} ${tile.cx - 14},${tile.cy}`}
          fill={
            idx % 2 === 0
              ? isDark
                ? '#64748b'
                : '#f3d9a4'
              : isDark
                ? '#3e4c5e'
                : '#e6c483'
          }
        />
      ))}
      {/* Terracotta courtyard balustrade border */}
      <rect x="0" y="149" width="180" height="6" fill={isDark ? '#1e293b' : '#c28d4e'} />
      <rect x="0" y="149" width="180" height="2" fill={isDark ? '#64748b' : '#fde68a'} />

      {/* Curved Grey Promenade Pathway lined with Round Green Bushes */}
      <rect x="172" y="106" width="288" height="24" fill="#141414" />
      <rect x="172" y="108" width="288" height="20" fill="#64748b" />
      <rect x="172" y="108" width="288" height="2" fill="#cbd5e1" />
      {/* Dashed white road markings */}
      {[188, 228, 268, 308, 348, 388, 428].map((rx) => (
        <rect key={rx} x={rx} y="117" width="18" height="2" fill="#f8fafc" />
      ))}

      {/* Round Green Bushes along the courtyard & road */}
      {[148, 174, 268, 304, 382].map((bx) => (
        <g key={bx}>
          <rect x={bx} y="94" width="12" height="8" fill="#141414" />
          <rect x={bx + 1} y="95" width="10" height="6" fill="#15803d" />
          <rect x={bx + 2} y="95" width="4" height="3" fill="#4ab501" />
        </g>
      ))}

      {/* Flower Beds */}
      <rect x="148" y="80" width="26" height="8" fill="#166534" />
      <rect x="151" y="81" width="3" height="3" fill="#e2001a" />
      <rect x="158" y="82" width="3" height="3" fill="#fde047" />
      <rect x="165" y="81" width="3" height="3" fill="#f472b6" />

      {/* Round Turquoise Water Fountain with Bubbling White-Blue Water Spout */}
      <rect x="192" y="76" width="56" height="24" fill="#141414" />
      <rect x="194" y="78" width="52" height="20" fill="#cbd5e1" />
      <rect x="198" y="80" width="44" height="16" fill="#0284c7" />
      <rect x="200" y="82" width="40" height="12" fill="#38bdf8" />
      {/* Fountain center pedestal & bubbling water spout */}
      <rect x="216" y="66" width="8" height="18" fill="#94a3b8" />
      <rect x="218" y="52" width="4" height="16" fill="#e0f2fe" />
      <rect x="212" y="56" width="16" height="4" fill="#bae6fd" />
      <rect x="206" y="84" width="10" height="2" fill="#ffffff" />
      <rect x="224" y="87" width="10" height="2" fill="#e0f2fe" />

      {/* Swaying Coconut Palm Trees */}
      {[178, 256, 318].map((px) => (
        <g key={px}>
          <rect x={px} y="52" width="4" height="26" fill="#141414" />
          <rect x={px + 1} y="53" width="2" height="24" fill="#92400e" />
          <rect x={px - 1} y="52" width="6" height="3" fill="#78350f" />
          <rect x={px - 10} y="46" width="24" height="4" fill="#141414" />
          <rect x={px - 9} y="47" width="22" height="2" fill="#4ab501" />
          <rect x={px - 6} y="43" width="16" height="4" fill="#15803d" />
          <rect x={px - 4} y="44" width="12" height="2" fill="#84cc16" />
        </g>
      ))}

      {/* LEFT BACKGROUND: Sun-Drenched Gold/Amber PIXL Hotel Wing + Blue-Glass Atrium + Red Canopy */}
      <rect x="6" y="4" width="96" height="86" fill="#141414" />
      <rect x="8" y="6" width="92" height="82" fill="#f59e0b" />
      <rect x="10" y="8" width="44" height="78" fill="#fbbf24" />
      {/* Tall Vertical Blue-Glass Atrium */}
      <rect x="44" y="10" width="20" height="64" fill="#141414" />
      <rect x="46" y="12" width="16" height="60" fill="#0284c7" />
      <rect x="48" y="14" width="5" height="56" fill="#38bdf8" />
      <rect x="49" y="16" width="2" height="52" fill="#bae6fd" />
      {/* Rows of Dark-Framed Pixel Windows */}
      {[14, 26, 38, 50, 62].map((wy) => (
        <g key={wy}>
          <rect x="15" y={wy} width="9" height="7" fill="#141414" />
          <rect x="16" y={wy + 1} width="7" height="5" fill="#fef08a" />
          <rect x="28" y={wy} width="9" height="7" fill="#141414" />
          <rect x="29" y={wy + 1} width="7" height="5" fill="#fef08a" />
          <rect x="70" y={wy} width="9" height="7" fill="#141414" />
          <rect x="71" y={wy + 1} width="7" height="5" fill="#fde047" />
          <rect x="83" y={wy} width="9" height="7" fill="#141414" />
          <rect x="84" y={wy + 1} width="7" height="5" fill="#38bdf8" />
        </g>
      ))}
      {/* Red Entrance Canopy opening onto the sunny avatar courtyard */}
      <rect x="38" y="74" width="32" height="7" fill="#141414" />
      <rect x="40" y="75" width="28" height="5" fill="#e2001a" />
      <rect x="42" y="76" width="24" height="2" fill="#fca5a5" />
      <rect x="42" y="81" width="24" height="8" fill="#e2e8f0" />
      <rect x="42" y="84" width="24" height="2" fill="#94a3b8" />
    </svg>
  );
}

/* ============================================================================
   TRUE 2:1 ISOMETRIC 2008 HOTEL SKYLINE HEADER (#header in CmsHeader & AuthPortal)
   ============================================================================ */

export function IsoHotelSkylineHeader({ isDark = false }: { isDark?: boolean }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 930 112"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Drifting 2008 Pixel Clouds or Night Stars */}
      {isDark ? (
        <g>
          <rect x="80" y="14" width="2" height="2" fill="#fde047" />
          <rect x="195" y="22" width="3" height="3" fill="#ffffff" />
          <rect x="315" y="12" width="2" height="2" fill="#38bdf8" />
          <rect x="470" y="18" width="3" height="3" fill="#fde047" />
          <rect x="640" y="10" width="2" height="2" fill="#ffffff" />
          <rect x="815" y="16" width="3" height="3" fill="#fde047" />
        </g>
      ) : (
        <g>
          {/* Left fluffy pixel cloud */}
          <rect x="175" y="18" width="58" height="8" fill="#ffffff" opacity="0.88" />
          <rect x="185" y="12" width="38" height="6" fill="#ffffff" opacity="0.92" />
          <rect x="195" y="8" width="18" height="4" fill="#ffffff" opacity="0.95" />
          {/* Center-left cloud */}
          <rect x="340" y="24" width="72" height="8" fill="#ffffff" opacity="0.85" />
          <rect x="352" y="17" width="46" height="7" fill="#ffffff" opacity="0.9" />
          <rect x="366" y="12" width="22" height="5" fill="#ffffff" opacity="0.95" />
          {/* Right pixel cloud */}
          <rect x="780" y="16" width="64" height="8" fill="#ffffff" opacity="0.85" />
          <rect x="792" y="10" width="40" height="6" fill="#ffffff" opacity="0.92" />
        </g>
      )}

      {/* Distant Tropics & Coastal Horizon Bar */}
      <rect
        x="0"
        y="94"
        width="930"
        height="18"
        fill={isDark ? '#072a40' : '#3a8bc2'}
      />
      <rect
        x="0"
        y="98"
        width="930"
        height="14"
        fill={isDark ? '#123d24' : '#4ab501'}
      />
      <rect
        x="0"
        y="98"
        width="930"
        height="2"
        fill={isDark ? '#15803d' : '#7cc922'}
      />

      {/* CENTER-RIGHT: TRUE 2:1 ISOMETRIC PIXL HOTEL TOWER COMPLEX (x: 430..820) */}
      {/* 1. Isometric Pool & Lido Sun-Deck Wing (x: 435..565) */}
      <polygon
        points="435,96 500,80 565,96 500,112"
        fill="#141414"
      />
      <polygon
        points="439,96 500,81 561,96 500,110"
        fill={isDark ? '#cbd5e1' : '#fde68a'}
      />
      {/* Isometric Lido Turquoise Pool Basin */}
      <polygon
        points="455,96 500,85 545,96 500,107"
        fill="#0284c7"
      />
      <polygon
        points="459,96 500,86 541,96 500,105"
        fill="#38bdf8"
      />
      {/* Pool water specular ripples */}
      <rect x="486" y="93" width="14" height="2" fill="#e0f2fe" />
      <rect x="504" y="97" width="12" height="2" fill="#bae6fd" />
      {/* Mini Red/White Lido Parasol by pool */}
      <rect x="454" y="80" width="2" height="12" fill="#78350f" />
      <polygon points="445,80 455,75 465,80" fill="#e2001a" />
      <polygon points="451,80 455,75 459,80" fill="#ffffff" />

      {/* 2. True 2:1 Isometric Stepped Golden-Terracotta PIXL Hotel Tower (x: 550..725) */}
      {/* Tower outer 1px dark contour */}
      <polygon
        points="580,22 640,7 700,22 700,104 640,112 580,104"
        fill="#141414"
      />
      {/* Left sunlit 2:1 isometric facade (warm golden amber) */}
      <polygon
        points="582,23 640,9 640,110 582,102"
        fill={isDark ? '#d97706' : '#fbbf24'}
      />
      {/* Right shaded 2:1 isometric facade (terracotta orange-gold) */}
      <polygon
        points="640,9 698,23 698,102 640,110"
        fill={isDark ? '#b45309' : '#f59e0b'}
      />
      {/* Isometric roof diamond */}
      <polygon
        points="582,23 640,9 698,23 640,37"
        fill={isDark ? '#f59e0b' : '#fde68a'}
      />
      {/* Rooftop Penthouse Pavilion & Palm Terrace */}
      <polygon
        points="606,18 640,10 674,18 640,26"
        fill="#141414"
      />
      <polygon
        points="608,18 640,11 672,18 640,25"
        fill="#38bdf8"
      />
      {/* Rooftop beacon spire */}
      <rect x="639" y="1" width="2" height="10" fill="#141414" />
      <rect x="638" y="0" width="4" height="3" fill="#e2001a" />

      {/* Stepped Isometric Golden-Terracotta Balconies & Windows down Left & Right Facades */}
      {[34, 48, 62, 76].map((by) => (
        <g key={by}>
          {/* Left facade stepped isometric window row */}
          <polygon
            points={`590,${by + 4} 610,${by - 1} 610,${by + 6} 590,${by + 11}`}
            fill="#141414"
          />
          <polygon
            points={`591,${by + 4} 609,${by} 609,${by + 5} 591,${by + 9}`}
            fill={isDark ? '#fef08a' : '#38bdf8'}
          />
          <polygon
            points={`616,${by - 2} 634,${by - 6} 634,${by + 1} 616,${by + 5}`}
            fill="#141414"
          />
          <polygon
            points={`617,${by - 2} 633,${by - 5} 633,${by} 617,${by + 4}`}
            fill={isDark ? '#fde047' : '#bae6fd'}
          />
          {/* Left stepped terracotta balcony ledge */}
          <polygon
            points={`586,${by + 11} 636,${by - 1} 636,${by + 1} 586,${by + 13}`}
            fill="#fffbeb"
          />

          {/* Right facade stepped isometric window row */}
          <polygon
            points={`646,${by - 6} 664,${by - 2} 664,${by + 5} 646,${by + 1}`}
            fill="#141414"
          />
          <polygon
            points={`647,${by - 5} 663,${by - 2} 663,${by + 4} 647,${by}`}
            fill={isDark ? '#fde047' : '#0284c7'}
          />
          <polygon
            points={`670,${by - 1} 690,${by + 4} 690,${by + 11} 670,${by + 6}`}
            fill="#141414"
          />
          <polygon
            points={`671,${by} 689,${by + 4} 689,${by + 9} 671,${by + 5}`}
            fill={isDark ? '#fef08a' : '#0369a1'}
          />
          {/* Right stepped terracotta balcony ledge */}
          <polygon
            points={`644,${by - 1} 694,${by + 11} 694,${by + 13} 644,${by + 1}`}
            fill="#fcd34d"
          />
        </g>
      ))}

      {/* Grand Isometric Glass Lobby Doors & Red Striped Awning at Base of Tower */}
      <polygon
        points="612,92 640,85 668,92 640,99"
        fill="#141414"
      />
      <polygon
        points="614,92 640,86 666,92 640,98"
        fill="#e2001a"
      />
      <polygon
        points="622,92 640,88 658,92 640,96"
        fill="#fca5a5"
      />
      {/* Glowing Glass Revolving Doors */}
      <polygon
        points="622,97 640,93 658,97 658,108 640,111 622,108"
        fill="#0284c7"
      />
      <polygon
        points="626,98 640,95 654,98 654,107 640,109 626,107"
        fill="#7dd3fc"
      />

      {/* 3. Right Terraced Resort Annex & Rooftop Palm Trees (x: 702..795) */}
      <polygon
        points="702,52 746,41 790,52 790,104 746,111 702,104"
        fill="#141414"
      />
      <polygon
        points="704,53 746,43 746,109 704,102"
        fill={isDark ? '#f59e0b' : '#fcd34d'}
      />
      <polygon
        points="746,43 788,53 788,102 746,109"
        fill={isDark ? '#b45309' : '#d97706'}
      />
      <polygon
        points="704,53 746,43 788,53 746,63"
        fill="#fef08a"
      />
      {[64, 78].map((ay) => (
        <g key={ay}>
          <polygon
            points={`712,${ay + 2} 738,${ay - 4} 738,${ay + 2} 712,${ay + 8}`}
            fill="#0284c7"
          />
          <polygon
            points={`754,${ay - 4} 780,${ay + 2} 780,${ay + 8} 754,${ay + 2}`}
            fill="#0369a1"
          />
        </g>
      ))}

      {/* Isometric Coconut Palms Flanking the Hotel Complex */}
      {[566, 700, 796].map((px) => (
        <g key={px}>
          <rect x={px} y="76" width="4" height="24" fill="#141414" />
          <rect x={px + 1} y="77" width="2" height="22" fill="#92400e" />
          <rect x={px - 9} y="71" width="22" height="4" fill="#141414" />
          <rect x={px - 8} y="72" width="20" height="2" fill="#4ab501" />
          <rect x={px - 5} y="68" width="14" height="4" fill="#15803d" />
          <rect x={px - 3} y="69" width="10" height="2" fill="#84cc16" />
        </g>
      ))}
    </svg>
  );
}

/* ============================================================================
   2008 ROOM OCCUPANCY TRAFFIC-LIGHT PILL ([icon 12] in Recommended & Events)
   ============================================================================ */

export function RoomTrafficLightPill({
  current,
  max = 25,
  className = '',
}: {
  current: number;
  max?: number;
  className?: string;
}) {
  const ratio = max > 0 ? current / max : 0;
  // Emerald green (#5cb00c), amber (#f59e0b), or grey (#9ca3af)
  const bg =
    current <= 0
      ? '#9ca3af'
      : ratio >= 0.65
        ? '#f59e0b'
        : '#5cb00c';
  const border =
    current <= 0
      ? '#4b5563'
      : ratio >= 0.65
        ? '#92400e'
        : '#265201';
  const topHighlight =
    current <= 0
      ? '#d1d5db'
      : ratio >= 0.65
        ? '#fde68a'
        : '#a3e635';

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-[3px] rounded-[3px] px-[5px] py-[1px] font-['Verdana',sans-serif] text-[10px] font-bold leading-tight text-white select-none ${className}`}
      style={{
        backgroundColor: bg,
        border: `1px solid ${border}`,
        boxShadow: `inset 0 1px 0 ${topHighlight}`,
        textShadow: '1px 1px 0 rgba(0,0,0,0.45)',
      }}
      title={`${current}/${max} PIXLs in room`}
    >
      {/* Mini 2008 pixel user silhouette icon */}
      <svg
        width="8"
        height="9"
        viewBox="0 0 8 9"
        shapeRendering="crispEdges"
        className="pixelated shrink-0"
        aria-hidden="true"
      >
        <rect x="2" y="0" width="4" height="4" fill="#141414" />
        <rect x="3" y="1" width="2" height="2" fill="#ffffff" />
        <rect x="1" y="4" width="6" height="5" fill="#141414" />
        <rect x="2" y="5" width="4" height="3" fill="#ffffff" />
      </svg>
      <span>{current}</span>
    </span>
  );
}

/* ============================================================================
   DISTINCT 24x24 PROCEDURAL 2008 PIXEL GROUP CRESTS (<GroupPixelCrest24 />)
   ============================================================================ */

export function GroupPixelCrest24({
  groupId,
  className = '',
}: {
  groupId: string;
  className?: string;
}) {
  // Normalize id/name so both MeDashboard & CommunityTab get unique crests
  const key = groupId.toLowerCase();

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {key.includes('vip') || key.includes('pc') || key.includes('club') ? (
        /* 1. Gold Crown Shield Crest for PIXL Club VIPs */
        <g>
          <rect x="3" y="2" width="18" height="19" fill="#141414" />
          <rect x="4" y="3" width="16" height="17" fill="#d97706" />
          <rect x="5" y="4" width="14" height="15" fill="#fbbf24" />
          <rect x="5" y="4" width="14" height="2" fill="#fef08a" />
          {/* Crimson velvet inner shield */}
          <rect x="6" y="6" width="12" height="11" fill="#991b1b" />
          <rect x="7" y="7" width="10" height="9" fill="#dc2626" />
          {/* 5-point Pixel Gold Crown */}
          <rect x="7" y="9" width="10" height="6" fill="#141414" />
          <rect x="8" y="11" width="8" height="3" fill="#fde047" />
          <rect x="8" y="9" width="2" height="2" fill="#fef08a" />
          <rect x="11" y="8" width="2" height="3" fill="#fef047" />
          <rect x="14" y="9" width="2" height="2" fill="#fef08a" />
          {/* Crown rubies */}
          <rect x="9" y="12" width="1" height="1" fill="#e2001a" />
          <rect x="12" y="12" width="1" height="1" fill="#0284c7" />
          <rect x="14" y="12" width="1" height="1" fill="#e2001a" />
        </g>
      ) : key.includes('lido') || key.includes('lifeguard') || key.includes('pool') ? (
        /* 2. Red/White Lifebuoy & Turquoise Wave Crest for Lido Pool Lifeguards */
        <g>
          <rect x="3" y="3" width="18" height="18" fill="#141414" />
          <rect x="4" y="4" width="16" height="16" fill="#0284c7" />
          <rect x="5" y="5" width="14" height="14" fill="#38bdf8" />
          {/* Lifebuoy outer ring */}
          <rect x="6" y="5" width="12" height="14" fill="#141414" />
          <rect x="5" y="6" width="14" height="12" fill="#141414" />
          <rect x="6" y="6" width="12" height="12" fill="#ffffff" />
          {/* Red diagonal/cardinal stripes on lifebuoy */}
          <rect x="9" y="6" width="6" height="3" fill="#e2001a" />
          <rect x="9" y="15" width="6" height="3" fill="#e2001a" />
          <rect x="6" y="9" width="3" height="6" fill="#e2001a" />
          <rect x="15" y="9" width="3" height="6" fill="#e2001a" />
          {/* Inner turquoise hole */}
          <rect x="9" y="9" width="6" height="6" fill="#141414" />
          <rect x="10" y="10" width="4" height="4" fill="#0284c7" />
          <rect x="10" y="10" width="2" height="2" fill="#7dd3fc" />
        </g>
      ) : key.includes('rare') || key.includes('dragon') || key.includes('trader') ? (
        /* 3. Dragon Flame & Emerald Rare Crest for Dragon Lamp & Rare Traders */
        <g>
          <rect x="3" y="2" width="18" height="20" fill="#141414" />
          <rect x="4" y="3" width="16" height="18" fill="#15803d" />
          <rect x="5" y="4" width="14" height="16" fill="#22c55e" />
          {/* Golden inner diamond */}
          <rect x="7" y="6" width="10" height="12" fill="#141414" />
          <rect x="8" y="7" width="8" height="10" fill="#1e293b" />
          {/* Dragon head & fire plume */}
          <rect x="10" y="6" width="4" height="3" fill="#f97316" />
          <rect x="11" y="5" width="2" height="2" fill="#fde047" />
          <rect x="9" y="9" width="6" height="6" fill="#fbbf24" />
          <rect x="10" y="10" width="2" height="2" fill="#e2001a" />
          <rect x="13" y="10" width="2" height="2" fill="#e2001a" />
          <rect x="8" y="15" width="8" height="2" fill="#d97706" />
        </g>
      ) : key.includes('banzai') || key.includes('battle') || key.includes('arena') ? (
        /* 4. Neon Cyan/Magenta Banzai Lightning Crest */
        <g>
          <rect x="3" y="3" width="18" height="18" fill="#141414" />
          <rect x="4" y="4" width="16" height="16" fill="#7e22ce" />
          <rect x="5" y="5" width="14" height="14" fill="#a855f7" />
          <rect x="6" y="6" width="12" height="12" fill="#1e1b4b" />
          {/* Lightning bolt */}
          <rect x="12" y="6" width="4" height="3" fill="#22d3ee" />
          <rect x="10" y="9" width="4" height="3" fill="#67e8f9" />
          <rect x="8" y="11" width="8" height="2" fill="#fde047" />
          <rect x="10" y="13" width="4" height="3" fill="#38bdf8" />
          <rect x="8" y="16" width="4" height="2" fill="#22d3ee" />
        </g>
      ) : key.includes('tea') || key.includes('zen') || key.includes('garden') ? (
        /* 5. Emerald Bonsai & Golden Teacup Crest */
        <g>
          <rect x="3" y="3" width="18" height="18" fill="#141414" />
          <rect x="4" y="4" width="16" height="16" fill="#065f46" />
          <rect x="5" y="5" width="14" height="14" fill="#10b981" />
          {/* Bonsai canopy & trunk */}
          <rect x="7" y="7" width="10" height="5" fill="#141414" />
          <rect x="8" y="8" width="8" height="3" fill="#4ab501" />
          <rect x="9" y="7" width="6" height="2" fill="#a3e635" />
          <rect x="11" y="12" width="2" height="5" fill="#78350f" />
          <rect x="8" y="16" width="8" height="2" fill="#fcd34d" />
        </g>
      ) : (
        /* 6. Deterministic Custom Pixel Shield & Emblem for user-created groups */
        (() => {
          let h = 0;
          for (let i = 0; i < key.length; i++) {
            h = (h * 31 + key.charCodeAt(i)) >>> 0;
          }
          const palettes = [
            { dark: '#1d4ed8', mid: '#3b82f6', emblem: '#fde047', hi: '#fef08a' },
            { dark: '#9d174d', mid: '#ec4899', emblem: '#fef08a', hi: '#ffffff' },
            { dark: '#c2410c', mid: '#f97316', emblem: '#fffbeb', hi: '#fde047' },
            { dark: '#0f766e', mid: '#14b8a6', emblem: '#fef08a', hi: '#ffffff' },
            { dark: '#4338ca', mid: '#6366f1', emblem: '#38bdf8', hi: '#e0f2fe' },
          ];
          const pal = palettes[h % palettes.length];
          const emblemKind = h % 3;
          return (
            <g>
              <rect x="3" y="2" width="18" height="20" fill="#141414" />
              <rect x="4" y="3" width="16" height="18" fill={pal.dark} />
              <rect x="5" y="4" width="14" height="16" fill={pal.mid} />
              <rect x="5" y="4" width="14" height="2" fill="#ffffff" fillOpacity="0.25" />
              {emblemKind === 0 && (
                /* Gold Pixel Star */
                <>
                  <rect x="11" y="6" width="2" height="12" fill={pal.emblem} />
                  <rect x="6" y="11" width="12" height="2" fill={pal.emblem} />
                  <rect x="8" y="8" width="8" height="8" fill={pal.emblem} />
                  <rect x="10" y="10" width="4" height="4" fill={pal.hi} />
                </>
              )}
              {emblemKind === 1 && (
                /* Pixel Diamond Gem */
                <>
                  <rect x="10" y="6" width="4" height="2" fill={pal.hi} />
                  <rect x="8" y="8" width="8" height="3" fill={pal.emblem} />
                  <rect x="7" y="11" width="10" height="2" fill={pal.emblem} />
                  <rect x="9" y="13" width="6" height="3" fill={pal.emblem} />
                  <rect x="11" y="16" width="2" height="2" fill={pal.emblem} />
                  <rect x="9" y="9" width="2" height="2" fill={pal.hi} />
                </>
              )}
              {emblemKind === 2 && (
                /* Pixel Castle Turret */
                <>
                  <rect x="7" y="7" width="2" height="3" fill={pal.hi} />
                  <rect x="11" y="7" width="2" height="3" fill={pal.hi} />
                  <rect x="15" y="7" width="2" height="3" fill={pal.hi} />
                  <rect x="7" y="10" width="10" height="7" fill={pal.emblem} />
                  <rect x="10" y="13" width="4" height="4" fill="#141414" />
                </>
              )}
            </g>
          );
        })()
      )}
    </svg>
  );
}

/* ============================================================================
   FULL-FRAME 150PX 2:1 ISOMETRIC 2008 NEWS CAMPAIGN BANNER (<NewsPromoScene2008 />)
   ============================================================================ */

export function NewsPromoScene2008({
  sceneIndex = 0,
}: {
  sceneIndex?: number;
}) {
  const variant = sceneIndex % 3;

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 460 150"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {variant === 0 ? (
        /* SCENE 0: LIDO SUN-DECK WITH DIVING TOWER, TURQUOISE POOL, PARASOLS & SWIMMERS */
        <g>
          {/* Bright summer sky & sun rays */}
          <rect x="0" y="0" width="460" height="72" fill="#4b9cd9" />
          <rect x="0" y="26" width="460" height="46" fill="#7ec2f2" />
          {/* Golden Pixel Sun */}
          <rect x="46" y="12" width="22" height="22" fill="#fde047" />
          <rect x="50" y="16" width="14" height="14" fill="#fef08a" />
          {/* Clouds */}
          <rect x="130" y="14" width="66" height="9" fill="#ffffff" opacity="0.92" />
          <rect x="144" y="8" width="38" height="6" fill="#ffffff" opacity="0.95" />
          <rect x="330" y="16" width="76" height="9" fill="#ffffff" opacity="0.9" />
          <rect x="346" y="10" width="44" height="6" fill="#ffffff" opacity="0.95" />

          {/* 2:1 Isometric Lido Sun-Deck Terracotta & Sand Tiles */}
          <rect x="0" y="54" width="460" height="96" fill="#f5d08a" />
          <polygon points="0,68 210,44 460,68 460,150 0,150" fill="#f7dba2" />
          {/* White Lido Hotel Cabana Wall on Left */}
          <polygon points="0,34 150,18 150,62 0,78" fill="#141414" />
          <polygon points="2,36 148,20 148,60 2,76" fill="#f8fafc" />
          {[18, 48, 78, 108].map((wx, i) => (
            <polygon
              key={wx}
              points={`${wx},${44 - i * 3} ${wx + 18},${42 - i * 3} ${wx + 18},${58 - i * 3} ${wx},${60 - i * 3}`}
              fill="#0284c7"
            />
          ))}

          {/* Large 2:1 Isometric Lido Turquoise Swimming Pool (center-right) */}
          <polygon
            points="135,84 295,52 445,84 285,134"
            fill="#141414"
          />
          <polygon
            points="140,84 295,54 440,84 285,131"
            fill="#e2e8f0"
          />
          <polygon
            points="148,85 295,57 432,85 285,127"
            fill="#0284c7"
          />
          <polygon
            points="154,86 295,60 426,86 285,124"
            fill="#38bdf8"
          />
          {/* Isometric Pool Lane Lines & Ripples */}
          <polygon points="195,88 310,66 316,67 201,89" fill="#7dd3fc" />
          <polygon points="235,98 350,76 356,77 241,99" fill="#7dd3fc" />
          <rect x="242" y="84" width="18" height="2" fill="#ffffff" />
          <rect x="318" y="92" width="22" height="2" fill="#e0f2fe" />
          <rect x="275" y="104" width="16" height="2" fill="#ffffff" />

          {/* Iconic 2008 Lido High Diving Tower (x: 345..405) */}
          <rect x="372" y="16" width="8" height="58" fill="#141414" />
          <rect x="374" y="18" width="4" height="54" fill="#e2e8f0" />
          <rect x="388" y="24" width="8" height="52" fill="#141414" />
          <rect x="390" y="26" width="4" height="48" fill="#cbd5e1" />
          {/* Diving boards (high & mid) */}
          <rect x="342" y="22" width="42" height="5" fill="#141414" />
          <rect x="344" y="23" width="38" height="3" fill="#fc6204" />
          <rect x="350" y="42" width="34" height="5" fill="#141414" />
          <rect x="352" y="43" width="30" height="3" fill="#fde047" />

          {/* Pixel Swimmers & Floating Lifebuoy in Pool */}
          {/* Swimmer 1 */}
          <rect x="224" y="84" width="10" height="10" fill="#141414" />
          <rect x="225" y="85" width="8" height="6" fill="#fcd34d" />
          <rect x="225" y="83" width="8" height="3" fill="#78350f" />
          <rect x="219" y="92" width="20" height="3" fill="#e0f2fe" />
          {/* Swimmer 2 with red float ring */}
          <rect x="304" y="76" width="14" height="8" fill="#e2001a" />
          <rect x="306" y="72" width="8" height="7" fill="#fcd34d" />
          <rect x="306" y="70" width="8" height="3" fill="#fde047" />

          {/* Red/White Lido Sun Loungers & Parasol on Left Deck */}
          <rect x="52" y="76" width="26" height="10" fill="#141414" />
          <rect x="54" y="77" width="22" height="8" fill="#e2001a" />
          <rect x="58" y="77" width="4" height="8" fill="#ffffff" />
          <rect x="66" y="77" width="4" height="8" fill="#ffffff" />
          <rect x="92" y="82" width="26" height="10" fill="#141414" />
          <rect x="94" y="83" width="22" height="8" fill="#2767a7" />
          <rect x="98" y="83" width="4" height="8" fill="#fde047" />
          {/* Palm Tree on Deck */}
          <rect x="116" y="42" width="5" height="32" fill="#141414" />
          <rect x="117" y="43" width="3" height="30" fill="#92400e" />
          <rect x="102" y="36" width="32" height="5" fill="#141414" />
          <rect x="104" y="37" width="28" height="3" fill="#4ab501" />
          <rect x="108" y="32" width="20" height="5" fill="#15803d" />
        </g>
      ) : variant === 1 ? (
        /* SCENE 1: DRAGON LAMP RARE VAULT & GOLDEN TREASURY SHOWROOM */
        <g>
          <rect x="0" y="0" width="460" height="150" fill="#1e1b4b" />
          {/* Isometric Vault Showroom Checkered Floor */}
          <polygon points="0,78 230,38 460,78 460,150 0,150" fill="#312e81" />
          <polygon points="20,82 230,44 440,82 230,136" fill="#3730a3" />
          {/* Golden Vault Columns & Red Velvet Rope Pedestals */}
          {[95, 185, 275, 365].map((px, idx) => (
            <g key={px}>
              {/* Marble Pedestal */}
              <polygon
                points={`${px - 24},86 ${px},78 ${px + 24},86 ${px},94`}
                fill="#fef08a"
              />
              <rect x={px - 20} y="86" width="40" height="22" fill="#141414" />
              <rect x={px - 18} y="87" width="36" height="20" fill="#d97706" />
              <rect x={px - 16} y="87" width="16" height="20" fill="#fbbf24" />
              {/* Dragon Lamp Rare Sprite on Pedestal */}
              <rect x={px - 12} y="62" width="24" height="22" fill="#141414" />
              <rect
                x={px - 10}
                y="64"
                width="20"
                height="18"
                fill={
                  idx === 0
                    ? '#ef4444'
                    : idx === 1
                      ? '#38bdf8'
                      : idx === 2
                        ? '#22c55e'
                        : '#fbbf24'
                }
              />
              {/* Animated-look Dragon Flame Plume */}
              <rect x={px - 4} y="50" width="8" height="12" fill="#f97316" />
              <rect x={px - 2} y="46" width="4" height="10" fill="#fde047" />
              <rect x={px - 1} y="48" width="2" height="5" fill="#ffffff" />
            </g>
          ))}
        </g>
      ) : (
        /* SCENE 2: CLUB MAMMOTH VIP STAGE & DANCEFLOOR */
        <g>
          <rect x="0" y="0" width="460" height="150" fill="#1a1025" />
          {/* Neon Laser Beams */}
          <polygon points="60,0 160,95 174,95 74,0" fill="#22d3ee" opacity="0.35" />
          <polygon points="230,0 215,95 245,95" fill="#f43f5e" opacity="0.35" />
          <polygon points="390,0 290,95 304,95 404,0" fill="#a855f7" opacity="0.35" />
          {/* Isometric Neon Dancefloor Tiles */}
          {[110, 165, 220, 275, 330].map((dx, i) => (
            <polygon
              key={dx}
              points={`${dx},84 ${dx + 28},74 ${dx + 56},84 ${dx + 28},94`}
              fill={i % 2 === 0 ? '#ec4899' : '#06b6d4'}
            />
          ))}
          {/* Golden DJ Booth & Equalizer Bars */}
          <rect x="180" y="42" width="100" height="32" fill="#141414" />
          <rect x="182" y="44" width="96" height="28" fill="#fbbf24" />
          <rect x="188" y="48" width="84" height="18" fill="#0f172a" />
          {[194, 206, 218, 230, 242, 254].map((bx, i) => (
            <rect
              key={bx}
              x={bx}
              y={52 + (i % 3) * 3}
              width="8"
              height={12 - (i % 3) * 3}
              fill={i % 2 === 0 ? '#4ab501' : '#fde047'}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

