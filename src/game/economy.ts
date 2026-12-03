import { findFurniDef } from './data';
import type {
  DailyQuestId,
  DailyQuestProgress,
  Direction,
  InventoryEntry,
  LookConfig,
  PlacedFurni,
  PlayerState,
  RoomDef,
  TrophyMetadata,
  VoucherResult,
} from './types';

export function redeemVoucher(player: PlayerState, rawCode: string): VoucherResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, message: 'Enter a voucher code first.', player };
  }

  if (player.redeemedVouchers.includes(code)) {
    return { ok: false, message: `Voucher "${code}" was already redeemed on your account.`, player };
  }

  const nextInventory = [...player.inventory];
  const addFurni = (furniId: string, qty: number) => {
    const idx = nextInventory.findIndex((i) => i.furniId === furniId);
    if (idx >= 0) {
      nextInventory[idx] = { ...nextInventory[idx], quantity: nextInventory[idx].quantity + qty };
    } else {
      nextInventory.push({ furniId, quantity: qty });
    }
  };

  if (code === 'PIXL2026' || code === 'PIXLHOTEL') {
    return {
      ok: true,
      message: `Redeemed ${code}: +250 Credits and +100 Duckets added!`,
      player: {
        ...player,
        credits: player.credits + 250,
        duckets: player.duckets + 100,
        redeemedVouchers: [...player.redeemedVouchers, code],
      },
    };
  }

  if (code === 'DAILY') {
    return {
      ok: true,
      message: 'Daily PIXL Check-In claimed: +75 Credits & +50 Duckets!',
      player: {
        ...player,
        credits: player.credits + 75,
        duckets: player.duckets + 50,
        redeemedVouchers: [...player.redeemedVouchers, code],
      },
    };
  }

  if (code === 'FREEHC') {
    return {
      ok: true,
      message: 'Redeemed FREEHC: +14 Days of PIXL Club activated!',
      player: {
        ...player,
        hcDays: player.hcDays + 14,
        redeemedVouchers: [...player.redeemedVouchers, code],
      },
    };
  }

  if (code === 'DRAGON') {
    addFurni('fire_dragon', 1);
    return {
      ok: true,
      message: 'Redeemed DRAGON: Rare Fire Dragon Lamp placed into your Inventory!',
      player: {
        ...player,
        inventory: nextInventory,
        redeemedVouchers: [...player.redeemedVouchers, code],
      },
    };
  }

  if (code === 'DUCKETS') {
    return {
      ok: true,
      message: 'Redeemed DUCKETS: +200 Duckets added to your purse!',
      player: {
        ...player,
        duckets: player.duckets + 200,
        redeemedVouchers: [...player.redeemedVouchers, code],
      },
    };
  }

  return {
    ok: false,
    message: `Unknown voucher "${code}". Try PIXL2026, FREEHC, or DRAGON.`,
    player,
  };
}

export function purchaseHC(player: PlayerState, days = 31, costCredits = 50): VoucherResult {
  if (player.credits < costCredits) {
    return {
      ok: false,
      message: `Not enough Credits! You need ${costCredits} Credits to extend PIXL Club.`,
      player,
    };
  }
  return {
    ok: true,
    message: `PIXL Club extended by ${days} days!`,
    player: {
      ...player,
      credits: player.credits - costCredits,
      hcDays: player.hcDays + days,
    },
  };
}

export function buyCatalogueItem(
  player: PlayerState,
  furniId: string,
  rawQty = 1,
  engravingMessage?: string,
  priceOverride?: { costCredits?: number; costDuckets?: number; amount?: number; name?: string }
): VoucherResult {
  const def = findFurniDef(furniId);
  if (!def) {
    return { ok: false, message: 'Catalogue item not found.', player };
  }
  const unitCredits = priceOverride?.costCredits ?? def.costCredits;
  const unitDuckets = priceOverride?.costDuckets ?? def.costDuckets;
  const bundleAmount = Math.max(1, priceOverride?.amount ?? def.catalogAmount ?? 1);
  const displayName = priceOverride?.name ?? def.name;

  const purchases = Math.max(1, Math.min(20, Math.floor(rawQty)));
  const totalCredits = unitCredits * purchases;
  const totalDuckets = unitDuckets * purchases;
  const addedItems = purchases * bundleAmount;

  if (player.credits < totalCredits) {
    return {
      ok: false,
      message: `Need ${totalCredits} Credits to purchase ${addedItems}x ${displayName}.`,
      player,
    };
  }
  if (player.duckets < totalDuckets) {
    return {
      ok: false,
      message: `Need ${totalDuckets} Duckets to purchase ${addedItems}x ${displayName}.`,
      player,
    };
  }

  const nextInventory = [...player.inventory];
  const existingIdx = nextInventory.findIndex((i) => i.furniId === def.id);
  if (existingIdx >= 0) {
    nextInventory[existingIdx] = {
      ...nextInventory[existingIdx],
      quantity: nextInventory[existingIdx].quantity + addedItems,
    };
  } else {
    nextInventory.push({ furniId: def.id, quantity: addedItems });
  }

  let nextPendingEngravings = { ...(player.pendingEngravings ?? {}) };
  if (def.engravable) {
    const cleanInscription =
      (engravingMessage ?? '').trim().slice(0, 80) ||
      `Awarded to ${player.username} for Hotel Excellence!`;
    const meta: TrophyMetadata = {
      inscription: cleanInscription,
      engravedBy: player.username,
      engravedAt: new Date().toISOString().slice(0, 10),
    };
    const queue = [...(nextPendingEngravings[def.id] ?? [])];
    for (let i = 0; i < addedItems; i++) queue.push(meta);
    nextPendingEngravings = { ...nextPendingEngravings, [def.id]: queue };
  }

  return {
    ok: true,
    message: def.engravable
      ? `Purchased & engraved ${addedItems > 1 ? `${addedItems}x ` : ''}${displayName}! Place it in a room to read the plaque.`
      : `Purchased ${addedItems > 1 ? `${addedItems}x ` : ''}${displayName}! Added to your Inventory.`,
    player: {
      ...player,
      credits: player.credits - totalCredits,
      duckets: player.duckets - totalDuckets,
      inventory: nextInventory,
      pendingEngravings: nextPendingEngravings,
    },
  };
}

export function computeFurniPlacement(
  room: RoomDef,
  placedFurni: PlacedFurni[],
  furniId: string | undefined,
  x: number,
  y: number,
  ignoreUid?: string
): { ok: boolean; z: number; reason?: string } {
  if (y < 0 || y >= room.layout.length) {
    return { ok: false, z: 0, reason: 'Tile out of room bounds.' };
  }
  const row = room.layout[y];
  if (!row || x < 0 || x >= row.length) {
    return { ok: false, z: 0, reason: 'Tile out of room bounds.' };
  }
  if (row[x] === 'x' || row[x] === '3') {
    return { ok: false, z: 0, reason: 'Cannot place furniture on void or cliff tile.' };
  }

  const existing = placedFurni.filter((f) => f.x === x && f.y === y && f.uid !== ignoreUid);
  const solidExisting = existing.filter((item) => {
    const def = findFurniDef(item.furniId);
    return def ? !def.walkable : true;
  });

  if (solidExisting.length === 0) {
    return { ok: true, z: 0 };
  }

  const incomingDef = furniId ? findFurniDef(furniId) : undefined;
  if (!incomingDef?.stackable) {
    return { ok: false, z: 0, reason: 'Tile is already occupied by solid furniture.' };
  }

  // Stackable small furni can sit on top of surfaces (tables, bars, desks)
  let highestItem: PlacedFurni | null = null;
  let highestZ = -1;
  for (const item of solidExisting) {
    const zVal = item.z ?? 0;
    if (zVal >= highestZ) {
      highestZ = zVal;
      highestItem = item;
    }
  }

  if (!highestItem) return { ok: true, z: 0 };
  const topDef = findFurniDef(highestItem.furniId);
  if (topDef?.isSurface) {
    const nextZ = Number(((highestItem.z ?? 0) + (topDef.stackHeight ?? 0.68)).toFixed(2));
    if (nextZ <= 1.6) {
      return { ok: true, z: nextZ };
    }
  }

  return { ok: false, z: 0, reason: 'Cannot stack that item higher here.' };
}

export function canPlaceFurniAt(
  room: RoomDef,
  placedFurni: PlacedFurni[],
  x: number,
  y: number,
  furniId?: string,
  ignoreUid?: string
): boolean {
  return computeFurniPlacement(room, placedFurni, furniId, x, y, ignoreUid).ok;
}

export function placeFurniFromInventory(
  inventory: InventoryEntry[],
  placedFurni: PlacedFurni[],
  room: RoomDef,
  furniId: string,
  x: number,
  y: number,
  dir: Direction = 0,
  pendingEngravings: Record<string, TrophyMetadata[]> = {}
): {
  ok: boolean;
  inventory: InventoryEntry[];
  placedFurni: PlacedFurni[];
  pendingEngravings: Record<string, TrophyMetadata[]>;
  message: string;
} {
  const entry = inventory.find((e) => e.furniId === furniId && e.quantity > 0);
  if (!entry) {
    return {
      ok: false,
      inventory,
      placedFurni,
      pendingEngravings,
      message: 'No remaining item in inventory.',
    };
  }
  const placement = computeFurniPlacement(room, placedFurni, furniId, x, y);
  if (!placement.ok) {
    return {
      ok: false,
      inventory,
      placedFurni,
      pendingEngravings,
      message: placement.reason || 'Cannot place furniture on that tile.',
    };
  }

  const consumedItemId = entry.itemIds && entry.itemIds.length > 0 ? entry.itemIds[0] : undefined;
  const nextInventory = inventory
    .map((e) => {
      if (e.furniId !== furniId) return e;
      return {
        ...e,
        quantity: e.quantity - 1,
        itemIds: e.itemIds ? e.itemIds.slice(1) : undefined,
      };
    })
    .filter((e) => e.quantity > 0);

  let nextPending = pendingEngravings;
  let customData: TrophyMetadata | undefined;
  const queue = pendingEngravings[furniId];
  if (queue && queue.length > 0) {
    customData = queue[0];
    nextPending = { ...pendingEngravings, [furniId]: queue.slice(1) };
  }

  const def = findFurniDef(furniId);
  const newUid = consumedItemId
    ? String(consumedItemId)
    : `placed-${furniId}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const nextPlaced: PlacedFurni[] = [
    ...placedFurni,
    {
      uid: newUid,
      itemId: consumedItemId,
      furniId,
      x,
      y,
      z: placement.z,
      dir,
      state: def?.isStickyNote ? 0 : 1,
      customData,
      stickyNote: def?.isStickyNote
        ? {
            color: 'yellow',
            text: 'Leave a note for visitors!',
            author: 'PIXL Citizen',
            updatedAt: new Date().toISOString().slice(0, 10),
          }
        : undefined,
    },
  ];

  return {
    ok: true,
    inventory: nextInventory,
    placedFurni: nextPlaced,
    pendingEngravings: nextPending,
    message: customData
      ? 'Engraved Trophy placed!'
      : placement.z > 0
      ? 'Stacked item neatly on surface!'
      : 'Furniture placed!',
  };
}

export function moveFurniInRoom(
  placedFurni: PlacedFurni[],
  room: RoomDef,
  uid: string,
  x: number,
  y: number
): {
  ok: boolean;
  placedFurni: PlacedFurni[];
  moved?: PlacedFurni;
  message: string;
} {
  const target = placedFurni.find((f) => f.uid === uid);
  if (!target) {
    return { ok: false, placedFurni, message: 'Furniture not found in room.' };
  }
  const placement = computeFurniPlacement(room, placedFurni, target.furniId, x, y, uid);
  if (!placement.ok) {
    return {
      ok: false,
      placedFurni,
      message: placement.reason || 'Cannot move furniture onto that tile.',
    };
  }
  const moved: PlacedFurni = { ...target, x, y, z: placement.z };
  return {
    ok: true,
    placedFurni: placedFurni.map((f) => (f.uid === uid ? moved : f)),
    moved,
    message: placement.z > 0 ? 'Stacked furniture on surface!' : 'Furniture moved!',
  };
}

export function pickupFurniToInventory(
  inventory: InventoryEntry[],
  placedFurni: PlacedFurni[],
  uid: string,
  pendingEngravings: Record<string, TrophyMetadata[]> = {}
): {
  ok: boolean;
  inventory: InventoryEntry[];
  placedFurni: PlacedFurni[];
  pendingEngravings: Record<string, TrophyMetadata[]>;
} {
  const target = placedFurni.find((p) => p.uid === uid);
  if (!target) return { ok: false, inventory, placedFurni, pendingEngravings };

  const nextPlaced = placedFurni.filter((p) => p.uid !== uid);
  const nextInventory = [...inventory];
  const idx = nextInventory.findIndex((e) => e.furniId === target.furniId);
  const returnedId =
    typeof target.itemId === 'number'
      ? target.itemId
      : /^\d+$/.test(target.uid)
      ? Number(target.uid)
      : undefined;

  if (idx >= 0) {
    const cur = nextInventory[idx];
    nextInventory[idx] = {
      ...cur,
      quantity: cur.quantity + 1,
      itemIds:
        returnedId !== undefined
          ? [...(cur.itemIds ?? []), returnedId]
          : cur.itemIds,
    };
  } else {
    nextInventory.push({
      furniId: target.furniId,
      quantity: 1,
      itemIds: returnedId !== undefined ? [returnedId] : undefined,
    });
  }

  let nextPending = pendingEngravings;
  if (target.customData) {
    nextPending = {
      ...pendingEngravings,
      [target.furniId]: [...(pendingEngravings[target.furniId] ?? []), target.customData],
    };
  }

  return {
    ok: true,
    inventory: nextInventory,
    placedFurni: nextPlaced,
    pendingEngravings: nextPending,
  };
}

export function rotatePlacedFurni(placedFurni: PlacedFurni[], uid: string): PlacedFurni[] {
  return placedFurni.map((f) =>
    f.uid === uid ? { ...f, dir: (((f.dir + 1) % 4) as Direction) } : f
  );
}

export function sanitizeMotto(motto: string): string {
  return motto.trim().slice(0, 64);
}

export function updatePlayerLook(player: PlayerState, look: LookConfig): PlayerState {
  return { ...player, look: { ...look } };
}

// ============================================================================
// FREE-TO-PLAY TALER (CREDITS) EARNING SYSTEM
// 1. In-Game 2008 "Payday" Online Timer (+50c & +25d every 15 minutes / 900s)
// 2. 7-Day Daily Check-In Streak (24h Cooldown, 100c..500c + 50d)
// 3. 3 Rotating Daily Hotel Quests (+35c each)
// 4. Redeemable Credit Furni ("Wechselstube" / Taler-Möbel: 1c..50c)
// ============================================================================

export const PAYDAY_INTERVAL_SECONDS = 900; // 15 minutes
export const PAYDAY_REWARD_CREDITS = 50;
export const PAYDAY_REWARD_DUCKETS = 25;

export function awardPaydayReward(player: PlayerState): {
  player: PlayerState;
  creditsAwarded: number;
  ducketsAwarded: number;
  message: string;
} {
  const nextPlayer: PlayerState = {
    ...player,
    credits: player.credits + PAYDAY_REWARD_CREDITS,
    duckets: player.duckets + PAYDAY_REWARD_DUCKETS,
  };
  return {
    player: nextPlayer,
    creditsAwarded: PAYDAY_REWARD_CREDITS,
    ducketsAwarded: PAYDAY_REWARD_DUCKETS,
    message:
      'PIXL Payday! You received +50 Taler & +25 Duckets for hanging out in the hotel!',
  };
}

export interface DailyStreakRewardDef {
  day: number;
  credits: number;
  duckets: number;
  label: string;
}

export const DAILY_STREAK_REWARDS: DailyStreakRewardDef[] = [
  { day: 1, credits: 100, duckets: 0, label: '100c' },
  { day: 2, credits: 150, duckets: 0, label: '150c' },
  { day: 3, credits: 200, duckets: 0, label: '200c' },
  { day: 4, credits: 250, duckets: 0, label: '250c' },
  { day: 5, credits: 300, duckets: 0, label: '300c' },
  { day: 6, credits: 400, duckets: 0, label: '400c' },
  { day: 7, credits: 500, duckets: 50, label: '500c + 50d' },
];

export const DAILY_CLAIM_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
export const DAILY_STREAK_EXPIRY_MS = 48 * 60 * 60 * 1000; // 48 hours

export function getDailyStreakStatus(
  player: Pick<PlayerState, 'dailyStreakCount' | 'lastDailyClaimAt'>,
  nowMs: number = Date.now()
): {
  currentStreak: number;
  nextDayNumber: number;
  canClaim: boolean;
  remainingCooldownMs: number;
  nextReward: DailyStreakRewardDef;
} {
  const rawStreak = Math.max(0, Math.min(7, Number(player.dailyStreakCount ?? 0) || 0));
  const lastClaim = Number(player.lastDailyClaimAt ?? 0) || 0;
  const elapsed = lastClaim > 0 ? Math.max(0, nowMs - lastClaim) : Number.POSITIVE_INFINITY;

  const canClaim = lastClaim === 0 || elapsed >= DAILY_CLAIM_COOLDOWN_MS;
  const remainingCooldownMs = canClaim ? 0 : Math.max(0, DAILY_CLAIM_COOLDOWN_MS - elapsed);

  // If more than 48h passed since last claim, streak resets to Day 1 on next claim; after Day 7 it cycles back to Day 1
  const streakBroken = lastClaim > 0 && elapsed > DAILY_STREAK_EXPIRY_MS;
  const effectiveStreak = streakBroken ? 0 : rawStreak;
  const nextDayNumber = (effectiveStreak % 7) + 1;
  const nextReward =
    DAILY_STREAK_REWARDS.find((r) => r.day === nextDayNumber) ?? DAILY_STREAK_REWARDS[0];

  return {
    currentStreak: effectiveStreak,
    nextDayNumber,
    canClaim,
    remainingCooldownMs,
    nextReward,
  };
}

export function claimDailyStreakReward(
  player: PlayerState,
  nowMs: number = Date.now()
): {
  ok: boolean;
  message: string;
  player: PlayerState;
  reward?: DailyStreakRewardDef;
} {
  const status = getDailyStreakStatus(player, nowMs);
  if (!status.canClaim) {
    const hrs = Math.ceil(status.remainingCooldownMs / (60 * 60 * 1000));
    return {
      ok: false,
      message: `Daily Check-In already claimed! Next reward available in ~${hrs}h.`,
      player,
    };
  }

  const reward = status.nextReward;
  const nextPlayer: PlayerState = {
    ...player,
    credits: player.credits + reward.credits,
    duckets: player.duckets + reward.duckets,
    dailyStreakCount: reward.day,
    lastDailyClaimAt: nowMs,
  };

  const rewardText =
    reward.duckets > 0
      ? `+${reward.credits} Taler & +${reward.duckets} Duckets`
      : `+${reward.credits} Taler`;

  return {
    ok: true,
    message: `Day ${reward.day} Check-In Claimed! You received ${rewardText}!`,
    player: nextPlayer,
    reward,
  };
}

export interface DailyQuestDef {
  id: DailyQuestId;
  title: string;
  description: string;
  rewardCredits: number;
  targetCount: number;
}

export const DAILY_QUEST_REWARD_CREDITS = 35;

export const DAILY_QUEST_DEFS: DailyQuestDef[] = [
  {
    id: 'lido_dive',
    title: 'Dive at the Lido Pool',
    description: 'Jump off the high diving board at the Lido Deck pool',
    rewardCredits: DAILY_QUEST_REWARD_CREDITS,
    targetCount: 1,
  },
  {
    id: 'hotel_explorer',
    title: 'Hotel Explorer',
    description: 'Visit 3 different rooms inside PIXL Hotel',
    rewardCredits: DAILY_QUEST_REWARD_CREDITS,
    targetCount: 3,
  },
  {
    id: 'friendly_pixl',
    title: 'Friendly PIXL',
    description: 'Give Respect to a player or post a Guestbook / Minimail message',
    rewardCredits: DAILY_QUEST_REWARD_CREDITS,
    targetCount: 1,
  },
];

export function getTodayDateKey(nowMs: number = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function getNormalizedDailyQuests(
  player: Pick<PlayerState, 'dailyQuests' | 'currentRoomId'>,
  dateKey: string = getTodayDateKey()
): DailyQuestProgress {
  const existing = player.dailyQuests;
  if (existing && existing.dateKey === dateKey) {
    return {
      dateKey,
      lidoDived: Boolean(existing.lidoDived),
      visitedRoomIds: Array.isArray(existing.visitedRoomIds)
        ? Array.from(new Set(existing.visitedRoomIds))
        : [],
      friendlyActionDone: Boolean(existing.friendlyActionDone),
      claimedQuestIds: Array.isArray(existing.claimedQuestIds)
        ? Array.from(new Set(existing.claimedQuestIds))
        : [],
    };
  }
  return {
    dateKey,
    lidoDived: false,
    visitedRoomIds: player.currentRoomId ? [player.currentRoomId] : [],
    friendlyActionDone: false,
    claimedQuestIds: [],
  };
}

export function getDailyQuestStepCount(
  progress: DailyQuestProgress,
  questId: DailyQuestId
): number {
  if (questId === 'lido_dive') {
    return progress.lidoDived ? 1 : 0;
  }
  if (questId === 'hotel_explorer') {
    return Math.min(3, (progress.visitedRoomIds ?? []).length);
  }
  if (questId === 'friendly_pixl') {
    return progress.friendlyActionDone ? 1 : 0;
  }
  return 0;
}

export function isDailyQuestCompleted(
  progress: DailyQuestProgress,
  questId: DailyQuestId
): boolean {
  const def = DAILY_QUEST_DEFS.find((q) => q.id === questId);
  if (!def) return false;
  return getDailyQuestStepCount(progress, questId) >= def.targetCount;
}

export type DailyQuestTriggerEvent =
  | { type: 'lido_dive' }
  | { type: 'visit_room'; roomId: string }
  | { type: 'friendly_action' };

export function recordDailyQuestEvent(
  player: PlayerState,
  event: DailyQuestTriggerEvent,
  dateKey: string = getTodayDateKey()
): PlayerState {
  const cur = getNormalizedDailyQuests(player, dateKey);
  let changed = player.dailyQuests?.dateKey !== dateKey;
  let nextProgress: DailyQuestProgress = { ...cur };

  if (event.type === 'lido_dive' && !cur.lidoDived) {
    nextProgress = { ...nextProgress, lidoDived: true };
    changed = true;
  } else if (event.type === 'visit_room') {
    const cleanRoom = event.roomId.trim();
    const list = cur.visitedRoomIds ?? [];
    if (cleanRoom && !list.includes(cleanRoom)) {
      nextProgress = { ...nextProgress, visitedRoomIds: [...list, cleanRoom] };
      changed = true;
    }
  } else if (event.type === 'friendly_action' && !cur.friendlyActionDone) {
    nextProgress = { ...nextProgress, friendlyActionDone: true };
    changed = true;
  }

  if (!changed) return player;
  return {
    ...player,
    dailyQuests: nextProgress,
  };
}

export function claimDailyQuestReward(
  player: PlayerState,
  questId: DailyQuestId,
  dateKey: string = getTodayDateKey()
): {
  ok: boolean;
  message: string;
  player: PlayerState;
  rewardCredits: number;
} {
  const def = DAILY_QUEST_DEFS.find((q) => q.id === questId);
  if (!def) {
    return { ok: false, message: 'Unknown daily quest.', player, rewardCredits: 0 };
  }
  const cur = getNormalizedDailyQuests(player, dateKey);
  const claimed = cur.claimedQuestIds ?? [];
  if (claimed.includes(questId)) {
    return {
      ok: false,
      message: `Quest "${def.title}" was already claimed today!`,
      player,
      rewardCredits: 0,
    };
  }
  if (!isDailyQuestCompleted(cur, questId)) {
    return {
      ok: false,
      message: `Complete "${def.title}" first to claim +${def.rewardCredits}c!`,
      player,
      rewardCredits: 0,
    };
  }

  const nextProgress: DailyQuestProgress = {
    ...cur,
    claimedQuestIds: [...claimed, questId],
  };
  const nextPlayer: PlayerState = {
    ...player,
    credits: player.credits + def.rewardCredits,
    dailyQuests: nextProgress,
  };
  return {
    ok: true,
    message: `Quest Complete! Claimed +${def.rewardCredits} Taler for "${def.title}"!`,
    player: nextPlayer,
    rewardCredits: def.rewardCredits,
  };
}

export function redeemCreditFurniInRoom(
  player: PlayerState,
  placedFurni: PlacedFurni[],
  uid: string
): {
  ok: boolean;
  message: string;
  player: PlayerState;
  placedFurni: PlacedFurni[];
  redeemedItem?: PlacedFurni;
  creditsAwarded: number;
} {
  const target = placedFurni.find((f) => f.uid === uid);
  if (!target) {
    return {
      ok: false,
      message: 'Credit Furni not found in room.',
      player,
      placedFurni,
      creditsAwarded: 0,
    };
  }
  const def = findFurniDef(target.furniId);
  const redeemValue = Number(def?.redeemCredits ?? 0);
  if (!def || redeemValue <= 0) {
    return {
      ok: false,
      message: 'This furniture item is not a redeemable Credit Exchange item.',
      player,
      placedFurni,
      creditsAwarded: 0,
    };
  }

  const nextPlaced = placedFurni.filter((f) => f.uid !== uid);
  const nextPlayer: PlayerState = {
    ...player,
    credits: player.credits + redeemValue,
  };

  return {
    ok: true,
    message: `Redeemed ${def.name} for +${redeemValue} Taler!`,
    player: nextPlayer,
    placedFurni: nextPlaced,
    redeemedItem: target,
    creditsAwarded: redeemValue,
  };
}

/**
 * Adjusts a placed furniture item's elevation (`z` height) by `deltaZ` (e.g. +0.5 or -0.5, clamped 0..4)
 * for classic 2008 furniture stacking (`+ Height` / `- Height`).
 */
export function adjustFurniHeightInRoom(
  placedFurni: PlacedFurni[],
  uid: string,
  deltaZ: number
): {
  ok: boolean;
  placedFurni: PlacedFurni[];
  updatedItem?: PlacedFurni;
  newZ: number;
} {
  const target = placedFurni.find((f) => f.uid === uid);
  if (!target) {
    return { ok: false, placedFurni, newZ: 0 };
  }
  const currentZ = Number(target.z ?? 0) || 0;
  const newZ = Math.round(Math.max(0, Math.min(4, currentZ + deltaZ)) * 100) / 100;
  const updatedItem: PlacedFurni = { ...target, z: newZ };
  return {
    ok: true,
    placedFurni: placedFurni.map((f) => (f.uid === uid ? updatedItem : f)),
    updatedItem,
    newZ,
  };
}

export function isRollerFurniId(furniId: string): boolean {
  return furniId === 'roller' || furniId === 'roller_red' || furniId === 'roller_blue';
}

export function getRollerTargetTile(x: number, y: number, dir: Direction): { x: number; y: number } {
  if (dir === 0) return { x: x + 1, y };
  if (dir === 1) return { x, y: y + 1 };
  if (dir === 2) return { x: x - 1, y };
  return { x, y: y - 1 };
}

/**
 * Classic 2008 Roller tick: smoothly slides any avatar or stacked furniture item standing on a roller
 * 1 tile forward in the roller's arrow direction if the target tile is inside the room layout.
 */
export function tickRoomRollers(
  room: RoomDef,
  placedFurni: PlacedFurni[],
  avatarPos?: { x: number; y: number }
): {
  placedFurni: PlacedFurni[];
  movedFurni: PlacedFurni[];
  nextAvatarPos?: { x: number; y: number };
  avatarMoved: boolean;
} {
  const rollers = placedFurni.filter((f) => isRollerFurniId(f.furniId));
  if (rollers.length === 0) {
    return { placedFurni, movedFurni: [], nextAvatarPos: avatarPos, avatarMoved: false };
  }

  const isTileValid = (tx: number, ty: number) => {
    if (ty < 0 || ty >= room.layout.length) return false;
    const row = room.layout[ty];
    if (!row || tx < 0 || tx >= row.length) return false;
    return row[tx] !== 'x';
  };

  let nextAvatarPos = avatarPos ? { ...avatarPos } : undefined;
  let avatarMoved = false;

  const movedMap = new Map<string, PlacedFurni>();

  for (const roller of rollers) {
    const dest = getRollerTargetTile(roller.x, roller.y, roller.dir);
    if (!isTileValid(dest.x, dest.y)) continue;

    // Slide avatar if standing on this roller
    if (
      nextAvatarPos &&
      !avatarMoved &&
      Math.round(nextAvatarPos.x) === roller.x &&
      Math.round(nextAvatarPos.y) === roller.y
    ) {
      nextAvatarPos = { x: dest.x, y: dest.y };
      avatarMoved = true;
    }

    // Slide any non-roller furniture stacked on this roller tile
    for (const item of placedFurni) {
      if (item.uid === roller.uid || isRollerFurniId(item.furniId) || movedMap.has(item.uid)) continue;
      if (item.x === roller.x && item.y === roller.y) {
        const destHasRoller = rollers.some((r) => r.x === dest.x && r.y === dest.y);
        const nextZ = destHasRoller ? Math.max(0.15, item.z ?? 0.15) : Math.max(0, (item.z ?? 0.15) - 0.15);
        movedMap.set(item.uid, {
          ...item,
          x: dest.x,
          y: dest.y,
          z: Math.round(nextZ * 100) / 100,
        });
      }
    }
  }

  if (movedMap.size === 0 && !avatarMoved) {
    return { placedFurni, movedFurni: [], nextAvatarPos, avatarMoved: false };
  }

  const nextPlaced = placedFurni.map((f) => movedMap.get(f.uid) ?? f);
  return {
    placedFurni: nextPlaced,
    movedFurni: Array.from(movedMap.values()),
    nextAvatarPos,
    avatarMoved,
  };
}


