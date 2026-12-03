import { CLOTHING_PALETTE, HAIR_PALETTE, SKIN_PALETTE } from './data';
import type {
  AccessoryStyle,
  BeardMaskStyle,
  BottomsStyle,
  ExpressionStyle,
  GlassesStyle,
  HairStyle,
  HatStyle,
  LookConfig,
  ShirtStyle,
  ShoesStyle,
} from './types';

export interface WardrobeStyleOption<T extends string> {
  id: T;
  label: string;
  hcOnly?: boolean;
  genderHint?: 'M' | 'F';
  subCategory?: string;
  removable?: boolean;
}

export interface WardrobeColorOption {
  name: string;
  hex: string;
  hcOnly?: boolean;
}

export type WardrobeMainCategory = 'body' | 'head' | 'tops' | 'bottoms' | 'accessories';

export type WardrobeSubCategory =
  | 'gender_skin'
  | 'hairstyles'
  | 'hats'
  | 'face'
  | 'glasses'
  | 'beards_masks'
  | 'tshirts'
  | 'jackets'
  | 'hoodies'
  | 'trousers'
  | 'shorts_skirts'
  | 'shoes'
  | 'scarves_ties'
  | 'belts_chains'
  | 'backpacks';

export const WARDROBE_HAIR_STYLES: WardrobeStyleOption<HairStyle>[] = [
  { id: 'none', label: 'Bald / Shaved', subCategory: 'hairstyles', removable: true },
  // Women's / Long Styles
  { id: 'long', label: 'Long Wavy Locks', genderHint: 'F', subCategory: 'hairstyles' },
  { id: 'ponytail', label: 'High Ponytail', genderHint: 'F', subCategory: 'hairstyles' },
  { id: 'pigtails', label: 'Twin Pigtails', genderHint: 'F', subCategory: 'hairstyles' },
  { id: 'bob', label: 'Sleek Bob', genderHint: 'F', subCategory: 'hairstyles' },
  { id: 'side_fringe', label: 'Side-Swept Fringe', genderHint: 'F', subCategory: 'hairstyles' },
  { id: 'curls', label: 'Curly Afro Puff', subCategory: 'hairstyles' },
  { id: 'braided_crown', label: 'Braided Crown (PC)', genderHint: 'F', hcOnly: true, subCategory: 'hairstyles' },
  { id: 'princess_bun', label: 'Princess Bun (PC)', genderHint: 'F', hcOnly: true, subCategory: 'hairstyles' },
  // Men's / Short Styles
  { id: 'quiff', label: 'Classic Quiff', genderHint: 'M', subCategory: 'hairstyles' },
  { id: 'spiky', label: 'Spiky Punk', genderHint: 'M', subCategory: 'hairstyles' },
  { id: 'messy', label: 'Messy Fringe', genderHint: 'M', subCategory: 'hairstyles' },
  { id: 'buzzcut', label: 'Fade Buzzcut', genderHint: 'M', subCategory: 'hairstyles' },
  { id: 'side_part', label: 'Side Part', genderHint: 'M', subCategory: 'hairstyles' },
  { id: 'bowl_cut', label: 'Retro Bowl Cut', genderHint: 'M', subCategory: 'hairstyles' },
  { id: 'dreadlocks', label: 'Island Dreadlocks (PC)', hcOnly: true, subCategory: 'hairstyles' },
  { id: 'mohawk', label: 'Punk Mohawk (PC)', hcOnly: true, subCategory: 'hairstyles' },
  { id: 'pompadour', label: 'Retro Pompadour (PC)', genderHint: 'M', hcOnly: true, subCategory: 'hairstyles' },
];

export const WARDROBE_EXPRESSIONS: WardrobeStyleOption<ExpressionStyle>[] = [
  { id: 'happy', label: 'Happy Grin', subCategory: 'face' },
  { id: 'cool', label: 'Cool Focus', subCategory: 'face' },
  { id: 'cheeky', label: 'Cheeky Smile', subCategory: 'face' },
  { id: 'wink', label: 'Playful Wink', subCategory: 'face' },
  { id: 'surprised', label: 'Surprised O!', subCategory: 'face' },
  { id: 'serene', label: 'Chill Calm (PC)', hcOnly: true, subCategory: 'face' },
];

export const WARDROBE_HAT_STYLES: WardrobeStyleOption<HatStyle>[] = [
  { id: 'none', label: 'Remove Hat', subCategory: 'hats', removable: true },
  { id: 'rasta_beanie', label: 'Rasta Beanie', subCategory: 'hats' },
  { id: 'skull_cap', label: 'Skull Cap', subCategory: 'hats' },
  { id: 'santa_hat', label: 'Santa Hat', subCategory: 'hats' },
  { id: 'reindeer_antlers', label: 'Reindeer Antlers', subCategory: 'hats' },
  { id: 'bunny_ears', label: 'White Bunny Ears', subCategory: 'hats' },
  { id: 'paper_bag_mask', label: 'Paper Bag Mask', subCategory: 'hats' },
  { id: 'top_hat', label: 'Black Top Hat', subCategory: 'hats' },
  { id: 'wizard_hat', label: 'Wizard Hat', subCategory: 'hats' },
  { id: 'knight_helmet', label: 'Knight Visor Helmet', subCategory: 'hats' },
  { id: 'army_helmet', label: 'Pickelhaube / Army Helmet', subCategory: 'hats' },
  { id: 'cowboy_hat', label: 'Cowboy Hat', subCategory: 'hats' },
  { id: 'sombrero', label: 'Sombrero', subCategory: 'hats' },
  { id: 'pom_beanie', label: 'Striped Winter Pom-Pom Beanie', subCategory: 'hats' },
  { id: 'crown', label: 'Royal Crown (PC)', hcOnly: true, subCategory: 'hats' },
  { id: 'headphones', label: 'DJ Headphones', subCategory: 'hats' },
  { id: 'bear_earflap_hat', label: 'Bear Earflap Hat', subCategory: 'hats' },
  { id: 'cap', label: 'Snapback Cap', subCategory: 'hats' },
  { id: 'beanie', label: 'Classic Knit Beanie', subCategory: 'hats' },
  { id: 'beret', label: 'French Beret', genderHint: 'F', subCategory: 'hats' },
  { id: 'tiara', label: 'Diamond Tiara (PC)', genderHint: 'F', hcOnly: true, subCategory: 'hats' },
  { id: 'devil_horns', label: 'Crimson Devil Horns (PC)', hcOnly: true, subCategory: 'hats' },
  { id: 'angel_halo', label: 'Glowing Angel Halo (PC)', hcOnly: true, subCategory: 'hats' },
  { id: 'cat_ears', label: 'Pixel Cat Ears', genderHint: 'F', subCategory: 'hats' },
  { id: 'flower_clip', label: 'Hibiscus Hair Flower', genderHint: 'F', subCategory: 'hats' },
];

export const WARDROBE_GLASSES_STYLES: WardrobeStyleOption<GlassesStyle>[] = [
  { id: 'none', label: 'Remove Glasses', subCategory: 'glasses', removable: true },
  { id: 'aviator_shades', label: 'Aviator Sunglasses', subCategory: 'glasses' },
  { id: 'visor_shades', label: 'Pixel Visor Shades', subCategory: 'glasses' },
  { id: 'nerd_glasses', label: 'Nerd Glasses', subCategory: 'glasses' },
  { id: 'eye_patch', label: 'Pirate Eye Patch', subCategory: 'glasses' },
  { id: 'monocle', label: 'Golden Monocle (PC)', hcOnly: true, subCategory: 'glasses' },
];

export const WARDROBE_BEARD_MASK_STYLES: WardrobeStyleOption<BeardMaskStyle>[] = [
  { id: 'none', label: 'Remove Beard / Mask', subCategory: 'beards_masks', removable: true },
  { id: 'full_beard', label: 'Full Beard & Mustache', genderHint: 'M', subCategory: 'beards_masks' },
  { id: 'mustache', label: 'Handlebar Mustache', genderHint: 'M', subCategory: 'beards_masks' },
  { id: 'goatee', label: 'Goatee & Soul Patch', genderHint: 'M', subCategory: 'beards_masks' },
  { id: 'paper_bag_mask', label: 'Paper Bag Mask', subCategory: 'beards_masks' },
  { id: 'bandit_mask', label: 'Bandit Domino Mask', subCategory: 'beards_masks' },
  { id: 'gas_mask', label: 'Cyber Respirator (PC)', hcOnly: true, subCategory: 'beards_masks' },
];

export const WARDROBE_SHIRT_STYLES: WardrobeStyleOption<ShirtStyle>[] = [
  // T-Shirts & Tanks
  { id: 'tee', label: 'Classic Crew Tee', subCategory: 'tshirts' },
  { id: 'stripes', label: 'Striped Sailor Tee', subCategory: 'tshirts' },
  { id: 'tank', label: 'Ribbed Tank Top', subCategory: 'tshirts' },
  { id: 'halter', label: 'Summer Halter', genderHint: 'F', subCategory: 'tshirts' },
  { id: 'offshoulder', label: 'Off-Shoulder Top', genderHint: 'F', subCategory: 'tshirts' },
  { id: 'sailor_blouse', label: 'Sailor Ribbon Blouse', genderHint: 'F', subCategory: 'tshirts' },
  { id: 'dress', label: 'Cocktail Dress', genderHint: 'F', subCategory: 'tshirts' },
  // Jackets & Suits
  { id: 'suit', label: 'Tuxedo Bowtie & Suit Jacket', subCategory: 'jackets' },
  { id: 'varsity', label: 'Varsity Letterman Jacket', genderHint: 'M', subCategory: 'jackets' },
  { id: 'leather_jacket', label: 'Biker Leather Jacket (PC)', hcOnly: true, subCategory: 'jackets' },
  { id: 'track_jacket', label: 'Sport Track Jacket', subCategory: 'jackets' },
  { id: 'crop_cardigan', label: 'Cropped Cardigan', genderHint: 'F', subCategory: 'jackets' },
  // Hoodies & Sweaters
  { id: 'hoodie', label: 'PIXL Street Hoodie', subCategory: 'hoodies' },
  { id: 'turtleneck', label: 'Cozy Knit Turtleneck', subCategory: 'hoodies' },
  { id: 'vneck_sweater', label: 'Preppy V-Neck Sweater', subCategory: 'hoodies' },
  { id: 'zip_hoodie', label: 'Two-Tone Zip Hoodie (PC)', hcOnly: true, subCategory: 'hoodies' },
];

export const WARDROBE_BOTTOMS_STYLES: WardrobeStyleOption<BottomsStyle>[] = [
  // Trousers & Jeans
  { id: 'jeans', label: 'Classic Straight Jeans', subCategory: 'trousers' },
  { id: 'cargo_pants', label: 'Cargo Pants', subCategory: 'trousers' },
  { id: 'chinos', label: 'Tailored Suit Trousers', subCategory: 'trousers' },
  { id: 'track_pants', label: 'Stripe Track Pants', subCategory: 'trousers' },
  // Shorts & Skirts
  { id: 'cargo_shorts', label: 'Summer Cargo Shorts', subCategory: 'shorts_skirts' },
  { id: 'pleated_skirt', label: 'Pleated Mini Skirt', genderHint: 'F', subCategory: 'shorts_skirts' },
  { id: 'denim_skirt', label: 'A-Line Denim Skirt', genderHint: 'F', subCategory: 'shorts_skirts' },
  { id: 'swim_trunks', label: 'Lido Boardshorts', subCategory: 'shorts_skirts' },
];

export const WARDROBE_SHOES_STYLES: WardrobeStyleOption<ShoesStyle>[] = [
  { id: 'sneakers', label: 'Retro Skate Sneakers', subCategory: 'shoes' },
  { id: 'boots', label: 'Heavy Combat & Timber Boots', subCategory: 'shoes' },
  { id: 'loafers', label: 'Polished Dress Shoes', subCategory: 'shoes' },
  { id: 'high_tops', label: 'Pro High-Top Sneakers (PC)', hcOnly: true, subCategory: 'shoes' },
];

export const WARDROBE_NECK_ACCESSORIES: WardrobeStyleOption<AccessoryStyle>[] = [
  { id: 'none', label: 'Remove Neckwear', subCategory: 'scarves_ties', removable: true },
  { id: 'bowtie', label: 'Tuxedo Bowtie', subCategory: 'scarves_ties' },
  { id: 'necktie', label: 'Silk Power Tie', subCategory: 'scarves_ties' },
  { id: 'scarf', label: 'Cozy Knit Scarf', subCategory: 'scarves_ties' },
];

export const WARDROBE_BELT_ACCESSORIES: WardrobeStyleOption<AccessoryStyle>[] = [
  { id: 'none', label: 'Remove Belt / Chain', subCategory: 'belts_chains', removable: true },
  { id: 'gold_chain', label: 'Gold Bling Chain (PC)', hcOnly: true, subCategory: 'belts_chains' },
  { id: 'studded_belt', label: 'Rock Studded Belt', subCategory: 'belts_chains' },
  { id: 'hc_belt', label: 'PIXL Club Champion Belt (PC)', hcOnly: true, subCategory: 'belts_chains' },
];

export const WARDROBE_BACK_ACCESSORIES: WardrobeStyleOption<AccessoryStyle>[] = [
  { id: 'none', label: 'Remove Back Gear', subCategory: 'backpacks', removable: true },
  { id: 'backpack', label: 'Explorer Canvas Backpack', subCategory: 'backpacks' },
  { id: 'messenger_bag', label: 'Crossbody Satchel', subCategory: 'backpacks' },
  { id: 'angel_wings', label: 'Pixel Angel Wings (PC)', hcOnly: true, subCategory: 'backpacks' },
];

export const WARDROBE_ACCESSORIES: WardrobeStyleOption<AccessoryStyle>[] = [
  { id: 'none', label: 'None', removable: true },
  { id: 'rasta_beanie', label: 'Rasta Beanie' },
  { id: 'skull_cap', label: 'Skull Cap' },
  { id: 'santa_hat', label: 'Santa Hat' },
  { id: 'reindeer_antlers', label: 'Reindeer Antlers' },
  { id: 'bunny_ears', label: 'White Bunny Ears' },
  { id: 'paper_bag_mask', label: 'Paper Bag Mask' },
  { id: 'top_hat', label: 'Black Top Hat' },
  { id: 'wizard_hat', label: 'Wizard Hat' },
  { id: 'knight_helmet', label: 'Knight Visor Helmet' },
  { id: 'army_helmet', label: 'Pickelhaube / Army Helmet' },
  { id: 'cowboy_hat', label: 'Cowboy Hat' },
  { id: 'sombrero', label: 'Sombrero' },
  { id: 'pom_beanie', label: 'Striped Winter Pom-Pom Beanie' },
  { id: 'crown', label: 'Gold Royal Crown (PC)', hcOnly: true },
  { id: 'headphones', label: 'DJ Headphones' },
  { id: 'bear_earflap_hat', label: 'Bear Earflap Hat' },
  { id: 'aviator_shades', label: 'Aviator Sunglasses' },
  { id: 'visor_shades', label: 'Pixel Visor Shades' },
  { id: 'nerd_glasses', label: 'Nerd Glasses' },
  { id: 'eye_patch', label: 'Eye Patch' },
  { id: 'full_beard', label: 'Full Beard / Mustache' },
  { id: 'bowtie', label: 'Tuxedo Bowtie' },
  { id: 'necktie', label: 'Silk Power Tie' },
  { id: 'scarf', label: 'Cozy Knit Scarf' },
  { id: 'gold_chain', label: 'Gold Bling Chain (PC)', hcOnly: true },
  { id: 'studded_belt', label: 'Rock Studded Belt' },
  { id: 'backpack', label: 'Explorer Backpack' },
  { id: 'tiara', label: 'Diamond Tiara (PC)', genderHint: 'F', hcOnly: true },
  { id: 'cap', label: 'Snapback Cap' },
  { id: 'beanie', label: 'Winter Beanie' },
  { id: 'beret', label: 'French Beret', genderHint: 'F' },
  { id: 'devil_horns', label: 'Crimson Devil Horns (PC)', hcOnly: true },
  { id: 'angel_halo', label: 'Glowing Angel Halo (PC)', hcOnly: true },
  { id: 'cat_ears', label: 'Pixel Cat Ears', genderHint: 'F' },
  { id: 'flower_clip', label: 'Hibiscus Hair Flower', genderHint: 'F' },
  { id: 'sunglasses', label: 'Aviator Shades' },
];

const HC_COLOR_HEXES = new Set(['#f59e0b', '#7c3aed', '#0ea5e9', '#ec4899', '#e5e7eb']);

export const WARDROBE_SKIN_COLORS: WardrobeColorOption[] = [
  ...SKIN_PALETTE.map((c) => ({ ...c })),
  { name: 'Warm Honey', hex: '#d99b66' },
  { name: 'Deep Espresso', hex: '#5c3820' },
  { name: 'Porcelain Rose', hex: '#ffe8d6' },
];

export const WARDROBE_HAIR_COLORS: WardrobeColorOption[] = HAIR_PALETTE.map((c) => ({
  ...c,
  hcOnly: HC_COLOR_HEXES.has(c.hex.toLowerCase()),
}));

export const WARDROBE_CLOTHING_COLORS: WardrobeColorOption[] = CLOTHING_PALETTE.map((c) => ({
  ...c,
  hcOnly: HC_COLOR_HEXES.has(c.hex.toLowerCase()),
}));

/**
 * 24-Swatch 2008 Color Palette (16 Classic Shades + 8 Bottom PC Club Shades)
 */
export const WARDROBE_2008_HAIR_PALETTE_24: WardrobeColorOption[] = [
  // 16 Classic Shades (2 rows of 8)
  { name: 'Jet Black', hex: '#232024' },
  { name: 'Charcoal Ash', hex: '#3f3d42' },
  { name: 'Dark Espresso', hex: '#4a2c18' },
  { name: 'Chestnut Brown', hex: '#6e3f23' },
  { name: 'Warm Walnut', hex: '#8c5230' },
  { name: 'Honey Caramel', hex: '#b5783a' },
  { name: 'Golden Blonde', hex: '#f2c94c' },
  { name: 'Platinum Blonde', hex: '#fef08a' },
  { name: 'Auburn Copper', hex: '#b4431c' },
  { name: 'Ginger Flame', hex: '#d9622b' },
  { name: 'Crimson Ruby', hex: '#b91c1c' },
  { name: 'Cherry Red', hex: '#e11d48' },
  { name: 'Sandy Tan', hex: '#d6b485' },
  { name: 'Silver Frost', hex: '#94a3b8' },
  { name: 'Snow White', hex: '#e5e7eb' },
  { name: 'Cocoa Bark', hex: '#573a28' },
  // 8 Bottom PIXL Club (PC) Shades
  { name: 'PC Electric Cyan', hex: '#0ea5e9', hcOnly: true },
  { name: 'PC Bubblegum Pink', hex: '#ec4899', hcOnly: true },
  { name: 'PC Royal Violet', hex: '#7c3aed', hcOnly: true },
  { name: 'PC Emerald Mint', hex: '#10b981', hcOnly: true },
  { name: 'PC Solar Gold', hex: '#f59e0b', hcOnly: true },
  { name: 'PC Cobalt Blue', hex: '#2563eb', hcOnly: true },
  { name: 'PC Toxic Lime', hex: '#84cc16', hcOnly: true },
  { name: 'PC Pure Pearl', hex: '#f8fafc', hcOnly: true },
];

export const WARDROBE_2008_CLOTHING_PALETTE_24: WardrobeColorOption[] = [
  // 16 Classic Shades (2 rows of 8)
  { name: 'Classic White', hex: '#f3efe0' },
  { name: 'Stone Grey', hex: '#94a3b8' },
  { name: 'Slate Charcoal', hex: '#343a40' },
  { name: 'Obsidian Black', hex: '#18181b' },
  { name: 'PIXL Blue', hex: '#2b7de9' },
  { name: 'Navy Denim', hex: '#1e3a8a' },
  { name: 'Sky Aqua', hex: '#38bdf8' },
  { name: 'Emerald Green', hex: '#1e9d54' },
  { name: 'Army Olive', hex: '#4d7c0f' },
  { name: 'Forest Pine', hex: '#14532d' },
  { name: 'Crimson Red', hex: '#c83232' },
  { name: 'Burgundy Wine', hex: '#881337' },
  { name: 'Sunset Orange', hex: '#ea580c' },
  { name: 'Mustard Gold', hex: '#eab308' },
  { name: 'Khaki Tan', hex: '#c29b61' },
  { name: 'Rose Pink', hex: '#eb6fa8' },
  // 8 Bottom PIXL Club (PC) Shades
  { name: 'PC Imperial Gold', hex: '#f59e0b', hcOnly: true },
  { name: 'PC Royal Purple', hex: '#7c3aed', hcOnly: true },
  { name: 'PC Cyber Cyan', hex: '#0ea5e9', hcOnly: true },
  { name: 'PC Hot Magenta', hex: '#ec4899', hcOnly: true },
  { name: 'PC Platinum Silk', hex: '#e5e7eb', hcOnly: true },
  { name: 'PC Jade Velvet', hex: '#059669', hcOnly: true },
  { name: 'PC Ruby Satin', hex: '#dc2626', hcOnly: true },
  { name: 'PC Midnight Indigo', hex: '#312e81', hcOnly: true },
];

const HAT_IDS = new Set<string>(WARDROBE_HAT_STYLES.map((h) => h.id));
const GLASSES_IDS = new Set<string>([
  ...WARDROBE_GLASSES_STYLES.map((g) => g.id),
  'sunglasses',
]);
const BEARD_MASK_IDS = new Set<string>([
  ...WARDROBE_BEARD_MASK_STYLES.map((b) => b.id),
  'beard',
]);
const NECK_IDS = new Set<string>(WARDROBE_NECK_ACCESSORIES.map((n) => n.id));
const BELT_IDS = new Set<string>(WARDROBE_BELT_ACCESSORIES.map((b) => b.id));
const BACK_IDS = new Set<string>(WARDROBE_BACK_ACCESSORIES.map((b) => b.id));

/**
 * Resolves all distinct avatar clothing/hat/glasses/beard/accessory layers from a LookConfig,
 * mapping legacy single `look.accessory` values into their proper layer slot automatically.
 */
export function resolveLookLayers(look: LookConfig): {
  hatStyle: HatStyle;
  glassesStyle: GlassesStyle;
  beardStyle: BeardMaskStyle;
  neckStyle: AccessoryStyle;
  beltStyle: AccessoryStyle;
  backStyle: AccessoryStyle;
  bottomsStyle: BottomsStyle;
  shoesStyle: ShoesStyle;
} {
  const acc = (look.accessory || 'none') as string;
  let hatStyle: HatStyle = look.hatStyle ?? 'none';
  let glassesStyle: GlassesStyle = look.glassesStyle ?? 'none';
  let beardStyle: BeardMaskStyle = look.beardStyle ?? 'none';
  let neckStyle: AccessoryStyle = look.neckStyle ?? 'none';
  let beltStyle: AccessoryStyle = look.beltStyle ?? 'none';
  let backStyle: AccessoryStyle = look.backStyle ?? 'none';

  if (acc !== 'none') {
    if (acc === 'paper_bag_mask') {
      if (hatStyle === 'none' && beardStyle === 'none') {
        hatStyle = 'paper_bag_mask';
      }
    } else if (HAT_IDS.has(acc) && hatStyle === 'none' && look.hatStyle === undefined) {
      hatStyle = acc as HatStyle;
    } else if (GLASSES_IDS.has(acc) && glassesStyle === 'none' && look.glassesStyle === undefined) {
      glassesStyle = (acc === 'sunglasses' ? 'aviator_shades' : acc) as GlassesStyle;
    } else if (BEARD_MASK_IDS.has(acc) && beardStyle === 'none' && look.beardStyle === undefined) {
      beardStyle = (acc === 'beard' ? 'full_beard' : acc) as BeardMaskStyle;
    } else if (NECK_IDS.has(acc) && neckStyle === 'none' && look.neckStyle === undefined) {
      neckStyle = acc as AccessoryStyle;
    } else if (BELT_IDS.has(acc) && beltStyle === 'none' && look.beltStyle === undefined) {
      beltStyle = acc as AccessoryStyle;
    } else if (BACK_IDS.has(acc) && backStyle === 'none' && look.backStyle === undefined) {
      backStyle = acc as AccessoryStyle;
    }
  }

  if (look.gender === 'F' && (beardStyle === 'full_beard' || beardStyle === 'beard' || beardStyle === 'mustache' || beardStyle === 'goatee')) {
    beardStyle = 'none';
  }

  const defaultBottoms: BottomsStyle =
    look.bottomsStyle ??
    (look.gender === 'F' && (look.shirtStyle === 'sailor_blouse' || look.shirtStyle === 'crop_cardigan')
      ? 'pleated_skirt'
      : 'jeans');

  const defaultShoes: ShoesStyle = look.shoesStyle ?? 'sneakers';

  return {
    hatStyle,
    glassesStyle,
    beardStyle,
    neckStyle,
    beltStyle,
    backStyle,
    bottomsStyle: defaultBottoms,
    shoesStyle: defaultShoes,
  };
}

export const MALE_STARTER_PRESETS: LookConfig[] = [
  {
    gender: 'M',
    skinColor: '#f5cba7',
    hairStyle: 'quiff',
    hairColor: '#6e3f23',
    expression: 'happy',
    shirtStyle: 'hoodie',
    shirtColor: '#2b7de9',
    shirtSecondaryColor: '#f3efe0',
    bottomsStyle: 'jeans',
    pantsColor: '#343a40',
    shoesStyle: 'sneakers',
    shoesColor: '#232024',
    accessory: 'none',
  },
  {
    gender: 'M',
    skinColor: '#e0ac69',
    hairStyle: 'spiky',
    hairColor: '#f2c94c',
    expression: 'cool',
    shirtStyle: 'varsity',
    shirtColor: '#c83232',
    shirtSecondaryColor: '#f3efe0',
    bottomsStyle: 'cargo_pants',
    pantsColor: '#2b7de9',
    shoesStyle: 'sneakers',
    shoesColor: '#f3efe0',
    hatStyle: 'rasta_beanie',
    glassesStyle: 'aviator_shades',
    accessory: 'aviator_shades',
  },
  {
    gender: 'M',
    skinColor: '#c68642',
    hairStyle: 'messy',
    hairColor: '#232024',
    expression: 'cheeky',
    shirtStyle: 'stripes',
    shirtColor: '#1e9d54',
    shirtSecondaryColor: '#f3efe0',
    bottomsStyle: 'cargo_shorts',
    pantsColor: '#343a40',
    shoesStyle: 'boots',
    shoesColor: '#232024',
    hatStyle: 'cap',
    accessory: 'cap',
  },
];

export const FEMALE_STARTER_PRESETS: LookConfig[] = [
  {
    gender: 'F',
    skinColor: '#ffdfc4',
    hairStyle: 'long',
    hairColor: '#6e3f23',
    expression: 'happy',
    shirtStyle: 'dress',
    shirtColor: '#eb6fa8',
    shirtSecondaryColor: '#fef08a',
    bottomsStyle: 'pleated_skirt',
    pantsColor: '#c83232',
    shoesStyle: 'loafers',
    shoesColor: '#eb6fa8',
    accessory: 'none',
  },
  {
    gender: 'F',
    skinColor: '#f5cba7',
    hairStyle: 'ponytail',
    hairColor: '#f2c94c',
    expression: 'cheeky',
    shirtStyle: 'offshoulder',
    shirtColor: '#7c3aed',
    shirtSecondaryColor: '#f3efe0',
    bottomsStyle: 'denim_skirt',
    pantsColor: '#2b7de9',
    shoesStyle: 'sneakers',
    shoesColor: '#f3efe0',
    glassesStyle: 'aviator_shades',
    accessory: 'sunglasses',
  },
  {
    gender: 'F',
    skinColor: '#e0ac69',
    hairStyle: 'pigtails',
    hairColor: '#d9622b',
    expression: 'happy',
    shirtStyle: 'crop_cardigan',
    shirtColor: '#0ea5e9',
    shirtSecondaryColor: '#f3efe0',
    bottomsStyle: 'pleated_skirt',
    pantsColor: '#343a40',
    shoesStyle: 'boots',
    shoesColor: '#c83232',
    hatStyle: 'bunny_ears',
    accessory: 'bunny_ears',
  },
];

const WARDROBE_SLOTS_STORAGE_PREFIX = 'pixl_2008_wardrobe_slots_v1_';

export function getDefaultWardrobeSlots(baseLook: LookConfig): (LookConfig | null)[] {
  const isF = baseLook.gender === 'F';
  const presets = isF ? FEMALE_STARTER_PRESETS : MALE_STARTER_PRESETS;
  return [
    { ...baseLook },
    { ...presets[1] },
    { ...presets[2] },
    null,
    null,
  ];
}

export function loadSavedWardrobeSlots(
  username: string | undefined,
  baseLook: LookConfig,
  playerSlots?: (LookConfig | null)[]
): (LookConfig | null)[] {
  if (Array.isArray(playerSlots) && playerSlots.length === 5) {
    return playerSlots;
  }
  if (typeof window !== 'undefined' && username) {
    try {
      const raw = window.localStorage.getItem(
        `${WARDROBE_SLOTS_STORAGE_PREFIX}${username.toLowerCase()}`
      );
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 5) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return getDefaultWardrobeSlots(baseLook);
}

export function persistSavedWardrobeSlots(
  username: string | undefined,
  slots: (LookConfig | null)[]
): void {
  if (typeof window !== 'undefined' && username) {
    try {
      window.localStorage.setItem(
        `${WARDROBE_SLOTS_STORAGE_PREFIX}${username.toLowerCase()}`,
        JSON.stringify(slots.slice(0, 5))
      );
    } catch {
      // ignore storage errors
    }
  }
}
