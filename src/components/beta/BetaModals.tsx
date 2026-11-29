import {
  Award,
  Backpack,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  Compass,
  Cpu,
  Diamond,
  Hammer,
  Layers,
  PawPrint,
  Play,
  Plus,
  Shirt,
  ShoppingBag,
  Sliders,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type { HairStyle, LookConfig, ShirtStyle } from '../../game/types';
import { PixelAvatarCanvas } from '../PixelSpriteCanvas';
import {
  BETA_FURNI_CATALOG,
  BETA_MOODLIGHT_PRESETS,
  findBetaFurniDef,
  type BetaCameraFilter,
  type BetaCurrencyWallet,
  type BetaFurniCategory,
  type BetaInventoryStack,
  type BetaMoodlightConfig,
  type BetaMoodlightPreset,
  type BetaPlacedFurni,
  type BetaQuest,
  type BetaRoom,
  type BetaSavedOutfit,
  type BetaWiredConfig,
} from './betaData';

export type BetaClientModalType =
  | null
  | 'rooms'
  | 'quests'
  | 'shop'
  | 'bc'
  | 'inventory'
  | 'wardrobe'
  | 'camera'
  | 'room_settings';

interface BetaModalsProps {
  openModal: BetaClientModalType;
  onCloseModal: () => void;
  activeRoom: BetaRoom;
  rooms: BetaRoom[];
  onSelectRoom: (roomId: string) => void;
  onCreateRoom: (name: string, category: BetaRoom['category']) => void;
  quests: BetaQuest[];
  onClaimQuest: (questId: string) => void;
  wallet: BetaCurrencyWallet;
  bcPlacedCount: number;
  bcModeActive: boolean;
  onToggleBcMode: (next: boolean) => void;
  onClearBcBlocksInRoom: () => void;
  inventory: BetaInventoryStack[];
  onBuyFurni: (furniId: string) => { ok: boolean; message: string };
  onSelectPlacementFurni: (furniId: string, asBcFree: boolean) => void;
  onSpawnPetInRoom: (name: string, species: 'cyber_fox' | 'neon_dragon' | 'golden_corgi') => void;
  onSpawnBotInRoom: (name: string, motto: string, keyword: string, reply: string) => void;
  currentLook: LookConfig;
  savedOutfits: BetaSavedOutfit[];
  onApplyLook: (look: LookConfig) => void;
  onSaveOutfitSlot: (slot: number, name: string, look: LookConfig) => void;
  onPublishPhoto: (caption: string, filter: BetaCameraFilter, previewDataUrl?: string) => void;
  captureCanvasDataUrl: (filter: BetaCameraFilter) => string | undefined;
  onUpdateRoomEnvironment: (updates: {
    moodlight?: BetaMoodlightConfig;
    floorColor?: string;
    wallColor?: string;
    tileMask?: boolean[][];
  }) => void;
  editingWiredFurni: BetaPlacedFurni | null;
  onCloseWiredModal: () => void;
  onSaveWiredConfig: (furniUid: string, config: BetaWiredConfig) => void;
  onTestWiredTrigger: (furniUid: string) => void;
}

const HAIR_STYLES: HairStyle[] = [
  'quiff',
  'spiky',
  'pompadour',
  'side_part',
  'mohawk',
  'bob',
  'long',
  'curls',
  'ponytail',
];

const SHIRT_STYLES: ShirtStyle[] = [
  'hoodie',
  'leather_jacket',
  'suit',
  'varsity',
  'track_jacket',
  'tee',
  'stripes',
  'turtleneck',
];

const COLOR_SWATCHES = [
  '#00a8e8',
  '#38b000',
  '#eab308',
  '#ef4444',
  '#ec4899',
  '#8b5cf6',
  '#0f172a',
  '#ffffff',
];

export function BetaModals({
  openModal,
  onCloseModal,
  activeRoom,
  rooms,
  onSelectRoom,
  onCreateRoom,
  quests,
  onClaimQuest,
  wallet,
  bcPlacedCount,
  bcModeActive,
  onToggleBcMode,
  onClearBcBlocksInRoom,
  inventory,
  onBuyFurni,
  onSelectPlacementFurni,
  onSpawnPetInRoom,
  onSpawnBotInRoom,
  currentLook,
  savedOutfits,
  onApplyLook,
  onSaveOutfitSlot,
  onPublishPhoto,
  captureCanvasDataUrl,
  onUpdateRoomEnvironment,
  editingWiredFurni,
  onCloseWiredModal,
  onSaveWiredConfig,
  onTestWiredTrigger,
}: BetaModalsProps) {
  // Navigator state
  const [navCat, setNavCat] = useState<'All' | BetaRoom['category']>('All');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomCategory, setNewRoomCategory] = useState<BetaRoom['category']>('BC Showcase');

  // Shop state
  const [shopTab, setShopTab] = useState<BetaFurniCategory>('modern');
  const [shopNotice, setShopNotice] = useState<string | null>(null);
  const [petNameDraft, setPetNameDraft] = useState('Astra');
  const [petSpeciesDraft, setPetSpeciesDraft] = useState<
    'cyber_fox' | 'neon_dragon' | 'golden_corgi'
  >('neon_dragon');
  const [botNameDraft, setBotNameDraft] = useState('NexusDJ_Bot');
  const [botKeywordDraft, setBotKeywordDraft] = useState('party');
  const [botReplyDraft, setBotReplyDraft] = useState(
    'Hands up in PIXL Beta! The bass is dropping!'
  );

  // Wardrobe state
  const [lookDraft, setLookDraft] = useState<LookConfig>(currentLook);
  const [slotNameDraft, setSlotNameDraft] = useState('Custom Beta Look');
  const [wardrobeSavedMsg, setWardrobeSavedMsg] = useState<string | null>(null);

  // Camera state
  const [cameraFilter, setCameraFilter] = useState<BetaCameraFilter>('cyberpunk');
  const [cameraCaption, setCameraCaption] = useState(
    `Chilling in ${activeRoom.name} on PIXL Beta!`
  );
  const [cameraPublished, setCameraPublished] = useState(false);

  // Wired editor state
  const wiredDef = editingWiredFurni ? findBetaFurniDef(editingWiredFurni.furniId) : null;
  const [wiredKeyword, setWiredKeyword] = useState(
    editingWiredFurni?.wiredConfig?.keyword ?? 'vip'
  );
  const [wiredTriggerFurniUid, setWiredTriggerFurniUid] = useState(
    editingWiredFurni?.wiredConfig?.triggerFurniUid ??
      activeRoom.placedFurni[0]?.uid ??
      ''
  );
  const [wiredTargetFurniUid, setWiredTargetFurniUid] = useState(
    editingWiredFurni?.wiredConfig?.targetFurniUid ??
      activeRoom.placedFurni[0]?.uid ??
      ''
  );
  const [wiredWhisper, setWiredWhisper] = useState(
    editingWiredFurni?.wiredConfig?.whisperMessage ??
      'WIRED System: Secret passage activated!'
  );
  const [wiredRewardDuckets, setWiredRewardDuckets] = useState(
    editingWiredFurni?.wiredConfig?.rewardDuckets ?? 25
  );
  const [wiredLinkedEffects, setWiredLinkedEffects] = useState<string[]>(
    editingWiredFurni?.wiredConfig?.linkedEffectUids ?? []
  );

  // Sync local wired fields when a different wired box is opened
  const [lastWiredUid, setLastWiredUid] = useState<string | null>(null);
  if (editingWiredFurni && editingWiredFurni.uid !== lastWiredUid) {
    setLastWiredUid(editingWiredFurni.uid);
    setWiredKeyword(editingWiredFurni.wiredConfig?.keyword ?? 'vip');
    setWiredTriggerFurniUid(
      editingWiredFurni.wiredConfig?.triggerFurniUid ??
        activeRoom.placedFurni[0]?.uid ??
        ''
    );
    setWiredTargetFurniUid(
      editingWiredFurni.wiredConfig?.targetFurniUid ??
        activeRoom.placedFurni[0]?.uid ??
        ''
    );
    setWiredWhisper(
      editingWiredFurni.wiredConfig?.whisperMessage ??
        'WIRED System: Secret passage activated!'
    );
    setWiredRewardDuckets(editingWiredFurni.wiredConfig?.rewardDuckets ?? 25);
    setWiredLinkedEffects(editingWiredFurni.wiredConfig?.linkedEffectUids ?? []);
  }

  const roomEffects = activeRoom.placedFurni.filter(
    (f) => findBetaFurniDef(f.furniId).shape === 'wired_effect'
  );
  const roomNonWiredFurni = activeRoom.placedFurni.filter(
    (f) =>
      findBetaFurniDef(f.furniId).shape !== 'wired_trigger' &&
      findBetaFurniDef(f.furniId).shape !== 'wired_effect'
  );

  return (
    <>
      {/* WIRED CONFIGURATION MODAL (Double-Click any WIRED Box) */}
      {editingWiredFurni && wiredDef && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          data-testid="beta-wired-config-modal"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/40 bg-[#0f1c2e] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-600/30 to-cyan-600/20 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Zap className="h-5 w-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-black tracking-tight text-white">
                    {wiredDef.name}
                  </h3>
                  <p className="text-[11px] text-amber-200/80">
                    PIXL Beta WIRED Automation Circuit · Box #{editingWiredFurni.uid}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseWiredModal}
                className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-300">{wiredDef.description}</p>

              {/* Trigger-specific settings */}
              {wiredDef.wiredKind === 'trigger_keyword' && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    Trigger Keyword (case-insensitive):
                  </label>
                  <input
                    type="text"
                    data-testid="wired-keyword-input"
                    value={wiredKeyword}
                    onChange={(e) => setWiredKeyword(e.target.value)}
                    placeholder="e.g. vip, open, tele"
                    className="w-full rounded-xl border border-cyan-400/40 bg-[#070e17] px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[#00a8e8]"
                  />
                </div>
              )}

              {wiredDef.wiredKind === 'trigger_walk_on' && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    Trigger When Avatar Steps On Furni:
                  </label>
                  <select
                    value={wiredTriggerFurniUid}
                    onChange={(e) => setWiredTriggerFurniUid(e.target.value)}
                    className="w-full rounded-xl border border-cyan-400/40 bg-[#070e17] px-3 py-2 text-white"
                  >
                    {roomNonWiredFurni.map((f) => (
                      <option key={f.uid} value={f.uid}>
                        {findBetaFurniDef(f.furniId).name} at ({f.x}, {f.y})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {wiredDef.shape === 'wired_trigger' && (
                <div className="space-y-2">
                  <div className="font-bold text-amber-300">
                    Linked WIRED Effects in This Room ({roomEffects.length} available):
                  </div>
                  {roomEffects.length === 0 ? (
                    <p className="rounded-xl bg-[#070e17] p-3 text-slate-400">
                      Place a WIRED Effect box in this room to link it to this trigger.
                    </p>
                  ) : (
                    <div className="max-h-36 overflow-y-auto space-y-1.5 rounded-xl bg-[#070e17] p-2.5 border border-white/10">
                      {roomEffects.map((ef) => {
                        const efDef = findBetaFurniDef(ef.furniId);
                        const checked =
                          wiredLinkedEffects.length === 0 ||
                          wiredLinkedEffects.includes(ef.uid);
                        return (
                          <label
                            key={ef.uid}
                            className="flex items-center justify-between rounded-lg bg-[#132337] px-3 py-2 cursor-pointer"
                          >
                            <span>
                              <strong>{efDef.name}</strong> at ({ef.x},{ef.y})
                            </span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setWiredLinkedEffects((prev) =>
                                    Array.from(new Set([...prev, ef.uid]))
                                  );
                                } else {
                                  setWiredLinkedEffects((prev) =>
                                    prev.filter((id) => id !== ef.uid)
                                  );
                                }
                              }}
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Effect-specific settings */}
              {(wiredDef.wiredKind === 'effect_teleport' ||
                wiredDef.wiredKind === 'effect_toggle_furni') && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    {wiredDef.wiredKind === 'effect_teleport'
                      ? 'Destination Furni to Teleport Avatar To:'
                      : 'Target Furni to Toggle State (On/Off):'}
                  </label>
                  <select
                    value={wiredTargetFurniUid}
                    onChange={(e) => setWiredTargetFurniUid(e.target.value)}
                    className="w-full rounded-xl border border-cyan-400/40 bg-[#070e17] px-3 py-2 text-white"
                  >
                    {roomNonWiredFurni.map((f) => (
                      <option key={f.uid} value={f.uid}>
                        {findBetaFurniDef(f.furniId).name} at ({f.x}, {f.y})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {wiredDef.wiredKind === 'effect_whisper' && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    Automated Whisper Message:
                  </label>
                  <input
                    type="text"
                    value={wiredWhisper}
                    onChange={(e) => setWiredWhisper(e.target.value)}
                    className="w-full rounded-xl border border-cyan-400/40 bg-[#070e17] px-3 py-2 text-white"
                  />
                </div>
              )}

              {wiredDef.wiredKind === 'effect_give_points' && (
                <div>
                  <label className="block font-bold text-cyan-300 mb-1">
                    Bonus Ducket Reward Amount:
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={wiredRewardDuckets}
                    onChange={(e) => setWiredRewardDuckets(Number(e.target.value) || 25)}
                    className="w-full rounded-xl border border-cyan-400/40 bg-[#070e17] px-3 py-2 text-white font-mono-num"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                {wiredDef.shape === 'wired_trigger' ? (
                  <button
                    type="button"
                    data-testid="wired-test-chain-btn"
                    onClick={() => onTestWiredTrigger(editingWiredFurni.uid)}
                    className="rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2 font-extrabold text-amber-300 hover:bg-amber-500/30 cursor-pointer"
                  >
                    ⚡ Test Trigger Now
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onCloseWiredModal}
                    className="rounded-xl bg-white/10 px-4 py-2 font-bold text-slate-300 hover:bg-white/15 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    data-testid="wired-save-config-btn"
                    onClick={() => {
                      onSaveWiredConfig(editingWiredFurni.uid, {
                        keyword: wiredKeyword.trim() || 'vip',
                        triggerFurniUid: wiredTriggerFurniUid,
                        targetFurniUid: wiredTargetFurniUid,
                        whisperMessage: wiredWhisper,
                        rewardDuckets: wiredRewardDuckets,
                        linkedEffectUids: wiredLinkedEffects,
                      });
                      onCloseWiredModal();
                    }}
                    className="rounded-xl bg-[#38b000] px-5 py-2 font-extrabold text-white hover:brightness-110 cursor-pointer"
                  >
                    Save Wired Config
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN LEFT-RAIL MODALS */}
      {openModal && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4 pointer-events-auto"
          data-testid={`beta-modal-${openModal}`}
        >
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#0f1c2e]/95 text-white shadow-[0_25px_70px_rgba(0,0,0,0.75)] backdrop-blur-md">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#132337] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                {openModal === 'rooms' && <Compass className="h-5 w-5 text-[#00a8e8]" />}
                {openModal === 'quests' && <Award className="h-5 w-5 text-amber-400" />}
                {openModal === 'shop' && <ShoppingBag className="h-5 w-5 text-[#00a8e8]" />}
                {openModal === 'bc' && <Hammer className="h-5 w-5 text-[#38b000]" />}
                {openModal === 'inventory' && <Backpack className="h-5 w-5 text-cyan-300" />}
                {openModal === 'wardrobe' && <Shirt className="h-5 w-5 text-pink-400" />}
                {openModal === 'camera' && <Camera className="h-5 w-5 text-[#00a8e8]" />}
                {openModal === 'room_settings' && <Sliders className="h-5 w-5 text-cyan-300" />}

                <h3 className="text-base font-black tracking-tight text-white">
                  {openModal === 'rooms' && 'PIXL Beta Navigator — Modern Rooms'}
                  {openModal === 'quests' && 'Quests & Win-Win Achievements'}
                  {openModal === 'shop' && 'PIXL Beta Shop — Modern Furni, Rares & WIRED'}
                  {openModal === 'bc' && 'Builders Club (BC) 1,000-Block Warehouse'}
                  {openModal === 'inventory' && 'My Stuff — Beta Inventory & WIRED Bag'}
                  {openModal === 'wardrobe' && 'Modern Wardrobe & 6 Saved Outfit Slots'}
                  {openModal === 'camera' && 'PIXL Beta Camera & Photo Studio'}
                  {openModal === 'room_settings' &&
                    'Floorplan & Moodlight (Room Dimmer) Editor'}
                </h3>
              </div>

              <button
                type="button"
                data-testid="beta-modal-close-btn"
                onClick={onCloseModal}
                className="rounded-lg bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* 1. ROOMS NAVIGATOR */}
              {openModal === 'rooms' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      ['All', 'Official Beta', 'BC Showcase', 'Wired Games', 'Staff Suites'] as const
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNavCat(cat)}
                        className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                          navCat === cat
                            ? 'bg-[#00a8e8] text-white'
                            : 'bg-[#1c324c] text-slate-300 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    {rooms
                      .filter((r) => navCat === 'All' || r.category === navCat)
                      .map((r) => {
                        const isCurrent = r.id === activeRoom.id;
                        return (
                          <div
                            key={r.id}
                            className={`flex items-center justify-between rounded-xl border p-4 ${
                              isCurrent
                                ? 'border-[#00a8e8] bg-[#1c324c]'
                                : 'border-white/10 bg-[#132337]'
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-extrabold text-white">
                                  {r.name}
                                </span>
                                <span className="text-[11px] text-cyan-300">
                                  {r.category} · ★ {r.rating}
                                </span>
                              </div>
                              <p className="text-slate-300">{r.description}</p>
                              <div className="text-[11px] text-slate-400">
                                Owner: {r.owner} · {r.placedFurni.length} Furni / WIRED items
                              </div>
                            </div>

                            <button
                              type="button"
                              data-testid={`beta-nav-enter-${r.id}`}
                              onClick={() => {
                                onSelectRoom(r.id);
                                onCloseModal();
                              }}
                              className={`shrink-0 rounded-xl px-4 py-2 font-extrabold cursor-pointer ${
                                isCurrent
                                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-400/40'
                                  : 'bg-[#38b000] text-white hover:brightness-110'
                              }`}
                            >
                              {isCurrent ? 'In Room' : 'Go There'}
                            </button>
                          </div>
                        );
                      })}
                  </div>

                  {/* Create New Beta Room */}
                  <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-3">
                    <div className="font-extrabold text-white flex items-center gap-1.5">
                      <Plus className="h-4 w-4 text-[#00a8e8]" />
                      <span>Create New PIXL Beta Room</span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={newRoomName}
                        onChange={(e) => setNewRoomName(e.target.value)}
                        placeholder="Room name (e.g. Cyber Rooftop Lab)..."
                        className="flex-1 rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                      />
                      <select
                        value={newRoomCategory}
                        onChange={(e) =>
                          setNewRoomCategory(e.target.value as BetaRoom['category'])
                        }
                        className="rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                      >
                        <option value="BC Showcase">BC Showcase</option>
                        <option value="Wired Games">Wired Games</option>
                        <option value="Staff Suites">Staff Suites</option>
                      </select>
                      <button
                        type="button"
                        data-testid="beta-create-room-btn"
                        onClick={() => {
                          if (!newRoomName.trim()) return;
                          onCreateRoom(newRoomName.trim(), newRoomCategory);
                          setNewRoomName('');
                          onCloseModal();
                        }}
                        className="rounded-xl bg-[#00a8e8] px-4 py-2 font-extrabold text-white hover:bg-cyan-400 cursor-pointer"
                      >
                        Create & Enter
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. QUESTS & WIN-WIN */}
              {openModal === 'quests' && (
                <div className="space-y-3">
                  {quests.map((q) => {
                    const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                    const canClaim = q.progress >= q.target && !q.claimed;
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-extrabold text-white">
                              {q.title}
                            </div>
                            <p className="text-slate-300">{q.description}</p>
                            <div className="mt-1 text-[11px] text-cyan-300">
                              Rewards: +{q.rewardCredits} Credits · +{q.rewardDuckets} Duckets · +
                              {q.rewardDiamonds} Diamonds · +{q.winWinPoints} Win-Win
                            </div>
                          </div>
                          {q.claimed ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                              <CheckCircle2 className="h-4 w-4" />
                              Claimed
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!canClaim}
                              onClick={() => onClaimQuest(q.id)}
                              className={`rounded-xl px-4 py-2 font-extrabold cursor-pointer ${
                                canClaim
                                  ? 'bg-[#38b000] text-white hover:brightness-110'
                                  : 'bg-[#1c324c] text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {canClaim ? 'Claim Reward' : `${q.progress}/${q.target}`}
                            </button>
                          )}
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0b1622]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#00a8e8] to-[#38b000]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 3. MODERN SHOP / CATALOGUE */}
              {openModal === 'shop' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'modern', label: 'Modern Furni' },
                        { id: 'rares', label: 'Diamond Rares' },
                        { id: 'wired', label: 'WIRED Automation' },
                        { id: 'bc_blocks', label: 'BC Architecture' },
                        { id: 'pets_bots', label: 'Pets & Bots' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setShopTab(t.id)}
                        className={`rounded-lg px-3 py-1.5 font-bold cursor-pointer ${
                          shopTab === t.id
                            ? 'bg-[#00a8e8] text-white'
                            : 'bg-[#1c324c] text-slate-300 hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {shopNotice && (
                    <div className="rounded-xl border border-cyan-400/40 bg-[#1c324c] px-4 py-2.5 font-bold text-cyan-200">
                      {shopNotice}
                    </div>
                  )}

                  {shopTab !== 'pets_bots' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {BETA_FURNI_CATALOG.filter((f) => f.category === shopTab).map(
                        (item) => (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#132337] p-4"
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-extrabold text-white">
                                  {item.name}
                                </span>
                                <span
                                  className="h-4 w-4 rounded-full border border-white/30"
                                  style={{ backgroundColor: item.primaryColor }}
                                />
                              </div>
                              <p className="mt-1 text-slate-300">{item.description}</p>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                              <div className="font-mono-num font-bold">
                                <span className="text-amber-400">{item.costCredits}c</span>
                                {item.costDuckets > 0 && (
                                  <span className="ml-2 text-purple-300">
                                    {item.costDuckets}d
                                  </span>
                                )}
                                {item.costDiamonds > 0 && (
                                  <span className="ml-2 text-cyan-300">
                                    {item.costDiamonds}♦
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  data-testid={`beta-shop-buy-${item.id}`}
                                  onClick={() => {
                                    const res = onBuyFurni(item.id);
                                    setShopNotice(res.message);
                                  }}
                                  className="rounded-lg bg-[#00a8e8] px-3 py-1.5 font-extrabold text-white hover:bg-cyan-400 cursor-pointer"
                                >
                                  Buy
                                </button>
                                <button
                                  type="button"
                                  data-testid={`beta-shop-place-${item.id}`}
                                  onClick={() => {
                                    const res = onBuyFurni(item.id);
                                    if (res.ok) {
                                      onSelectPlacementFurni(item.id, false);
                                      onCloseModal();
                                    } else {
                                      setShopNotice(res.message);
                                    }
                                  }}
                                  className="rounded-lg bg-[#38b000] px-3 py-1.5 font-extrabold text-white hover:brightness-110 cursor-pointer"
                                >
                                  Buy & Place
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Adopt Beta Pet */}
                      <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <PawPrint className="h-4 w-4 text-amber-400" />
                          <span>Adopt Interactive Beta Pet</span>
                        </div>
                        <p className="text-slate-300">
                          Beta Pets walk around your room and obey voice commands ("sit", "lay", "follow", "speak").
                        </p>
                        <input
                          type="text"
                          value={petNameDraft}
                          onChange={(e) => setPetNameDraft(e.target.value)}
                          placeholder="Pet Name..."
                          className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                        />
                        <select
                          value={petSpeciesDraft}
                          onChange={(e) =>
                            setPetSpeciesDraft(
                              e.target.value as
                                | 'cyber_fox'
                                | 'neon_dragon'
                                | 'golden_corgi'
                            )
                          }
                          className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                        >
                          <option value="neon_dragon">Neon Plasma Dragon</option>
                          <option value="cyber_fox">Cyber Fox</option>
                          <option value="golden_corgi">Golden Royal Corgi</option>
                        </select>
                        <button
                          type="button"
                          data-testid="beta-spawn-pet-btn"
                          onClick={() => {
                            onSpawnPetInRoom(
                              petNameDraft.trim() || 'Nova',
                              petSpeciesDraft
                            );
                            setShopNotice(
                              `Adopted ${petNameDraft || 'Nova'} into ${activeRoom.name}!`
                            );
                          }}
                          className="w-full rounded-xl bg-[#38b000] py-2 font-extrabold text-white hover:brightness-110 cursor-pointer"
                        >
                          Place Pet in Room (Free Beta)
                        </button>
                      </div>

                      {/* Spawn Custom Automated Bot */}
                      <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                          <Bot className="h-4 w-4 text-[#00a8e8]" />
                          <span>Deploy Custom Room Bot</span>
                        </div>
                        <p className="text-slate-300">
                          Bots greet visitors and automatically reply when their trigger keyword is spoken.
                        </p>
                        <input
                          type="text"
                          value={botNameDraft}
                          onChange={(e) => setBotNameDraft(e.target.value)}
                          placeholder="Bot Name..."
                          className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          value={botKeywordDraft}
                          onChange={(e) => setBotKeywordDraft(e.target.value)}
                          placeholder="Trigger keyword (e.g. party, help)..."
                          className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          value={botReplyDraft}
                          onChange={(e) => setBotReplyDraft(e.target.value)}
                          placeholder="Bot reply message..."
                          className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-2 text-white"
                        />
                        <button
                          type="button"
                          data-testid="beta-spawn-bot-btn"
                          onClick={() => {
                            onSpawnBotInRoom(
                              botNameDraft.trim() || 'CyberBot',
                              'PIXL Beta Automated Host',
                              botKeywordDraft.trim() || 'hello',
                              botReplyDraft.trim() || 'Welcome to PIXL Beta!'
                            );
                            setShopNotice(
                              `Deployed Bot "${botNameDraft}" into ${activeRoom.name}!`
                            );
                          }}
                          className="w-full rounded-xl bg-[#00a8e8] py-2 font-extrabold text-white hover:bg-cyan-400 cursor-pointer"
                        >
                          Deploy Bot in Room
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 4. BUILDERS CLUB (BC) WAREHOUSE */}
              {openModal === 'bc' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#38b000]/40 bg-[#132337] p-4">
                    <div>
                      <div className="text-sm font-black text-white flex items-center gap-2">
                        <Hammer className="h-4 w-4 text-[#38b000]" />
                        <span>
                          Builders Club Free Building Mode:{' '}
                          <span className={bcModeActive ? 'text-[#38b000]' : 'text-slate-400'}>
                            {bcModeActive ? 'ACTIVE (0 Credits)' : 'OFF'}
                          </span>
                        </span>
                      </div>
                      <p className="mt-0.5 text-slate-300">
                        Placed BC Blocks: <strong className="text-white">{bcPlacedCount}</strong> /{' '}
                        {wallet.bcLimit} limit
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="beta-bc-toggle-btn"
                        onClick={() => onToggleBcMode(!bcModeActive)}
                        className={`rounded-xl px-4 py-2 font-extrabold cursor-pointer ${
                          bcModeActive
                            ? 'bg-[#38b000] text-white'
                            : 'bg-[#1c324c] text-slate-200 hover:bg-[#254263]'
                        }`}
                      >
                        {bcModeActive ? 'BC Mode: ON' : 'Enable BC Mode'}
                      </button>

                      <button
                        type="button"
                        onClick={onClearBcBlocksInRoom}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 font-bold text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear Room BC</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {BETA_FURNI_CATALOG.filter((f) => f.isBcFree).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#132337] p-3.5"
                      >
                        <div className="pr-2">
                          <div className="font-extrabold text-white">{item.name}</div>
                          <p className="text-[11px] text-slate-300 line-clamp-1">
                            {item.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          data-testid={`beta-bc-place-${item.id}`}
                          onClick={() => {
                            onToggleBcMode(true);
                            onSelectPlacementFurni(item.id, true);
                            onCloseModal();
                          }}
                          className="shrink-0 rounded-xl bg-[#38b000] px-3.5 py-2 font-extrabold text-white hover:brightness-110 cursor-pointer"
                        >
                          Place (0c)
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. INVENTORY (MY STUFF) */}
              {openModal === 'inventory' && (
                <div className="space-y-4">
                  {inventory.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#132337] p-8 text-center text-slate-400">
                      Your Beta Inventory is empty. Open the Shop or Builders Club Warehouse to place items!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {inventory.map((entry) => {
                        const def = findBetaFurniDef(entry.furniId);
                        return (
                          <div
                            key={entry.furniId}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-[#132337] p-4"
                          >
                            <div>
                              <div className="text-sm font-extrabold text-white">
                                {def.name}
                              </div>
                              <div className="text-xs text-cyan-300">
                                Quantity in Bag: <strong>×{entry.quantity}</strong>
                              </div>
                            </div>
                            <button
                              type="button"
                              data-testid={`beta-inv-place-${entry.furniId}`}
                              onClick={() => {
                                onSelectPlacementFurni(entry.furniId, false);
                                onCloseModal();
                              }}
                              className="rounded-xl bg-[#00a8e8] px-4 py-2 font-extrabold text-white hover:bg-cyan-400 cursor-pointer"
                            >
                              Place in Room
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 6. MODERN WARDROBE & 6 SAVED OUTFITS */}
              {openModal === 'wardrobe' && (
                <div className="space-y-5">
                  {wardrobeSavedMsg && (
                    <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 font-bold text-emerald-300">
                      {wardrobeSavedMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    {/* Left: Live Preview & Customization (7 cols) */}
                    <div className="md:col-span-7 rounded-xl border border-white/10 bg-[#132337] p-4 space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[#0b1622] border border-cyan-400/30">
                          <PixelAvatarCanvas
                            look={lookDraft}
                            dir={0}
                            pose="wave"
                            scale={2}
                          />
                        </div>
                        <div className="space-y-2 flex-1">
                          <div className="text-sm font-extrabold text-white">
                            Customize Avatar Look
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setLookDraft((p) => ({ ...p, gender: 'M' }))
                              }
                              className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
                                lookDraft.gender !== 'F'
                                  ? 'bg-[#00a8e8] text-white'
                                  : 'bg-[#1c324c] text-slate-300'
                              }`}
                            >
                              Male (M)
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setLookDraft((p) => ({ ...p, gender: 'F' }))
                              }
                              className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${
                                lookDraft.gender === 'F'
                                  ? 'bg-pink-500 text-white'
                                  : 'bg-[#1c324c] text-slate-300'
                              }`}
                            >
                              Female (F)
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Hair & Shirt selectors */}
                      <div className="space-y-2">
                        <div className="font-bold text-slate-300">Hair Style:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {HAIR_STYLES.map((hs) => (
                            <button
                              key={hs}
                              type="button"
                              onClick={() =>
                                setLookDraft((p) => ({ ...p, hairStyle: hs }))
                              }
                              className={`rounded-lg px-2.5 py-1 capitalize font-semibold cursor-pointer ${
                                lookDraft.hairStyle === hs
                                  ? 'bg-[#00a8e8] text-white'
                                  : 'bg-[#0b1622] text-slate-300'
                              }`}
                            >
                              {hs.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="font-bold text-slate-300">Top / Jacket Style:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {SHIRT_STYLES.map((ss) => (
                            <button
                              key={ss}
                              type="button"
                              onClick={() =>
                                setLookDraft((p) => ({ ...p, shirtStyle: ss }))
                              }
                              className={`rounded-lg px-2.5 py-1 capitalize font-semibold cursor-pointer ${
                                lookDraft.shirtStyle === ss
                                  ? 'bg-[#00a8e8] text-white'
                                  : 'bg-[#0b1622] text-slate-300'
                              }`}
                            >
                              {ss.replace('_', ' ')}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="font-bold text-slate-300">Primary Top Color:</div>
                        <div className="flex flex-wrap gap-2">
                          {COLOR_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setLookDraft((p) => ({ ...p, shirtColor: hex }))
                              }
                              className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                                lookDraft.shirtColor === hex
                                  ? 'border-white scale-110'
                                  : 'border-transparent'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid="beta-wardrobe-apply-btn"
                        onClick={() => {
                          onApplyLook(lookDraft);
                          setWardrobeSavedMsg('Applied new Beta look inside room!');
                        }}
                        className="w-full rounded-xl bg-[#38b000] py-2.5 font-extrabold text-white hover:brightness-110 cursor-pointer"
                      >
                        Wear Look Now
                      </button>
                    </div>

                    {/* Right: 6 Saved Outfit Slots (5 cols) */}
                    <div className="md:col-span-5 rounded-xl border border-white/10 bg-[#132337] p-4 space-y-3">
                      <div className="text-sm font-extrabold text-white">
                        6 Saved Outfit Slots (1-Click Switch)
                      </div>
                      <input
                        type="text"
                        value={slotNameDraft}
                        onChange={(e) => setSlotNameDraft(e.target.value)}
                        placeholder="Outfit label..."
                        className="w-full rounded-xl border border-white/15 bg-[#0b1622] px-3 py-1.5 text-white"
                      />

                      <div className="space-y-2">
                        {savedOutfits.map((slotItem) => (
                          <div
                            key={slotItem.slot}
                            className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0b1622] p-2.5"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-11 w-9 items-center justify-center rounded-lg bg-[#132337]">
                                <PixelAvatarCanvas
                                  look={slotItem.look}
                                  dir={0}
                                  pose="stand"
                                  scale={1}
                                />
                              </div>
                              <div>
                                <div className="font-extrabold text-white">
                                  Slot {slotItem.slot}: {slotItem.name}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid={`beta-outfit-wear-${slotItem.slot}`}
                                onClick={() => {
                                  setLookDraft(slotItem.look);
                                  onApplyLook(slotItem.look);
                                  setWardrobeSavedMsg(
                                    `Switched to Slot ${slotItem.slot} (${slotItem.name})!`
                                  );
                                }}
                                className="rounded-lg bg-[#00a8e8] px-2.5 py-1 font-bold text-white hover:bg-cyan-400 cursor-pointer"
                              >
                                Wear
                              </button>
                              <button
                                type="button"
                                data-testid={`beta-outfit-save-${slotItem.slot}`}
                                onClick={() => {
                                  onSaveOutfitSlot(
                                    slotItem.slot,
                                    slotNameDraft.trim() || `Outfit #${slotItem.slot}`,
                                    lookDraft
                                  );
                                  setWardrobeSavedMsg(
                                    `Saved current look to Slot ${slotItem.slot}!`
                                  );
                                }}
                                className="rounded-lg bg-[#1c324c] px-2.5 py-1 font-bold text-cyan-200 hover:bg-[#254263] cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 7. INTERACTIVE CAMERA & COMMUNITY PHOTO PUBLISHER */}
              {openModal === 'camera' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-cyan-400/30 bg-[#070e17] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-cyan-300">
                        Viewfinder Target: {activeRoom.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Filter: {cameraFilter.toUpperCase()}
                      </span>
                    </div>

                    {/* Filter Preview Frame */}
                    <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-[#132337] via-[#1c324c] to-[#0b1622]">
                      {(() => {
                        const previewUrl = captureCanvasDataUrl(cameraFilter);
                        return previewUrl ? (
                          <img
                            src={previewUrl}
                            alt="Room viewfinder"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="text-center">
                            <Camera className="mx-auto h-10 w-10 text-cyan-300" />
                            <p className="mt-2 text-sm font-extrabold text-white">
                              {activeRoom.name} — Live Viewfinder
                            </p>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Filter selector */}
                    <div className="flex flex-wrap items-center gap-2">
                      {(
                        ['normal', 'vibrant', 'cyberpunk', 'vintage', 'bw'] as const
                      ).map((flt) => (
                        <button
                          key={flt}
                          type="button"
                          onClick={() => setCameraFilter(flt)}
                          className={`rounded-lg px-3 py-1.5 font-bold capitalize cursor-pointer ${
                            cameraFilter === flt
                              ? 'bg-[#00a8e8] text-white'
                              : 'bg-[#132337] text-slate-300 hover:text-white'
                          }`}
                        >
                          {flt}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 mb-1">
                        Photo Caption:
                      </label>
                      <input
                        type="text"
                        data-testid="beta-camera-caption-input"
                        value={cameraCaption}
                        onChange={(e) => setCameraCaption(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#132337] px-3 py-2 text-white"
                      />
                    </div>

                    {cameraPublished && (
                      <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-4 py-2 font-bold text-emerald-300 flex items-center gap-2">
                        <Check className="h-4 w-4" />
                        <span>
                          Photo published to the PIXL Beta Community Feed!
                        </span>
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        data-testid="beta-camera-publish-btn"
                        onClick={() => {
                          const dataUrl = captureCanvasDataUrl(cameraFilter);
                          onPublishPhoto(
                            cameraCaption.trim() || `Live from ${activeRoom.name}!`,
                            cameraFilter,
                            dataUrl
                          );
                          setCameraPublished(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#38b000] px-5 py-2.5 font-extrabold text-white hover:brightness-110 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Snap & Publish to Community Feed</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. FLOORPLAN & MOODLIGHT (ROOM DIMMER) EDITOR */}
              {openModal === 'room_settings' && (
                <div className="space-y-5">
                  {/* Moodlight Preset & Brightness */}
                  <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-3">
                    <div className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-400" />
                      <span>Moodlight (Room Dimmer) Preset & Brightness</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {BETA_MOODLIGHT_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          data-testid={`beta-moodlight-${preset.id}`}
                          onClick={() =>
                            onUpdateRoomEnvironment({
                              moodlight: {
                                ...activeRoom.moodlight,
                                preset: preset.id as BetaMoodlightPreset,
                              },
                            })
                          }
                          className={`rounded-xl border px-3.5 py-2 font-bold cursor-pointer ${
                            activeRoom.moodlight.preset === preset.id
                              ? 'border-[#00a8e8] bg-[#00a8e8]/25 text-white'
                              : 'border-white/10 bg-[#0b1622] text-slate-300'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-slate-300 mb-1">
                        <span>Ambient Brightness</span>
                        <span className="font-mono-num font-bold text-cyan-300">
                          {activeRoom.moodlight.brightness}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={30}
                        max={100}
                        value={activeRoom.moodlight.brightness}
                        onChange={(e) =>
                          onUpdateRoomEnvironment({
                            moodlight: {
                              ...activeRoom.moodlight,
                              brightness: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full accent-[#00a8e8]"
                      />
                    </div>
                  </div>

                  {/* Floor & Wall Colors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-2">
                      <div className="font-extrabold text-white">Floor Tile Theme</div>
                      <div className="flex flex-wrap gap-2">
                        {['#132337', '#1e293b', '#0f172a', '#312e81', '#064e3b', '#3f3f46'].map(
                          (hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                onUpdateRoomEnvironment({ floorColor: hex })
                              }
                              className={`h-7 w-7 rounded-lg border-2 cursor-pointer ${
                                activeRoom.floorColor === hex
                                  ? 'border-cyan-400 scale-110'
                                  : 'border-white/20'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          )
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-2">
                      <div className="font-extrabold text-white">Wall Theme</div>
                      <div className="flex flex-wrap gap-2">
                        {['#1c324c', '#0f172a', '#1e1b4b', '#3b0764', '#14532d', '#27272a'].map(
                          (hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                onUpdateRoomEnvironment({ wallColor: hex })
                              }
                              className={`h-7 w-7 rounded-lg border-2 cursor-pointer ${
                                activeRoom.wallColor === hex
                                  ? 'border-cyan-400 scale-110'
                                  : 'border-white/20'
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Floorplan Tile Matrix Editor */}
                  <div className="rounded-xl border border-white/10 bg-[#132337] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-extrabold text-white flex items-center gap-2">
                        <Layers className="h-4 w-4 text-[#00a8e8]" />
                        <span>Interactive Floorplan Editor (Click tiles to toggle)</span>
                      </div>
                      <span className="text-[11px] text-cyan-300">
                        {activeRoom.cols}×{activeRoom.rows} Grid
                      </span>
                    </div>

                    <div
                      className="grid gap-1 w-fit mx-auto bg-[#070e17] p-3 rounded-xl border border-white/10"
                      style={{
                        gridTemplateColumns: `repeat(${activeRoom.cols}, minmax(0, 1fr))`,
                      }}
                    >
                      {activeRoom.tileMask.map((row, y) =>
                        row.map((enabled, x) => (
                          <button
                            key={`${x}-${y}`}
                            type="button"
                            onClick={() => {
                              const nextMask = activeRoom.tileMask.map((r, ry) =>
                                r.map((cell, rx) =>
                                  rx === x && ry === y ? !cell : cell
                                )
                              );
                              onUpdateRoomEnvironment({ tileMask: nextMask });
                            }}
                            className={`h-6 w-6 rounded-xs border text-[9px] font-mono cursor-pointer ${
                              enabled
                                ? 'border-cyan-400/50 bg-[#00a8e8]/40 text-white'
                                : 'border-white/5 bg-[#0b1622] text-slate-600'
                            }`}
                            title={`Tile (${x}, ${y})`}
                          >
                            {enabled ? '■' : '·'}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
