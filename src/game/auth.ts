import { getSeedAccountsDB, nextAccountId } from './accountsDb';
import { DEFAULT_LOOK } from './data';
import type { LookConfig, PlayerState, UserAccount } from './types';

export function getInitialAccounts(): UserAccount[] {
  return getSeedAccountsDB();
}

export interface AuthResult {
  ok: boolean;
  banned?: boolean;
  message: string;
  account?: UserAccount;
  accounts?: UserAccount[];
}

export function authenticateUser(
  accounts: UserAccount[],
  rawUsername: string,
  rawPassword: string
): AuthResult {
  const username = rawUsername.trim();
  if (!username || !rawPassword) {
    return { ok: false, message: 'Please enter both your PIXL name and password.' };
  }

  const found = accounts.find((a) => a.username.toLowerCase() === username.toLowerCase());
  const seedMatch = getSeedAccountsDB().find(
    (s) => s.username.toLowerCase() === username.toLowerCase()
  );
  const target = found ?? seedMatch;
  const passwordMatches =
    Boolean(target) &&
    (target!.password === rawPassword || (Boolean(seedMatch) && seedMatch!.password === rawPassword));
  if (!target || !passwordMatches) {
    return { ok: false, message: 'Invalid PIXL name or password. Please check your credentials.' };
  }

  if (target.banned) {
    return {
      ok: false,
      banned: true,
      message: `ACCESS DENIED — Your PIXL Hotel account "${target.username}" is banned from the Hotel. Reason: ${
        target.banReason || 'Violation of the PIXL Way.'
      }`,
    };
  }

  const updatedAccount: UserAccount = {
    ...target,
    online: true,
    lastSeen: 'Online now',
  };

  const nextAccounts = found
    ? accounts.map((a) => (a.id === found.id ? updatedAccount : a))
    : [updatedAccount, ...accounts];

  return {
    ok: true,
    message:
      target.rank >= 4
        ? `Welcome back, ${target.rank === 5 ? 'Hotel Manager' : 'Moderator'} ${target.username}!`
        : `Welcome back, ${target.username}!`,
    account: updatedAccount,
    accounts: nextAccounts,
  };
}

export function registerUser(
  accounts: UserAccount[],
  rawUsername: string,
  rawPassword: string,
  confirmPassword: string,
  motto?: string,
  customLook?: LookConfig
): AuthResult {
  const username = rawUsername.trim();

  if (username.length < 3 || username.length > 18) {
    return { ok: false, message: 'PIXL name must be between 3 and 18 characters.' };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    return { ok: false, message: 'PIXL name may only use letters, numbers, underscores, or hyphens.' };
  }
  if (rawPassword.length < 4) {
    return { ok: false, message: 'Password must be at least 4 characters long.' };
  }
  if (rawPassword !== confirmPassword) {
    return { ok: false, message: 'Passwords do not match.' };
  }
  if (accounts.some((a) => a.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, message: `The name "${username}" is already taken.` };
  }

  const lookToUse = customLook ? { ...customLook } : { ...DEFAULT_LOOK };

  const newPlayer: PlayerState = {
    username,
    rank: 1,
    role: 'player',
    motto: (motto ?? '').trim().slice(0, 64) || 'New guest at PIXL Hotel!',
    credits: 250,
    duckets: 150,
    hcDays: 3,
    look: lookToUse,
    inventory: [
      { furniId: 'hc_sofa', quantity: 1 },
      { furniId: 'palm_tree', quantity: 1 },
    ],
    redeemedVouchers: [],
    unlockedBadges: ['badge_checkin', 'badge_new', 'badge_hc'],
    equippedBadgeId: 'badge_checkin',
    equippedBadges: ['badge_checkin', 'badge_new', 'badge_hc'],
    friendIds: ['npc-marco', 'npc-pixie'],
    currentRoomId: 'welcome_lounge',
    pets: [],
    pendingEngravings: {},
  };

  const nextDisplay = nextAccountId(accounts);
  const newAccount: UserAccount = {
    id: nextDisplay,
    displayId: nextDisplay,
    username,
    password: rawPassword,
    rank: 1,
    role: 'player',
    banned: false,
    online: true,
    createdAt: new Date().toISOString().slice(0, 10),
    lastSeen: 'Online now',
    playerState: newPlayer,
  };

  return {
    ok: true,
    message: `Account "${username}" (${newAccount.id}) created! Welcome to PIXL Hotel.`,
    account: newAccount,
    accounts: [...accounts, newAccount],
  };
}

export function syncBadgesWithPlayer(player: PlayerState, extraBadgeId?: string): PlayerState {
  const mapLegacyClubId = (id: string): string => {
    const upper = id.trim().toUpperCase();
    if (upper === 'HC' || upper === 'HC1' || upper === 'PC' || upper === 'PC1') return 'badge_hc';
    if (upper === 'HC2' || upper === 'PC2') return 'PC2';
    return id;
  };

  const badges = new Set(player.unlockedBadges.map(mapLegacyClubId));
  badges.add('badge_checkin');

  if (player.hcDays > 0) badges.add('badge_hc');
  if (player.hcDays >= 30) badges.add('PC2');
  if (player.rank >= 2) badges.add('badge_vip');
  if (player.rank === 3) badges.add('badge_evt');
  if (player.rank >= 3) badges.add('STAFF');
  if (player.rank >= 4) badges.add('badge_mod');
  if (player.rank === 5 || player.role === 'admin') badges.add('badge_admin');
  if (player.redeemedVouchers.length > 0) badges.add('badge_voucher');
  if (
    player.inventory.some(
      (i) => (i.furniId === 'fire_dragon' || i.furniId === 'jade_dragon' || i.furniId === 'silver_dragon') && i.quantity > 0
    )
  ) {
    badges.add('badge_dragon');
  }
  if (
    player.inventory.some((i) => (i.furniId === 'throne' || i.furniId === 'ice_throne') && i.quantity > 0)
  ) {
    badges.add('badge_throne');
  }
  if (extraBadgeId) badges.add(mapLegacyClubId(extraBadgeId));

  const nextList = Array.from(badges);
  const normalizedEquippedId = player.equippedBadgeId ? mapLegacyClubId(player.equippedBadgeId) : '';
  const hasExplicitEquippedArray = Array.isArray(player.equippedBadges);
  const currentEquipped = hasExplicitEquippedArray
    ? player.equippedBadges!
        .map(mapLegacyClubId)
        .filter((id) => Boolean(id) && nextList.includes(id))
        .slice(0, 5)
    : normalizedEquippedId && nextList.includes(normalizedEquippedId)
    ? [normalizedEquippedId]
    : [nextList[0] ?? 'badge_checkin'];

  const primaryEquipped = currentEquipped[0] ?? '';

  const sameUnlocked =
    nextList.length === player.unlockedBadges.length &&
    nextList.every((b) => player.unlockedBadges.includes(b));
  const sameEquipped =
    Array.isArray(player.equippedBadges) &&
    currentEquipped.length === player.equippedBadges.length &&
    currentEquipped.every((b, idx) => player.equippedBadges![idx] === b) &&
    player.equippedBadgeId === primaryEquipped;

  if (sameUnlocked && sameEquipped) {
    return player;
  }

  return {
    ...player,
    unlockedBadges: nextList,
    equippedBadgeId: primaryEquipped,
    equippedBadges: currentEquipped,
  };
}
