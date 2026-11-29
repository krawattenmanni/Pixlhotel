import {
  Award,
  Backpack,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Diamond,
  Hammer,
  History,
  LogOut,
  MessageSquare,
  RotateCw,
  Send,
  Shirt,
  ShoppingBag,
  Sliders,
  Smile,
  Sparkles,
  Trash2,
  UserPlus,
  Volume2,
  VolumeX,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { STAFF_MEMBERS } from '../../game/data';
import { habboAudio } from '../../game/habboAudio';
import { getAvatarSprite } from '../../game/pixelSprites';
import type { AvatarPose, Direction, LookConfig, PlayerState } from '../../game/types';
import { supabase } from '../../lib/supabase';
import {
  BETA_MOODLIGHT_PRESETS,
  BETA_SPEECH_STYLES,
  countPlacedBcBlocks,
  evaluateRoomWiredEvent,
  findBetaFurniDef,
  type BetaAvatarEmote,
  type BetaCameraFilter,
  type BetaCurrencyWallet,
  type BetaFurniDef,
  type BetaInventoryStack,
  type BetaMoodlightConfig,
  type BetaPlacedFurni,
  type BetaQuest,
  type BetaRoom,
  type BetaSavedOutfit,
  type BetaSpeechStyle,
  type BetaWiredConfig,
} from './betaData';
import { BetaModals, type BetaClientModalType } from './BetaModals';

interface BetaSpeechBubble {
  id: string;
  speaker: string;
  text: string;
  mode: 'say' | 'shout' | 'whisper';
  style: BetaSpeechStyle;
  x: number;
  y: number;
  createdAt: number;
}

interface BetaRemotePlayer {
  username: string;
  look: LookConfig;
  motto: string;
  x: number;
  y: number;
  dir: Direction;
  emote: BetaAvatarEmote;
}

interface BetaClientProps {
  player: PlayerState;
  currentLook: LookConfig;
  currentMotto: string;
  onApplyLook: (look: LookConfig) => void;
  savedOutfits: BetaSavedOutfit[];
  onSaveOutfitSlot: (slot: number, name: string, look: LookConfig) => void;
  wallet: BetaCurrencyWallet;
  onUpdateWallet: (updater: (prev: BetaCurrencyWallet) => BetaCurrencyWallet) => void;
  rooms: BetaRoom[];
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
  onCreateRoom: (name: string, category: BetaRoom['category']) => void;
  onUpdateRoom: (roomId: string, updater: (room: BetaRoom) => BetaRoom) => void;
  quests: BetaQuest[];
  onProgressQuest: (questId: string, delta?: number) => void;
  onClaimQuest: (questId: string) => void;
  inventory: BetaInventoryStack[];
  onBuyFurni: (furniId: string) => { ok: boolean; message: string };
  onConsumeInventoryFurni: (furniId: string) => boolean;
  onReturnFurniToInventory: (furniId: string) => void;
  onPublishPhoto: (caption: string, filter: BetaCameraFilter, previewDataUrl?: string) => void;
  onExitToBetaWeb: () => void;
}

const TILE_W = 64;
const TILE_H = 32;

function gridToIso(x: number, y: number, z: number, originX: number, originY: number) {
  const sx = originX + (x - y) * (TILE_W / 2);
  const sy = originY + (x + y) * (TILE_H / 2) - z * 22;
  return { sx, sy };
}

function drawIsoPrism(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  wHalf: number,
  hHalf: number,
  heightPx: number,
  topColor: string,
  leftColor: string,
  rightColor: string,
  strokeColor = 'rgba(0,0,0,0.45)'
) {
  // Top face
  ctx.beginPath();
  ctx.moveTo(sx, sy - heightPx - hHalf);
  ctx.lineTo(sx + wHalf, sy - heightPx);
  ctx.lineTo(sx, sy - heightPx + hHalf);
  ctx.lineTo(sx - wHalf, sy - heightPx);
  ctx.closePath();
  ctx.fillStyle = topColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1;
  ctx.stroke();

  if (heightPx > 1) {
    // Left face
    ctx.beginPath();
    ctx.moveTo(sx - wHalf, sy - heightPx);
    ctx.lineTo(sx, sy - heightPx + hHalf);
    ctx.lineTo(sx, sy + hHalf);
    ctx.lineTo(sx - wHalf, sy);
    ctx.closePath();
    ctx.fillStyle = leftColor;
    ctx.fill();
    ctx.stroke();

    // Right face
    ctx.beginPath();
    ctx.moveTo(sx + wHalf, sy - heightPx);
    ctx.lineTo(sx, sy - heightPx + hHalf);
    ctx.lineTo(sx, sy + hHalf);
    ctx.lineTo(sx + wHalf, sy);
    ctx.closePath();
    ctx.fillStyle = rightColor;
    ctx.fill();
    ctx.stroke();
  }
}

function renderModernBetaFurni(
  ctx: CanvasRenderingContext2D,
  def: BetaFurniDef,
  item: BetaPlacedFurni,
  sx: number,
  sy: number,
  tick: number,
  isSelected: boolean
) {
  const pulse = Math.sin(tick * 0.12) * 0.5 + 0.5;

  if (def.shape === 'wired_trigger' || def.shape === 'wired_effect') {
    // Authentic Modern Habbo WIRED Automation Box with LED indicators & antenna
    drawIsoPrism(
      ctx,
      sx,
      sy,
      24,
      12,
      16,
      def.primaryColor,
      def.secondaryColor,
      '#1e293b',
      '#000000'
    );
    // Glowing top circuit strip
    ctx.fillStyle = item.state === 1 ? def.accentColor : '#64748b';
    ctx.beginPath();
    ctx.arc(sx, sy - 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Label tag above wired box
    ctx.font = 'bold 9px Inter, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(
      def.shape === 'wired_trigger' ? '⚡ WIRED TRG' : '⚙ WIRED EFF',
      sx,
      sy - 26
    );
  } else if (def.shape === 'neon_strip') {
    drawIsoPrism(
      ctx,
      sx,
      sy,
      28,
      14,
      4,
      item.state === 1 ? def.accentColor : def.primaryColor,
      def.secondaryColor,
      def.primaryColor
    );
  } else if (def.shape === 'glass_wall') {
    ctx.save();
    ctx.globalAlpha = 0.72;
    drawIsoPrism(
      ctx,
      sx,
      sy,
      28,
      14,
      42,
      def.accentColor,
      def.primaryColor,
      def.secondaryColor,
      '#38bdf8'
    );
    ctx.restore();
  } else if (def.shape === 'stairs') {
    drawIsoPrism(ctx, sx, sy, 28, 14, 8, def.primaryColor, def.secondaryColor, '#64748b');
    drawIsoPrism(ctx, sx, sy - 8, 20, 10, 8, '#ffffff', def.primaryColor, def.secondaryColor);
    drawIsoPrism(ctx, sx, sy - 16, 12, 6, 6, def.accentColor, def.primaryColor, def.secondaryColor);
  } else if (def.shape === 'throne') {
    // Diamond Sovereign Throne
    drawIsoPrism(ctx, sx, sy, 24, 12, 14, '#eab308', '#a16207', '#713f12');
    drawIsoPrism(ctx, sx - 6, sy - 14, 14, 7, 28, '#dc2626', '#991b1b', '#eab308');
    // Floating diamond crest
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(sx - 6, sy - 46, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'dragon_holo') {
    // Holo-Fire Dragon Lamp
    drawIsoPrism(ctx, sx, sy, 20, 10, 10, '#1e293b', '#0f172a', '#334155');
    drawIsoPrism(ctx, sx, sy - 10, 14, 7, 22, def.primaryColor, def.secondaryColor, '#0891b2');
    if (item.state === 1) {
      ctx.fillStyle = pulse > 0.5 ? '#f43f5e' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(sx + 10, sy - 36 - pulse * 4, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (def.shape === 'dj_deck') {
    drawIsoPrism(ctx, sx, sy, 28, 14, 22, def.primaryColor, def.secondaryColor, '#1e1b4b');
    // Turntables
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(sx - 9, sy - 22, 5, 0, Math.PI * 2);
    ctx.arc(sx + 9, sy - 22, 5, 0, Math.PI * 2);
    ctx.fill();
    if (item.state === 1) {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 24);
      ctx.lineTo(sx - 35 + pulse * 20, sy - 95);
      ctx.moveTo(sx, sy - 24);
      ctx.lineTo(sx + 35 - pulse * 20, sy - 95);
      ctx.stroke();
    }
  } else if (def.shape === 'jacuzzi') {
    drawIsoPrism(ctx, sx, sy, 30, 15, 12, '#0284c7', '#0369a1', '#075985');
    drawIsoPrism(ctx, sx, sy - 3, 24, 12, 10, '#38bdf8', '#0ea5e9', '#0284c7');
  } else if (def.shape === 'column') {
    drawIsoPrism(ctx, sx, sy, 16, 8, 52, def.primaryColor, def.secondaryColor, def.accentColor);
  } else if (def.shape === 'palm_neon') {
    drawIsoPrism(ctx, sx, sy, 10, 5, 36, '#78350f', '#451a03', '#92400e');
    ctx.fillStyle = def.accentColor;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 40, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Default block / sofa / arcade
    const h = Math.round(def.stackHeight * 26);
    drawIsoPrism(
      ctx,
      sx,
      sy,
      26,
      13,
      h,
      def.primaryColor,
      def.secondaryColor,
      def.accentColor
    );
  }

  if (isSelected) {
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy - 18, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function BetaClient({
  player,
  currentLook,
  currentMotto,
  onApplyLook,
  savedOutfits,
  onSaveOutfitSlot,
  wallet,
  onUpdateWallet,
  rooms,
  activeRoomId,
  onSelectRoom,
  onCreateRoom,
  onUpdateRoom,
  quests,
  onProgressQuest,
  onClaimQuest,
  inventory,
  onBuyFurni,
  onConsumeInventoryFurni,
  onReturnFurniToInventory,
  onPublishPhoto,
  onExitToBetaWeb,
}: BetaClientProps) {
  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];
  const bcPlacedCount = countPlacedBcBlocks(rooms);

  // Client HUD state
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [openModal, setOpenModal] = useState<BetaClientModalType>(null);
  const [zoom, setZoom] = useState<0.75 | 1 | 1.5>(1);
  const [soundMuted, setSoundMuted] = useState(false);
  const [bcModeActive, setBcModeActive] = useState(wallet.bcActive);
  const [chatHistoryOpen, setChatHistoryOpen] = useState(false);

  // Avatar position & emote in current Beta room
  const [avatarPos, setAvatarPos] = useState<{ x: number; y: number; dir: Direction }>({
    x: 4,
    y: 5,
    dir: 0,
  });
  const [avatarEmote, setAvatarEmote] = useState<BetaAvatarEmote>('stand');

  // Placement & selection state
  const [placementMode, setPlacementMode] = useState<{
    furniId: string;
    asBcFree: boolean;
    dir: Direction;
  } | null>(null);
  const [hoverTile, setHoverTile] = useState<{ x: number; y: number } | null>(null);
  const [selectedFurniUid, setSelectedFurniUid] = useState<string | null>(null);
  const [editingWiredUid, setEditingWiredUid] = useState<string | null>(null);

  // Chat & Speech Bubble state
  const [chatInput, setChatInput] = useState('');
  const [chatMode, setChatMode] = useState<'say' | 'shout' | 'whisper'>('say');
  const [speechStyle, setSpeechStyle] = useState<BetaSpeechStyle>('cyan_neon');
  const [stylePickerOpen, setStylePickerOpen] = useState(false);
  const [emoteMenuOpen, setEmoteMenuOpen] = useState(false);
  const [speechBubbles, setSpeechBubbles] = useState<BetaSpeechBubble[]>([
    {
      id: 'init-welcome',
      speaker: 'CyberConcierge',
      text: `Welcome to ${activeRoom.name}! Type "vip" or step on neon pads to test WIRED automation!`,
      mode: 'say',
      style: 'cyan_neon',
      x: 1,
      y: 2,
      createdAt: Date.now(),
    },
  ]);

  // Friendbar private message pop-up
  const [activeFriendPm, setActiveFriendPm] = useState<string | null>(null);
  const [friendPmInput, setFriendPmInput] = useState('');
  const [friendPmLogs, setFriendPmLogs] = useState<
    Record<string, { sender: string; text: string }[]>
  >({});

  // Toast notifications
  const [betaToast, setBetaToast] = useState<string | null>(null);
  const showBetaToast = useCallback((msg: string) => {
    setBetaToast(msg);
  }, []);

  useEffect(() => {
    if (!betaToast) return;
    const t = window.setTimeout(() => setBetaToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [betaToast]);

  // Isolated Realtime Sync (`pixl-beta-sync:${activeRoom.id}`)
  const [remotePlayers, setRemotePlayers] = useState<Record<string, BetaRemotePlayer>>({});
  const realtimeChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    const channelName = `pixl-beta-sync:${activeRoom.id}`;
    const ch = supabase.channel(channelName, {
      config: { broadcast: { self: false } },
    });

    ch.on('broadcast', { event: 'beta_move' }, ({ payload }) => {
      if (!payload || !payload.username) return;
      setRemotePlayers((prev) => ({
        ...prev,
        [payload.username]: payload as BetaRemotePlayer,
      }));
    })
      .on('broadcast', { event: 'beta_chat' }, ({ payload }) => {
        if (!payload || !payload.text) return;
        setSpeechBubbles((prev) => [
          ...prev.slice(-14),
          {
            id: `rb-${Date.now()}-${Math.random()}`,
            speaker: payload.speaker,
            text: payload.text,
            mode: payload.mode || 'say',
            style: payload.style || 'cyan_neon',
            x: payload.x ?? 4,
            y: payload.y ?? 4,
            createdAt: Date.now(),
          },
        ]);
      })
      .subscribe();

    realtimeChannelRef.current = ch;
    return () => {
      void supabase.removeChannel(ch);
      realtimeChannelRef.current = null;
      setRemotePlayers({});
    };
  }, [activeRoom.id]);

  // Execute a WIRED result (teleports, furni state toggles, whispers, bonus Duckets)
  const applyWiredExecutionResult = useCallback(
    (res: ReturnType<typeof evaluateRoomWiredEvent>) => {
      if (res.triggeredCount === 0) return;

      onUpdateRoom(activeRoom.id, (room) => ({
        ...room,
        placedFurni: res.updatedFurni,
      }));

      if (res.teleportTo) {
        setAvatarPos((prev) => ({
          ...prev,
          x: res.teleportTo!.x,
          y: res.teleportTo!.y,
        }));
      }

      if (res.whisperMessages.length > 0) {
        for (const msg of res.whisperMessages) {
          setSpeechBubbles((prev) => [
            ...prev.slice(-14),
            {
              id: `wired-msg-${Date.now()}-${Math.random()}`,
              speaker: '⚡ WIRED',
              text: msg,
              mode: 'whisper',
              style: 'gold_vip',
              x: res.teleportTo?.x ?? avatarPos.x,
              y: res.teleportTo?.y ?? avatarPos.y,
              createdAt: Date.now(),
            },
          ]);
        }
      }

      if (res.awardedDuckets > 0) {
        onUpdateWallet((w) => ({
          ...w,
          duckets: w.duckets + res.awardedDuckets,
        }));
        showBetaToast(`⚡ WIRED Reward: +${res.awardedDuckets} Duckets!`);
      }

      onProgressQuest('bq-wired', 1);
    },
    [activeRoom.id, avatarPos.x, avatarPos.y, onProgressQuest, onUpdateRoom, onUpdateWallet, showBetaToast]
  );

  // 5-Second Repeat Timer for WIRED Timer Triggers
  useEffect(() => {
    const hasTimerTrigger = activeRoom.placedFurni.some(
      (f) => findBetaFurniDef(f.furniId).wiredKind === 'trigger_timer_5s'
    );
    if (!hasTimerTrigger) return;

    const timer = window.setInterval(() => {
      const res = evaluateRoomWiredEvent(activeRoom.placedFurni, {
        type: 'timer_5s',
      });
      if (res.triggeredCount > 0) {
        onUpdateRoom(activeRoom.id, (room) => ({
          ...room,
          placedFurni: res.updatedFurni,
        }));
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [activeRoom.id, activeRoom.placedFurni, onUpdateRoom]);

  // Handle sending chat (triggers WIRED Keyword triggers, Bot replies, and Pet voice commands)
  const handleSendChat = useCallback(() => {
    const text = chatInput.trim();
    if (!text) return;
    setChatInput('');

    if (!soundMuted) {
      habboAudio.playChatPop();
    }

    const bubble: BetaSpeechBubble = {
      id: `sb-${Date.now()}`,
      speaker: player.username,
      text,
      mode: chatMode,
      style: speechStyle,
      x: avatarPos.x,
      y: avatarPos.y,
      createdAt: Date.now(),
    };

    setSpeechBubbles((prev) => [...prev.slice(-14), bubble]);
    onProgressQuest('bq-social', 1);

    if (realtimeChannelRef.current) {
      void realtimeChannelRef.current.send({
        type: 'broadcast',
        event: 'beta_chat',
        payload: bubble,
      });
    }

    // 1. Check WIRED Keyword Triggers
    const wiredRes = evaluateRoomWiredEvent(activeRoom.placedFurni, {
      type: 'keyword',
      text,
    });
    if (wiredRes.triggeredCount > 0) {
      applyWiredExecutionResult(wiredRes);
    }

    // 2. Check Custom Room Bots keyword triggers
    const lower = text.toLowerCase();
    for (const bot of activeRoom.bots) {
      if (bot.triggerKeyword && lower.includes(bot.triggerKeyword.toLowerCase())) {
        setSpeechBubbles((prev) => [
          ...prev.slice(-14),
          {
            id: `bot-${Date.now()}-${bot.id}`,
            speaker: `${bot.name} [BOT]`,
            text: bot.replyText,
            mode: 'say',
            style: 'cyan_neon',
            x: bot.x,
            y: bot.y,
            createdAt: Date.now(),
          },
        ]);
      }
    }

    // 3. Check Pet Voice Commands ("sit", "lay", "follow", "speak")
    if (
      lower === 'sit' ||
      lower === 'lay' ||
      lower === 'follow' ||
      lower === 'speak' ||
      lower.startsWith('pet ')
    ) {
      const cmd = lower.replace('pet ', '').trim();
      if (activeRoom.pets.length > 0) {
        onUpdateRoom(activeRoom.id, (room) => ({
          ...room,
          pets: room.pets.map((p) => ({
            ...p,
            pose:
              cmd === 'sit'
                ? 'sit'
                : cmd === 'lay'
                ? 'lay'
                : cmd === 'follow'
                ? 'follow'
                : 'stand',
            x: cmd === 'follow' ? avatarPos.x : p.x,
            y: cmd === 'follow' ? avatarPos.y : p.y,
          })),
        }));
        const firstPet = activeRoom.pets[0];
        setSpeechBubbles((prev) => [
          ...prev.slice(-14),
          {
            id: `pet-${Date.now()}`,
            speaker: `${firstPet.name} [PET]`,
            text:
              cmd === 'speak'
                ? '✨ *chirps & sparkles with cyber energy!* ✨'
                : `*obeys "${cmd.toUpperCase()}" command happily!*`,
            mode: 'say',
            style: 'pink_heart',
            x: firstPet.x,
            y: firstPet.y,
            createdAt: Date.now(),
          },
        ]);
      }
    }
  }, [
    activeRoom.bots,
    activeRoom.id,
    activeRoom.pets,
    activeRoom.placedFurni,
    applyWiredExecutionResult,
    avatarPos.x,
    avatarPos.y,
    chatInput,
    chatMode,
    onProgressQuest,
    onUpdateRoom,
    player.username,
    soundMuted,
    speechStyle,
  ]);

  // Isometric Canvas Rendering & Pointer Interaction
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animTickRef = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      animTickRef.current = (animTickRef.current + 1) % 120;
    }, 180);
    return () => window.clearInterval(timer);
  }, []);

  const getOrigin = useCallback(
    (canvas: HTMLCanvasElement) => {
      const originX = canvas.width / 2;
      const originY = Math.max(150, canvas.height * 0.25);
      return { originX, originY };
    },
    []
  );

  // Convert screen coordinates to grid tile
  const screenToTile = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const rawX = (clientX - rect.left) / zoom;
      const rawY = (clientY - rect.top) / zoom;
      const { originX, originY } = getOrigin(canvas);

      const dx = rawX - originX;
      const dy = rawY - originY;
      const gx = Math.floor((dx / (TILE_W / 2) + dy / (TILE_H / 2)) / 2);
      const gy = Math.floor((dy / (TILE_H / 2) - dx / (TILE_W / 2)) / 2);

      if (gx >= 0 && gx < activeRoom.cols && gy >= 0 && gy < activeRoom.rows) {
        if (activeRoom.tileMask[gy]?.[gx] !== false) {
          return { x: gx, y: gy };
        }
      }
      return null;
    },
    [activeRoom.cols, activeRoom.rows, activeRoom.tileMask, getOrigin, zoom]
  );

  // Draw the room onto the canvas
  useEffect(() => {
    let rafId = 0;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const parent = canvas.parentElement;
      if (parent) {
        const targetW = Math.floor(parent.clientWidth / zoom);
        const targetH = Math.floor(parent.clientHeight / zoom);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Deep modern midnight backdrop
      ctx.fillStyle = '#070e17';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const { originX, originY } = getOrigin(canvas);
      const tick = animTickRef.current;

      // 1. Draw back walls along x=0 and y=0 edges
      for (let x = 0; x < activeRoom.cols; x++) {
        if (activeRoom.tileMask[0]?.[x] === false) continue;
        const { sx, sy } = gridToIso(x, 0, 0, originX, originY);
        ctx.fillStyle = activeRoom.wallColor;
        ctx.beginPath();
        ctx.moveTo(sx, sy - TILE_H / 2);
        ctx.lineTo(sx + TILE_W / 2, sy);
        ctx.lineTo(sx + TILE_W / 2, sy - 68);
        ctx.lineTo(sx, sy - TILE_H / 2 - 68);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 168, 232, 0.2)';
        ctx.stroke();
      }
      for (let y = 0; y < activeRoom.rows; y++) {
        if (activeRoom.tileMask[y]?.[0] === false) continue;
        const { sx, sy } = gridToIso(0, y, 0, originX, originY);
        ctx.fillStyle = activeRoom.wallColor;
        ctx.beginPath();
        ctx.moveTo(sx, sy - TILE_H / 2);
        ctx.lineTo(sx - TILE_W / 2, sy);
        ctx.lineTo(sx - TILE_W / 2, sy - 68);
        ctx.lineTo(sx, sy - TILE_H / 2 - 68);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 168, 232, 0.2)';
        ctx.stroke();
      }

      // 2. Draw floor tiles
      for (let y = 0; y < activeRoom.rows; y++) {
        for (let x = 0; x < activeRoom.cols; x++) {
          if (activeRoom.tileMask[y]?.[x] === false) continue;
          const { sx, sy } = gridToIso(x, y, 0, originX, originY);
          const isHovered = hoverTile && hoverTile.x === x && hoverTile.y === y;

          drawIsoPrism(
            ctx,
            sx,
            sy + 6,
            TILE_W / 2,
            TILE_H / 2,
            6,
            isHovered ? '#0284c7' : activeRoom.floorColor,
            '#0b1622',
            '#0f1d2e',
            isHovered ? '#00f5d4' : 'rgba(148, 163, 184, 0.22)'
          );
        }
      }

      // 3. Depth-sorted Furni, Pets, Bots, Remote Players, and Local Player
      const sortedFurni = [...activeRoom.placedFurni].sort(
        (a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z
      );

      for (const item of sortedFurni) {
        const def = findBetaFurniDef(item.furniId);
        const { sx, sy } = gridToIso(item.x, item.y, item.z, originX, originY);
        renderModernBetaFurni(
          ctx,
          def,
          item,
          sx,
          sy,
          tick,
          selectedFurniUid === item.uid
        );
      }

      // Ghost preview when placing an item
      if (placementMode && hoverTile) {
        const def = findBetaFurniDef(placementMode.furniId);
        const { sx, sy } = gridToIso(hoverTile.x, hoverTile.y, 0, originX, originY);
        ctx.save();
        ctx.globalAlpha = 0.65;
        renderModernBetaFurni(
          ctx,
          def,
          {
            uid: 'ghost',
            furniId: def.id,
            x: hoverTile.x,
            y: hoverTile.y,
            z: 0,
            dir: placementMode.dir,
            state: 1,
            isBcItem: placementMode.asBcFree,
            owner: player.username,
          },
          sx,
          sy,
          tick,
          true
        );
        ctx.restore();
      }

      // Draw Pets
      for (const pet of activeRoom.pets) {
        const { sx, sy } = gridToIso(pet.x, pet.y, 0, originX, originY);
        ctx.fillStyle =
          pet.species === 'neon_dragon'
            ? '#06b6d4'
            : pet.species === 'cyber_fox'
            ? '#f97316'
            : '#eab308';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 10, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx + 6, sy - 18, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillStyle = '#bae6fd';
        ctx.textAlign = 'center';
        ctx.fillText(`🐾 ${pet.name}`, sx, sy - 30);
      }

      // Draw Bots
      for (const bot of activeRoom.bots) {
        const { sx, sy } = gridToIso(bot.x, bot.y, 0, originX, originY);
        const sprite = getAvatarSprite(bot.look, bot.dir, 'stand', tick);
        ctx.drawImage(sprite, sx - sprite.width / 2, sy - sprite.height + 10);
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillStyle = '#38bdf8';
        ctx.textAlign = 'center';
        ctx.fillText(`[BOT] ${bot.name}`, sx, sy - sprite.height + 4);
      }

      // Draw Remote Players
      for (const rp of Object.values(remotePlayers)) {
        const { sx, sy } = gridToIso(rp.x, rp.y, 0, originX, originY);
        const pose: AvatarPose =
          rp.emote === 'dance'
            ? 'dance'
            : rp.emote === 'wave'
            ? 'wave'
            : rp.emote === 'sit'
            ? 'sit'
            : rp.emote === 'lay'
            ? 'lay'
            : 'stand';
        const sprite = getAvatarSprite(rp.look, rp.dir, pose, tick);
        ctx.drawImage(sprite, sx - sprite.width / 2, sy - sprite.height + 10);
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(rp.username, sx, sy - sprite.height + 4);
      }

      // Draw Local Player Avatar
      {
        const { sx, sy } = gridToIso(avatarPos.x, avatarPos.y, 0, originX, originY);
        const pose: AvatarPose =
          avatarEmote === 'dance'
            ? 'dance'
            : avatarEmote === 'wave'
            ? 'wave'
            : avatarEmote === 'sit'
            ? 'sit'
            : avatarEmote === 'lay'
            ? 'lay'
            : 'stand';
        const sprite = getAvatarSprite(currentLook, avatarPos.dir, pose, tick);
        ctx.drawImage(sprite, sx - sprite.width / 2, sy - sprite.height + 10);

        // Nameplate & Emote indicator
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillStyle = '#00f5d4';
        ctx.textAlign = 'center';
        const emoteTag =
          avatarEmote === 'laugh'
            ? ' 😂'
            : avatarEmote === 'thumbs_up'
            ? ' 👍'
            : avatarEmote === 'blow_kiss'
            ? ' 😘'
            : avatarEmote === 'sleep'
            ? ' 💤'
            : '';
        ctx.fillText(`${player.username}${emoteTag}`, sx, sy - sprite.height + 2);
      }

      // 4. Moodlight (Room Dimmer) Overlay
      const moodPreset = BETA_MOODLIGHT_PRESETS.find(
        (m) => m.id === activeRoom.moodlight.preset
      );
      if (moodPreset && moodPreset.id !== 'off') {
        ctx.fillStyle = moodPreset.overlayRgba;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (activeRoom.moodlight.brightness < 100) {
        const darkness = (100 - activeRoom.moodlight.brightness) / 135;
        ctx.fillStyle = `rgba(4, 9, 16, ${darkness.toFixed(2)})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    activeRoom,
    avatarEmote,
    avatarPos,
    currentLook,
    getOrigin,
    hoverTile,
    placementMode,
    player.username,
    remotePlayers,
    selectedFurniUid,
    zoom,
  ]);

  // Capture Canvas Snapshot with Filter for Beta Camera
  const captureCanvasDataUrl = useCallback((filter: BetaCameraFilter): string | undefined => {
    const src = canvasRef.current;
    if (!src) return undefined;
    try {
      const out = document.createElement('canvas');
      out.width = 480;
      out.height = 280;
      const ctx = out.getContext('2d');
      if (!ctx) return undefined;

      if (filter === 'vibrant') ctx.filter = 'saturate(1.6) contrast(1.15)';
      else if (filter === 'cyberpunk') ctx.filter = 'hue-rotate(25deg) saturate(1.8) contrast(1.2)';
      else if (filter === 'vintage') ctx.filter = 'sepia(0.55) contrast(1.08)';
      else if (filter === 'bw') ctx.filter = 'grayscale(1) contrast(1.2)';

      ctx.drawImage(src, 0, 0, out.width, out.height);
      return out.toDataURL('image/png');
    } catch {
      return undefined;
    }
  }, []);

  // Handle single click on canvas (Place furni, Select furni, or Walk to tile)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const tile = screenToTile(e.clientX, e.clientY);
    if (!tile) return;

    // 1. If in placement mode, place the item onto the clicked tile
    if (placementMode) {
      if (placementMode.asBcFree) {
        if (bcPlacedCount >= wallet.bcLimit) {
          showBetaToast(`Builders Club limit (${wallet.bcLimit} blocks) reached!`);
          return;
        }
      } else {
        const consumed = onConsumeInventoryFurni(placementMode.furniId);
        if (!consumed) {
          showBetaToast('No more of this item left in your Beta Inventory.');
          setPlacementMode(null);
          return;
        }
      }

      const existingOnTile = activeRoom.placedFurni.filter(
        (f) => f.x === tile.x && f.y === tile.y
      );
      const topZ = existingOnTile.reduce((max, f) => {
        const d = findBetaFurniDef(f.furniId);
        return Math.max(max, f.z + d.stackHeight);
      }, 0);

      const newItem: BetaPlacedFurni = {
        uid: `bf-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        furniId: placementMode.furniId,
        x: tile.x,
        y: tile.y,
        z: Number(topZ.toFixed(2)),
        dir: placementMode.dir,
        state: 1,
        isBcItem: placementMode.asBcFree,
        owner: player.username,
      };

      onUpdateRoom(activeRoom.id, (room) => ({
        ...room,
        placedFurni: [...room.placedFurni, newItem],
      }));

      if (placementMode.asBcFree) {
        onProgressQuest('bq-architect', 1);
      } else {
        setPlacementMode(null);
      }
      return;
    }

    // 2. Check if there is a placed furni on this tile
    const furniOnTile = [...activeRoom.placedFurni]
      .reverse()
      .find((f) => f.x === tile.x && f.y === tile.y);
    if (furniOnTile) {
      setSelectedFurniUid(furniOnTile.uid);
    } else {
      setSelectedFurniUid(null);
    }

    // 3. Walk avatar to clicked tile & fire any WIRED Walk-On Triggers
    const nextDir: Direction =
      tile.x > avatarPos.x ? 0 : tile.x < avatarPos.x ? 2 : tile.y > avatarPos.y ? 1 : 3;
    const defOnTile = furniOnTile ? findBetaFurniDef(furniOnTile.furniId) : null;
    const nextEmote: BetaAvatarEmote = defOnTile?.layable
      ? 'lay'
      : defOnTile?.sittable
      ? 'sit'
      : 'stand';

    setAvatarPos({ x: tile.x, y: tile.y, dir: nextDir });
    setAvatarEmote(nextEmote);

    if (realtimeChannelRef.current) {
      void realtimeChannelRef.current.send({
        type: 'broadcast',
        event: 'beta_move',
        payload: {
          username: player.username,
          look: currentLook,
          motto: currentMotto,
          x: tile.x,
          y: tile.y,
          dir: nextDir,
          emote: nextEmote,
        } satisfies BetaRemotePlayer,
      });
    }

    // Evaluate WIRED Walk-On Triggers
    const wiredWalkRes = evaluateRoomWiredEvent(activeRoom.placedFurni, {
      type: 'walk_on',
      furniUid: furniOnTile?.uid,
      x: tile.x,
      y: tile.y,
    });
    if (wiredWalkRes.triggeredCount > 0) {
      applyWiredExecutionResult(wiredWalkRes);
    }
  };

  // Handle double-click on canvas (Configure WIRED box or toggle furni state)
  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const tile = screenToTile(e.clientX, e.clientY);
    if (!tile) return;

    const furniOnTile = [...activeRoom.placedFurni]
      .reverse()
      .find((f) => f.x === tile.x && f.y === tile.y);
    if (!furniOnTile) return;

    const def = findBetaFurniDef(furniOnTile.furniId);
    if (def.shape === 'wired_trigger' || def.shape === 'wired_effect') {
      setEditingWiredUid(furniOnTile.uid);
      return;
    }

    // Toggle furni state 0 <-> 1
    onUpdateRoom(activeRoom.id, (room) => ({
      ...room,
      placedFurni: room.placedFurni.map((f) =>
        f.uid === furniOnTile.uid ? { ...f, state: f.state === 0 ? 1 : 0 } : f
      ),
    }));
  };

  const selectedFurni = activeRoom.placedFurni.find((f) => f.uid === selectedFurniUid) ?? null;
  const selectedFurniDef = selectedFurni ? findBetaFurniDef(selectedFurni.furniId) : null;
  const editingWiredFurni =
    activeRoom.placedFurni.find((f) => f.uid === editingWiredUid) ?? null;

  const leftRailButtons: {
    id: Exclude<BetaClientModalType, null | 'room_settings'>;
    label: string;
    icon: typeof Compass;
    accent: string;
  }[] = [
    { id: 'rooms', label: 'Rooms', icon: Compass, accent: 'text-[#00a8e8]' },
    { id: 'quests', label: 'Quests', icon: Award, accent: 'text-amber-400' },
    { id: 'shop', label: 'Shop', icon: ShoppingBag, accent: 'text-cyan-300' },
    { id: 'bc', label: 'Builders Club', icon: Hammer, accent: 'text-[#38b000]' },
    { id: 'inventory', label: 'Inventory', icon: Backpack, accent: 'text-purple-300' },
    { id: 'wardrobe', label: 'Wardrobe', icon: Shirt, accent: 'text-pink-400' },
    { id: 'camera', label: 'Camera', icon: Camera, accent: 'text-emerald-400' },
  ];

  return (
    <div
      className="fixed inset-0 z-[80] flex h-screen w-screen overflow-hidden bg-[#070e17] text-white font-sans select-none"
      data-testid="pixl-beta-client"
    >
      {/* 1. LEFT VERTICAL ICON RAIL */}
      <aside
        className={`relative z-30 flex flex-col justify-between border-r border-white/10 bg-[#0f1c2e]/95 backdrop-blur-md transition-all ${
          railCollapsed ? 'w-16' : 'w-52'
        }`}
        data-testid="beta-left-rail"
      >
        <div className="p-3 space-y-2">
          {/* Brand Header + Collapse toggle */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            {!railCollapsed && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00a8e8]">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-black tracking-wide text-white">
                    PIXL BETA
                  </div>
                  <div className="text-[10px] text-cyan-300">Modern Client</div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setRailCollapsed((c) => !c)}
              className="mx-auto rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
              title="Toggle Sidebar"
            >
              {railCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* 7 Modern Left-Rail Buttons */}
          <div className="space-y-1.5 pt-1">
            {leftRailButtons.map((btn) => {
              const Icon = btn.icon;
              const active = openModal === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  data-testid={`beta-rail-${btn.id}`}
                  onClick={() => setOpenModal(active ? null : btn.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#00a8e8] text-white shadow-[0_0_16px_rgba(0,168,232,0.4)]'
                      : 'text-slate-200 hover:bg-[#1c324c]'
                  }`}
                  title={btn.label}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-white' : btn.accent}`} />
                  {!railCollapsed && <span className="truncate">{btn.label}</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Exit to Beta Web button in Rail */}
        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            data-testid="beta-rail-exit-web-btn"
            onClick={onExitToBetaWeb}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-[#132337] px-3 py-2.5 text-xs font-extrabold text-cyan-300 hover:bg-[#1c324c] hover:text-white cursor-pointer"
            title="Exit to Beta Web Portal"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!railCollapsed && <span>Beta Web Portal</span>}
          </button>
        </div>
      </aside>

      {/* 2. FULL-VIEWPORT INTERACTIVE ISOMETRIC CANVAS STAGE */}
      <div className="relative flex-1 h-full overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="beta-room-canvas"
          onMouseMove={(e) => setHoverTile(screenToTile(e.clientX, e.clientY))}
          onClick={handleCanvasClick}
          onDoubleClick={handleCanvasDoubleClick}
          className="block h-full w-full cursor-pointer"
        />

        {/* Floating Speech Bubbles Overlay */}
        <div className="pointer-events-none absolute top-4 left-4 z-20 flex flex-col gap-1.5 max-w-md">
          {speechBubbles.slice(-4).map((b) => {
            const st =
              BETA_SPEECH_STYLES.find((s) => s.id === b.style) ??
              BETA_SPEECH_STYLES[0];
            return (
              <div
                key={b.id}
                className="inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-xs shadow-lg"
                style={{
                  backgroundColor: st.bg,
                  borderColor: st.border,
                  color: st.text,
                }}
              >
                <span className="font-black" style={{ color: st.accent }}>
                  {b.speaker}:
                </span>
                <span className={b.mode === 'shout' ? 'font-extrabold uppercase' : ''}>
                  {b.text}
                </span>
              </div>
            );
          })}
        </div>

        {/* Active Placement Banner */}
        {placementMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 rounded-2xl border border-[#38b000] bg-[#0f1c2e]/95 px-4 py-2.5 text-xs shadow-2xl">
            <Hammer className="h-4 w-4 text-[#38b000]" />
            <span>
              Placing{' '}
              <strong className="text-white">
                {findBetaFurniDef(placementMode.furniId).name}
              </strong>{' '}
              {placementMode.asBcFree ? '(Builders Club 0c)' : '(Inventory)'} — Click any floor tile!
            </span>
            <button
              type="button"
              onClick={() =>
                setPlacementMode((p) =>
                  p ? { ...p, dir: ((p.dir + 1) % 4) as Direction } : null
                )
              }
              className="rounded-lg bg-[#1c324c] px-2.5 py-1 font-bold text-cyan-300 hover:bg-[#254263] cursor-pointer"
            >
              Rotate
            </button>
            <button
              type="button"
              onClick={() => setPlacementMode(null)}
              className="rounded-lg bg-rose-500/20 px-2.5 py-1 font-bold text-rose-300 hover:bg-rose-500/30 cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {/* Toast Notification */}
        {betaToast && (
          <div
            className="absolute top-16 left-1/2 -translate-x-1/2 z-40 rounded-xl border border-cyan-400/50 bg-[#0f1c2e]/95 px-4 py-2 text-xs font-extrabold text-cyan-200 shadow-xl"
            role="status"
          >
            {betaToast}
          </div>
        )}

        {/* 3. TOP-RIGHT WALLET & ROOM CONTROLS */}
        <div className="absolute top-3 right-3 z-30 flex flex-col items-end gap-2">
          {/* Sleek Dark-Navy Currency & BC Status Box */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0f1c2e]/95 px-4 py-2.5 text-xs shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-1.5 font-mono-num">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="font-extrabold text-amber-400">
                {wallet.credits.toLocaleString()}c
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono-num border-l border-white/10 pl-3">
              <span className="h-2.5 w-2.5 rotate-45 bg-purple-400" />
              <span className="font-extrabold text-purple-300">
                {wallet.duckets.toLocaleString()}d
              </span>
            </div>
            <div className="flex items-center gap-1 font-mono-num border-l border-white/10 pl-3">
              <Diamond className="h-3.5 w-3.5 text-[#00a8e8]" />
              <span className="font-extrabold text-cyan-300">
                {wallet.diamonds.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1 font-mono-num border-l border-white/10 pl-3">
              <Crown className="h-3.5 w-3.5 text-yellow-400" />
              <span className="font-bold text-yellow-300">{wallet.pcDays}d PC</span>
            </div>
            <button
              type="button"
              data-testid="beta-hud-bc-btn"
              onClick={() => setOpenModal('bc')}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-num font-extrabold cursor-pointer ${
                bcModeActive
                  ? 'border-[#38b000] bg-[#38b000]/25 text-[#38b000]'
                  : 'border-white/10 bg-[#132337] text-slate-300'
              }`}
            >
              <Hammer className="h-3.5 w-3.5" />
              <span>
                BC {bcPlacedCount}/{wallet.bcLimit}
              </span>
            </button>
          </div>

          {/* Directly Underneath: Zoom, Room Info & Settings, Chat History, Sound, Exit */}
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0f1c2e]/90 p-1.5 text-xs shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() =>
                setZoom((z) => (z === 1.5 ? 1 : z === 1 ? 0.75 : 0.75))
              }
              className="rounded-lg bg-[#132337] p-1.5 text-slate-300 hover:bg-[#1c324c] hover:text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              data-testid="beta-zoom-indicator"
              onClick={() => setZoom(1)}
              className="rounded-lg bg-[#132337] px-2 py-1 font-mono-num text-[11px] font-bold text-cyan-300 hover:bg-[#1c324c] cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setZoom((z) => (z === 0.75 ? 1 : z === 1 ? 1.5 : 1.5))
              }
              className="rounded-lg bg-[#132337] p-1.5 text-slate-300 hover:bg-[#1c324c] hover:text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              data-testid="beta-room-settings-btn"
              onClick={() =>
                setOpenModal((m) => (m === 'room_settings' ? null : 'room_settings'))
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#132337] px-2.5 py-1 font-bold text-slate-200 hover:bg-[#1c324c] hover:text-white cursor-pointer"
            >
              <Sliders className="h-3.5 w-3.5 text-[#00a8e8]" />
              <span>Room & Dimmer</span>
            </button>

            <button
              type="button"
              data-testid="beta-chat-history-btn"
              onClick={() => setChatHistoryOpen((o) => !o)}
              className="rounded-lg bg-[#132337] p-1.5 text-slate-300 hover:bg-[#1c324c] hover:text-white cursor-pointer"
              title="Chat History"
            >
              <History className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setSoundMuted((m) => !m)}
              className="rounded-lg bg-[#132337] p-1.5 text-slate-300 hover:bg-[#1c324c] hover:text-white cursor-pointer"
              title="Toggle Sound"
            >
              {soundMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
            </button>

            <button
              type="button"
              data-testid="beta-top-exit-web-btn"
              onClick={onExitToBetaWeb}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 border border-rose-500/40 px-2.5 py-1 font-bold text-rose-200 hover:bg-rose-500/35 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit to Web</span>
            </button>
          </div>
        </div>

        {/* Chat History Drawer */}
        {chatHistoryOpen && (
          <div className="absolute top-28 right-3 z-30 w-80 max-h-72 overflow-y-auto rounded-2xl border border-white/10 bg-[#0f1c2e]/95 p-3.5 text-xs shadow-2xl space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-extrabold text-white">Room Chat History</span>
              <button
                type="button"
                onClick={() => setChatHistoryOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {speechBubbles.map((b) => (
              <div key={b.id} className="text-[11px]">
                <strong className="text-cyan-300">{b.speaker}:</strong>{' '}
                <span className="text-slate-200">{b.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Selected Furni / WIRED Context Inspector (Bottom-Right) */}
        {selectedFurni && selectedFurniDef && (
          <div
            className="absolute bottom-20 right-4 z-30 w-72 rounded-2xl border border-cyan-400/40 bg-[#0f1c2e]/95 p-4 text-xs shadow-2xl space-y-3"
            data-testid="beta-furni-inspector"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-black text-white">
                  {selectedFurniDef.name}
                </div>
                <div className="text-[11px] text-cyan-300">
                  {selectedFurni.isBcItem ? 'Builders Club Block' : 'Owned Furni'} · Tile (
                  {selectedFurni.x}, {selectedFurni.y})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFurniUid(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-slate-300 text-[11px]">
              {selectedFurniDef.description}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {(selectedFurniDef.shape === 'wired_trigger' ||
                selectedFurniDef.shape === 'wired_effect') && (
                <button
                  type="button"
                  data-testid="beta-inspector-config-wired-btn"
                  onClick={() => setEditingWiredUid(selectedFurni.uid)}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 font-extrabold text-black hover:bg-amber-400 cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>Configure WIRED</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onUpdateRoom(activeRoom.id, (room) => ({
                    ...room,
                    placedFurni: room.placedFurni.map((f) =>
                      f.uid === selectedFurni.uid
                        ? { ...f, dir: ((f.dir + 1) % 4) as Direction }
                        : f
                    ),
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-[#1c324c] px-2.5 py-1.5 font-bold text-white hover:bg-[#254263] cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Rotate</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateRoom(activeRoom.id, (room) => ({
                    ...room,
                    placedFurni: room.placedFurni.map((f) =>
                      f.uid === selectedFurni.uid
                        ? { ...f, state: f.state === 0 ? 1 : 0 }
                        : f
                    ),
                  }))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-[#00a8e8] px-2.5 py-1.5 font-bold text-white hover:bg-cyan-400 cursor-pointer"
              >
                <span>Use / Toggle</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!selectedFurni.isBcItem) {
                    onReturnFurniToInventory(selectedFurni.furniId);
                  }
                  onUpdateRoom(activeRoom.id, (room) => ({
                    ...room,
                    placedFurni: room.placedFurni.filter(
                      (f) => f.uid !== selectedFurni.uid
                    ),
                  }));
                  setSelectedFurniUid(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 px-2.5 py-1.5 font-bold text-rose-300 hover:bg-rose-500/35 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Pick Up</span>
              </button>
            </div>
          </div>
        )}

        {/* 4. BOTTOM-LEFT FRIENDBAR & BOTTOM-CENTER FLOATING CHAT CAPSULE */}
        <div className="absolute inset-x-3 bottom-3 z-30 flex flex-col lg:flex-row items-center justify-between gap-3 pointer-events-none">
          {/* Bottom-Left Friendbar */}
          <div
            className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#0f1c2e]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
            data-testid="beta-friendbar"
          >
            <span className="flex items-center gap-1 font-extrabold text-cyan-300 pr-1">
              <UserPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Friends:</span>
            </span>
            {STAFF_MEMBERS.slice(0, 3).map((friend) => (
              <div
                key={friend.id}
                className="flex items-center gap-1 rounded-xl bg-[#132337] px-2.5 py-1 border border-white/5"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <button
                  type="button"
                  onClick={() => setActiveFriendPm(friend.name)}
                  className="font-bold text-white hover:text-[#00a8e8] cursor-pointer"
                >
                  {friend.name}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectRoom('beta_nexus_plaza');
                    showBetaToast(`Followed ${friend.name} to PIXL Beta Nexus Plaza!`);
                  }}
                  className="ml-1 rounded bg-[#00a8e8]/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300 hover:bg-[#00a8e8] hover:text-white cursor-pointer"
                >
                  Follow
                </button>
              </div>
            ))}
          </div>

          {/* Bottom-Center Floating Chat Capsule */}
          <div className="pointer-events-auto relative flex items-center gap-2 rounded-2xl border border-cyan-400/35 bg-[#0f1c2e]/95 px-3 py-2 shadow-[0_12px_35px_rgba(0,0,0,0.65)] backdrop-blur-md w-full max-w-xl">
            {/* Chat Mode Selector (Say / Shout / Whisper) */}
            <select
              value={chatMode}
              onChange={(e) =>
                setChatMode(e.target.value as 'say' | 'shout' | 'whisper')
              }
              className="rounded-xl bg-[#132337] px-2.5 py-1.5 text-xs font-bold text-cyan-300 border border-white/10 focus:outline-none"
            >
              <option value="say">Say</option>
              <option value="shout">Shout</option>
              <option value="whisper">Whisper</option>
            </select>

            {/* Speech Bubble Style Picker Button */}
            <div className="relative">
              <button
                type="button"
                data-testid="beta-bubble-style-btn"
                onClick={() => {
                  setStylePickerOpen((o) => !o);
                  setEmoteMenuOpen(false);
                }}
                className="rounded-xl bg-[#132337] px-2.5 py-1.5 text-xs font-bold text-amber-300 border border-white/10 hover:bg-[#1c324c] cursor-pointer"
                title="Speech Bubble Style"
              >
                💬 Style
              </button>

              {stylePickerOpen && (
                <div className="absolute bottom-12 left-0 z-40 w-44 rounded-2xl border border-white/15 bg-[#0f1c2e] p-2 shadow-2xl space-y-1">
                  {BETA_SPEECH_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setSpeechStyle(st.id);
                        setStylePickerOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-bold hover:bg-white/10 cursor-pointer"
                    >
                      <span>{st.label}</span>
                      <span
                        className="h-3.5 w-3.5 rounded-full border"
                        style={{ backgroundColor: st.bg, borderColor: st.border }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Emote & Pose Picker Button */}
            <div className="relative">
              <button
                type="button"
                data-testid="beta-emote-picker-btn"
                onClick={() => {
                  setEmoteMenuOpen((o) => !o);
                  setStylePickerOpen(false);
                }}
                className="rounded-xl bg-[#132337] p-1.5 text-slate-200 border border-white/10 hover:bg-[#1c324c] cursor-pointer"
                title="Emotes & Poses"
              >
                <Smile className="h-4 w-4 text-cyan-300" />
              </button>

              {emoteMenuOpen && (
                <div className="absolute bottom-12 left-0 z-40 w-44 rounded-2xl border border-white/15 bg-[#0f1c2e] p-2 shadow-2xl grid grid-cols-2 gap-1 text-xs">
                  {(
                    [
                      { id: 'wave', label: '👋 Wave' },
                      { id: 'dance', label: '🕺 Dance' },
                      { id: 'laugh', label: '😂 Laugh' },
                      { id: 'thumbs_up', label: '👍 Thumbs' },
                      { id: 'blow_kiss', label: '😘 Kiss' },
                      { id: 'sleep', label: '💤 Sleep' },
                      { id: 'sit', label: '🪑 Sit' },
                      { id: 'lay', label: '🛏️ Lay' },
                    ] as const
                  ).map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        setAvatarEmote(em.id);
                        setEmoteMenuOpen(false);
                        onProgressQuest('bq-social', 1);
                      }}
                      className="rounded-lg bg-[#132337] px-2 py-1.5 text-left font-bold text-slate-200 hover:bg-[#00a8e8] hover:text-white cursor-pointer"
                    >
                      {em.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Chat Text Input */}
            <input
              type="text"
              data-testid="beta-chat-input"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendChat();
              }}
              placeholder='Chat, type "vip" for WIRED, or command pets ("sit", "speak")...'
              className="flex-1 bg-transparent px-2 py-1 text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />

            <button
              type="button"
              data-testid="beta-chat-send-btn"
              onClick={handleSendChat}
              className="rounded-xl bg-[#00a8e8] p-2 text-white hover:bg-cyan-400 cursor-pointer"
              title="Send Message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 1-on-1 Friendbar Private Chat Pop-up */}
        {activeFriendPm && (
          <div className="absolute bottom-20 left-4 z-40 w-72 rounded-2xl border border-cyan-400/40 bg-[#0f1c2e]/95 p-3.5 text-xs shadow-2xl space-y-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-extrabold text-white flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-[#00a8e8]" />
                <span>Chat with {activeFriendPm}</span>
              </span>
              <button
                type="button"
                onClick={() => setActiveFriendPm(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="h-28 overflow-y-auto space-y-1.5 rounded-xl bg-[#070e17] p-2.5">
              {(friendPmLogs[activeFriendPm] ?? [
                {
                  sender: activeFriendPm,
                  text: 'Hey! Checking out the new PIXL Beta client & WIRED boxes?',
                },
              ]).map((m, idx) => (
                <div key={idx}>
                  <strong className="text-cyan-300">{m.sender}: </strong>
                  <span className="text-slate-200">{m.text}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={friendPmInput}
                onChange={(e) => setFriendPmInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && friendPmInput.trim()) {
                    const txt = friendPmInput.trim();
                    setFriendPmInput('');
                    setFriendPmLogs((prev) => ({
                      ...prev,
                      [activeFriendPm]: [
                        ...(prev[activeFriendPm] ?? []),
                        { sender: player.username, text: txt },
                        {
                          sender: activeFriendPm,
                          text: 'Awesome! Meet me at PIXL Beta Nexus Plaza!',
                        },
                      ],
                    }));
                  }
                }}
                placeholder="Write private message..."
                className="flex-1 rounded-xl border border-white/15 bg-[#132337] px-2.5 py-1.5 text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* ALL FLOATING CLIENT MODALS */}
      <BetaModals
        openModal={openModal}
        onCloseModal={() => setOpenModal(null)}
        activeRoom={activeRoom}
        rooms={rooms}
        onSelectRoom={(roomId) => {
          onSelectRoom(roomId);
          onProgressQuest('bq-explorer', 1);
        }}
        onCreateRoom={(name, category) => {
          onCreateRoom(name, category);
          onProgressQuest('bq-explorer', 1);
        }}
        quests={quests}
        onClaimQuest={onClaimQuest}
        wallet={wallet}
        bcPlacedCount={bcPlacedCount}
        bcModeActive={bcModeActive}
        onToggleBcMode={(next) => {
          setBcModeActive(next);
          onUpdateWallet((w) => ({ ...w, bcActive: next }));
        }}
        onClearBcBlocksInRoom={() => {
          onUpdateRoom(activeRoom.id, (room) => ({
            ...room,
            placedFurni: room.placedFurni.filter((f) => !f.isBcItem),
          }));
          showBetaToast('Cleared all Builders Club blocks in this room.');
        }}
        inventory={inventory}
        onBuyFurni={onBuyFurni}
        onSelectPlacementFurni={(furniId, asBcFree) =>
          setPlacementMode({ furniId, asBcFree, dir: 0 })
        }
        onSpawnPetInRoom={(name, species) => {
          onUpdateRoom(activeRoom.id, (room) => ({
            ...room,
            pets: [
              ...room.pets,
              {
                id: `bpet-${Date.now()}`,
                name,
                species,
                x: avatarPos.x,
                y: avatarPos.y,
                dir: 0,
                pose: 'stand',
                mood: 'Excited in PIXL Beta!',
                energy: 100,
              },
            ],
          }));
        }}
        onSpawnBotInRoom={(name, motto, triggerKeyword, replyText) => {
          onUpdateRoom(activeRoom.id, (room) => ({
            ...room,
            bots: [
              ...room.bots,
              {
                id: `bbot-${Date.now()}`,
                name,
                motto,
                x: avatarPos.x,
                y: avatarPos.y,
                dir: 0,
                look: { ...currentLook },
                triggerKeyword,
                replyText,
              },
            ],
          }));
        }}
        currentLook={currentLook}
        savedOutfits={savedOutfits}
        onApplyLook={onApplyLook}
        onSaveOutfitSlot={onSaveOutfitSlot}
        onPublishPhoto={(caption, filter, previewDataUrl) => {
          onPublishPhoto(caption, filter, previewDataUrl);
          onProgressQuest('bq-paparazzi', 1);
          showBetaToast('📸 Photo published to the PIXL Beta Community Feed!');
        }}
        captureCanvasDataUrl={captureCanvasDataUrl}
        onUpdateRoomEnvironment={(updates: {
          moodlight?: BetaMoodlightConfig;
          floorColor?: string;
          wallColor?: string;
          tileMask?: boolean[][];
        }) => {
          onUpdateRoom(activeRoom.id, (room) => ({
            ...room,
            moodlight: updates.moodlight ?? room.moodlight,
            floorColor: updates.floorColor ?? room.floorColor,
            wallColor: updates.wallColor ?? room.wallColor,
            tileMask: updates.tileMask ?? room.tileMask,
          }));
        }}
        editingWiredFurni={editingWiredFurni}
        onCloseWiredModal={() => setEditingWiredUid(null)}
        onSaveWiredConfig={(furniUid: string, config: BetaWiredConfig) => {
          onUpdateRoom(activeRoom.id, (room) => ({
            ...room,
            placedFurni: room.placedFurni.map((f) =>
              f.uid === furniUid ? { ...f, wiredConfig: config } : f
            ),
          }));
          onProgressQuest('bq-wired', 1);
          showBetaToast('⚡ Saved WIRED Automation configuration!');
        }}
        onTestWiredTrigger={(furniUid: string) => {
          const trg = activeRoom.placedFurni.find((f) => f.uid === furniUid);
          if (!trg) return;
          const def = findBetaFurniDef(trg.furniId);
          if (def.wiredKind === 'trigger_keyword') {
            const res = evaluateRoomWiredEvent(activeRoom.placedFurni, {
              type: 'keyword',
              text: trg.wiredConfig?.keyword ?? 'vip',
            });
            applyWiredExecutionResult(res);
          } else if (def.wiredKind === 'trigger_walk_on') {
            const res = evaluateRoomWiredEvent(activeRoom.placedFurni, {
              type: 'walk_on',
              furniUid: trg.wiredConfig?.triggerFurniUid,
              x: avatarPos.x,
              y: avatarPos.y,
            });
            applyWiredExecutionResult(res);
          } else {
            const res = evaluateRoomWiredEvent(activeRoom.placedFurni, {
              type: 'timer_5s',
            });
            applyWiredExecutionResult(res);
          }
        }}
      />
    </div>
  );
}
