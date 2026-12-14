import {type ActionId, type FlatGameState, ALL_ACTIONS} from "../domain/types";
import {resolveAction} from "../rules/combatRules";
import {getElementMultiplier} from "../domain/spells";


type ActionScorer = (before: FlatGameState, after: FlatGameState) => number;

function pickBestAction(state: FlatGameState, validMask: readonly number[], scorer: ActionScorer): ActionId | null{


    let bestAction: ActionId | null = null;
    let bestScore = -Infinity;
    const fairState = {...state, p2Attack: 1, p2Defense: 1};

    for (const action of ALL_ACTIONS){
        if (validMask[action] === 0) {
            continue;
        }
        const next = resolveAction(fairState,true, action);
        const score = scorer(fairState, next);
        if(score > bestScore){
            bestAction = action;
            bestScore = score;
        }
    }
    return bestAction
}

function scoreAggressive(before: FlatGameState, after: FlatGameState): number{

    const damage = before.p2Hp - after.p2Hp;
    const burnAdded = after.p2BurnTurns - before.p2BurnTurns;
    const advantage = getElementMultiplier(after.p1Element, after.p2Element);

    return damage * 2 + burnAdded * 8 + advantage * 10;
}

function scoreDefensive(before: FlatGameState, after: FlatGameState): number {
    const hpGained = after.p1Hp - before.p1Hp;
    const shieldGained = after.p1Shield - before.p1Shield;
    const burnCleansed = before.p1BurnTurns - after.p1BurnTurns;
    const manaGained = after.p1Mana - before.p1Mana;
    const enemyAdvantage = getElementMultiplier(after.p2Element, after.p1Element);
    const damageDealt = before.p2Hp - after.p2Hp;

    return hpGained * 2.5 + shieldGained * 1.5 + burnCleansed * 15 + manaGained * (before.p1Mana < 35 ? 1.2 : 0.2) - enemyAdvantage * 12 + damageDealt * 0.5;
}

export function getApprenticeSuggestions(state: FlatGameState, validMask: readonly number[]): readonly [ActionId, ActionId] | null {
    const aggressiveOne = pickBestAction(state, validMask, scoreAggressive);
    const defenseOne = pickBestAction(state, validMask, scoreDefensive);

    if (defenseOne === null || aggressiveOne === null){
        return null;
    }
    return [aggressiveOne, defenseOne];
}