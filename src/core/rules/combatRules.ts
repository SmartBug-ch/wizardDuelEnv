import type {ActionId, FlatGameState, LayerLevel, LayerFeatures, Combatant} from "../domain/types";
import {ElementType, ALL_ACTIONS} from "../domain/types";
import {SPELL_BOOK, COMBAT_CONSTANTS, getElementMultiplier} from "../domain/spells";
import {extractCombatant, writeCombatant} from "../domain/mappers";


const LAYER_FEATURES: Readonly<Record<LayerLevel, LayerFeatures>> = {
    1: {
        usesManaAndCooldowns: false,
        enablesMeditate: false,
        enablesNeutralNuke: false,
        enablesElementalPersonas: false,
        enablesLowHpCrit: false,
    },
    2: {
        usesManaAndCooldowns: true,
        enablesMeditate: true,
        enablesNeutralNuke: false,
        enablesElementalPersonas: false,
        enablesLowHpCrit: false,
    },
    3: {
        usesManaAndCooldowns: true,
        enablesMeditate: true,
        enablesNeutralNuke: true,
        enablesElementalPersonas: true,
        enablesLowHpCrit: false,
    },
    4: {
        usesManaAndCooldowns: true,
        enablesMeditate: true,
        enablesNeutralNuke: true,
        enablesElementalPersonas: true,
        enablesLowHpCrit: true,
    },
}
export function resolveAction(state: FlatGameState, isPlayer1: boolean, actionId: ActionId): FlatGameState {
    const features = LAYER_FEATURES[state.layer];
    const spell = SPELL_BOOK[actionId];
    const attacker = extractCombatant(state, isPlayer1);
    const defender = extractCombatant(state, !isPlayer1);

    let newBurnTurnAttacker = attacker.burnTurns;
    let newBurnTurnsDefender = defender.burnTurns;
    let newAttackerHp = attacker.hp;
    let newDefenderHp = defender.hp;
    let nextMana = attacker.mana;
    let nextPersonaCooldown = attacker.personaCooldown;
    let nextShiftCooldown = attacker.shiftCooldown;
    let damage = 0;
    let newShieldValue = attacker.shield;




    if (features.usesManaAndCooldowns){
        nextMana = clamp(attacker.mana - spell.manaCost + spell.manaGain, 0, attacker.maxMana);
        nextPersonaCooldown = Math.max(0, attacker.personaCooldown - 1);
        nextShiftCooldown = Math.max(0, attacker.shiftCooldown - 1);
        if (actionId === 2) nextPersonaCooldown = spell.cooldown;
        if (actionId >= 3) nextShiftCooldown = spell.cooldown;
    }
    const nextElement = spell.changesStance ? spell.element : attacker.element;
    const attackElement = spell.usesCasterElement ? attacker.element : spell.element;

    if (spell.baseDamage > 0) {
        damage = spell.baseDamage * getElementMultiplier(attackElement, defender.element);
    }
    const effect = spell.personaEffects?.[attacker.element];
    if (features.enablesNeutralNuke && effect?.bonusDamage) damage += effect.bonusDamage;
    if(features.enablesElementalPersonas && effect){
        newAttackerHp = clamp(attacker.hp + (effect.healAmount ?? 0), 0, attacker.maxHp);
        newBurnTurnAttacker = effect.cleansesBurn ? 0 : attacker.burnTurns;
        newShieldValue = attacker.shield + (effect.shieldGain ?? 0);
        newBurnTurnsDefender = effect.burnTurns ? (effect.burnTurns + defender.burnTurns) : defender.burnTurns;

    }
    if(features.enablesLowHpCrit && damage > 0 && (attacker.hp / attacker.maxHp < COMBAT_CONSTANTS.lowHpThreshold)) {
        damage *= COMBAT_CONSTANTS.lowHpCritMultiplier;
    }
    if( damage > 0){
        damage = damage * (attacker.attack / defender.defense)
    }
    damage = Math.round(damage)
    const absorbedWithShield = features.enablesElementalPersonas ? Math.min(defender.shield, damage) : 0;
    newDefenderHp = Math.max(0, newDefenderHp - (damage - absorbedWithShield));

    const nextAttacker = {
        ...attacker,
        hp: newAttackerHp,
        mana: nextMana,
        element: nextElement,
        shield: newShieldValue,
        burnTurns: newBurnTurnAttacker,
        personaCooldown: nextPersonaCooldown,
        shiftCooldown: nextShiftCooldown,
    }
    const nextDefender = {
        ...defender,
        hp: newDefenderHp,
        shield: Math.max(0, defender.shield- absorbedWithShield),
        burnTurns: newBurnTurnsDefender,
    }

    let newGameState = writeCombatant(state, isPlayer1, nextAttacker);
    newGameState = writeCombatant(newGameState, !isPlayer1, nextDefender);

    return newGameState;

}
export function applyEndOfTurn(state: FlatGameState): FlatGameState {
    const features = LAYER_FEATURES[state.layer];
    let player1 = extractCombatant(state, true);
    let player2 = extractCombatant(state, false);
    if (features.enablesElementalPersonas){
        player1 = applyBurn(player1);
        player2 = applyBurn(player2);
    }

    let nextState = {
        ...state,
        turn: state.turn + 1,
    }
    nextState = writeCombatant(nextState, true, player1);
    nextState = writeCombatant(nextState, false, player2);

    return nextState;
}
export function getValidActionMask(state:FlatGameState, isPlayer1: boolean): number[]{

    const player = extractCombatant(state, isPlayer1);
    return ALL_ACTIONS.map((actionId) => {return isActionValid(state, player, actionId) ? 1 : 0});

}

function isActionValid(state: FlatGameState, player: Combatant, action: ActionId): boolean {
    const features = LAYER_FEATURES[state.layer];
    const spell = SPELL_BOOK[action];

    if (features.usesManaAndCooldowns && player.mana < spell.manaCost){
        return false;
    }
    switch (action) {
        case 0: return features.enablesMeditate;
        case 1: return true;
        case 2: {
            if (features.usesManaAndCooldowns && player.personaCooldown > 0) return false;
            if (player.element === ElementType.Neutral) return features.enablesNeutralNuke;
            return features.enablesElementalPersonas;
        }

        case 3:
        case 4:
        case 5: {
            if (player.element === spell.element) return false;
            return !(features.usesManaAndCooldowns && player.shiftCooldown > 0);
        }

    }

}

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}
function applyBurn(player: Combatant): Combatant{
    if (player.burnTurns <= 0){
        return player;
    }
    return {
        ...player,
        hp: Math.max(0, player.hp - COMBAT_CONSTANTS.burnDamagePerTurn),
        burnTurns: player.burnTurns - 1,
        }
}
