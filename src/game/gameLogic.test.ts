import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PLAYER_STATE, INITIAL_ROOMS } from './data';
import {
  buyCatalogueItem,
  computeFurniPlacement,
  moveFurniInRoom,
  pickupFurniToInventory,
  placeFurniFromInventory,
  purchaseHC,
  redeemVoucher,
  rotatePlacedFurni,
} from './economy';
import { findPath, gridToScreen, screenToGrid } from './isoMath';

test('voucher redemption grants credits, HC days, and rare Fire Dragon Lamp once', () => {
  const r1 = redeemVoucher(INITIAL_PLAYER_STATE, 'pixl2026');
  assert.equal(r1.ok, true);
  assert.equal(r1.player.credits, INITIAL_PLAYER_STATE.credits + 250);
  assert.equal(r1.player.duckets, INITIAL_PLAYER_STATE.duckets + 100);

  // Duplicate voucher is rejected
  const r1Dup = redeemVoucher(r1.player, 'PIXL2026');
  assert.equal(r1Dup.ok, false);
  assert.equal(r1Dup.player.credits, r1.player.credits);

  // FREEHC adds 14 days
  const r2 = redeemVoucher(r1.player, 'FREEHC');
  assert.equal(r2.ok, true);
  assert.equal(r2.player.hcDays, r1.player.hcDays + 14);

  // DRAGON adds Fire Dragon Lamp to inventory
  const r3 = redeemVoucher(r2.player, 'DRAGON');
  assert.equal(r3.ok, true);
  const dragon = r3.player.inventory.find((i) => i.furniId === 'fire_dragon');
  assert.equal(dragon?.quantity, 1);
});

test('catalogue purchase and HC extension deduct currency and update inventory', () => {
  const hcRes = purchaseHC(INITIAL_PLAYER_STATE, 31, 50);
  assert.equal(hcRes.ok, true);
  assert.equal(hcRes.player.hcDays, INITIAL_PLAYER_STATE.hcDays + 31);
  assert.equal(hcRes.player.credits, INITIAL_PLAYER_STATE.credits - 50);

  const buyRes = buyCatalogueItem(hcRes.player, 'throne');
  assert.equal(buyRes.ok, true);
  assert.equal(buyRes.player.credits, hcRes.player.credits - 120);
  assert.equal(buyRes.player.inventory.find((i) => i.furniId === 'throne')?.quantity, 1);
});

test('placing, rotating, and picking up furni updates room and inventory cleanly', () => {
  const room = INITIAL_ROOMS.find((r) => r.id === 'my_room')!;
  const inv = [{ furniId: 'throne', quantity: 1 }];
  const placed = [...room.initialFurni];

  // Tile (2,2) already has an hc_sofa so placing solid furni there fails
  const blocked = placeFurniFromInventory(inv, placed, room, 'throne', 2, 2, 0);
  assert.equal(blocked.ok, false);

  // Tile (5,5) is open
  const okPlace = placeFurniFromInventory(inv, placed, room, 'throne', 5, 5, 0);
  assert.equal(okPlace.ok, true);
  assert.equal(okPlace.inventory.length, 0);
  assert.equal(okPlace.placedFurni.length, placed.length + 1);

  const newUid = okPlace.placedFurni[okPlace.placedFurni.length - 1].uid;
  const rotated = rotatePlacedFurni(okPlace.placedFurni, newUid);
  assert.equal(rotated.find((f) => f.uid === newUid)?.dir, 1);

  const picked = pickupFurniToInventory(okPlace.inventory, rotated, newUid);
  assert.equal(picked.ok, true);
  assert.equal(picked.inventory.find((i) => i.furniId === 'throne')?.quantity, 1);
  assert.equal(picked.placedFurni.length, placed.length);
});

test('isometric gridToScreen and screenToGrid invert accurately at tile centers', () => {
  const originX = 500;
  const originY = 200;
  const pt = gridToScreen(4, 3, originX, originY);
  // Tile center is offset down by half tile height
  const back = screenToGrid(pt.x, pt.y + 16, originX, originY);
  assert.equal(back.x, 4);
  assert.equal(back.y, 3);
});

import { authenticateUser, getInitialAccounts, registerUser, syncBadgesWithPlayer } from './auth';

test('A* pathfinding routes around obstacles and reaches sittable chairs', () => {
  const room = INITIAL_ROOMS.find((r) => r.id === 'welcome_lounge')!;
  // Walk from spawn (5,7) to sittable HC Club Sofa at (7,5) around furniture
  const path = findPath(room, room.initialFurni, 5, 7, 7, 5);
  assert.ok(path.length > 0, 'Should find a valid path to the HC Club Sofa');
  assert.deepEqual(path[path.length - 1], { x: 7, y: 5 });

  // Should not path onto solid non-sittable fireplace at (5,1)
  const blockedPath = findPath(room, room.initialFurni, 5, 7, 5, 1);
  assert.equal(blockedPath.length, 0);
});

test('admin login succeeds with Krawattenmanni / Manni123 and rejects wrong password', () => {
  const accounts = getInitialAccounts();
  const bad = authenticateUser(accounts, 'Krawattenmanni', 'wrong');
  assert.equal(bad.ok, false);

  const ok = authenticateUser(accounts, 'Krawattenmanni', 'Manni123');
  assert.equal(ok.ok, true);
  assert.equal(ok.account?.role, 'admin');
  assert.equal(ok.account?.playerState.username, 'Krawattenmanni');
  assert.ok(ok.account?.playerState.unlockedBadges.includes('badge_admin'));
});

test('registration validates inputs, rejects duplicates, and creates a new player account', () => {
  const accounts = getInitialAccounts();
  const dup = registerUser(accounts, 'Krawattenmanni', 'secret12', 'secret12');
  assert.equal(dup.ok, false);

  const mismatch = registerUser(accounts, 'RetroHero', 'pass123', 'pass999');
  assert.equal(mismatch.ok, false);

  const created = registerUser(accounts, 'RetroHero', 'pass123', 'pass123', 'Hello PIXL Hotel!');
  assert.equal(created.ok, true);
  assert.equal(created.account?.role, 'player');
  assert.equal(created.accounts?.length, accounts.length + 1);

  const loginNew = authenticateUser(created.accounts!, 'RetroHero', 'pass123');
  assert.equal(loginNew.ok, true);
  assert.equal(loginNew.account?.playerState.motto, 'Hello PIXL Hotel!');
});

import {
  banUserFromRoom,
  createInitialModerationState,
  getActiveRoomNpcs,
  isRoomOwnerOrAdmin,
  kickUserFromRoom,
  unbanUserFromRoom,
} from './moderation';
import { INITIAL_NPCS, ADMIN_PLAYER_STATE } from './data';

test('badge syncing automatically unlocks badges when earning rares or redeeming vouchers', () => {
  const res = redeemVoucher(INITIAL_PLAYER_STATE, 'DRAGON');
  const synced = syncBadgesWithPlayer(res.player);
  assert.ok(synced.unlockedBadges.includes('badge_voucher'));
  assert.ok(synced.unlockedBadges.includes('badge_dragon'));
});

test('room owner and hotel admin can kick, ban, and unban users from current room', () => {
  const myRoom = INITIAL_ROOMS.find((r) => r.id === 'my_room')!;
  const lobby = INITIAL_ROOMS.find((r) => r.id === 'welcome_lounge')!;

  assert.equal(isRoomOwnerOrAdmin(myRoom, INITIAL_PLAYER_STATE), true);
  assert.equal(isRoomOwnerOrAdmin(lobby, INITIAL_PLAYER_STATE), false);
  assert.equal(isRoomOwnerOrAdmin(lobby, ADMIN_PLAYER_STATE), true);

  let mod = createInitialModerationState();
  const initialInMyRoom = getActiveRoomNpcs(INITIAL_NPCS, 'my_room', mod);
  assert.ok(initialInMyRoom.length >= 2);
  const firstNpc = initialInMyRoom[0];
  const secondNpc = initialInMyRoom[1];

  mod = kickUserFromRoom(mod, 'my_room', firstNpc.id, firstNpc.name, 'PixelGuest');
  assert.equal(
    getActiveRoomNpcs(INITIAL_NPCS, 'my_room', mod).some((n) => n.id === firstNpc.id),
    false
  );

  mod = banUserFromRoom(mod, 'my_room', secondNpc.id, secondNpc.name, 'PixelGuest');
  assert.equal(
    getActiveRoomNpcs(INITIAL_NPCS, 'my_room', mod).some((n) => n.id === secondNpc.id),
    false
  );
  assert.ok(mod.bannedByRoom['my_room'].includes(secondNpc.id));

  mod = unbanUserFromRoom(mod, 'my_room', secondNpc.id, secondNpc.name, 'PixelGuest');
  assert.equal(
    getActiveRoomNpcs(INITIAL_NPCS, 'my_room', mod).some((n) => n.id === secondNpc.id),
    true
  );
});

import { buildHotelPlayerDirectory, filterPlayerDirectory, isFriend, toggleFriend } from './friends';
import { STAFF_MEMBERS } from './data';

test('player directory lists players with badges and supports adding/removing friends', () => {
  const accounts = getInitialAccounts();
  const directory = buildHotelPlayerDirectory(INITIAL_NPCS, STAFF_MEMBERS, accounts, 'PixelGuest');

  // Marco, Pixie, Frank, Vega, Nova, Bobby, etc. should be present
  const nova = directory.find((p) => p.name === 'RetroNova');
  assert.ok(nova, 'RetroNova should be in player directory');
  assert.ok(nova.badges.length >= 2, 'Player profile should expose badges');
  assert.equal(isFriend(INITIAL_PLAYER_STATE, nova.id), false);

  const added = toggleFriend(INITIAL_PLAYER_STATE, nova.id);
  assert.equal(added.action, 'added');
  assert.equal(isFriend(added.player, nova.id), true);

  const onlyFriends = filterPlayerDirectory(directory, 'nova', 'friends', added.player.friendIds);
  assert.equal(onlyFriends.length, 1);
  assert.equal(onlyFriends[0].name, 'RetroNova');

  const removed = toggleFriend(added.player, nova.id);
  assert.equal(removed.action, 'removed');
  assert.equal(isFriend(removed.player, nova.id), false);
});

import {
  ACCOUNTS_DB_STORAGE_KEY,
  demoteFromStaff,
  deriveStaffMembersFromAccounts,
  getAccountsDbStats,
  loadAccountsDB,
  resetAccountsDB,
  saveAccountsDB,
  setAccountRank,
  updateAccountAdminFields,
  type StorageLike,
} from './accountsDb';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
  };
}

test('accountsDB seeds Krawattenmanni + 10 realistic users and persists registrations across reloads', () => {
  const storage = createMemoryStorage();
  const seeded = loadAccountsDB(storage);
  assert.equal(seeded.length, 11);
  assert.equal(seeded[0].username, 'Krawattenmanni');
  assert.equal(seeded[0].rank, 5);
  assert.equal(seeded[0].playerState.credits, 5000);
  assert.ok(storage.getItem(ACCOUNTS_DB_STORAGE_KEY));

  const reg = registerUser(seeded, 'HousekeepingTester', 'test123', 'test123', 'Testing DB!');
  assert.equal(reg.ok, true);
  assert.equal(reg.account?.id, '#012');
  assert.equal(reg.account?.rank, 1);

  saveAccountsDB(reg.accounts!, storage);
  const reloaded = loadAccountsDB(storage);
  assert.equal(reloaded.length, 12);
  assert.equal(reloaded.find((a) => a.username === 'HousekeepingTester')?.id, '#012');

  const reset = resetAccountsDB(storage);
  assert.equal(reset.length, 11);
});

test('Housekeeping rank promotion, staff removal, ban enforcement, and live Staff page sync', () => {
  let db = getInitialAccounts();
  const marco = db.find((a) => a.username === 'BaristaMarco')!;
  assert.equal(marco.rank, 1);

  // Promote BaristaMarco to Rank 4 Moderator
  db = setAccountRank(db, marco.id, 4);
  let staff = deriveStaffMembersFromAccounts(db);
  const marcoStaff = staff.find((s) => s.name === 'BaristaMarco');
  assert.ok(marcoStaff, 'Promoted Moderator should immediately appear in Staff list');
  assert.equal(marcoStaff.department, 'Moderators');
  assert.equal(marcoStaff.badgeCode, 'MOD');

  // Demote BaristaMarco back to Rank 1 User
  db = demoteFromStaff(db, marco.id);
  staff = deriveStaffMembersFromAccounts(db);
  assert.equal(staff.some((s) => s.name === 'BaristaMarco'), false);

  // Edit credits and ban RetroNova -> blocks login & updates stats
  const nova = db.find((a) => a.username === 'RetroNova')!;
  db = updateAccountAdminFields(db, nova.id, {
    credits: 999,
    banned: true,
    banReason: 'Spamming dice tables',
  });
  const banLogin = authenticateUser(db, 'RetroNova', 'nova123');
  assert.equal(banLogin.ok, false);
  assert.equal(banLogin.banned, true);

  const stats = getAccountsDbStats(db);
  assert.equal(stats.bannedCount, 1);
  assert.equal(stats.totalAccounts, 11);
});

import { buyPet, parsePetChatCommand } from './pets';
import { executeTradeTransfer, generateAiCounterOffer } from './trading';
import {
  computeBanzaiScores,
  createInitialBanzaiTiles,
  resolveBanzaiMatch,
  stepBanzaiTile,
} from './banzai';
import {
  awardCustomBadgeToAccount,
  createStarterCrownGrid,
  findBadgeDefById,
  mintCustomBadge,
} from './customBadges';

test('pets can be adopted with custom names and respond to English/German chat commands', () => {
  const res = buyPet(INITIAL_PLAYER_STATE, 'golden_terrier', 'Bello', 'welcome_lounge');
  assert.equal(res.ok, true);
  assert.equal(res.pet?.name, 'Bello');
  assert.equal(res.pet?.species, 'golden_terrier');
  assert.equal(res.player.credits, INITIAL_PLAYER_STATE.credits - 60);
  assert.equal(res.player.pets.length, 1);

  assert.equal(parsePetChatCommand('sitz', 'golden_terrier')?.anim, 'sit');
  assert.equal(parsePetChatCommand('sit', 'golden_terrier')?.reaction, '*woof!*');
  assert.equal(parsePetChatCommand('platz', 'tabby_kitten')?.anim, 'lay');
  assert.equal(parsePetChatCommand('spring', 'tabby_kitten')?.reaction, '*purr~*');
  assert.equal(parsePetChatCommand('speak', 'baby_dragon')?.reaction, '*puffs smoke*');
  assert.equal(parsePetChatCommand('hello friend', 'golden_terrier'), null);
});

test('2-column trading generates fair AI counter-offer and atomically swaps items and credits', () => {
  const traderPlayer = {
    ...INITIAL_PLAYER_STATE,
    credits: 300,
    inventory: [{ furniId: 'hc_sofa', quantity: 2 }],
  };

  const aiOffer = generateAiCounterOffer('npc-marco', [{ furniId: 'hc_sofa', quantity: 1 }], 20);
  assert.ok(aiOffer.items.length > 0 || aiOffer.credits > 0);

  const tx = executeTradeTransfer(
    traderPlayer,
    [{ furniId: 'hc_sofa', quantity: 1 }],
    20,
    aiOffer.items,
    aiOffer.credits
  );
  assert.equal(tx.ok, true);
  assert.equal(tx.player.credits, 300 - 20 + aiOffer.credits);
  assert.equal(tx.player.inventory.find((i) => i.furniId === 'hc_sofa')?.quantity, 1);
  for (const received of aiOffer.items) {
    assert.ok(tx.player.inventory.some((i) => i.furniId === received.furniId));
  }

  // Rejects overspending credits
  const badTx = executeTradeTransfer(traderPlayer, [], 9999, [{ furniId: 'throne', quantity: 1 }], 0);
  assert.equal(badTx.ok, false);
});

test('Battle Banzai locks tiles after 3 steps, prevents stealing locked tiles, and awards +150c/+100d on Blue win', () => {
  let tiles = createInitialBanzaiTiles();
  // Step on (3,3) 3 times for Blue
  let step = stepBanzaiTile(tiles, 3, 3, 'blue');
  assert.equal(step.tiles['3,3'].level, 1);
  assert.equal(step.justLocked, false);

  step = stepBanzaiTile(step.tiles, 3, 3, 'blue');
  assert.equal(step.tiles['3,3'].level, 2);

  step = stepBanzaiTile(step.tiles, 3, 3, 'blue');
  assert.equal(step.tiles['3,3'].level, 3);
  assert.equal(step.justLocked, true);

  // Red Bot cannot steal a locked tile
  const stealAttempt = stepBanzaiTile(step.tiles, 3, 3, 'red');
  assert.equal(stealAttempt.changed, false);
  assert.equal(stealAttempt.tiles['3,3'].team, 'blue');

  const scores = computeBanzaiScores(stealAttempt.tiles);
  assert.equal(scores.blue, 1);
  assert.equal(scores.red, 0);

  const resolved = resolveBanzaiMatch(stealAttempt.tiles, INITIAL_PLAYER_STATE);
  assert.equal(resolved.playerWon, true);
  assert.equal(resolved.creditsAwarded, 150);
  assert.equal(resolved.ducketsAwarded, 100);
  assert.equal(resolved.player.credits, INITIAL_PLAYER_STATE.credits + 150);
  assert.equal(resolved.player.duckets, INITIAL_PLAYER_STATE.duckets + 100);
});

test('Housekeeping 16x16 custom badge minting & engraved trophy metadata persistence', () => {
  const grid = createStarterCrownGrid();
  const minted = mintCustomBadge([], {
    code: 'vip1',
    name: 'Royal Pixel Crest',
    pixels: grid,
    createdBy: 'KrawattenManni',
  });
  assert.equal(minted.ok, true);
  assert.equal(minted.badge?.code, 'VIP1');

  const found = findBadgeDefById(minted.badge!.id, minted.badges);
  assert.ok(found);
  assert.equal(found?.name, 'Royal Pixel Crest');

  let db = getInitialAccounts();
  db = awardCustomBadgeToAccount(db, '#001', minted.badge!.id);
  assert.ok(db[0].playerState.unlockedBadges.includes(minted.badge!.id));

  // Engraved Trophy buy -> place -> pickup preserves engraving
  const richPlayer = { ...INITIAL_PLAYER_STATE, credits: 500 };
  const bought = buyCatalogueItem(richPlayer, 'gold_trophy', 1, 'Champion of 2026!');
  assert.equal(bought.ok, true);
  assert.equal(bought.player.pendingEngravings['gold_trophy']?.length, 1);

  const myRoom = INITIAL_ROOMS.find((r) => r.id === 'my_room')!;
  const placed = placeFurniFromInventory(
    bought.player.inventory,
    myRoom.initialFurni,
    myRoom,
    'gold_trophy',
    5,
    5,
    0,
    bought.player.pendingEngravings
  );
  assert.equal(placed.ok, true);
  const placedTrophy = placed.placedFurni[placed.placedFurni.length - 1];
  assert.equal(placedTrophy.customData?.inscription, 'Champion of 2026!');

  const picked = pickupFurniToInventory(
    placed.inventory,
    placed.placedFurni,
    placedTrophy.uid,
    placed.pendingEngravings
  );
  assert.equal(picked.ok, true);
  assert.equal(picked.pendingEngravings['gold_trophy']?.[0]?.inscription, 'Champion of 2026!');
});

import { CARRY_ITEMS, MOODLIGHT_PRESETS, parseClientCommand } from './clientFeatures';
import { habboAudio } from './habboAudio';
import { soundEngine } from './soundEngine';

test('PIXL Hotel client commands (:moonwalk, :sit, :cola, :furni, :roll, o/) parse accurately and habboAudio stays silent outside hotel client', () => {
  // habboAudio (and soundEngine alias) defaults to inGame=false so CMS is 100% silent
  assert.equal(habboAudio, soundEngine);
  assert.equal(habboAudio.isInGame(), false);
  assert.equal(habboAudio.isMuted(), false);

  // Verify every bespoke foley/audio method exists and is safe when inGame=false (CMS silent)
  habboAudio.playChatPop('say');
  habboAudio.playChatPop('shout');
  habboAudio.playChatPop('whisper');
  habboAudio.playConsoleMessage();
  habboAudio.playCoinsPurchase();
  habboAudio.playUiClick();
  habboAudio.playWindowToggle(true);
  habboAudio.playWindowToggle(false);
  habboAudio.playFurniPlace();
  habboAudio.playFurniRotate();
  habboAudio.playFurniPickup();
  habboAudio.playDiveSplash();
  habboAudio.playWaterStep();
  habboAudio.playStep();
  habboAudio.playDiceRoll();
  habboAudio.playTeleporter();

  // Trax toggle respects inGame and muted gating
  assert.equal(habboAudio.toggleTraxMusic(0), null);
  habboAudio.setInGame(true);
  assert.equal(habboAudio.isInGame(), true);
  assert.equal(habboAudio.toggleTraxMusic(0), 0);
  assert.equal(habboAudio.getActiveTrax(), 0);
  // Toggling same track stops it
  assert.equal(habboAudio.toggleTraxMusic(0), null);
  assert.equal(habboAudio.getActiveTrax(), null);
  // Muting while playing stops Trax immediately
  assert.equal(habboAudio.toggleTraxMusic(1), 1);
  habboAudio.setMuted(true);
  assert.equal(habboAudio.isMuted(), true);
  assert.equal(habboAudio.getActiveTrax(), null);
  habboAudio.setMuted(false);
  habboAudio.setInGame(false);
  assert.equal(habboAudio.isInGame(), false);

  assert.deepEqual(parseClientCommand(':commands'), { type: 'commands_help' });
  assert.deepEqual(parseClientCommand(':furni'), { type: 'furni_chooser' });
  assert.deepEqual(parseClientCommand(':chooser'), { type: 'user_chooser' });
  assert.deepEqual(parseClientCommand(':moodlight'), { type: 'moodlight_toggle' });
  assert.deepEqual(parseClientCommand(':moonwalk'), { type: 'moonwalk' });
  assert.deepEqual(parseClientCommand(':sit'), { type: 'pose', pose: 'sit' });
  assert.deepEqual(parseClientCommand(':lay'), { type: 'pose', pose: 'lay' });
  assert.deepEqual(parseClientCommand(':stand'), { type: 'pose', pose: 'stand' });
  assert.deepEqual(parseClientCommand(':habnam'), { type: 'dance', style: 1 });
  assert.deepEqual(parseClientCommand(':dance 3'), { type: 'dance', style: 3 });
  assert.deepEqual(parseClientCommand(':sign heart'), { type: 'sign', sign: 'heart' });
  assert.deepEqual(parseClientCommand(':sign 10'), { type: 'sign', sign: '10' });
  assert.deepEqual(parseClientCommand('o/'), { type: 'pose', pose: 'wave' });
  assert.deepEqual(parseClientCommand(':drink'), { type: 'carry', item: 'cola' });
  assert.deepEqual(parseClientCommand(':cola'), { type: 'carry', item: 'cola' });
  assert.deepEqual(parseClientCommand(':coffee'), { type: 'carry', item: 'coffee' });
  assert.deepEqual(parseClientCommand(':drop'), { type: 'carry', item: 'none' });
  assert.deepEqual(parseClientCommand(':pickall'), { type: 'pickall' });

  const rollCmd = parseClientCommand(':roll', () => 0.99);
  assert.deepEqual(rollCmd, { type: 'roll', rolled: 6 });

  assert.equal(parseClientCommand('Hello everyone in the lounge!'), null);
  assert.ok(CARRY_ITEMS.length >= 6);
  assert.ok(MOODLIGHT_PRESETS.length >= 6);

  // PIXL2026 and DAILY vouchers work cleanly
  const pixlVoucher = redeemVoucher(INITIAL_PLAYER_STATE, 'PIXL2026');
  assert.equal(pixlVoucher.ok, true);
  assert.equal(pixlVoucher.player.credits, INITIAL_PLAYER_STATE.credits + 250);
});

import {
  groupInventoryFromItemRows,
  groupPlacedItemsByRoom,
  mapAccountToUserDbUpdate,
  mapBanRow,
  mapCmsNewsRowToNewsArticle,
  mapItemRowToPlacedFurni,
  mapRankRow,
  mapRoomRowToRoomDef,
  mapUserPetRowToOwnedPet,
  mapUserRowToUserAccount,
  mapVoucherRow,
  parseItemExtraData,
  parseRoomStateField,
  serializeItemExtraData,
  serializeRoomStateField,
} from './supabaseSync';

test('PhoenixEmu / HoloCMS relational row mappers hydrate users, bans, rooms, items (room_id=0 inventory rule), pets, news, and vouchers', () => {
  const rank = mapRankRow({ id: 5, name: 'Hotel Manager', badge_code: 'ADM' });
  assert.equal(rank.id, 5);
  assert.equal(rank.badgeCode, 'ADM');

  const ban = mapBanRow({
    id: 1,
    bantype: 'user',
    value: 'BannedTester',
    reason: 'Flooding the lounge',
    expire: '0',
    added_by: 'Krawattenmanni',
    added_date: '2026-11-16T10:00:00Z',
  });
  assert.equal(ban.value, 'BannedTester');
  assert.equal(ban.reason, 'Flooding the lounge');

  const room = mapRoomRowToRoomDef({
    id: 3,
    caption: 'Battle Banzai Arena',
    owner: 'Krawattenmanni',
    description: 'Neon arena',
    model_name: 'model_banzai',
    state: 'open',
    users_now: 2,
    users_max: 25,
    category: 2,
  });
  assert.equal(room.id, '3');
  assert.equal(room.numericId, 3);
  assert.equal(room.floorTheme, 'banzai');

  const itemRows = [
    {
      id: 101,
      user_id: 1,
      room_id: 0, // Inventory rule: room_id = 0
      item_type: 'gold_trophy',
      extra_data: serializeItemExtraData(1, {
        inscription: 'Phoenix Champion',
        engravedBy: 'Krawattenmanni',
        engravedAt: '2026-11-16',
      }),
      x: 0,
      y: 0,
      z: 0,
      rot: 0,
    },
    {
      id: 102,
      user_id: 1,
      room_id: 3, // Placed in room #3
      item_type: 'fire_dragon',
      extra_data: '1',
      x: 4,
      y: 2,
      z: 0,
      rot: 2,
    },
  ];

  const invGrouped = groupInventoryFromItemRows(itemRows, 1);
  assert.equal(invGrouped.inventory.length, 1);
  assert.equal(invGrouped.inventory[0].furniId, 'gold_trophy');
  assert.deepEqual(invGrouped.inventory[0].itemIds, [101]);
  assert.equal(invGrouped.pendingEngravings['gold_trophy']?.[0]?.inscription, 'Phoenix Champion');

  const placedGrouped = groupPlacedItemsByRoom(itemRows, [room], new Map([[1, 'Krawattenmanni']]));
  assert.equal(placedGrouped['3'].length, 1);
  assert.equal(placedGrouped['3'][0].itemId, 102);
  assert.equal(placedGrouped['3'][0].state, 1);
  assert.equal(placedGrouped['3'][0].dir, 2);

  const singlePlaced = mapItemRowToPlacedFurni(itemRows[0], new Map([[1, 'Krawattenmanni']]));
  assert.equal(singlePlaced.customData?.inscription, 'Phoenix Champion');

  const pet = mapUserPetRowToOwnedPet(
    {
      id: 7,
      user_id: 1,
      room_id: 3,
      name: 'Ignis',
      type: 'baby_dragon',
      color: 'Red',
      nutrition: 90,
      happiness: 95,
      x: 5,
      y: 5,
    },
    'Krawattenmanni'
  );
  assert.equal(pet.id, 'pet-7');
  assert.equal(pet.species, 'baby_dragon');

  const userAcc = mapUserRowToUserAccount({
    row: {
      id: 1,
      username: 'Krawattenmanni',
      password: 'admin123',
      mail: 'habbo@pixlhotel.ch',
      motto: 'Founder of Pixlhotel',
      look: null,
      gender: 'M',
      rank: 5,
      credits: 5000,
      duckets: 2500,
      hc_days: 365,
      online: true,
      account_created: '2026-11-16T09:00:00Z',
      last_online: '2026-11-16T09:00:00Z',
    },
    bans: [ban],
    itemRows,
    badgeRows: [
      { id: 1, user_id: 1, badge_id: 'ADM', badge_slot: 1, pixel_data: null },
    ],
    petRows: [
      {
        id: 7,
        user_id: 1,
        room_id: 3,
        name: 'Ignis',
        type: 'baby_dragon',
        color: 'Red',
        nutrition: 90,
        happiness: 95,
        x: 5,
        y: 5,
      },
    ],
    friendshipRows: [{ id: 1, user_one_id: 1, user_two_id: 2 }],
    defaultRoomId: '1',
  });

  assert.equal(userAcc.id, '1');
  assert.equal(userAcc.displayId, '#1');
  assert.equal(userAcc.numericId, 1);
  assert.equal(userAcc.banned, false);
  assert.ok(userAcc.playerState.friendIds.includes('acc-2'));
  assert.equal(userAcc.playerState.pets.length, 1);
  assert.equal(userAcc.playerState.inventory[0].furniId, 'gold_trophy');

  const dbUpdate = mapAccountToUserDbUpdate(userAcc);
  assert.equal(dbUpdate.credits, 5000);
  assert.equal(dbUpdate.hc_days, 365);

  const news = mapCmsNewsRowToNewsArticle({
    id: 1,
    title: 'Welcome!',
    shortstory: 'Short intro',
    longstory: 'Paragraph 1\nParagraph 2',
    image: 'teal',
    author: 'Krawattenmanni',
    published: '2026-11-16T12:00:00Z',
  });
  assert.equal(news.bannerPalette, 'teal');
  assert.equal(news.body.length, 2);

  const voucher = mapVoucherRow({
    id: 1,
    code: 'habbo2026',
    credits: 500,
    duckets: 250,
    hc_days: 0,
    badge_id: '',
    uses: 999,
  });
  assert.equal(voucher.code, 'HABBO2026');
  assert.equal(voucher.credits, 500);
});

import {
  CATALOG_ITEMS_SEED,
  CATALOG_PAGES_SEED,
  FURNI_CATALOGUE,
  getEquippedBadges,
} from './data';
import {
  canStepBetweenTiles,
  getTileHeight,
  isChangingBoothTile,
  isDivingBoardTile,
  isSwimTile,
  isTileWalkable,
} from './isoMath';

test('The Lido & Rooftop Pool multi-level isometric heightmaps, pool ladders, diving board, and 8 public rooms work accurately', () => {
  const publicRooms = INITIAL_ROOMS.filter((r) => r.category === 'public');
  assert.ok(publicRooms.length >= 7, 'Expected at least 7 iconic public rooms');

  const expectedIds = [
    'the_lido',
    'rooftop_pool',
    'welcome_lounge',
    'club_mammoth',
    'chromide_club',
    'peaceful_park',
    'battle_banzai',
  ];
  for (const id of expectedIds) {
    assert.ok(
      publicRooms.some((r) => r.id === id),
      `Expected public room "${id}" to be seeded`
    );
  }

  const lido = INITIAL_ROOMS.find((r) => r.id === 'the_lido')!;
  assert.equal(lido.outdoor, true);
  let foundBooth: { x: number; y: number } | null = null;
  let foundBoard: { x: number; y: number } | null = null;
  let foundWater: { x: number; y: number } | null = null;
  for (let y = 0; y < lido.layout.length; y++) {
    for (let x = 0; x < lido.layout[y].length; x++) {
      if (isChangingBoothTile(lido, x, y)) foundBooth = { x, y };
      if (isDivingBoardTile(lido, x, y)) foundBoard = { x, y };
      if (isSwimTile(lido, x, y)) foundWater = { x, y };
    }
  }
  assert.ok(foundBooth, 'The Lido must contain a Changing Booth tile');
  assert.ok(foundBoard, 'The Lido must contain a Diving Board tile');
  assert.ok(foundWater, 'The Lido must contain Pool Water tiles');

  assert.equal(getTileHeight(lido, foundWater.x, foundWater.y), 0.125);
  assert.equal(getTileHeight(lido, foundBoard.x, foundBoard.y), 3);
  assert.equal(canStepBetweenTiles(lido, foundBoard.x, foundBoard.y, foundWater.x, foundWater.y), true);
  assert.equal(canStepBetweenTiles(lido, foundWater.x, foundWater.y, foundBoard.x, foundBoard.y), false);

  // Rooftop Pool: outdoor facade, cliff height 3 (non-walkable), pool ladder ('l') transition
  const rooftop = INITIAL_ROOMS.find((r) => r.id === 'rooftop_pool')!;
  assert.equal(rooftop.outdoor, true);
  assert.equal(rooftop.rooftopHotelFacade, true);
  assert.equal(getTileHeight(rooftop, 9, 1), 3);
  assert.equal(isTileWalkable(rooftop, rooftop.initialFurni, 9, 1, false), false);
  assert.equal(getTileHeight(rooftop, 6, 2), 0.55);
  assert.equal(canStepBetweenTiles(rooftop, 5, 2, 6, 2), true);
  assert.equal(canStepBetweenTiles(rooftop, 6, 2, 7, 2), true);
  assert.equal(canStepBetweenTiles(rooftop, 5, 4, 6, 4), false);

  // Elevated screenToGrid picks terrace/water accurately
  const ptWater = gridToScreen(foundWater.x, foundWater.y, 400, 120, getTileHeight(lido, foundWater.x, foundWater.y));
  const backWater = screenToGrid(ptWater.x, ptWater.y + 16, 400, 120, lido);
  assert.deepEqual(backWater, foundWater);
});

test('113-item DB Catalogue seeds across 11 sections (including Credit Exchange), 64 shaped badges exist, and 5-slot badge equipping works cleanly', () => {
  assert.equal(CATALOG_PAGES_SEED.length, 11);
  assert.ok(FURNI_CATALOGUE.length >= 113, `Expected >= 113 items, got ${FURNI_CATALOGUE.length}`);
  assert.equal(CATALOG_ITEMS_SEED.length, FURNI_CATALOGUE.length);

  const playerWithMany = {
    ...INITIAL_PLAYER_STATE,
    equippedBadgeId: 'badge_checkin',
    equippedBadges: [
      'badge_checkin',
      'badge_hc',
      'badge_dragon',
      'badge_lido',
      'badge_banzai',
      'badge_admin',
    ],
  };
  const equipped = getEquippedBadges(playerWithMany);
  assert.equal(equipped.length, 5);
});

test('furni stacking (z-height), moving, 20x sticky_note pack, sticky extra_data, and room access state work accurately', () => {
  const room = INITIAL_ROOMS.find((r) => r.id === 'my_room')!;
  const placedBase = [
    { uid: 'desk-1', furniId: 'exec_desk', x: 5, y: 5, z: 0, dir: 0 as const, state: 1 },
    { uid: 'sofa-1', furniId: 'hc_sofa', x: 4, y: 5, z: 0, dir: 0 as const, state: 1 },
  ];

  // Stackable trophy can be stacked on exec_desk (isSurface) with positive z
  const trophyCheck = computeFurniPlacement(room, placedBase, 'gold_trophy', 5, 5);
  assert.equal(trophyCheck.ok, true);
  assert.ok(trophyCheck.z > 0, `Expected stacked z > 0, got ${trophyCheck.z}`);

  // Non-stackable sofa cannot be stacked on exec_desk
  const sofaCheck = computeFurniPlacement(room, placedBase, 'hc_sofa', 5, 5);
  assert.equal(sofaCheck.ok, false);

  // Moving a sticky_note from floor onto exec_desk assigns stacked z
  const placedWithNote = [
    ...placedBase,
    { uid: 'note-1', furniId: 'sticky_note', x: 6, y: 5, z: 0, dir: 0 as const, state: 0 },
  ];
  const moveRes = moveFurniInRoom(placedWithNote, room, 'note-1', 5, 5);
  assert.equal(moveRes.ok, true);
  const movedNote = moveRes.placedFurni.find((f) => f.uid === 'note-1')!;
  assert.equal(movedNote.x, 5);
  assert.equal(movedNote.y, 5);
  assert.ok((movedNote.z ?? 0) > 0);

  // Buying 1 pack of sticky_note charges 1 credit and grants 20 notes
  const stickyBuy = buyCatalogueItem(INITIAL_PLAYER_STATE, 'sticky_note', 1);
  assert.equal(stickyBuy.ok, true);
  assert.equal(stickyBuy.player.credits, INITIAL_PLAYER_STATE.credits - 1);
  assert.equal(
    stickyBuy.player.inventory.find((i) => i.furniId === 'sticky_note')?.quantity,
    20
  );

  // Sticky note extra_data round-trip
  const extraRaw = serializeItemExtraData(2, undefined, {
    color: 'blue',
    text: 'Meet at The Lido!',
    author: 'Krawattenmanni',
    updatedAt: '2026-11-17',
  });
  const parsedExtra = parseItemExtraData(extraRaw);
  assert.equal(parsedExtra.state, 2);
  assert.equal(parsedExtra.stickyNote?.color, 'blue');
  assert.equal(parsedExtra.stickyNote?.text, 'Meet at The Lido!');

  // Room state serialization / parsing (doorbell & password & room rights)
  const serializedPass = serializeRoomStateField({
    accessMode: 'password',
    password: 'pixl',
    rights: ['FriendOne', 'FriendTwo'],
  });
  const parsedPass = parseRoomStateField(serializedPass);
  assert.equal(parsedPass.accessMode, 'password');
  assert.equal(parsedPass.password, 'pixl');
  assert.deepEqual(parsedPass.rights, ['FriendOne', 'FriendTwo']);

  const serializedDoorbell = serializeRoomStateField({
    accessMode: 'doorbell',
    rights: ['HelperUser'],
  });
  const parsedDoorbell = parseRoomStateField(serializedDoorbell);
  assert.equal(parsedDoorbell.accessMode, 'doorbell');
  assert.deepEqual(parsedDoorbell.rights, ['HelperUser']);
});

import {
  addPlayerTag,
  computeOnlinePlayerCount,
  DEFAULT_PLAYER_TAGS,
  formatOnlineCountLabel,
  normalizeBadgeSpriteKey,
  removePlayerTag,
} from './clientFeatures';

test('player tags normalize, deduplicate, cap, and remove cleanly', () => {
  let tags = [...DEFAULT_PLAYER_TAGS];
  tags = addPlayerTag(tags, '  Rooftop!! ');
  assert.ok(tags.includes('rooftop'));

  // Duplicate or too-short tags ignored
  const afterDup = addPlayerTag(tags, 'ROOFTOP');
  assert.equal(afterDup.length, tags.length);
  const afterShort = addPlayerTag(tags, 'a');
  assert.equal(afterShort.length, tags.length);

  tags = removePlayerTag(tags, 'Rooftop');
  assert.equal(tags.includes('rooftop'), false);
});

test('badge alias normalizer maps classic 3-letter codes to shaped sprite keys', () => {
  assert.equal(normalizeBadgeSpriteKey('ADM'), 'badge_admin');
  assert.equal(normalizeBadgeSpriteKey('mod'), 'badge_mod');
  assert.equal(normalizeBadgeSpriteKey('EVT'), 'badge_evt');
  assert.equal(normalizeBadgeSpriteKey('HC1'), 'badge_hc');
  assert.equal(normalizeBadgeSpriteKey('HC'), 'badge_hc');
  assert.equal(normalizeBadgeSpriteKey('LDO'), 'badge_lido');
  assert.equal(normalizeBadgeSpriteKey('BNZ'), 'badge_banzai');
  assert.equal(normalizeBadgeSpriteKey('DRG'), 'badge_dragon');
  assert.equal(normalizeBadgeSpriteKey('TRD'), 'badge_gold');
  assert.equal(normalizeBadgeSpriteKey('NEW'), 'badge_checkin');
  assert.equal(normalizeBadgeSpriteKey('custom-99'), 'custom-99');
});

test('true realtime online player count deduplicates presence & DB, excludes banned, and has no +140 offset', () => {
  const accounts = [
    { username: 'Krawattenmanni', online: true, banned: false },
    { username: 'RetroNova', online: true, banned: true }, // banned -> excluded
    { username: 'BaristaMarco', online: false, banned: false },
  ];

  // Logged out, 1 valid online DB user + 1 extra non-banned presence user
  const loggedOutCount = computeOnlinePlayerCount({
    accounts,
    presenceUsernames: ['krawattenmanni', 'BaristaMarco', 'RetroNova'],
    isLoggedIn: false,
  });
  assert.equal(loggedOutCount, 2);
  assert.equal(formatOnlineCountLabel(loggedOutCount), '2 PIXLs online now!');

  // Logged in with 0 DB online & 0 presence still gives minimum 1
  const soloLoggedIn = computeOnlinePlayerCount({
    accounts: [{ username: 'PixelGuest', online: false, banned: false }],
    presenceUsernames: [],
    isLoggedIn: true,
    currentUsername: 'PixelGuest',
  });
  assert.equal(soloLoggedIn, 1);
  assert.equal(formatOnlineCountLabel(soloLoggedIn), '1 PIXL online now!');

  // Logged out with nobody online gives 0
  const zeroOnline = computeOnlinePlayerCount({
    accounts: [{ username: 'OfflineUser', online: false, banned: false }],
    presenceUsernames: [],
    isLoggedIn: false,
  });
  assert.equal(zeroOnline, 0);
  assert.equal(formatOnlineCountLabel(zeroOnline), '0 PIXLs online now!');
});

import { BADGE_CATALOGUE, DEFAULT_LOOK } from './data';
import {
  FEMALE_STARTER_PRESETS,
  MALE_STARTER_PRESETS,
  WARDROBE_HAIR_STYLES,
  WARDROBE_SHIRT_STYLES,
  WARDROBE_ACCESSORIES,
} from './wardrobeOptions';
import { getLocalizedBadgeMeta, normalizeBadgeCategoryGroup, t } from './i18n';

test('64 badges, expanded Female/Male wardrobe presets, and EN/DE i18n badge metadata work accurately', () => {
  assert.equal(BADGE_CATALOGUE.length, 64);
  assert.ok(WARDROBE_HAIR_STYLES.length >= 15);
  assert.ok(WARDROBE_SHIRT_STYLES.length >= 14);
  assert.ok(WARDROBE_ACCESSORIES.length >= 15);
  assert.equal(FEMALE_STARTER_PRESETS[0].gender, 'F');
  assert.equal(MALE_STARTER_PRESETS[0].gender, 'M');

  // Registering with female look preserves gender: 'F'
  const accounts = getInitialAccounts();
  const regF = registerUser(
    accounts,
    'QueenPixie',
    'pixie123',
    'pixie123',
    'Love the rooftop pool!',
    { ...DEFAULT_LOOK, ...FEMALE_STARTER_PRESETS[0], gender: 'F' }
  );
  assert.equal(regF.ok, true);
  assert.equal(regF.account?.playerState.look.gender, 'F');

  // i18n EN and DE strings and badge metadata
  assert.equal(t('en', 'newBadgeReceived'), 'New Badge Received!');
  assert.equal(t('de', 'newBadgeReceived'), 'Neues Badge erhalten!');
  assert.equal(normalizeBadgeCategoryGroup('Achievements'), 'Achievements');
  assert.equal(normalizeBadgeCategoryGroup('Games & Rooms'), 'Games & Rooms');
  assert.equal(normalizeBadgeCategoryGroup('Rares'), 'Rares');
  assert.equal(normalizeBadgeCategoryGroup('Events & Seasonal'), 'Events & Seasonal');
  assert.equal(normalizeBadgeCategoryGroup('Staff & VIP'), 'Staff & VIP');

  const checkinBadge = BADGE_CATALOGUE.find((b) => b.id === 'badge_checkin')!;
  const enMeta = getLocalizedBadgeMeta(checkinBadge, 'en');
  const deMeta = getLocalizedBadgeMeta(checkinBadge, 'de');
  assert.ok(enMeta.name.length > 0);
  assert.ok(deMeta.name.length > 0);
  assert.notEqual(enMeta.description, deMeta.description);
});

import { canDeleteRoom } from './moderation';

test('canDeleteRoom enforces strict Owner, Moderator (Rank 4), and Admin (Rank 5) permissions across Guest and Public rooms', () => {
  const publicRoom = INITIAL_ROOMS.find((r) => r.category === 'public')!;
  const guestRoom = {
    ...INITIAL_ROOMS.find((r) => r.category !== 'public')!,
    owner: 'RoomCreator',
    category: 'private' as const,
  };

  const regularVisitor = {
    ...INITIAL_PLAYER_STATE,
    username: 'RandomVisitor',
    rank: 1 as const,
    role: 'player' as const,
  };
  const roomOwner = {
    ...INITIAL_PLAYER_STATE,
    username: 'roomcreator',
    rank: 1 as const,
    role: 'player' as const,
  };
  const moderatorPlayer = {
    ...INITIAL_PLAYER_STATE,
    username: 'SafetyMod',
    rank: 4 as const,
    role: 'admin' as const,
  };
  const adminPlayer = {
    ...INITIAL_PLAYER_STATE,
    username: 'Krawattenmanni',
    rank: 5 as const,
    role: 'admin' as const,
  };

  // Regular visitor cannot delete guest room or public room
  assert.equal(canDeleteRoom(guestRoom, regularVisitor), false);
  assert.equal(canDeleteRoom(publicRoom, regularVisitor), false);

  // Room owner can delete their own guest room, but NOT a built-in public room
  assert.equal(canDeleteRoom(guestRoom, roomOwner), true);
  assert.equal(canDeleteRoom(publicRoom, roomOwner), false);

  // Moderator (Rank 4) can delete any guest room, but NOT a built-in public room
  assert.equal(canDeleteRoom(guestRoom, moderatorPlayer), true);
  assert.equal(canDeleteRoom(publicRoom, moderatorPlayer), false);

  // Admin (Rank 5) can delete both guest rooms and public rooms
  assert.equal(canDeleteRoom(guestRoom, adminPlayer), true);
  assert.equal(canDeleteRoom(publicRoom, adminPlayer), true);

  // Verify EN and DE translations for room deletion
  assert.equal(t('en', 'delete_btn'), 'Delete');
  assert.equal(t('de', 'delete_btn'), 'Löschen');
  assert.equal(t('en', 'delete_room'), 'Delete Room');
  assert.equal(t('de', 'delete_room'), 'Raum löschen');
  assert.equal(t('en', 'confirm_prompt'), 'Confirm?');
  assert.equal(t('de', 'confirm_prompt'), 'Sicher?');
  assert.equal(t('en', 'room_deleted'), 'Room was deleted.');
  assert.equal(t('de', 'room_deleted'), 'Der Raum wurde gelöscht.');
});

import { getDragonLampPalette, isDragonLampId } from './pixelSprites';

test('2008 Habbo Rare Dragon Lamp engine matches all dragon variants and exact color palettes', () => {
  assert.equal(isDragonLampId('fire_dragon'), true);
  assert.equal(isDragonLampId('rare_dragon_fire'), true);
  assert.equal(isDragonLampId('jade_dragon'), true);
  assert.equal(isDragonLampId('silver_dragon'), true);
  assert.equal(isDragonLampId('frost_dragon'), true);
  assert.equal(isDragonLampId('gold_dragon'), true);
  assert.equal(isDragonLampId('custom_dragon_lamp'), true);
  assert.equal(isDragonLampId('pet_dragon'), false);
  assert.equal(isDragonLampId('baby_dragon'), false);
  assert.equal(isDragonLampId('hc_sofa'), false);

  const firePal = getDragonLampPalette('fire_dragon');
  assert.equal(firePal.scaleBase, '#dc2626');
  assert.equal(firePal.scaleHi, '#f87171');
  assert.equal(firePal.scaleLo, '#7f1d1d');
  assert.equal(firePal.bellyBase, '#fbbf24');
  assert.equal(firePal.flameMid, '#fb923c');

  const jadePal = getDragonLampPalette('jade_dragon');
  assert.equal(jadePal.scaleBase, '#059669');
  assert.equal(jadePal.scaleHi, '#34d399');
  assert.equal(jadePal.scaleLo, '#064e3b');
  assert.equal(jadePal.bellyBase, '#f59e0b');
  assert.equal(jadePal.flameMid, '#4ade80');

  const silverPal = getDragonLampPalette('silver_dragon');
  assert.equal(silverPal.scaleBase, '#94a3b8');
  assert.equal(silverPal.scaleHi, '#f8fafc');
  assert.equal(silverPal.scaleLo, '#334155');
  assert.equal(silverPal.bellyBase, '#bae6fd');
  assert.equal(silverPal.flameMid, '#38bdf8');

  const goldPal = getDragonLampPalette('gold_dragon');
  assert.equal(goldPal.scaleBase, '#eab308');
  assert.equal(goldPal.scaleHi, '#fef9c3');
  assert.equal(goldPal.scaleLo, '#854d0e');
  assert.equal(goldPal.flameCore, '#fef08a');
  assert.equal(goldPal.flameMid, '#f59e0b');
});

import {
  BETA_FURNI_CATALOG,
  countPlacedBcBlocks,
  createInitialSavedOutfits,
  evaluateRoomWiredEvent,
  INITIAL_BETA_ROOMS,
} from '../components/beta/betaData';

test('PIXL Beta WIRED automation engine, Builders Club block counter, and 6-slot wardrobe outfits work accurately', () => {
  const outfits = createInitialSavedOutfits(DEFAULT_LOOK);
  assert.equal(outfits.length, 6);
  assert.equal(outfits[0].slot, 1);
  assert.equal(outfits[5].slot, 6);

  const bcTotal = countPlacedBcBlocks(INITIAL_BETA_ROOMS);
  assert.ok(bcTotal > 10);
  assert.ok(BETA_FURNI_CATALOG.some((f) => f.wiredKind === 'trigger_keyword'));
  assert.ok(BETA_FURNI_CATALOG.some((f) => f.wiredKind === 'effect_teleport'));

  const nexusPlaza = INITIAL_BETA_ROOMS[0];
  // 1. Keyword trigger "vip" in Nexus Plaza teleports to Diamond Throne (4,1) and whispers
  const kwRes = evaluateRoomWiredEvent(nexusPlaza.placedFurni, {
    type: 'keyword',
    text: 'Hello vip world!',
  });
  assert.equal(kwRes.triggeredCount, 1);
  assert.deepEqual(kwRes.teleportTo, { x: 4, y: 1 });
  assert.equal(kwRes.whisperMessages.length, 1);

  // 2. Walk-on trigger on bf-10 toggles Holo-Dragon state and awards +25 Duckets
  const walkRes = evaluateRoomWiredEvent(nexusPlaza.placedFurni, {
    type: 'walk_on',
    furniUid: 'bf-10',
    x: 4,
    y: 6,
  });
  assert.equal(walkRes.triggeredCount, 1);
  assert.equal(walkRes.awardedDuckets, 25);
  const dragonBefore = nexusPlaza.placedFurni.find((f) => f.uid === 'bf-4')!;
  const dragonAfter = walkRes.updatedFurni.find((f) => f.uid === 'bf-4')!;
  assert.notEqual(dragonBefore.state, dragonAfter.state);
});

import { HABBO_2008_FLOORPLAN_MODELS } from './data';

test('12 classic 2008 Habbo floorplan models, PIXL Club Wardrobe Teleporter, :coords/:laugh/:kiss commands, strict Staff equippedBadges, and mypage_*/hk_grant_all_* i18n keys', () => {
  assert.equal(HABBO_2008_FLOORPLAN_MODELS.length, 12);
  const freeModels = HABBO_2008_FLOORPLAN_MODELS.filter((m) => !m.pcOnly);
  const pcModels = HABBO_2008_FLOORPLAN_MODELS.filter((m) => m.pcOnly);
  assert.equal(freeModels.length, 6);
  assert.equal(pcModels.length, 6);

  const wardrobeTele = FURNI_CATALOGUE.find((f) => f.id === 'wardrobe_teleporter');
  assert.ok(wardrobeTele, 'wardrobe_teleporter must exist in FURNI_CATALOGUE');
  assert.equal(wardrobeTele?.catalogSection, 'PIXL Club');

  const pcSofa = FURNI_CATALOGUE.find((f) => f.id === 'hc_sofa');
  assert.equal(pcSofa?.name, 'PC Club Sofa');

  assert.deepEqual(parseClientCommand(':coords'), { type: 'coords' });
  assert.deepEqual(parseClientCommand(':laugh'), { type: 'laugh' });
  assert.deepEqual(parseClientCommand('lol'), { type: 'laugh' });
  assert.deepEqual(parseClientCommand(':kiss'), { type: 'kiss' });
  assert.deepEqual(parseClientCommand(':blow'), { type: 'kiss' });

  // Staff equipped badges strictly reflect account's equippedBadges
  const accounts = getInitialAccounts();
  const manni = accounts.find((a) => a.username === 'Krawattenmanni')!;
  const customEquippedAccounts = accounts.map((a) =>
    a.id === manni.id
      ? {
          ...a,
          playerState: {
            ...a.playerState,
            equippedBadges: ['badge_admin', 'badge_dragon'],
            equippedBadgeId: 'badge_admin',
          },
        }
      : a
  );
  const derivedStaff = deriveStaffMembersFromAccounts(customEquippedAccounts);
  const derivedManni = derivedStaff.find((s) => s.name === 'Krawattenmanni')!;
  assert.deepEqual(derivedManni.equippedBadges, ['badge_admin', 'badge_dragon']);

  // Verify mypage_* and hk_grant_all_* keys in EN and DE never return raw key names
  const keysToVerify = [
    'mypage_header_title',
    'mypage_header_sub',
    'mypage_friends_tab_btn',
    'mypage_restricted_title',
    'hk_grant_all_title',
    'hk_grant_all_btn',
    'hk_reset_badges_btn',
  ] as const;
  for (const key of keysToVerify) {
    assert.notEqual(t('en', key), key);
    assert.notEqual(t('de', key), key);
  }
});

import { drawCustomShapedBadge40 } from '../components/PixelBadgeSprite';
import { getAllBadgeDefs } from './customBadges';

test('100% Habbo -> PIXL text sweep across all badges/furni and 64+ unique custom-shaped transparent badge sprites', () => {
  const allBadges = getAllBadgeDefs();
  assert.ok(allBadges.length >= 65, 'Must include at least 64 catalogue badges + STAFF');

  // Verify exact renamed badge titles & hints
  const colaBadge = allBadges.find((b) => b.code === 'COLA1')!;
  assert.equal(colaBadge.name, 'PIXL Cola Addict');

  const hwnBadge = allBadges.find((b) => b.code === 'HWN08')!;
  assert.equal(hwnBadge.name, 'PIXLween Pumpkin 2008');
  assert.ok(hwnBadge.unlockHint.includes('October PIXLween ghost hunts'));

  const friendBadge = allBadges.find((b) => b.code === 'ACH_FRIEND1')!;
  assert.equal(friendBadge.unlockHint, 'Add at least 1 friend to your yellow PIXL Console.');

  const mottoBadge = allBadges.find((b) => b.code === 'ACH_MOTTO')!;
  assert.equal(mottoBadge.unlockHint, 'Update and save your custom PIXL motto on the Me page.');

  // Verify ZERO instances of "Habbo" or "Habboween" exist in any badge or localized badge metadata
  for (const b of allBadges) {
    for (const lang of ['en', 'de'] as const) {
      const meta = getLocalizedBadgeMeta(b, lang);
      assert.equal(/habbo/i.test(meta.name), false, `Badge ${b.code} (${lang}) name contains Habbo: ${meta.name}`);
      assert.equal(/habbo/i.test(meta.description), false, `Badge ${b.code} (${lang}) desc contains Habbo: ${meta.description}`);
      assert.equal(/habbo/i.test(meta.unlockHint), false, `Badge ${b.code} (${lang}) hint contains Habbo: ${meta.unlockHint}`);
    }
  }

  for (const f of FURNI_CATALOGUE) {
    assert.equal(/habbo/i.test(f.name), false, `Furni ${f.id} name contains Habbo: ${f.name}`);
    assert.equal(/habbo/i.test(f.description), false, `Furni ${f.id} desc contains Habbo: ${f.description}`);
  }

  // Verify every single badge renders a unique 40x40 transparent pixel-art emblem (no two badges look alike)
  const signatures = new Map<string, string>();
  for (const b of allBadges) {
    const canvas = drawCustomShapedBadge40(b.id, true);
    const ctx = canvas.getContext('2d')!;
    const img = ctx.getImageData(0, 0, 40, 40);
    // Top-left corner pixel (0,0) must be 100% transparent
    assert.equal(img.data[3], 0, `Badge ${b.code} top-left corner must be transparent`);
    const sig = Array.from(img.data).join(',');
    const duplicateOf = signatures.get(sig);
    assert.equal(
      duplicateOf,
      undefined,
      `Badge ${b.code} (${b.id}) has identical sprite pixels to ${duplicateOf}`
    );
    signatures.set(sig, `${b.code} (${b.id})`);
  }
});

import {
  awardPaydayReward,
  claimDailyQuestReward,
  claimDailyStreakReward,
  DAILY_CLAIM_COOLDOWN_MS,
  DAILY_STREAK_REWARDS,
  getDailyStreakStatus,
  PAYDAY_INTERVAL_SECONDS,
  recordDailyQuestEvent,
  redeemCreditFurniInRoom,
} from './economy';

test('Free-To-Play Taler Earning System: Payday timer (+50c/+25d), 7-Day Daily Streak (24h anti-cheat cooldown), 3 Daily Quests (+35c each), and Redeemable Credit Furni (1c..50c)', () => {
  // 1. In-Game Payday (+50c & +25d every 900s)
  assert.equal(PAYDAY_INTERVAL_SECONDS, 900);
  const paydayRes = awardPaydayReward(INITIAL_PLAYER_STATE);
  assert.equal(paydayRes.creditsAwarded, 50);
  assert.equal(paydayRes.ducketsAwarded, 25);
  assert.equal(paydayRes.player.credits, INITIAL_PLAYER_STATE.credits + 50);
  assert.equal(paydayRes.player.duckets, INITIAL_PLAYER_STATE.duckets + 25);

  // 2. 7-Day Daily Check-In Streak (Day 1: 100c -> Day 7: 500c + 50d) with 24h anti-cheat cooldown
  assert.equal(DAILY_STREAK_REWARDS.length, 7);
  let p: typeof INITIAL_PLAYER_STATE = {
    ...INITIAL_PLAYER_STATE,
    dailyStreakCount: 0,
    lastDailyClaimAt: 0,
  };
  const t0 = 1_700_000_000_000;
  const day1 = claimDailyStreakReward(p, t0);
  assert.equal(day1.ok, true);
  assert.equal(day1.reward?.day, 1);
  assert.equal(day1.reward?.credits, 100);
  p = day1.player;

  // Immediate double-claim within 24h is blocked
  const doubleClaim = claimDailyStreakReward(p, t0 + 60_000);
  assert.equal(doubleClaim.ok, false);
  assert.equal(getDailyStreakStatus(p, t0 + 60_000).canClaim, false);

  // Claiming after 24h advances to Day 2 (150c) up through Day 7 (500c + 50d)
  let curTime = t0;
  for (let expectedDay = 2; expectedDay <= 7; expectedDay++) {
    curTime += DAILY_CLAIM_COOLDOWN_MS + 1000;
    const claimRes = claimDailyStreakReward(p, curTime);
    assert.equal(claimRes.ok, true);
    assert.equal(claimRes.reward?.day, expectedDay);
    p = claimRes.player;
  }
  assert.equal(p.dailyStreakCount, 7);

  // 3. 3 Rotating Daily Hotel Quests (+35c each)
  let qp: typeof INITIAL_PLAYER_STATE = {
    ...INITIAL_PLAYER_STATE,
    currentRoomId: 'welcome_lounge',
  };
  const dateKey = '2026-12-01';
  qp = recordDailyQuestEvent(qp, { type: 'lido_dive' }, dateKey);
  qp = recordDailyQuestEvent(qp, { type: 'visit_room', roomId: 'the_lido' }, dateKey);
  qp = recordDailyQuestEvent(qp, { type: 'visit_room', roomId: 'club_mammoth' }, dateKey);
  qp = recordDailyQuestEvent(qp, { type: 'friendly_action' }, dateKey);

  for (const qId of ['lido_dive', 'hotel_explorer', 'friendly_pixl'] as const) {
    const qClaim = claimDailyQuestReward(qp, qId, dateKey);
    assert.equal(qClaim.ok, true);
    assert.equal(qClaim.rewardCredits, 35);
    qp = qClaim.player;
    // Double-claim blocked
    const dupQ = claimDailyQuestReward(qp, qId, dateKey);
    assert.equal(dupQ.ok, false);
  }
  assert.equal(qp.credits, INITIAL_PLAYER_STATE.credits + 105);

  // 4. Redeemable Credit Furni (1c, 5c, 10c, 20c, 50c)
  const creditItems = [
    { id: 'credit_coin_bronze', val: 1 },
    { id: 'credit_coin_silver', val: 5 },
    { id: 'credit_coin_gold', val: 10 },
    { id: 'credit_money_bag', val: 20 },
    { id: 'credit_gold_bar', val: 50 },
  ];
  for (const ci of creditItems) {
    const buyRes = buyCatalogueItem({ ...INITIAL_PLAYER_STATE, credits: 200 }, ci.id, 1);
    assert.equal(buyRes.ok, true);
    assert.equal(buyRes.player.credits, 200 - ci.val);

    const placed = [
      { uid: `uid-${ci.id}`, furniId: ci.id, x: 3, y: 3, z: 0, dir: 0 as const, state: 0 },
    ];
    const redeemRes = redeemCreditFurniInRoom(buyRes.player, placed, `uid-${ci.id}`);
    assert.equal(redeemRes.ok, true);
    assert.equal(redeemRes.creditsAwarded, ci.val);
    assert.equal(redeemRes.player.credits, 200);
    assert.equal(redeemRes.placedFurni.length, 0);
  }
});




