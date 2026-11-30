import type {GameEngine} from "./core/engine/GameEngine";
import {useGameEngine} from "./adapters/useGameEngine";
import './App.css';
import {extractCombatant} from "./core/domain/mappers";
import {BattleHud} from "./ui/BattleHud";
import {Arena} from "./ui/Arena";
import {SpellDeck} from "./ui/SpellDeck";
import type {ActionId, LayerLevel} from "./core/domain/types.ts";
import {useState} from "react";

interface AppProps{
  readonly engine: GameEngine;
}

function App({ engine }: AppProps){

  const { state, validActionMask, step, reset} = useGameEngine(engine);
  const player1 = extractCombatant(state, true);
  const player2 = extractCombatant(state, false);
  const [lastBotAction, setLastBotAction] = useState<number | null>(null);

  function handleAction(action: ActionId) {
  const result = step(action);
  setLastBotAction(result.info.p2Action);
}

function handleSelectLayer(nextLayer: LayerLevel) {
  reset({ layer: nextLayer });
  setLastBotAction(null);
}

function handleReset() {
  reset({ layer: state.layer });
  setLastBotAction(null);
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
          />
          <SpellDeck
              player1={player1}
              player2={player2}
              layer={state.layer}
              validActionMask={validActionMask}
              lastBotAction={lastBotAction}
              onAction={handleAction}
          />
      </main>
  );
}
export default App;