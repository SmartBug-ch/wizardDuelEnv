import {type FlatGameState, type ActionId, ALL_ACTIONS} from "../domain/types";
import {nextRandom} from "./rng";

export type BotPolicy = (
    validMask: readonly number[],
    rngState: number,
    state: FlatGameState,
) => readonly [ActionId, number];

export function randomBotPolicy(validMask: readonly number[], rngState: number): readonly [ActionId, number]{
    const [randomFloat, nextRngState] = nextRandom(rngState);
    const validActions: ActionId[] = [];

    for (const actionId of ALL_ACTIONS){
        if (validMask[actionId] === 1) validActions.push(actionId);
    }
    if (validActions.length === 0) throw new Error('No valid actions available for bot');

    const randomIndex = Math.floor(randomFloat * validActions.length);
    return [validActions[randomIndex], nextRngState];

}