import type {GameEngine} from "../core/engine/GameEngine";
import {useCallback, useSyncExternalStore} from "react";
import {getValidActionMask} from "../core/rules/combatRules";
import {type ResetOptions, ALL_ACTIONS} from "../core/domain/types";


export function useGameEngine(engine: GameEngine) {
    const getSnapshot = useCallback(() => engine.getState(), [engine]);
    const subscribe = useCallback(((listener: () => void) => engine.subscribe(listener)), [engine]);
    const reset = useCallback((options?: ResetOptions) => engine.envReset(options), [engine]);
    const step = useCallback((action: number) => engine.envStep(action),[engine]);
    const state = useSyncExternalStore(subscribe, getSnapshot);
    const validActionMask = state.p1Hp <= 0 || state.p2Hp <= 0 ? ALL_ACTIONS.map(() => 0) : getValidActionMask(state, true);

    return {state, validActionMask, step, reset};
}