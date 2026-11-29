import { GameEngine } from './GameEngine';
import { it, expect, describe } from "vitest";
import {getValidActionMask} from "../rules/combatRules";
import {randomBotPolicy} from "./botPolicy";


describe('GameEngine', () => {


    it('reset gives same state back', () => {
        const engine = new GameEngine();
        engine.envReset();
        const firstState = engine.getState();
        let currState = engine.getState();
        let mask = getValidActionMask(firstState, true);
        let action = mask.indexOf(1);

        for (let i = 0; i < 4; i++){
            engine.envStep(action);
            mask = getValidActionMask(currState, true);
            currState = engine.getState();
            action = mask.indexOf(1);
        }

        engine.envReset();
        currState = engine.getState();

        expect(currState).toEqual(firstState);
    });

    it('end in same state after same game', () => {
        const engine = new GameEngine();
        const steps: number[] = [];
        engine.envReset();
        let currState = engine.getState();
        let mask = getValidActionMask(currState, true);
        let action = mask.indexOf(1);

        for (let i = 0; i < 4; i++){
            engine.envStep(action);
            steps.push(action);
            currState = engine.getState();
            mask = getValidActionMask(currState, true);
            action = mask.indexOf(1);
        }
        engine.envReset();

        for (let i = 0; i < steps.length; i++){
            engine.envStep(steps[i]);
        }
        const secondState = engine.getState();
        expect(secondState).toEqual(currState);

    });

    it('after setState we get the same state as before. play -> save -> play -> load, same states', () => {
        const engine = new GameEngine();
        const steps: number[] = [];
        engine.envReset();
        let currState = engine.getState();
        let mask = getValidActionMask(currState, true);
        let action = mask.indexOf(1);
        for (let i = 0; i < 2; i++){
            engine.envStep(action);
            currState = engine.getState();
            mask = getValidActionMask(currState, true);
            action = mask.indexOf(1);
        }
        const saveState = engine.getState();


        for( let i = 0; i < 2; i++){
            engine.envStep(action);
            currState = engine.getState();
            steps.push(action);
            mask = getValidActionMask(currState, true);
            action = mask.indexOf(1);
        }

        engine.setState(saveState);
        for (let i = 0; i < steps.length; i++){
            engine.envStep(steps[i]);
        }
        const secondState = engine.getState();

        expect(currState).toEqual(secondState);

    });

    it.each([1,2,3,4] as const)('does it have bad behaviour in a run or does it run through in each layer', (layer) => {
        const engine = new GameEngine();
        engine.envReset({layer: layer, seed: 42});
        let currState = engine.getState();
        let mask = getValidActionMask(currState, true);
        let [action, p1rng] = randomBotPolicy(mask, 123);
        let step = engine.envStep(action);

        while(!(step.terminated || step.truncated)){
            expect(step.info.validActionMask).toContain(1);
            expect(currState.p1Hp).toBeGreaterThanOrEqual(0);
            expect(currState.p2Hp).toBeGreaterThanOrEqual(0);
            expect(currState.p1Mana).toBeGreaterThanOrEqual(0);
            expect(currState.p2Mana).toBeGreaterThanOrEqual(0);
            expect(Number.isNaN(step.reward)).toBe(false);

            currState = engine.getState();
            mask = getValidActionMask(currState, true);
            [action, p1rng] = randomBotPolicy(mask, p1rng);
            step = engine.envStep(action);
        }
        expect(step.terminated || step.truncated).toBe(true);

    });


});