
export interface Attributes {
  strength: number;
  agility: number;
  intelligence: number;
  charisma: number;
  health: number;
  mana: number;
}

export interface Character {
  id: string;
  name: string;
  class: string;
  lore: string;
  attributes: Attributes;
  imageUrl?: string;
}

export interface Deck {
  id: string;
  name: string;
  characters: Character[];
}

export enum GenerationState {
  IDLE = 'IDLE',
  LOADING_TEXT = 'LOADING_TEXT',
  LOADING_IMAGE = 'LOADING_IMAGE',
  LOADING_LORE = 'LOADING_LORE',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
