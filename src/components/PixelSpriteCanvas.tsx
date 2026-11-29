import { useEffect, useMemo, useRef } from 'react';
import {
  getAvatarHeadSprite,
  getAvatarSprite,
  getBadgeSprite,
  getFurniSprite,
  getItemPreviewImage,
  getPetSprite,
} from '../game/pixelSprites';
import type {
  AvatarPose,
  CustomBadgeDef,
  Direction,
  LookConfig,
  PetAnim,
  PetSpecies,
} from '../game/types';

interface AvatarCanvasProps {
  look: LookConfig;
  dir?: Direction;
  pose?: AvatarPose;
  frame?: number;
  scale?: number;
  width?: number;
  height?: number;
  swimming?: boolean;
  swimwearColor?: string;
  className?: string;
}

export function PixelAvatarCanvas({
  look,
  dir = 0,
  pose = 'stand',
  frame = 0,
  scale = 2,
  width,
  height,
  swimming = false,
  swimwearColor = '#0ea5e9',
  className = '',
}: AvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawW = Math.round(52 * scale);
  const drawH = Math.round(76 * scale);
  const w = width ?? drawW;
  const h = height ?? drawH;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const sprite = getAvatarSprite(look, dir, pose, frame, swimming, swimwearColor);
    const offsetX = Math.round((w - drawW) / 2);
    const offsetY = Math.max(0, h - drawH);
    ctx.drawImage(sprite, offsetX, offsetY, drawW, drawH);
  }, [look, dir, pose, frame, scale, swimming, swimwearColor, w, h, drawW, drawH]);

  return (
    <canvas
      ref={canvasRef}
      width={w}
      height={h}
      className={`pixelated ${className}`}
      style={{ width: w, height: h }}
    />
  );
}

interface HeadCanvasProps {
  look: LookConfig;
  size?: number;
  className?: string;
}

export function PixelHeadCanvas({ look, size = 36, className = '' }: HeadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    const sprite = getAvatarHeadSprite(look);
    ctx.drawImage(sprite, 0, 0, size, size);
  }, [look, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={`pixelated ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

interface FurniCanvasProps {
  furniId: string;
  dir?: Direction;
  state?: number;
  size?: number;
  className?: string;
}

export function PixelFurniCanvas({
  furniId,
  dir = 0,
  state = 1,
  size = 64,
  className = '',
}: FurniCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const h = Math.round(size * (92 / 72));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, h);
    const sprite = getFurniSprite(furniId, dir, state, 0);
    ctx.drawImage(sprite, 0, 0, size, h);
  }, [furniId, dir, state, size, h]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={h}
      className={`pixelated ${className}`}
      style={{ width: size, height: h }}
    />
  );
}

/**
 * Memoized PNG <img> preview powered by getItemPreviewImage for Catalogue, Inventory, Trading & Housekeeping.
 */
export function FurniPreviewImg({
  itemType,
  alt,
  state = '1',
  size = 56,
  className = '',
}: {
  itemType: string;
  alt?: string;
  state?: string;
  size?: number;
  className?: string;
}) {
  const src = useMemo(() => getItemPreviewImage(itemType, state), [itemType, state]);
  return (
    <img
      src={src}
      alt={alt ?? itemType}
      className={`pixelated object-contain select-none ${className}`}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}

export function PixelPetCanvas({
  species,
  dir = 0,
  anim = 'stand',
  size = 56,
  className = '',
}: {
  species: PetSpecies;
  dir?: Direction;
  anim?: PetAnim;
  size?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    const sprite = getPetSprite(species, dir, anim, 0);
    ctx.drawImage(sprite, 0, 0, size, size);
  }, [species, dir, anim, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={`pixelated ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export {
  drawCustomShapedBadge40,
  PixelBadge,
  PixelBadgeSprite,
} from './PixelBadgeSprite';

