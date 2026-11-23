import type { Combatant, FlatGameState } from './types';

export function extractCombatant(state: FlatGameState, isPlayer1: boolean): Combatant {
  return isPlayer1
    ? {
        hp: state.p1Hp,
        maxHp: state.p1MaxHp,
        mana: state.p1Mana,
        maxMana: state.p1MaxMana,
        element: state.p1Element,
        shield: state.p1Shield,
        burnTurns: state.p1BurnTurns,
        personaCooldown: state.p1PersonaCooldown,
        shiftCooldown: state.p1ShiftCooldown,
      }
    : {
        hp: state.p2Hp,
        maxHp: state.p2MaxHp,
        mana: state.p2Mana,
        maxMana: state.p2MaxMana,
        element: state.p2Element,
        shield: state.p2Shield,
        burnTurns: state.p2BurnTurns,
        personaCooldown: state.p2PersonaCooldown,
        shiftCooldown: state.p2ShiftCooldown,
      };
}

export function writeCombatant(
  state: FlatGameState,
  isPlayer1: boolean,
  combatant: Combatant,
): FlatGameState {
  if (isPlayer1) {
    return {
      ...state,
      p1Hp: combatant.hp,
      p1Mana: combatant.mana,
      p1Element: combatant.element,
      p1Shield: combatant.shield,
      p1BurnTurns: combatant.burnTurns,
      p1PersonaCooldown: combatant.personaCooldown,
      p1ShiftCooldown: combatant.shiftCooldown,
    };
  }
  return {
    ...state,
    p2Hp: combatant.hp,
    p2Mana: combatant.mana,
    p2Element: combatant.element,
    p2Shield: combatant.shield,
    p2BurnTurns: combatant.burnTurns,
    p2PersonaCooldown: combatant.personaCooldown,
    p2ShiftCooldown: combatant.shiftCooldown,
  };
}

export function stateToObservation(state: FlatGameState): number[] {
  return [
    state.layer,
    state.turn,
    // Player 1
    state.p1Hp,
    state.p1MaxHp,
    state.p1Mana,
    state.p1MaxMana,
    state.p1Element,
    state.p1Shield,
    state.p1BurnTurns,
    state.p1PersonaCooldown,
    state.p1ShiftCooldown,
    // Player 2
    state.p2Hp,
    state.p2MaxHp,
    state.p2Mana,
    state.p2MaxMana,
    state.p2Element,
    state.p2Shield,
    state.p2BurnTurns,
    state.p2PersonaCooldown,
    state.p2ShiftCooldown,
  ];
}
