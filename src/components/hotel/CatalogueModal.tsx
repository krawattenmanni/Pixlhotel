import { useMemo, useState } from 'react';
import { Coins, Crown, Flame, Gift, Paintbrush, PawPrint, Search, Sparkles, Trophy } from 'lucide-react';
import {
  CATALOG_ITEMS_SEED,
  CATALOG_PAGES_SEED,
  findFurniDef,
  FURNI_CATALOGUE,
} from '../../game/data';
import { PET_CATALOGUE } from '../../game/pets';
import { normalizeCatalogPageCaption } from '../../game/supabaseSync';
import type {
  CatalogEntryView,
  CatalogItemRow,
  CatalogPageRow,
  PetSpecies,
  PlayerState,
} from '../../game/types';
import { FurniPreviewImg, PixelPetCanvas } from '../PixelSpriteCanvas';

interface CatalogueModalProps {
  player: PlayerState;
  catalogPages?: CatalogPageRow[];
  catalogItems?: CatalogItemRow[];
  darkClient?: boolean;
  onBuy: (
    furniId: string,
    quantity?: number,
    engravingMessage?: string
  ) => { ok: boolean; message: string };
  onBuyPet?: (species: PetSpecies, customName: string) => { ok: boolean; message: string };
  onRedeemVoucher?: (code: string) => Promise<{ ok: boolean; message: string }> | { ok: boolean; message: string };
  onClose: () => void;
}

const SECTION_DESCRIPTIONS: Record<string, { banner: string; headerBg: string; tag?: string }> = {
  'PIXL Club': {
    banner: 'PC CLASSICS — Exclusive PC Club Sofas, Imperial & Wardrobe Teleporters, Mahogany Desks, Butler Statues & Gramophones.',
    headerBg: 'from-[#d97706] to-[#92400e]',
    tag: 'PC',
  },
  'Rares & Dragons': {
    banner: 'Collector Thrones, Fire/Jade/Silver/Gold/Frost Dragon Lamps, Dino Eggs, Holoboy/Hologirl & Samovars.',
    headerBg: 'from-[#b91c1c] to-[#7f1d1d]',
    tag: 'RARE',
  },
  'Mode & Industrial': {
    banner: 'Brushed-steel Mode Sofas, Mode Bars, Corner Counters, Dining Sets & Industrial Stoves.',
    headerBg: 'from-[#334155] to-[#1e293b]',
  },
  'Pura & Modern': {
    banner: 'Clean cyan & white Pura Sofas, Aqua Pod Chairs, Pura Double Beds, Bubble Lamps & Fridges.',
    headerBg: 'from-[#0284c7] to-[#1d4e78]',
  },
  'Area & Lodge': {
    banner: 'Warm timber Lodge Benches, Roaring Stone Fireplaces, Green Area Sofas, Bookcases & Polar Bear Rugs.',
    headerBg: 'from-[#92400e] to-[#78350f]',
  },
  'Iced & Plasto': {
    banner: 'Translucent colourful Plasto Pod Chairs, Round Tables, Iced Cloud Sofas & Orange Parasols.',
    headerBg: 'from-[#2563eb] to-[#1e40af]',
  },
  'Club, Disco & Arcade': {
    banner: 'Neon Disco Floors, DJ Decks, Jukeboxes, Woofer Stacks, Pinball Machines & Laser Gates.',
    headerBg: 'from-[#7c3aed] to-[#4c1d95]',
    tag: 'NEW',
  },
  'Beach, Tiki & Nature': {
    banner: 'Lido Sun Loungers, Tiki Bars, Flaming Torches, Koi Ponds, Sandcastles, Yukkas & Palms.',
    headerBg: 'from-[#0d9488] to-[#115e59]',
    tag: 'NEW',
  },
  'Trophies & Wall Decor': {
    banner: 'Custom-engraved Gold/Silver/Bronze/Duck Trophies, Neon PIXL Signs & Gold Vinyl Records.',
    headerBg: 'from-[#ca8a04] to-[#854d0e]',
    tag: 'NEW',
  },
  'Rugs & Floor Mats': {
    banner: 'Royal Persian Carpets, Ocean Breeze Mats, Emerald Diamond Rugs, Pink Faux-Fur & Cyber Grids.',
    headerBg: 'from-[#16a34a] to-[#15803d]',
  },
  'Credit Exchange': {
    banner: 'WECHSELSTUBE / TALER-MÖBEL — Official Bronze (1c), Silver (5c) & Gold Coins (10c), PIXL Money Bags (20c) & 24k Gold Bars (50c). Place in any room and double-click or click Redeem to cash out Taler!',
    headerBg: 'from-[#d97706] to-[#78350f]',
    tag: 'TALER',
  },
};

export function CatalogueModal({
  player,
  catalogPages,
  catalogItems,
  darkClient = false,
  onBuy,
  onBuyPet,
  onRedeemVoucher,
  onClose,
}: CatalogueModalProps) {
  // Deduplicate pages by normalized caption and ensure all seed pages (including Credit Exchange) exist
  const { pages, pageIdRedirectMap } = useMemo(() => {
    const rawPages =
      catalogPages && catalogPages.length > 0
        ? [...catalogPages, ...CATALOG_PAGES_SEED]
        : CATALOG_PAGES_SEED;
    const visibleSrc = rawPages.filter((p) => p.visible && p.min_rank <= player.rank);
    const byCaption = new Map<string, CatalogPageRow>();
    const redirect = new Map<number, number>();

    for (const pg of visibleSrc) {
      const cleanCap = normalizeCatalogPageCaption(pg.caption);
      const key = cleanCap.toLowerCase();
      const existing = byCaption.get(key);
      if (!existing) {
        byCaption.set(key, { ...pg, caption: cleanCap });
        redirect.set(pg.id, pg.id);
      } else {
        redirect.set(pg.id, existing.id);
      }
    }
    return {
      pages: Array.from(byCaption.values()),
      pageIdRedirectMap: redirect,
    };
  }, [catalogPages, player.rank]);

  const allEntries = useMemo<CatalogEntryView[]>(() => {
    const rawItems = catalogItems && catalogItems.length > 0 ? catalogItems : CATALOG_ITEMS_SEED;
    const pixlClubPageId =
      pages.find((p) => p.caption.toLowerCase() === 'pixl club')?.id ?? pages[0]?.id ?? 1;

    // Combine database items with any newly seeded items (like wardrobe_teleporter)
    const combinedRaw: CatalogItemRow[] = [...rawItems];
    const seenTypes = new Set(rawItems.map((r) => r.item_type));
    for (const seed of CATALOG_ITEMS_SEED) {
      if (!seenTypes.has(seed.item_type)) {
        combinedRaw.push({
          ...seed,
          page_id: seed.page_id === 1 ? pixlClubPageId : seed.page_id,
        });
      }
    }

    const deduplicated: CatalogEntryView[] = [];
    const seenPageType = new Set<string>();

    for (const row of combinedRaw) {
      const def = findFurniDef(row.item_type);
      const furniId = def?.id ?? row.item_type;
      const sectionName = def?.catalogSection;
      const sectionMatchPageId = sectionName
        ? pages.find((p) => p.caption.toLowerCase() === sectionName.toLowerCase())?.id
        : undefined;
      const mappedPageId =
        sectionMatchPageId ??
        (def?.catalogSection === 'PIXL Club'
          ? pixlClubPageId
          : pageIdRedirectMap.get(row.page_id) ?? row.page_id);

      const dedupKey = `${mappedPageId}::${furniId}`;
      if (seenPageType.has(dedupKey)) continue;
      seenPageType.add(dedupKey);

      let displayName = (row.catalog_name || def?.name || furniId).trim();
      if (
        furniId === 'hc_sofa' ||
        displayName.toLowerCase() === 'hc club sofa' ||
        displayName.toLowerCase() === 'hcsofa' ||
        displayName.toLowerCase() === 'pixl club sofa'
      ) {
        displayName = 'PC Club Sofa';
      } else if (/^hc\s+/i.test(displayName)) {
        displayName = displayName.replace(/^hc\s+/i, 'PC ');
      }

      deduplicated.push({
        dbId: row.id,
        pageId: mappedPageId,
        furniId,
        catalogName: displayName,
        description: def?.description ?? 'Classic 2008 PIXL Hotel catalogue item ready for your room.',
        costCredits: row.cost_credits,
        costDuckets: row.cost_duckets,
        amount: row.amount || 1,
        category: def?.category ?? 'decor',
        isRare: def?.isRare,
        isLtd: def?.isLtd,
        hcOnly: def?.hcOnly,
        engravable: def?.engravable,
      });
    }

    return deduplicated;
  }, [catalogItems, pages, pageIdRedirectMap]);

  // Default to 'frontpage' on open (authentic 2008 Habbo Spiral Catalogue Frontpage)
  const [selectedTab, setSelectedTab] = useState<'frontpage' | 'page' | 'pets'>('frontpage');
  const [activePageId, setActivePageId] = useState<number>(() => pages[0]?.id ?? 1);
  const [selectedFurniId, setSelectedFurniId] = useState<string>(
    () => allEntries.find((e) => e.pageId === (pages[0]?.id ?? 1))?.furniId ?? FURNI_CATALOGUE[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<PetSpecies>('golden_terrier');
  const [petName, setPetName] = useState('Bello');
  const [engravingText, setEngravingText] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [voucherCode, setVoucherCode] = useState('');
  const [giftRecipient, setGiftRecipient] = useState('');
  const [showGiftInput, setShowGiftInput] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0] ?? CATALOG_PAGES_SEED[0];

  const pageItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return allEntries.filter(
        (e) =>
          e.catalogName.toLowerCase().includes(q) ||
          e.furniId.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
      );
    }
    return allEntries.filter((e) => e.pageId === activePage.id);
  }, [allEntries, activePage.id, searchQuery]);

  const selectedEntry =
    pageItems.find((e) => e.furniId === selectedFurniId) ?? pageItems[0] ?? allEntries[0];
  const selectedPet = PET_CATALOGUE.find((p) => p.species === selectedSpecies) ?? PET_CATALOGUE[0];
  const meta = SECTION_DESCRIPTIONS[activePage.caption] ?? {
    banner: 'Browse official 2008 PIXL Hotel furniture and collector items.',
    headerBg: 'from-[#4b708f] to-[#365672]',
  };

  const handlePurchase = (asGift = false) => {
    if (selectedTab === 'pets') {
      if (!onBuyPet) return;
      const res = onBuyPet(selectedPet.species, petName);
      setFeedback({ ok: res.ok, text: res.message });
      return;
    }
    if (!selectedEntry) return;
    const res = onBuy(
      selectedEntry.furniId,
      quantity,
      selectedEntry.engravable ? engravingText : undefined
    );
    if (res.ok && asGift && giftRecipient.trim()) {
      setFeedback({
        ok: true,
        text: `Wrapped ${quantity}x ${selectedEntry.catalogName} as a gift for ${giftRecipient.trim()}!`,
      });
      setShowGiftInput(false);
      setGiftRecipient('');
    } else {
      setFeedback({ ok: res.ok, text: res.message });
    }
    if (res.ok && selectedEntry.engravable) setEngravingText('');
  };

  const handleVoucherRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = voucherCode.trim().toUpperCase();
    if (!clean) return;
    if (onRedeemVoucher) {
      const res = await onRedeemVoucher(clean);
      setFeedback({ ok: res.ok, text: res.message });
      if (res.ok) setVoucherCode('');
    } else {
      setFeedback({
        ok: false,
        text: `Voucher code "${clean}" can be redeemed in the PIXL Shop tab or check code spelling.`,
      });
    }
  };

  // 14 metallic spiral binding rings across the top edge of the left notebook page
  const spiralRings = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-1.5 sm:p-3 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="PIXL Catalogue"
      data-testid="client-catalogue-modal"
    >
      {/* 1:1 AUTHENTIC 2008 HABBO SPIRAL-BOUND NOTEBOOK CATALOGUE — FORCED SIDE-BY-SIDE (63% / 37%) ON ALL VIEWPORTS */}
      <div
        data-testid="spiral-notebook-catalogue"
        className="w-full max-w-[650px] grid grid-cols-[63%_37%] items-stretch shadow-[0_6px_0_rgba(0,0,0,0.45)]"
      >
        {/* =================================================================== */}
        {/* 1. LEFT PANE (63% WIDTH): THE 2008 SPIRAL-BOUND NOTEBOOK PAGE       */}
        {/* =================================================================== */}
        <div
          className={`relative flex flex-col justify-between border-2 border-black border-b-4 border-double ${
            darkClient ? 'bg-[#1c2430] text-[#f1f5f9]' : 'bg-white text-[#111827]'
          } min-h-[470px] max-h-[88vh] overflow-hidden`}
        >
          {/* Top Metallic Spiral Coil Binding Rings */}
          <div className="shrink-0 border-b border-[#9ca3af] bg-gradient-to-b from-[#d1d5db] to-[#f3f4f6] px-2 pt-1 pb-1.5 flex items-center justify-around">
            {spiralRings.map((ring) => (
              <div key={ring} className="flex flex-col items-center">
                <div className="h-3 w-2 border border-[#1f2937] bg-gradient-to-r from-[#6b7280] via-[#ffffff] to-[#4b5563] shadow-[0_1px_0_#000]" />
                <div className="h-1.5 w-2.5 rounded-none border border-[#111827] bg-[#374151] -mt-0.5" />
              </div>
            ))}
          </div>

          {/* Compact Purse Strip (Top of Notebook Page) */}
          <div
            data-testid="catalogue-purse-strip"
            className={`shrink-0 flex flex-wrap items-center justify-between gap-1 border-b px-2.5 py-1 text-[10px] font-bold ${
              darkClient
                ? 'border-[#334155] bg-[#0f172a] text-[#e2e8f0]'
                : 'border-[#cbd5e1] bg-[#f8fafc] text-[#111827]'
            }`}
          >
            <span className="font-pixel text-[9px] uppercase tracking-tight">Purse:</span>
            <div className="flex flex-wrap items-center gap-1">
              <span
                data-testid="catalogue-credits"
                className="inline-flex items-center gap-0.5 border border-black bg-[#fef08a] px-1.5 py-0.2 font-mono-num text-[10px] font-bold text-[#111827]"
              >
                {player.credits} Taler
              </span>
              <span
                data-testid="catalogue-duckets"
                className="inline-flex items-center gap-0.5 border border-black bg-[#e9d5ff] px-1.5 py-0.2 font-mono-num text-[10px] font-bold text-[#111827]"
              >
                {player.duckets} Duckets
              </span>
              <span
                data-testid="catalogue-pc-days"
                className="inline-flex items-center gap-0.5 border border-black bg-[#fed7aa] px-1.5 py-0.2 font-mono-num text-[10px] font-bold text-[#111827]"
              >
                {player.hcDays}d PC
              </span>
            </div>
          </div>

          {/* Main Notebook Page Content Body */}
          <div className="flex-1 min-h-0 flex flex-col overflow-y-auto p-2 space-y-2">
            {selectedTab === 'frontpage' && !searchQuery.trim() ? (
              /* === 2008 CATALOGUE FRONTPAGE TAB === */
              <div className="space-y-3" data-testid="catalogue-frontpage">
                {/* Bold Yellow/Orange Pixel PIXL Catalogue Header Banner */}
                <div className="relative overflow-hidden border-2 border-black bg-gradient-to-b from-[#facc15] via-[#f59e0b] to-[#d97706] p-2.5 shadow-[inset_0_1px_0_#fef08a]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="inline-block border border-black bg-[#9e1b1b] px-1.5 py-0.5 font-pixel text-[8px] font-bold uppercase text-white">
                        2008 EDITION
                      </span>
                      <h2 className="mt-1 font-pixel text-base font-bold tracking-wide text-[#111827] drop-shadow-[1px_1px_0_#fde047]">
                        PIXL Catalogue
                      </h2>
                    </div>

                    {/* Jagged Yellow Starburst Badge "Home sweet home!" */}
                    <div className="rotate-[-4deg] border-2 border-black bg-[#fef08a] px-2 py-1 text-center shadow-[2px_2px_0_#000000]">
                      <span className="font-pixel text-[9px] font-bold text-[#b91c1c]">
                        ★ Home sweet home! ★
                      </span>
                    </div>
                  </div>

                  {/* Cozy Pixel Lounge Artwork Strip */}
                  <div className="mt-2 flex items-center justify-around border border-black bg-[#1e3a5f] px-2 py-1.5">
                    <FurniPreviewImg itemType="hc_sofa" alt="PC Club Sofa" size={44} />
                    <FurniPreviewImg itemType="fire_dragon" alt="Fire Dragon Lamp" size={44} />
                    <FurniPreviewImg itemType="throne" alt="Royal Throne" size={44} />
                    <FurniPreviewImg itemType="holo_dice" alt="Holo Dice" size={38} />
                  </div>
                </div>

                {/* Paint-Can & Wallpaper Roll Icon + Classic Welcome Copy */}
                <div
                  className={`flex items-start gap-2.5 border border-black p-2.5 ${
                    darkClient ? 'bg-[#0f172a] text-[#e2e8f0]' : 'bg-[#fffbeb] text-[#1f2937]'
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-black bg-[#f59e0b] text-black shadow-[1px_1px_0_#000]">
                    <Paintbrush className="h-6 w-6" />
                  </div>
                  <div className="text-[11px] leading-snug">
                    <p className="font-bold">Welcome to the PIXL Catalogue.</p>
                    <p className="mt-0.5">
                      It&apos;s packed full of fab things for your room — browse the ranges by clicking the tabs on the right.
                    </p>
                  </div>
                </div>

                {/* Quick Featured Ranges Preview */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const pcPage = pages.find((p) => p.caption === 'PIXL Club') ?? pages[0];
                      if (pcPage) {
                        setSelectedTab('page');
                        setActivePageId(pcPage.id);
                        const first = allEntries.find((e) => e.pageId === pcPage.id);
                        if (first) setSelectedFurniId(first.furniId);
                      }
                    }}
                    className="flex items-center gap-2 border border-black bg-[#fef3c7] p-1.5 text-left text-[#111827] hover:bg-[#fde68a] cursor-pointer"
                  >
                    <Crown className="h-4 w-4 shrink-0 text-[#b45309]" />
                    <div className="min-w-0">
                      <p className="font-pixel text-[9px] font-bold text-[#92400e]">PIXL Club</p>
                      <p className="truncate text-[10px] font-bold">PC Classics &amp; Teleporters</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const rarePage = pages.find((p) => p.caption.includes('Rares')) ?? pages[1] ?? pages[0];
                      if (rarePage) {
                        setSelectedTab('page');
                        setActivePageId(rarePage.id);
                        const first = allEntries.find((e) => e.pageId === rarePage.id);
                        if (first) setSelectedFurniId(first.furniId);
                      }
                    }}
                    className="flex items-center gap-2 border border-black bg-[#fee2e2] p-1.5 text-left text-[#111827] hover:bg-[#fecaca] cursor-pointer"
                  >
                    <Flame className="h-4 w-4 shrink-0 text-[#b91c1c]" />
                    <div className="min-w-0">
                      <p className="font-pixel text-[9px] font-bold text-[#991b1b]">Rares &amp; Dragons</p>
                      <p className="truncate text-[10px] font-bold">Thrones &amp; Dragon Lamps</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="cat-frontpage-credit-exchange"
                    onClick={() => {
                      const cePage =
                        pages.find((p) => p.caption === 'Credit Exchange') ??
                        pages[pages.length - 1] ??
                        pages[0];
                      if (cePage) {
                        setSelectedTab('page');
                        setActivePageId(cePage.id);
                        const first = allEntries.find((e) => e.pageId === cePage.id);
                        if (first) setSelectedFurniId(first.furniId);
                      }
                    }}
                    className="col-span-2 flex items-center justify-between gap-2 border border-black bg-[#fef08a] p-1.5 text-left text-[#111827] hover:bg-[#fde047] cursor-pointer shadow-[inset_0_1px_0_#ffffff]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Coins className="h-4 w-4 shrink-0 text-[#b45309]" />
                      <div className="min-w-0">
                        <p className="font-pixel text-[9px] font-bold text-[#92400e]">
                          Credit Exchange / Taler-Möbel
                        </p>
                        <p className="truncate text-[10px] font-bold">
                          Bronze (1c), Silver (5c), Gold (10c), Money Bag (20c) &amp; 24k Gold Bar (50c)
                        </p>
                      </div>
                    </div>
                    <span className="border border-black bg-[#d97706] px-1.5 py-0.5 font-pixel text-[8px] font-bold text-white shrink-0">
                      WECHSELSTUBE &raquo;
                    </span>
                  </button>
                </div>

                {/* Golden Pixel Coins Stack + Redeem Voucher Code Box */}
                <form
                  onSubmit={handleVoucherRedeem}
                  className={`border border-black p-2.5 space-y-1.5 ${
                    darkClient ? 'bg-[#111827]' : 'bg-[#f1f5f9]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-black bg-[#facc15] text-black">
                      <Coins className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-pixel text-[9px] font-bold uppercase text-[#b45309]">
                        Redeem Voucher Code
                      </p>
                      <p className="text-[10px] opacity-80">
                        Enter a PIXL voucher code for instant Taler, Duckets &amp; PC:
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                      placeholder="Enter voucher code..."
                      data-testid="catalogue-voucher-input"
                      className="flex-1 min-w-0 border border-black bg-white px-2 py-1 font-mono-num text-[11px] font-bold uppercase text-black focus:outline-none"
                    />
                    <button
                      type="submit"
                      data-testid="catalogue-voucher-redeem-btn"
                      className="border border-black bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-3 py-1 font-pixel text-[10px] font-bold text-white shadow-[inset_0_1px_0_#86efac] cursor-pointer"
                    >
                      Redeem
                    </button>
                  </div>
                </form>

                {feedback && (
                  <p
                    role="status"
                    className={`border border-black px-2 py-1 text-[10px] font-bold ${
                      feedback.ok
                        ? 'bg-[#dcfce7] text-[#14532d]'
                        : 'bg-[#fee2e2] text-[#7f1d1d]'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </div>
            ) : selectedTab === 'pets' && !searchQuery.trim() ? (
              /* === ADOPT A PET NOTEBOOK PAGE === */
              <div className="flex-1 min-h-0 flex flex-col space-y-2">
                <div className="shrink-0 border border-black bg-gradient-to-r from-[#5bb52c] to-[#3d8b18] px-2.5 py-1.5 text-white">
                  <h2 className="font-pixel text-xs">Adopt a PIXL Pet</h2>
                  <p className="text-[10px] text-white/95">
                    Golden Terriers, Tabby Kittens &amp; Baby Dragons roam your room!
                  </p>
                </div>

                {/* Selected Pet Stage */}
                <div
                  className={`shrink-0 flex items-center gap-2.5 border border-black p-2 ${
                    darkClient ? 'bg-[#0f172a]' : 'bg-[#f8fafc]'
                  }`}
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-black bg-[#1d4e78]">
                    <PixelPetCanvas species={selectedPet.species} size={54} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="truncate text-xs font-bold">{selectedPet.name}</h3>
                      <span className="border border-black bg-[#fef08a] px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-black">
                        {selectedPet.costCredits}c
                      </span>
                    </div>
                    <p className="text-[10px] opacity-80 leading-tight">{selectedPet.description}</p>
                    <input
                      id="cat-pet-name"
                      data-testid="cat-pet-name-input"
                      type="text"
                      maxLength={18}
                      value={petName}
                      onChange={(e) => setPetName(e.target.value)}
                      placeholder="Name your pet..."
                      className="w-full border border-black bg-white px-2 py-0.5 text-[11px] font-bold text-black"
                    />
                  </div>
                </div>

                {/* 3-Column Pet Grid */}
                <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-3 gap-1.5 content-start border border-black bg-[#d4d4d4] p-1.5">
                  {PET_CATALOGUE.map((pet) => {
                    const active = selectedSpecies === pet.species;
                    return (
                      <button
                        key={pet.species}
                        type="button"
                        data-testid={`cat-pet-${pet.species}`}
                        onClick={() => {
                          setSelectedSpecies(pet.species);
                          setPetName(
                            pet.species === 'golden_terrier'
                              ? 'Bello'
                              : pet.species === 'tabby_kitten'
                              ? 'Mimi'
                              : 'Sparky'
                          );
                          setFeedback(null);
                        }}
                        className={`flex flex-col items-center justify-between border p-1.5 text-center cursor-pointer ${
                          active
                            ? 'border-2 border-[#2b6cb0] bg-[#e8f3ff]'
                            : 'border-black bg-[#f3f4f6] hover:bg-white'
                        }`}
                      >
                        <PixelPetCanvas species={pet.species} size={42} />
                        <span className="mt-1 w-full truncate text-[9px] font-bold text-black">
                          {pet.name}
                        </span>
                        <span className="font-mono-num text-[9px] font-bold text-[#b45309]">
                          {pet.costCredits}c
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* === FURNITURE / RARE / SEARCH NOTEBOOK PAGE === */
              <div className="flex-1 min-h-0 flex flex-col space-y-1.5">
                {/* Category Header */}
                <div
                  className={`shrink-0 border border-black bg-gradient-to-r ${meta.headerBg} px-2.5 py-1 text-white`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <h2 className="font-pixel text-xs leading-tight">
                      {searchQuery.trim()
                        ? `Search: "${searchQuery.trim()}"`
                        : activePage.caption}
                    </h2>
                    <span className="border border-black bg-black/35 px-1.5 py-0.2 font-mono-num text-[9px] font-bold">
                      {pageItems.length} items
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-white/95 leading-tight truncate">
                    {meta.banner}
                  </p>
                </div>

                {/* Selected Item Stage (2x Sprite, Name, Description, LTD pill, 1x/2x/5x, Price) */}
                {selectedEntry && (
                  <div
                    className={`shrink-0 border border-black p-1.5 ${
                      darkClient ? 'bg-[#0f172a]' : 'bg-[#f8fafc]'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center border border-black bg-[#1d4e78]">
                        <FurniPreviewImg
                          itemType={selectedEntry.furniId}
                          alt={selectedEntry.catalogName}
                          size={50}
                        />
                        {(selectedEntry.isLtd || selectedEntry.isRare) && (
                          <span
                            className={`absolute top-0.5 left-0.5 border border-black px-1 py-0.2 font-pixel text-[7px] text-white ${
                              selectedEntry.isLtd ? 'bg-[#7c3aed]' : 'bg-[#b91c1c]'
                            }`}
                          >
                            {selectedEntry.isLtd ? 'LTD' : 'RARE'}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <h3 className="truncate text-xs font-bold">
                            {selectedEntry.catalogName}
                          </h3>
                          <span className="inline-flex items-center gap-1 border border-black bg-[#fef08a] px-1.5 py-0.2 font-mono-num text-[10px] font-bold text-black">
                            {selectedEntry.costCredits > 0 ? `${selectedEntry.costCredits * quantity}c` : ''}
                            {selectedEntry.costCredits > 0 && selectedEntry.costDuckets > 0 ? ' + ' : ''}
                            {selectedEntry.costDuckets > 0 ? `${selectedEntry.costDuckets * quantity}d` : ''}
                          </span>
                        </div>

                        <p className="text-[10px] opacity-85 leading-tight line-clamp-2">
                          {selectedEntry.description}
                        </p>

                        {/* 1x / 2x / 5x Quantity Selector */}
                        <div className="flex items-center justify-between gap-1 pt-0.5">
                          <span className="text-[9px] font-bold uppercase opacity-75">Qty:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 5].map((q) => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => setQuantity(q)}
                                className={`border border-black px-1.5 py-0.2 font-mono-num text-[9px] font-bold cursor-pointer ${
                                  quantity === q
                                    ? 'bg-[#2b6ca3] text-white'
                                    : 'bg-[#e5e7eb] text-black hover:bg-white'
                                }`}
                              >
                                {q}x
                              </button>
                            ))}
                          </div>
                        </div>

                        {selectedEntry.engravable && (
                          <div className="pt-1">
                            <input
                              id="cat-trophy-engraving"
                              data-testid="cat-trophy-engraving-input"
                              type="text"
                              maxLength={80}
                              value={engravingText}
                              onChange={(e) => setEngravingText(e.target.value)}
                              placeholder="Enter trophy engraving dedication..."
                              className="w-full border border-black bg-[#fffbeb] px-2 py-0.5 text-[10px] font-bold text-black"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* High-Density 2008 Pixel Item Grid (grid-cols-3 sm:grid-cols-4 gap-1 p-1, 12-15 items visible) */}
                <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-1 content-start border border-black bg-[#d4d4d4] p-1">
                  {pageItems.map((item) => {
                    const active = selectedEntry?.furniId === item.furniId;
                    const badgeLabel = item.isLtd
                      ? 'LTD'
                      : item.isRare
                        ? 'RARE'
                        : item.hcOnly
                          ? 'PC'
                          : null;
                    return (
                      <button
                        key={`${item.pageId}-${item.furniId}-${item.dbId ?? ''}`}
                        type="button"
                        data-testid={`cat-item-${item.furniId}`}
                        title={item.catalogName}
                        aria-label={item.catalogName}
                        onClick={() => {
                          setSelectedFurniId(item.furniId);
                          setQuantity(1);
                          setFeedback(null);
                        }}
                        className={`relative flex h-[56px] items-center justify-center p-0.5 text-center cursor-pointer ${
                          active
                            ? 'border-2 border-[#fc6204] bg-[#e8f3ff] shadow-[inset_0_0_0_1px_#2b6cb0]'
                            : 'border border-[#7a7a7a] bg-[#f3f4f6] hover:bg-white'
                        }`}
                      >
                        {badgeLabel && (
                          <span
                            className={`absolute top-0.5 left-0.5 z-10 border border-black px-0.5 font-pixel text-[6px] leading-tight ${
                              badgeLabel === 'LTD'
                                ? 'bg-[#7c3aed] text-white'
                                : badgeLabel === 'RARE'
                                  ? 'bg-[#b91c1c] text-white'
                                  : 'bg-[#eab308] text-black'
                            }`}
                          >
                            {badgeLabel}
                          </span>
                        )}
                        <FurniPreviewImg itemType={item.furniId} alt={item.catalogName} size={44} />
                        <span className="absolute bottom-0.5 right-0.5 z-10 border border-black/40 bg-white/90 px-0.5 font-mono-num text-[8px] font-bold leading-none text-[#b45309]">
                          {item.costCredits > 0 ? `${item.costCredits}c` : ''}
                          {item.costCredits > 0 && item.costDuckets > 0 ? '+' : ''}
                          {item.costDuckets > 0 ? `${item.costDuckets}d` : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Action Bar Pinned at Bottom of Left Notebook Page */}
          <div
            className={`shrink-0 border-t border-black px-2.5 py-2 space-y-1.5 ${
              darkClient ? 'bg-[#0f172a]' : 'bg-[#ececec]'
            }`}
          >
            {showGiftInput && selectedTab !== 'frontpage' && (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={giftRecipient}
                  onChange={(e) => setGiftRecipient(e.target.value)}
                  placeholder="Gift recipient username..."
                  className="flex-1 min-w-0 border border-black bg-white px-2 py-0.5 text-[10px] font-bold text-black"
                />
                <button
                  type="button"
                  onClick={() => handlePurchase(true)}
                  className="border border-black bg-[#f59e0b] px-2 py-0.5 text-[10px] font-bold text-black cursor-pointer"
                >
                  Send Gift
                </button>
              </div>
            )}

            {feedback && selectedTab !== 'frontpage' && (
              <p
                role="status"
                className={`border border-black px-2 py-1 text-[10px] font-bold ${
                  feedback.ok
                    ? 'bg-[#dcfce7] text-[#14532d]'
                    : 'bg-[#fee2e2] text-[#7f1d1d]'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <div className="flex items-center justify-between gap-2">
              {selectedTab === 'frontpage' && !searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTab('page');
                    setActivePageId(pages[0]?.id ?? 1);
                  }}
                  className="w-full border border-black bg-gradient-to-b from-[#4ade80] to-[#16a34a] py-1.5 font-pixel text-[11px] font-bold text-white shadow-[inset_0_1px_0_#86efac,0_1px_0_#000] cursor-pointer"
                >
                  Browse Furniture Ranges &raquo;
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-testid={selectedTab === 'pets' ? 'cat-adopt-pet-btn' : 'cat-buy-btn'}
                    onClick={() => handlePurchase(false)}
                    style={{
                      background: 'linear-gradient(180deg, #4ade80 0%, #16a34a 100%)',
                    }}
                    className="flex-1 border border-black py-1.5 font-pixel text-[11px] font-bold text-white shadow-[inset_0_1px_0_#86efac,0_1px_0_#000] cursor-pointer"
                  >
                    {selectedTab === 'pets' ? 'Adopt Pet' : 'Buy'}
                  </button>
                  <button
                    type="button"
                    data-testid="cat-buy-gift-btn"
                    onClick={() => setShowGiftInput((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1 border border-black bg-gradient-to-b from-[#ffffff] to-[#d4d4d4] px-2.5 py-1.5 text-[11px] font-bold text-black shadow-[inset_0_1px_0_#fff,0_1px_0_#000] cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5 text-[#b91c1c]" />
                    <span>Buy as gift</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. RIGHT PANE (37% WIDTH): THE STEEL-BLUE TABBED INDEX DRAWER       */}
        {/* =================================================================== */}
        <aside className="flex flex-col justify-between bg-[#5a84ab] border-2 border-l-0 border-black rounded-tr-lg min-h-[470px] max-h-[88vh] overflow-hidden">
          {/* Top Dithered Pixel Grip Bar with Square [X] Close Button */}
          <div className="shrink-0 flex items-center justify-between gap-1 border-b border-black bg-[#3a75a8] px-2 py-1.5">
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-pixel text-[10px] font-bold text-white truncate">
                INDEX
              </span>
              <span className="font-mono-num text-[9px] font-bold text-[#dbeafe]">
                ({allEntries.length})
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Catalogue"
              data-testid="catalogue-close-btn"
              className="flex h-4 w-4 shrink-0 items-center justify-center border border-black bg-[#c83232] text-[10px] font-bold leading-none text-white hover:bg-[#991b1b] cursor-pointer"
            >
              ×
            </button>
          </div>

          {/* Compact White Search... Filter Input */}
          <div className="shrink-0 border-b border-black bg-[#4b7399] p-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#4b5563]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim()) {
                    setSelectedTab('page');
                  }
                }}
                placeholder="Search..."
                data-testid="catalogue-search-input"
                className="w-full border border-black bg-white py-0.5 pl-6 pr-1.5 text-[10px] font-bold text-black placeholder:text-[#6b7280] focus:outline-none"
              />
            </div>
          </div>

          {/* Vertically Scrollable Stack of Classic Beveled Index Tabs */}
          <nav
            aria-label="Catalogue sections"
            className="flex-1 overflow-y-auto py-1.5 pr-1.5 space-y-0.5"
          >
            {/* Frontpage Tab */}
            <button
              type="button"
              data-testid="cat-tab-frontpage"
              onClick={() => {
                setSearchQuery('');
                setSelectedTab('frontpage');
                setFeedback(null);
              }}
              className={`flex w-full items-center justify-between gap-1 border border-black px-2 py-1.5 text-left text-[11px] cursor-pointer ${
                selectedTab === 'frontpage' && !searchQuery.trim()
                  ? 'border-l-0 bg-white text-black font-bold -ml-[2px] pl-2.5'
                  : 'bg-[#dcdcdc] hover:bg-[#eaeaea] text-[#111111] font-semibold border-b-[#7a7a7a]'
              }`}
            >
              <span className="truncate">Frontpage</span>
              <Sparkles className="h-3 w-3 shrink-0 text-[#d97706]" />
            </button>

            {/* All 10 Deduplicated Furniture / Rare / PIXL Club Tabs */}
            {pages.map((pg) => {
              const active =
                selectedTab === 'page' &&
                !searchQuery.trim() &&
                activePage.id === pg.id;
              const count = allEntries.filter((e) => e.pageId === pg.id).length;
              const sMeta = SECTION_DESCRIPTIONS[pg.caption];
              return (
                <button
                  key={pg.id}
                  type="button"
                  data-testid={`cat-page-${pg.id}`}
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTab('page');
                    setActivePageId(pg.id);
                    setFeedback(null);
                    const first = allEntries.find((e) => e.pageId === pg.id);
                    if (first) setSelectedFurniId(first.furniId);
                  }}
                  className={`flex w-full items-center justify-between gap-1 border border-black px-2 py-1.5 text-left text-[11px] cursor-pointer ${
                    active
                      ? 'border-l-0 bg-white text-black font-bold -ml-[2px] pl-2.5'
                      : 'bg-[#dcdcdc] hover:bg-[#eaeaea] text-[#111111] font-semibold border-b-[#7a7a7a]'
                  }`}
                >
                  <span className="truncate">{pg.caption}</span>
                  <span className="flex items-center gap-0.5 shrink-0">
                    {sMeta?.tag && (
                      <span
                        className={`border border-black px-1 py-0.2 font-pixel text-[6px] leading-none ${
                          sMeta.tag === 'RARE'
                            ? 'bg-[#b91c1c] text-white'
                            : sMeta.tag === 'PC'
                            ? 'bg-[#eab308] text-black'
                            : 'bg-[#16a34a] text-white'
                        }`}
                      >
                        {sMeta.tag}
                      </span>
                    )}
                    <span className="font-mono-num text-[9px] text-[#4b5563]">
                      ({count})
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Adopt a Pet Tab */}
            <button
              type="button"
              data-testid="cat-section-pets"
              onClick={() => {
                setSearchQuery('');
                setSelectedTab('pets');
                setFeedback(null);
              }}
              className={`flex w-full items-center justify-between gap-1 border border-black px-2 py-1.5 text-left text-[11px] cursor-pointer ${
                selectedTab === 'pets' && !searchQuery.trim()
                  ? 'border-l-0 bg-white text-black font-bold -ml-[2px] pl-2.5'
                  : 'bg-[#dcdcdc] hover:bg-[#eaeaea] text-[#111111] font-semibold border-b-[#7a7a7a]'
              }`}
            >
              <span className="inline-flex items-center gap-1 truncate">
                <PawPrint className="h-3 w-3 shrink-0 text-[#15803d]" />
                <span className="truncate">Adopt a Pet</span>
              </span>
              <span className="border border-black bg-[#16a34a] px-1 py-0.2 font-pixel text-[6px] text-white">
                PETS
              </span>
            </button>
          </nav>

          {/* Bottom Steel-Blue Footer Note */}
          <div className="shrink-0 border-t border-black bg-[#3a75a8] px-2 py-1 text-[9px] font-bold text-white/95 flex items-center justify-between">
            <span>PIXL Catalogue v2008</span>
            <Trophy className="h-3 w-3 text-[#fde047]" />
          </div>
        </aside>
      </div>
    </div>
  );
}
