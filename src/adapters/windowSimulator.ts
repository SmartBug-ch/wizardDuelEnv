import type {FlatGameState, ResetOptions, ResetResult, SimulatorPort, StepResult} from "../core/domain/types";

declare global {
    interface Window{
        simulator? : SimulatorPort
    }
}
export function attachWindowSimulator(simulator: SimulatorPort): void{
    window.simulator = {
        envReset(options?: ResetOptions): ResetResult {
            return simulator.envReset(options);
        },
        envStep(action: number): StepResult {
            return simulator.envStep(action);
        },
        getState(): FlatGameState {
            return simulator.getState();
        },
        setState(state: FlatGameState): void {
            simulator.setState(state);
        },
    };
}