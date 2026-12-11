export const ElementType = {
  Neutral: 0,
  Water: 1,
  Fire: 2,
  Plant: 3,
} as const;

export const ALL_ACTIONS = [0, 1, 2, 3, 4, 5] as const;
export type ActionId = (typeof ALL_ACTIONS)[number];
export type ElementId = (typeof ElementType)[keyof typeof ElementType];
export type LayerLevel = 1 | 2 | 3 | 4;

export interface LayerFeatures {
  readonly usesManaAndCooldowns: boolean;
  readonly enablesMeditate: boolean;
  readonly enablesNeutralNuke: boolean;
  readonly enablesElementalPersonas: boolean;
  readonly enablesLowHpCrit: boolean;
}

export interface FlatGameState {
  readonly layer: LayerLevel;
  readonly turn: number;
  readonly rngState: number; // Deterministic PRNG state for reproducible rollouts and studies

  // Player 1 stats
  readonly p1Attack: number;
  readonly p1Defense: number;
  // Layer 1
  readonly p1Hp: number;
  readonly p1MaxHp: number;
  readonly p1Element: ElementId;
  // Layer 2
  readonly p1Mana: number;
  readonly p1MaxMana: number;
  readonly p1PersonaCooldown: number;
  readonly p1ShiftCooldown: number;
  // Layer 3
  readonly p1Shield: number;
  readonly p1BurnTurns: number;

  // Player 2 stats (Bot)
  readonly p2Attack: number;
  readonly p2Defense: number;
  // Layer 1
  readonly p2Hp: number;
  readonly p2MaxHp: number;
  readonly p2Element: ElementId;
  // Layer 2
  readonly p2Mana: number;
  readonly p2MaxMana: number;
  readonly p2PersonaCooldown: number;
  readonly p2ShiftCooldown: number;
  // Layer 3
  readonly p2Shield: number;
  readonly p2BurnTurns: number;
}

export interface ResetResult {
  readonly observation: number[];
  readonly info: {
    readonly turn: number;
    readonly validActionMask: number[];
  };
}

export interface StepResult {
  readonly observation: number[];
  readonly reward: number;
  readonly terminated: boolean;
  readonly truncated: boolean;
  readonly info: {
    readonly turn: number;
    readonly p1Action: number;
    readonly p2Action: number;
    readonly validActionMask: number[];
  };
}

export interface ResetOptions {
  readonly layer?: LayerLevel;
  readonly seed?: number;
}

export interface SimulatorPort {
  envReset(options?: ResetOptions): ResetResult;
  envStep(action: number): StepResult;
  getState(): FlatGameState;
  setState(state: FlatGameState): void;
}

export interface Combatant {
  readonly hp: number;
  readonly maxHp: number;
  readonly mana: number;
  readonly maxMana: number;
  readonly element: ElementId;
  readonly shield: number;
  readonly burnTurns: number;
  readonly personaCooldown: number;
  readonly shiftCooldown: number;
  readonly attack: number;
  readonly defense: number;
}
