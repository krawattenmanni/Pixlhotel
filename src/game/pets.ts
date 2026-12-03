import type { OwnedPet, PetAnim, PetDef, PetSpecies, PlayerState } from './types';

export const PET_CATALOGUE: PetDef[] = [
  {
    species: 'golden_terrier',
    name: 'Golden Terrier',
    description: 'Loyal honey-gold puppy that wags its tail and responds to chat tricks!',
    costCredits: 60,
    costDuckets: 0,
    reactionLine: '*woof!*',
  },
  {
    species: 'tabby_kitten',
    name: 'Tabby Kitten',
    description: 'Playful striped ginger kitten who loves naps, jumps, and cozy sofas.',
    costCredits: 55,
    costDuckets: 0,
    reactionLine: '*purr~*',
  },
  {
    species: 'baby_dragon',
    name: 'Baby Fire Dragon',
    description: 'Rare emerald-and-crimson hatchling dragon that puffs warm pixel smoke!',
    costCredits: 120,
    costDuckets: 0,
    reactionLine: '*puffs smoke*',
  },
];

export function getPetDef(species: PetSpecies): PetDef {
  return PET_CATALOGUE.find((p) => p.species === species) ?? PET_CATALOGUE[0];
}

export function buyPet(
  player: PlayerState,
  species: PetSpecies,
  rawName: string,
  roomId: string,
  spawnTile = { x: 4, y: 5 }
): { ok: boolean; message: string; pet?: OwnedPet; player: PlayerState } {
  const def = PET_CATALOGUE.find((p) => p.species === species);
  if (!def) {
    return { ok: false, message: 'Pet species not found.', player };
  }

  const cleanName = rawName.trim().slice(0, 18) || def.name;
  if (player.credits < def.costCredits) {
    return {
      ok: false,
      message: `Need ${def.costCredits} Credits to adopt a ${def.name}.`,
      player,
    };
  }
  if (player.duckets < def.costDuckets) {
    return {
      ok: false,
      message: `Need ${def.costDuckets} Duckets to adopt a ${def.name}.`,
      player,
    };
  }

  const newPet: OwnedPet = {
    id: `pet-${species}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    species,
    name: cleanName,
    owner: player.username,
    roomId,
    x: spawnTile.x,
    y: spawnTile.y,
    dir: 0,
    hunger: 85,
    happiness: 90,
    anim: 'stand',
  };

  return {
    ok: true,
    message: `Adopted ${cleanName} the ${def.name}! They joined you in the room.`,
    pet: newPet,
    player: {
      ...player,
      credits: player.credits - def.costCredits,
      duckets: player.duckets - def.costDuckets,
      pets: [...(player.pets ?? []), newPet],
    },
  };
}

export interface PetCommandOutcome {
  anim: PetAnim;
  reaction: string;
  happinessBoost: number;
  walkToOwner?: boolean;
}

export function parsePetChatCommand(
  chatText: string,
  species: PetSpecies,
  petName?: string
): PetCommandOutcome | null {
  const normalized = chatText.trim().toLowerCase();
  if (!normalized) return null;

  // If petName is provided and message has multiple words starting with a name, check if it addresses this pet or a generic pet command
  const tokens = normalized.split(/\s+/);
  if (petName && tokens.length >= 2) {
    const cleanPetName = petName.trim().toLowerCase();
    const speciesWord =
      species === 'golden_terrier'
        ? 'dog'
        : species === 'tabby_kitten'
          ? 'cat'
          : 'dragon';
    // Allow if first token matches petName, species alias, or if the command is a direct trick
    const first = tokens[0].replace(/[^a-z0-9äöüß]/g, '');
    const isAddressed =
      first === cleanPetName ||
      first === speciesWord ||
      first === 'croc' ||
      first === 'sparky' ||
      first === 'bello' ||
      first === 'mimi';
    if (!isAddressed && tokens.length > 2 && !normalized.includes('play dead')) {
      return null;
    }
  }

  const last = tokens[tokens.length - 1];
  const has = (words: string[]) =>
    words.some((w) => normalized === w || last === w || tokens.includes(w) || normalized.endsWith(` ${w}`));

  const def = getPetDef(species);

  if (has(['sit', 'sitz'])) {
    return {
      anim: 'sit',
      reaction: def.reactionLine,
      happinessBoost: 4,
    };
  }
  if (has(['lay', 'platz']) || normalized.includes('play dead') || has(['tot', 'dead'])) {
    const isPlayDead = normalized.includes('play dead') || has(['tot', 'dead']);
    return {
      anim: 'lay',
      reaction: isPlayDead ? '*plays dead*' : def.reactionLine,
      happinessBoost: isPlayDead ? 7 : 4,
    };
  }
  if (has(['come', 'komm', 'here', 'hier'])) {
    return {
      anim: 'walk',
      reaction: `${def.reactionLine} *trots over!*`,
      happinessBoost: 6,
      walkToOwner: true,
    };
  }
  if (has(['jump', 'spring'])) {
    return {
      anim: 'jump',
      reaction: def.reactionLine,
      happinessBoost: 6,
    };
  }
  if (has(['speak', 'sprich'])) {
    return {
      anim: 'speak',
      reaction: def.reactionLine,
      happinessBoost: 5,
    };
  }
  return null;
}
