import {getValidActionMask, resolveAction, applyEndOfTurn} from "../rules/combatRules";
import {type BotPolicy, randomBotPolicy} from "./botPolicy";
import {createFlatGameState, extractCombatant, stateToObservation} from "../domain/mappers";
import {
    ElementType,
    ALL_ACTIONS,
    type LayerLevel,
    type ActionId,
    type FlatGameState,
    type ResetOptions,
    type ResetResult,
    type SimulatorPort, type StepResult, type Combatant
} from "../domain/types";
import {nextRandom} from "./rng.ts";



const DEFAULT_VALUES = {
    DEFAULT_MAX_HP : 100,
    DEFAULT_MAX_MANA : 100,
    DEFAULT_START_MANA : 50,
    DEFAULT_LAYER : 1 as LayerLevel,
    DEFAULT_SEED : 42,
    MAX_TURNS : 50,
}
function createInitialState(options?: ResetOptions): FlatGameState {
    const layer = options?.layer ?? DEFAULT_VALUES.DEFAULT_LAYER;
    const [player1, nextRng1] = rollCombatant(layer, options?.seed ?? DEFAULT_VALUES.DEFAULT_SEED);
    const [player2, nextRng2] = rollCombatant(layer, nextRng1);
    return createFlatGameState(layer, 1, nextRng2, player1, player2);
}

function isActionId(action: number): action is ActionId{
    return Number.isInteger(action) && action >= 0 && action < ALL_ACTIONS.length;
}

function rollCombatant( layer: LayerLevel, rngState: number ): readonly [Combatant, number]{
        let [randomFloat, nextRng] = nextRandom(rngState);
        let maxHp = DEFAULT_VALUES.DEFAULT_MAX_HP;
        let startMana = DEFAULT_VALUES.DEFAULT_START_MANA;
        const combatBias = Math.round((randomFloat * 2 - 1) * 20);
        const attack = (100 + combatBias) / 100;
        const defense = (100 - combatBias) / 100;

        if (layer >= 2){
            [randomFloat, nextRng] = nextRandom(nextRng);

            const resourceBias = Math.round((randomFloat * 2 - 1) * 20);
            maxHp = 100 + resourceBias;
            startMana = 50 - Math.round(resourceBias * 0.75);
        }
        const player = {
            attack: attack,
            defense: defense,
            hp: maxHp,
            maxHp: maxHp,
            mana: (layer > 1) ? startMana : 0,
            maxMana: DEFAULT_VALUES.DEFAULT_MAX_MANA,
            element: ElementType.Neutral,
            shield: 0,
            burnTurns: 0,
            personaCooldown: 0,
            shiftCooldown: 0,
        }
        return [player, nextRng];
    }



export class GameEngine implements SimulatorPort{
    private state: FlatGameState;
    private readonly botPolicy: BotPolicy;
    private readonly listeners = new Set<() => void>()

    constructor(botPolicy: BotPolicy = randomBotPolicy) {
        this.botPolicy = botPolicy;
        this.state = createInitialState();
    }


    envReset(options?: ResetOptions): ResetResult {

        this.state = createInitialState(options);
        const observation = stateToObservation(this.state)
        this.notify();

        return { observation, info: {turn: this.state.turn, validActionMask: getValidActionMask(this.state, true) }};
    }
    envStep(action: number): StepResult {

        if (!isActionId(action)) {
            throw new Error("Action is not an ActionId in envStep")
        }
        if (this.isTerminated(this.state) || this.state.turn > DEFAULT_VALUES.MAX_TURNS){
            throw new Error("is terminated, or the game has done to much steps (in GameEngine -> envStep)")
        }
        if(!(getValidActionMask(this.state, true)[action] === 1)){
            throw new Error("invalid action of player1 in GameEngine -> envStep")

        }
        let actionBot = -1;
        let nextState = resolveAction(this.state, true, action);
        if (!this.isTerminated(nextState)){
            const actionMask = getValidActionMask(nextState, false);
            const [chosenBotAction, nextPrg] = this.botPolicy(actionMask, this.state.rngState, nextState);
            actionBot = chosenBotAction;
            nextState = {...nextState, rngState: nextPrg};
            nextState = resolveAction(nextState, false, chosenBotAction);
            if (! this.isTerminated(nextState)){
                nextState = applyEndOfTurn(nextState);
            }

        }
        const reward = this.calculateReward(this.state, nextState);
        this.state = nextState;
        const observation = stateToObservation(this.state)
        const terminated = this.isTerminated(this.state);
        const truncated = !terminated && this.state.turn > DEFAULT_VALUES.MAX_TURNS;

        this.notify();



        return {
            observation: observation,
            reward: reward,
            terminated: terminated,
            truncated: truncated,
            info : {
                turn : this.state.turn,
                p1Action : action,
                p2Action : actionBot,
                validActionMask: terminated || truncated ? ALL_ACTIONS.map(() => 0) : getValidActionMask(this.state, true),
            }};

    }
    getState(): FlatGameState {
        return this.state;
    }
    setState(state: FlatGameState) {
        this.state = {...state};
        this.notify();
    }

    subscribe(listener: () => void): () => void {
        this.listeners.add(listener)
        return () => {this.listeners.delete(listener);};

    }

    private notify(): void{
        for (const listener of this.listeners){
            listener();
        }
    }

    private calculateReward(prevState: FlatGameState, nextState: FlatGameState): number {

        const damagePlayer2Diff = (prevState.p2Hp - nextState.p2Hp) / prevState.p2MaxHp;
        const damagePlayer1Diff = (prevState.p1Hp - nextState.p1Hp) / prevState.p1MaxHp;
        let terminationBonus = 0;
        if (nextState.p2Hp <= 0 && nextState.p1Hp > 0) {
            terminationBonus = 1;
        } else if (nextState.p1Hp <= 0 && nextState.p2Hp > 0) {
            terminationBonus = -1;
        }
        return damagePlayer2Diff - damagePlayer1Diff + terminationBonus



    }

    private  isTerminated(state: FlatGameState): boolean {
        const player1 = extractCombatant(state, true);
        const player2 = extractCombatant(state, false);

        return player1.hp <= 0 || player2.hp <= 0;

    }

}




