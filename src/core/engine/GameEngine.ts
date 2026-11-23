import {ActionId, type LayerLevel} from "../domain/types";

import {
    ElementType,
    type FlatGameState,
    type ResetOptions,
    type ResetResult,
    type SimulatorPort, type StepResult
} from "../domain/types";
import {type BotPolicy, randomBotPolicy} from "./botPolicy.ts";


const DefaultValues = {
    DEFAULT_MAX_HP = 100,
    DEFAULT_MAX_MANA = 100,
    DEFAULT_START_MANA = 50; // ab layer 2 vorher 0 wie kann ich das definieren?
    DEFAULT_LAYER = 1 as LayerLevel,
    DEFAULT_SEED = 42,
    MAX_TURNS = 50,
}
function createInitialState(options?: ResetOptions): FlatGameState {
    let layer = options?.layer ?? DefaultValues.DEFAULT_LAYER;
    let player = {
        hp: DefaultValues.DEFAULT_MAX_HP,
        maxHp: DefaultValues.DEFAULT_MAX_HP,
        mana: (layer > 1) ? DefaultValues.DEFAULT_START_MANA : 0,
        maxMana: DefaultValues.DEFAULT_MAX_MANA,
        element: ElementType.Neutral,
        shield: 0,
        burnTurns: 0,
        personaCooldown: 0,
        shiftCooldown: 0,
    }
    return {
        layer: layer,
        turn: 1,
        rngState: options?.seed ?? DefaultValues.DEFAULT_SEED,
        ...player,
        ...player,
    };
}

function isActionId(action: number): action is ActionId



export class GameEngine implements SimulatorPort{
    private state: FlatGameState;
    private readonly botPolicy: BotPolicy;
    private readonly listeners = new Set<() => void>() // was macht das genau, sieht sehr cryptisch aus?

    constructor(botPolicy: BotPolicy = randomBotPolicy) {
        this.botPolicy = botPolicy;
        this.state = createInitialState();
    }


    envReset(options?: ResetOptions): ResetResult {
        this.state = createInitialState(options);
        this.notify();

        return { observation, info: {turn, validActionMask }};
    }
    envStep(action: number): StepResult {
    }
    getState(): FlatGameState {
    }
    setState(state: FlatGameState) {
    }

    subscribe(listener: () => void): () => void  // wieder total cryptisch was ist das?

    private notify(): void{
        for (const listener of this.listeners){
            listener();
        }
    }

}