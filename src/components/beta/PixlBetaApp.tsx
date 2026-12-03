import { useCallback, useEffect, useState } from 'react';
import type { LanguageCode, LookConfig, PlayerState } from '../../game/types';
import { BetaClient } from './BetaClient';
import { BetaCms } from './BetaCms';
import {
  createInitialSavedOutfits,
  createRectTileMask,
  findBetaFurniDef,
  INITIAL_BETA_MARKETPLACE,
  INITIAL_BETA_PHOTOS,
  INITIAL_BETA_QUESTS,
  INITIAL_BETA_ROOMS,
  type BetaCameraFilter,
  type BetaCommunityPhoto,
  type BetaCurrencyWallet,
  type BetaInventoryStack,
  type BetaMarketListing,
  type BetaQuest,
  type BetaRoom,
  type BetaSavedOutfit,
} from './betaData';

export interface PixlBetaAppProps {
  player: PlayerState;
  onExitBeta: () => void;
  lang?: LanguageCode;
}

const BETA_STORAGE_KEY = 'pixl_beta_sandbox_state_v1';

interface PersistedBetaState {
  wallet: BetaCurrencyWallet;
  betaMotto: string;
  betaLook: LookConfig;
  rooms: BetaRoom[];
  quests: BetaQuest[];
  photos: BetaCommunityPhoto[];
  marketplace: BetaMarketListing[];
  inventory: BetaInventoryStack[];
  savedOutfits: BetaSavedOutfit[];
}

export function PixlBetaApp({
  player,
  onExitBeta,
  lang = 'en',
}: PixlBetaAppProps) {
  const [mode, setMode] = useState<'cms' | 'client'>('cms');
  const [activeRoomId, setActiveRoomId] = useState<string>('beta_nexus_plaza');

  const [state, setState] = useState<PersistedBetaState>(() => {
    const fallback: PersistedBetaState = {
      wallet: {
        credits: Math.max(player.credits, 1500),
        duckets: Math.max(player.duckets, 850),
        diamonds: 120,
        pcDays: Math.max(player.hcDays, 90),
        bcActive: true,
        bcLimit: 1000,
      },
      betaMotto: player.motto || 'Architecting the future in PIXL Beta!',
      betaLook: { ...player.look },
      rooms: INITIAL_BETA_ROOMS,
      quests: INITIAL_BETA_QUESTS,
      photos: INITIAL_BETA_PHOTOS,
      marketplace: INITIAL_BETA_MARKETPLACE,
      inventory: [
        { furniId: 'beta_diamond_throne', quantity: 2 },
        { furniId: 'beta_holo_dragon', quantity: 2 },
        { furniId: 'beta_cyber_dj_deck', quantity: 1 },
        { furniId: 'wired_trg_keyword', quantity: 2 },
        { furniId: 'wired_eff_teleport', quantity: 2 },
      ],
      savedOutfits: createInitialSavedOutfits(player.look),
    };

    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(BETA_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<PersistedBetaState>;
      return {
        wallet: parsed.wallet ?? fallback.wallet,
        betaMotto: parsed.betaMotto ?? fallback.betaMotto,
        betaLook: parsed.betaLook ?? fallback.betaLook,
        rooms:
          Array.isArray(parsed.rooms) && parsed.rooms.length > 0
            ? parsed.rooms
            : fallback.rooms,
        quests:
          Array.isArray(parsed.quests) && parsed.quests.length > 0
            ? parsed.quests
            : fallback.quests,
        photos:
          Array.isArray(parsed.photos) && parsed.photos.length > 0
            ? parsed.photos
            : fallback.photos,
        marketplace:
          Array.isArray(parsed.marketplace) && parsed.marketplace.length > 0
            ? parsed.marketplace
            : fallback.marketplace,
        inventory:
          Array.isArray(parsed.inventory) ? parsed.inventory : fallback.inventory,
        savedOutfits:
          Array.isArray(parsed.savedOutfits) && parsed.savedOutfits.length === 6
            ? parsed.savedOutfits
            : fallback.savedOutfits,
      };
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(BETA_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const handleUpdateWallet = useCallback(
    (updater: (prev: BetaCurrencyWallet) => BetaCurrencyWallet) => {
      setState((prev) => ({
        ...prev,
        wallet: updater(prev.wallet),
      }));
    },
    []
  );

  const handleProgressQuest = useCallback((questId: string, delta = 1) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === questId
          ? { ...q, progress: Math.min(q.target, q.progress + delta) }
          : q
      ),
    }));
  }, []);

  const handleClaimQuest = useCallback((questId: string) => {
    setState((prev) => {
      const target = prev.quests.find((q) => q.id === questId);
      if (!target || target.claimed || target.progress < target.target) {
        return prev;
      }
      return {
        ...prev,
        wallet: {
          ...prev.wallet,
          credits: prev.wallet.credits + target.rewardCredits,
          duckets: prev.wallet.duckets + target.rewardDuckets,
          diamonds: prev.wallet.diamonds + target.rewardDiamonds,
        },
        quests: prev.quests.map((q) =>
          q.id === questId ? { ...q, claimed: true } : q
        ),
      };
    });
  }, []);

  const handleToggleLikePhoto = useCallback((photoId: string) => {
    setState((prev) => ({
      ...prev,
      photos: prev.photos.map((p) =>
        p.id === photoId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p
      ),
    }));
  }, []);

  const handlePublishPhoto = useCallback(
    (caption: string, filter: BetaCameraFilter, previewDataUrl?: string) => {
      setState((prev) => {
        const room =
          prev.rooms.find((r) => r.id === activeRoomId) ?? prev.rooms[0];
        const newPhoto: BetaCommunityPhoto = {
          id: `bphoto-${Date.now()}`,
          roomId: room.id,
          roomName: room.name,
          photographer: player.username,
          caption,
          filter,
          timestamp: 'Just now',
          likes: 1,
          likedByMe: true,
          accentFrom: '#00a8e8',
          accentTo: '#38b000',
          previewDataUrl,
        };
        return {
          ...prev,
          photos: [newPhoto, ...prev.photos],
        };
      });
    },
    [activeRoomId, player.username]
  );

  const handleBuyFurni = useCallback(
    (furniId: string): { ok: boolean; message: string } => {
      const def = findBetaFurniDef(furniId);
      if (
        state.wallet.credits < def.costCredits ||
        state.wallet.duckets < def.costDuckets ||
        state.wallet.diamonds < def.costDiamonds
      ) {
        return {
          ok: false,
          message: `Insufficient Beta currency for ${def.name}.`,
        };
      }

      setState((prev) => {
        const existing = prev.inventory.find((i) => i.furniId === furniId);
        const nextInv = existing
          ? prev.inventory.map((i) =>
              i.furniId === furniId ? { ...i, quantity: i.quantity + 1 } : i
            )
          : [...prev.inventory, { furniId, quantity: 1 }];
        return {
          ...prev,
          wallet: {
            ...prev.wallet,
            credits: prev.wallet.credits - def.costCredits,
            duckets: prev.wallet.duckets - def.costDuckets,
            diamonds: prev.wallet.diamonds - def.costDiamonds,
          },
          inventory: nextInv,
        };
      });

      return {
        ok: true,
        message: `Purchased ${def.name} into your Beta Inventory!`,
      };
    },
    [state.wallet.credits, state.wallet.diamonds, state.wallet.duckets]
  );

  const handleConsumeInventoryFurni = useCallback(
    (furniId: string): boolean => {
      const entry = state.inventory.find((i) => i.furniId === furniId);
      if (!entry || entry.quantity <= 0) return false;
      setState((prev) => ({
        ...prev,
        inventory: prev.inventory
          .map((i) =>
            i.furniId === furniId ? { ...i, quantity: i.quantity - 1 } : i
          )
          .filter((i) => i.quantity > 0),
      }));
      return true;
    },
    [state.inventory]
  );

  const handleReturnFurniToInventory = useCallback((furniId: string) => {
    setState((prev) => {
      const existing = prev.inventory.find((i) => i.furniId === furniId);
      const nextInv = existing
        ? prev.inventory.map((i) =>
            i.furniId === furniId ? { ...i, quantity: i.quantity + 1 } : i
          )
        : [...prev.inventory, { furniId, quantity: 1 }];
      return {
        ...prev,
        inventory: nextInv,
      };
    });
  }, []);

  const handleBuyMarketListing = useCallback(
    (listingId: string): { ok: boolean; message: string } => {
      const listing = state.marketplace.find((m) => m.id === listingId);
      if (!listing) return { ok: false, message: 'Listing no longer available.' };
      if (state.wallet.credits < listing.priceCredits) {
        return {
          ok: false,
          message: `You need ${listing.priceCredits} Credits to buy this listing.`,
        };
      }

      const def = findBetaFurniDef(listing.furniId);
      setState((prev) => {
        const existing = prev.inventory.find(
          (i) => i.furniId === listing.furniId
        );
        const nextInv = existing
          ? prev.inventory.map((i) =>
              i.furniId === listing.furniId
                ? { ...i, quantity: i.quantity + 1 }
                : i
            )
          : [...prev.inventory, { furniId: listing.furniId, quantity: 1 }];
        return {
          ...prev,
          wallet: {
            ...prev.wallet,
            credits: prev.wallet.credits - listing.priceCredits,
          },
          marketplace: prev.marketplace.filter((m) => m.id !== listingId),
          inventory: nextInv,
        };
      });

      return {
        ok: true,
        message: `Bought ${def.name} from ${listing.seller} for ${listing.priceCredits} Credits!`,
      };
    },
    [state.marketplace, state.wallet.credits]
  );

  const handleListOnMarketplace = useCallback(
    (furniId: string, priceCredits: number): { ok: boolean; message: string } => {
      const entry = state.inventory.find((i) => i.furniId === furniId);
      const def = findBetaFurniDef(furniId);
      if (!entry || entry.quantity <= 0) {
        return {
          ok: false,
          message: `You do not have ${def.name} in your Beta Inventory to list.`,
        };
      }

      const cleanPrice = Math.max(5, Math.round(priceCredits));
      setState((prev) => {
        const newListing: BetaMarketListing = {
          id: `bmkt-${Date.now()}`,
          furniId,
          seller: player.username,
          priceCredits: cleanPrice,
          avgPriceCredits: cleanPrice,
          priceHistory: [cleanPrice, cleanPrice, cleanPrice],
          listedAt: 'Just now',
        };
        return {
          ...prev,
          inventory: prev.inventory
            .map((i) =>
              i.furniId === furniId ? { ...i, quantity: i.quantity - 1 } : i
            )
            .filter((i) => i.quantity > 0),
          marketplace: [newListing, ...prev.marketplace],
        };
      });

      return {
        ok: true,
        message: `Listed ${def.name} on the Beta Marketplace for ${cleanPrice} Credits!`,
      };
    },
    [player.username, state.inventory]
  );

  const handleUpdateRoom = useCallback(
    (roomId: string, updater: (room: BetaRoom) => BetaRoom) => {
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === roomId ? updater(r) : r)),
      }));
    },
    []
  );

  const handleCreateRoom = useCallback(
    (name: string, category: BetaRoom['category']) => {
      const newId = `beta_room_${Date.now()}`;
      const newRoom: BetaRoom = {
        id: newId,
        name,
        owner: player.username,
        description: `Custom PIXL Beta suite created by ${player.username}.`,
        category,
        cols: 10,
        rows: 10,
        floorColor: '#132337',
        wallColor: '#1c324c',
        tileMask: createRectTileMask(10, 10),
        moodlight: { preset: 'cyber_cyan', brightness: 90 },
        placedFurni: [],
        pets: [],
        bots: [],
        rating: 1,
      };
      setState((prev) => ({
        ...prev,
        rooms: [...prev.rooms, newRoom],
      }));
      setActiveRoomId(newId);
    },
    [player.username]
  );

  if (mode === 'client') {
    return (
      <BetaClient
        player={player}
        currentLook={state.betaLook}
        currentMotto={state.betaMotto}
        onApplyLook={(look) =>
          setState((prev) => ({ ...prev, betaLook: { ...look } }))
        }
        savedOutfits={state.savedOutfits}
        onSaveOutfitSlot={(slot, name, look) =>
          setState((prev) => ({
            ...prev,
            savedOutfits: prev.savedOutfits.map((s) =>
              s.slot === slot ? { slot, name, look: { ...look } } : s
            ),
          }))
        }
        wallet={state.wallet}
        onUpdateWallet={handleUpdateWallet}
        rooms={state.rooms}
        activeRoomId={activeRoomId}
        onSelectRoom={(rid) => setActiveRoomId(rid)}
        onCreateRoom={handleCreateRoom}
        onUpdateRoom={handleUpdateRoom}
        quests={state.quests}
        onProgressQuest={handleProgressQuest}
        onClaimQuest={handleClaimQuest}
        inventory={state.inventory}
        onBuyFurni={handleBuyFurni}
        onConsumeInventoryFurni={handleConsumeInventoryFurni}
        onReturnFurniToInventory={handleReturnFurniToInventory}
        onPublishPhoto={handlePublishPhoto}
        onExitToBetaWeb={() => setMode('cms')}
      />
    );
  }

  return (
    <BetaCms
      player={player}
      betaLook={state.betaLook}
      betaMotto={state.betaMotto}
      onUpdateMotto={(motto) =>
        setState((prev) => ({ ...prev, betaMotto: motto }))
      }
      wallet={state.wallet}
      onUpdateWallet={handleUpdateWallet}
      rooms={state.rooms}
      quests={state.quests}
      onClaimQuest={handleClaimQuest}
      photos={state.photos}
      onToggleLikePhoto={handleToggleLikePhoto}
      marketplace={state.marketplace}
      inventory={state.inventory}
      onBuyMarketListing={handleBuyMarketListing}
      onListOnMarketplace={handleListOnMarketplace}
      onEnterBetaHotel={(roomId) => {
        if (roomId) setActiveRoomId(roomId);
        setMode('client');
      }}
      onExitBeta={onExitBeta}
      lang={lang}
    />
  );
}
