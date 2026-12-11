import {describe, it, expect} from "vitest";
import {ElementType, type FlatGameState} from "../domain/types";
import {createFlatGameState} from "../domain/mappers";
import {getValidActionMask, resolveAction} from "./combatRules";

function makeState(overrides? : Partial<FlatGameState>): FlatGameState{
    const basePlayer = {
        attack: 1,
        defense: 1,
        hp: 100,
        maxHp: 100,
        mana: 50,
        maxMana: 100,
        element: ElementType.Neutral,
        shield: 0,
        burnTurns: 0,
        personaCooldown: 0,
        shiftCooldown: 0,
    }
    const baseState = createFlatGameState(1, 1,1,basePlayer, basePlayer)

    return { ...baseState, ...overrides}
}

describe('combatRules', () => {
    it('allows only Strike and all Shifts on layer 1 when neutral', () => {
        const state = makeState({layer: 1});
        const mask = getValidActionMask(state, true);

        expect(mask).toEqual([0, 1, 0, 1, 1, 1]);
    });
    it('changes Element after shifting', () => {
       const state = makeState({layer: 1});
       const nextState = resolveAction(state, true, 3);

       expect(nextState.p1Element).toBe(ElementType.Water);
    });
    it('after switching element we cant get element switch again', () => {
        const state = makeState({layer: 1});
        const nextState = resolveAction(state, true, 3);
        const mask = getValidActionMask(nextState, true);

        expect(mask).toEqual([0, 1, 0, 0, 1, 1]);
    });
});


