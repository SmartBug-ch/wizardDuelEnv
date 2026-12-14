import type {GameEngine} from "./core/engine/GameEngine";
import {useGameEngine} from "./adapters/useGameEngine";
import './App.css';
import {extractCombatant} from "./core/domain/mappers";
import {BattleHud} from "./ui/BattleHud";
import {Arena} from "./ui/Arena";
import {SpellDeck} from "./ui/SpellDeck";
import type {ActionId, LayerLevel} from "./core/domain/types";
import {useState} from "react";
import {getApprenticeSuggestions} from "./core/engine/apprenticePolicies";

interface AppProps{
  readonly engine: GameEngine;
}

function App({ engine }: AppProps){
    const { state, validActionMask, step, reset} = useGameEngine(engine);
    const suggestions = getApprenticeSuggestions(state, validActionMask);
    const player1 = extractCombatant(state, true);
    const player2 = extractCombatant(state, false);
    const [lastBotAction, setLastBotAction] = useState<number | null>(null);
    const [hpDelta, setHpDelta] = useState<{p1 : number; p2 : number; turn: number} | null>(null);
    function handleAction(action: ActionId) {
        const prevP1Hp = state.p1Hp
        const prevP2Hp = state.p2Hp
        const result = step(action);
        const next = engine.getState();

        setHpDelta({p1: next.p1Hp - prevP1Hp, p2: next.p2Hp - prevP2Hp, turn: next.turn});
        setLastBotAction(result.info.p2Action);
    }

    function handleSelectLayer(nextLayer: LayerLevel) {
        reset({ layer: nextLayer });
        setLastBotAction(null);
        setHpDelta(null);
    }

    function handleReset() {
        reset({ layer: state.layer });
        setLastBotAction(null);
        setHpDelta(null);
    }

    return (
      <main>
          <BattleHud
              player1={player1}
              player2={player2}
              layer={state.layer}
              turn={state.turn}
              onSelectLayer={handleSelectLayer}
              onReset={handleReset}
          />
          <Arena
              player1={player1}
              player2={player2}
              layer={state.layer}
              hpDelta={hpDelta}
          />
          <SpellDeck
              player1={player1}
              player2={player2}
              layer={state.layer}
              validActionMask={validActionMask}
              lastBotAction={lastBotAction}
              onAction={handleAction}
              suggestions={suggestions}
          />
      </main>
    );
}
export default App;