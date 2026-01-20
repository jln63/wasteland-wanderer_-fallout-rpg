export enum SpecialStat {
  STRENGTH = "Force",
  PERCEPTION = "Perception",
  ENDURANCE = "Endurance",
  CHARISMA = "Charisme",
  INTELLIGENCE = "Intelligence",
  AGILITY = "Agilité",
  LUCK = "Chance",
}

export interface PlayerStats {
  [SpecialStat.STRENGTH]: number;
  [SpecialStat.PERCEPTION]: number;
  [SpecialStat.ENDURANCE]: number;
  [SpecialStat.CHARISMA]: number;
  [SpecialStat.INTELLIGENCE]: number;
  [SpecialStat.AGILITY]: number;
  [SpecialStat.LUCK]: number;
}

export interface Player {
  name: string;
  stats: PlayerStats;
  hp: number;
  maxHp: number;
  caps: number;
  level: number;
  inventory: string[];
}

export interface Choice {
  text: string;
  nextScenePrompt: string;
  statCheck?: {
    stat: SpecialStat;
    difficulty: number;
  };
}

export interface Enemy {
  name: string;
  hp: number;
  maxHp: number;
  damage: string;
  description: string;
}

export interface Scene {
  title: string;
  description: string;
  choices: Choice[];
  imagePrompt: string;
  isCombat?: boolean;
  enemy?: Enemy;
  itemsGained?: string[];
  itemsLost?: string[];
  capsGained?: number;
  requiresImageUpdate?: boolean;
}

export type GameState =
  | "HOME"
  | "CHARACTER_CREATION"
  | "ADVENTURE"
  | "COMBAT"
  | "GAMEOVER";

export interface SaveData {
  id: string;
  timestamp: number;
  player: Player;
  currentScene: Scene;
  history: string[];
  bgImage: string;
}
