import { useEffect, useMemo, useState } from 'react';
import { Crown, DoorOpen, Lock, PlusCircle, Trash2, X } from 'lucide-react';
import { HABBO_2008_FLOORPLAN_MODELS, type FloorplanModelDef } from '../../game/data';
import { t } from '../../game/i18n';
import { canDeleteRoom } from '../../game/moderation';
import { getRoomThumbnailImage } from '../../game/pixelSprites';
import type { LanguageCode, PlayerState, RoomDef } from '../../game/types';
import { IconEnterRoom, RoomOccupancyIcon } from '../PixelCmsIcons';

interface RoomNavigatorModalProps {
  rooms: RoomDef[];
  currentRoomId: string;
  playerUsername: string;
  player?: PlayerState;
  lang?: LanguageCode;
  roomOccupancyMap?: Record<string, number>;
  onSelectRoom: (roomId: string) => void;
  onCreateRoom?: (params: {
    caption: string;
    description: string;
    modelName: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onDeleteRoom?: (
    roomId: string
  ) => void | Promise<{ ok: boolean; message: string } | void>;
  onClose: () => void;
}

const floorplanPreviewCache = new Map<string, string>();

function getFloorplanPreviewUrl(model: FloorplanModelDef): string {
  const cached = floorplanPreviewCache.get(model.id);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = 112;
  canvas.height = 70;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#5c4b37';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle dark outer vignette border
  ctx.strokeStyle = '#2d2318';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

  const rows = model.layout.length;
  const cols = model.layout[0]?.length ?? 1;
  const maxSpan = Math.max(rows, cols, 8);
  const tileW = Math.max(4, Math.floor(80 / maxSpan));
  const tileH = Math.max(2, Math.floor(tileW / 2));

  const centerX = Math.floor(canvas.width / 2) + Math.floor(((rows - cols) * (tileW / 2)) / 2);
  const startY = Math.floor((canvas.height - (rows + cols) * (tileH / 2)) / 2) + 6;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = model.layout[y]?.[x] ?? 'x';
      if (ch === 'x') continue;
      const elev = Math.max(0, model.heightmap?.[y]?.[x] ?? 0);
      const sx = Math.round(centerX + (x - y) * (tileW / 2));
      const sy = Math.round(startY + (x + y) * (tileH / 2) - elev * 4);

      const isElevated = elev > 0;
      const isDoor = model.doorPos.x === x && model.doorPos.y === y;

      // Isometric diamond slab
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + tileW / 2, sy + tileH / 2);
      ctx.lineTo(sx, sy + tileH);
      ctx.lineTo(sx - tileW / 2, sy + tileH / 2);
      ctx.closePath();

      ctx.fillStyle = isDoor
        ? '#fef08a'
        : isElevated
        ? '#eab308'
        : (x + y) % 2 === 0
        ? '#d6a354'
        : '#c28e42';
      ctx.fill();

      // Slab thickness
      ctx.fillStyle = isElevated ? '#854d0e' : '#6b4c28';
      ctx.fillRect(Math.round(sx - tileW / 2), Math.round(sy + tileH / 2), Math.max(1, Math.round(tileW)), 2);

      ctx.strokeStyle = '#3f2b14';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  }

  const url = canvas.toDataURL('image/png');
  floorplanPreviewCache.set(model.id, url);
  return url;
}

export function RoomNavigatorModal({
  rooms,
  currentRoomId,
  playerUsername,
  player,
  lang = 'en',
  roomOccupancyMap = {},
  onSelectRoom,
  onCreateRoom,
  onDeleteRoom,
  onClose,
}: RoomNavigatorModalProps) {
  const [activeTab, setActiveTab] = useState<'public' | 'guest'>('public');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [caption, setCaption] = useState('');
  const [description, setDescription] = useState('');
  const [modelName, setModelName] = useState('model_a');
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDeleteRoomId, setConfirmDeleteRoomId] = useState<string | null>(null);

  const hasPcAccess =
    (player?.hcDays ?? 0) > 0 || Number(player?.rank ?? 1) >= 3;

  const selectedModelDef = useMemo(
    () =>
      HABBO_2008_FLOORPLAN_MODELS.find((m) => m.id === modelName) ??
      HABBO_2008_FLOORPLAN_MODELS[0],
    [modelName]
  );

  useEffect(() => {
    if (!confirmDeleteRoomId) return;
    const timer = window.setTimeout(() => {
      setConfirmDeleteRoomId(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteRoomId]);

  const publicRooms = rooms.filter((r) => r.category === 'public');
  const guestRooms = rooms.filter((r) => r.category !== 'public');
  const displayedRooms = activeTab === 'public' ? publicRooms : guestRooms;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateRoom || !caption.trim()) return;
    if (selectedModelDef?.pcOnly && !hasPcAccess) {
      setFeedback('This multi-level floorplan requires PIXL Club (PC) membership!');
      return;
    }
    setCreating(true);
    setFeedback(null);
    const res = await onCreateRoom({
      caption: caption.trim(),
      description: description.trim() || 'Cozy custom suite at PIXL Hotel!',
      modelName,
    });
    setCreating(false);
    if (res.ok) {
      setCaption('');
      setDescription('');
      setShowCreateForm(false);
      onClose();
    } else {
      setFeedback(res.message);
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Room Navigator"
      data-testid="room-navigator-modal"
    >
      <div className="client-window flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden">
        <div className="client-window-bar flex items-center justify-between px-3 py-1.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold">
            <DoorOpen className="h-4 w-4 text-[#fef08a]" />
            Hotel Navigator
          </span>
          <div className="flex items-center gap-1.5">
            {onCreateRoom && (
              <button
                type="button"
                data-testid="nav-create-room-toggle"
                onClick={() => {
                  setShowCreateForm((v) => !v);
                  setFeedback(null);
                }}
                className="habbo-btn-green inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
              >
                <PlusCircle className="h-3 w-3" />
                {showCreateForm ? 'Back to Navigator' : 'Create Room'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Navigator"
              className="client-close-btn"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Classic 2-Tab Bar: Public Rooms | Guest Rooms */}
        {!showCreateForm && (
          <div className="flex items-center gap-1 border-b border-[#000000] bg-[#d4d4d4] px-3 pt-2 shrink-0">
            <button
              type="button"
              data-testid="nav-tab-public"
              onClick={() => {
                setActiveTab('public');
                setConfirmDeleteRoomId(null);
              }}
              className={`border border-b-0 border-[#000000] px-3 py-1.5 text-[11px] font-bold cursor-pointer rounded-t-[3px] ${
                activeTab === 'public'
                  ? 'bg-[#ececec] text-[#111827] -mb-px pb-2'
                  : 'bg-[#4b708f] text-white hover:bg-[#5c84a6]'
              }`}
            >
              Public Rooms ({publicRooms.length})
            </button>
            <button
              type="button"
              data-testid="nav-tab-guest"
              onClick={() => {
                setActiveTab('guest');
                setConfirmDeleteRoomId(null);
              }}
              className={`border border-b-0 border-[#000000] px-3 py-1.5 text-[11px] font-bold cursor-pointer rounded-t-[3px] ${
                activeTab === 'guest'
                  ? 'bg-[#ececec] text-[#111827] -mb-px pb-2'
                  : 'bg-[#4b708f] text-white hover:bg-[#5c84a6]'
              }`}
            >
              Guest Rooms ({guestRooms.length})
            </button>
          </div>
        )}

        {showCreateForm ? (
          <form onSubmit={handleCreateSubmit} className="p-3.5 space-y-3 overflow-y-auto bg-[#ececec]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="nav-room-caption" className="block text-[11px] font-bold text-[#111827]">
                  Room Name
                </label>
                <input
                  id="nav-room-caption"
                  data-testid="nav-room-caption-input"
                  type="text"
                  required
                  maxLength={48}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder={`${playerUsername}'s Trading Lounge`}
                  className="mt-1 w-full border border-[#6b7280] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] focus:border-[#2b6ca3] focus:outline-none rounded-[2px]"
                />
              </div>

              <div>
                <label htmlFor="nav-room-desc" className="block text-[11px] font-bold text-[#111827]">
                  Description
                </label>
                <input
                  id="nav-room-desc"
                  type="text"
                  maxLength={120}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Come trade rares and hang out!"
                  className="mt-1 w-full border border-[#6b7280] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] focus:border-[#2b6ca3] focus:outline-none rounded-[2px]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-[#111827]">
                  Choose 2008 Floorplan Model ({selectedModelDef.code}: {selectedModelDef.tilesCount} tiles)
                </span>
                <span className="text-[10px] font-bold text-[#6b7280]">
                  Models A–F Free · Models G–L Multi-Level [PC]
                </span>
              </div>

              <div
                data-testid="floorplan-model-grid"
                className="grid grid-cols-3 sm:grid-cols-4 gap-2"
              >
                {HABBO_2008_FLOORPLAN_MODELS.map((model) => {
                  const isSelected = model.id === modelName;
                  const locked = model.pcOnly && !hasPcAccess;
                  const previewUrl = getFloorplanPreviewUrl(model);

                  return (
                    <button
                      key={model.id}
                      type="button"
                      data-testid={`floorplan-card-${model.id}`}
                      onClick={() => {
                        setModelName(model.id);
                        setFeedback(null);
                      }}
                      className={`relative flex flex-col items-center border p-1.5 text-left transition cursor-pointer rounded-[2px] ${
                        isSelected
                          ? 'border-[#000000] bg-[#fef08a] ring-2 ring-[#eab308]'
                          : locked
                          ? 'border-[#9ca3af] bg-[#d4d4d4] opacity-80'
                          : 'border-[#6b533b] bg-[#e5d5c0] hover:bg-[#f3e8d8]'
                      }`}
                    >
                      {model.pcOnly && (
                        <span className="absolute right-1 top-1 z-10 inline-flex items-center gap-0.5 border border-black bg-[#eab308] px-1 py-0.2 font-pixel text-[7px] font-bold text-black">
                          <Crown className="h-2.5 w-2.5" /> PC
                        </span>
                      )}
                      {locked && (
                        <span className="absolute left-1 top-1 z-10 inline-flex items-center border border-black bg-[#1f2937] p-0.5 text-white">
                          <Lock className="h-2.5 w-2.5" />
                        </span>
                      )}
                      {previewUrl && (
                        <img
                          src={previewUrl}
                          alt={model.name}
                          className="pixelated h-[52px] w-full border border-[#3f2b14] object-cover"
                          draggable={false}
                        />
                      )}
                      <div className="mt-1 flex w-full items-center justify-between text-[10px] font-bold text-[#111827]">
                        <span className="truncate">{model.code}</span>
                        <span className="font-mono-num text-[9px] text-[#4b5563]">
                          {model.tilesCount}t
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {feedback && (
              <p className="border border-[#dc2626] bg-[#fef2f2] px-3 py-1.5 text-xs font-bold text-[#7f1d1d] rounded-[2px]">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={creating || !caption.trim()}
              data-testid="nav-create-room-submit"
              className="habbo-btn-green w-full py-2 font-pixel text-xs cursor-pointer disabled:opacity-50"
            >
              {creating ? 'Creating Room...' : `Create & Enter (${selectedModelDef.code})`}
            </button>
          </form>
        ) : (
          <div className="space-y-1.5 p-2.5 overflow-y-auto bg-[#ececec]">
            {displayedRooms.length === 0 ? (
              <p className="border border-[#999999] bg-white p-4 text-center text-xs text-[#4b5563] rounded-[2px]">
                No rooms in this tab yet. Click Create Room to open a private suite!
              </p>
            ) : (
              displayedRooms.map((room) => {
                const isCurrent = room.id === currentRoomId;
                const isLido = room.modelName === 'model_lido' || room.id === 'the_lido';
                const isBanzai = room.modelName === 'model_banzai' || room.id === 'battle_banzai';
                const thumbSrc = getRoomThumbnailImage(room);
                const allowedToDelete =
                  Boolean(onDeleteRoom) &&
                  Boolean(player && canDeleteRoom(room, player));
                const isConfirmingDelete = confirmDeleteRoomId === room.id;

                return (
                  <div
                    key={room.id}
                    data-testid={`nav-room-row-${room.id}`}
                    className={`flex items-center justify-between gap-2.5 border p-2 rounded-[2px] ${
                      isCurrent
                        ? 'border-[#16a34a] bg-[#f0fdf4]'
                        : 'border-[#b5b5b5] bg-[#ffffff] hover:bg-[#f4f8fc]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={thumbSrc}
                        alt={room.name}
                        className="pixelated h-[42px] w-[68px] border border-[#000000] shrink-0 rounded-[2px]"
                        draggable={false}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1">
                          <h3 className="text-[12px] font-bold text-[#111827] truncate">
                            {room.name}
                          </h3>
                          {isLido && (
                            <span className="border border-[#000000] bg-[#0284c7] px-1 py-0.5 font-pixel text-[7px] text-white rounded-[1px]">
                              POOL
                            </span>
                          )}
                          {isBanzai && (
                            <span className="border border-[#000000] bg-[#7c3aed] px-1 py-0.5 font-pixel text-[7px] text-white rounded-[1px]">
                              GAME
                            </span>
                          )}
                          {isCurrent && (
                            <span className="border border-[#15803d] bg-[#dcfce7] px-1 py-0.5 text-[9px] font-bold text-[#14532d] rounded-[1px]">
                              HERE
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#4b5563] truncate">
                          Owner: {room.owner === 'PixelGuest' ? playerUsername : room.owner}
                          {room.description ? ` · ${room.description}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(() => {
                        const maxUsers = room.usersMax || 25;
                        const rawLiveCount = roomOccupancyMap[room.id] ?? (isCurrent ? 1 : 0);
                        const liveCount = Math.max(isCurrent ? 1 : 0, Math.min(maxUsers, rawLiveCount));
                        const pillStyle =
                          liveCount === 0
                            ? 'border-[#9ca3af] bg-[#e5e7eb] text-[#4b5563]'
                            : liveCount >= maxUsers
                            ? 'border-[#dc2626] bg-[#fee2e2] text-[#7f1d1d]'
                            : 'border-[#16a34a] bg-[#dcfce7] text-[#14532d]';
                        return (
                          <div className="inline-flex items-center gap-1">
                            <RoomOccupancyIcon current={liveCount} max={maxUsers} />
                            <span
                              data-testid={`nav-room-occ-${room.id}`}
                              className={`inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono-num text-[10px] font-bold rounded-[2px] ${pillStyle}`}
                            >
                              {liveCount}/{maxUsers}
                            </span>
                          </div>
                        );
                      })()}
                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => {
                          onSelectRoom(room.id);
                          onClose();
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold ${
                          isCurrent
                            ? 'border border-[#999999] bg-[#d4d4d4] text-[#525252] cursor-default rounded-[2px]'
                            : 'habbo-btn-green cursor-pointer'
                        }`}
                      >
                        {!isCurrent && <IconEnterRoom />}
                        <span>{isCurrent ? 'Current' : 'Enter'}</span>
                      </button>
                      {allowedToDelete && (
                        <button
                          type="button"
                          data-testid={`nav-delete-room-${room.id}`}
                          aria-label={`${isConfirmingDelete ? t(lang, 'confirm_prompt') : t(lang, 'delete_btn')} ${room.name}`}
                          onClick={() => {
                            if (!isConfirmingDelete) {
                              setConfirmDeleteRoomId(room.id);
                            } else {
                              setConfirmDeleteRoomId(null);
                              void onDeleteRoom?.(room.id);
                            }
                          }}
                          className={`habbo-btn-red inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            isConfirmingDelete ? 'ring-2 ring-[#fef08a]' : ''
                          }`}
                        >
                          <Trash2 className="h-3 w-3" />
                          {isConfirmingDelete ? t(lang, 'confirm_prompt') : t(lang, 'delete_btn')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
