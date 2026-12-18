import type {GameEngine} from "./core/engine/GameEngine";
import {useGameEngine} from "./adapters/useGameEngine";
import './App.css';
import {extractCombatant} from "./core/domain/mappers";
import {BattleHud} from "./ui/BattleHud";
import {Arena} from "./ui/Arena";
import {SpellDeck} from "./ui/SpellDeck";
import type {ActionId, LayerLevel} from "./core/domain/types";
import {useEffect, useState} from "react";
import {getApprenticeSuggestions} from "./core/engine/apprenticePolicies";
import {DUELS_PER_STAGE, type NasaTlxRatings, readStudyConfigFromUrl} from "./study/studyTypes";
import {useStudyFlow} from "./study/useStudyFlow";
import {ConsentScreen} from "./study/ConsentScreen";
import {RulesModal} from "./study/RulesModal";
import {NasaTlxModal} from "./study/NasaTlxModal";
import {attachWindowStudyLog, downloadStudyLog, type DuelOutcome, StudyLogger} from "./study/studyLogger";

interface AppProps{
  readonly engine: GameEngine;
}

function App({ engine }: AppProps){
    const [studyConfig] = useState(readStudyConfigFromUrl);
    const [logger] = useState(() => new StudyLogger(studyConfig.group));
    useEffect(() => {
        attachWindowStudyLog(logger);
    }, [logger]);
    const study = useStudyFlow(studyConfig);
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
        if(studyConfig.isStudyMode){
            logger.logDecision({
                stageIndex: study.stageIndex,
                layer: state.layer,
                duelIndex: study.duelsInStage,
                turn: next.turn,
                chosenAction: action,
                botAction: result.info.p2Action as ActionId,
                suggestions: suggestions,
                p1Hp: next.p1Hp,
                p2Hp: next.p2Hp,
                p1Mana: next.p1Mana,
                p2Mana: next.p2Mana,
                p1Element: next.p1Element,
                p2Element: next.p2Element,
            })

            if(result.terminated || result.truncated) {
                let outcome: DuelOutcome = 'draw';
                if (next.p1Hp <= 0 && next.p2Hp > 0) outcome = 'loss';
                else if (next.p2Hp <= 0 && next.p1Hp > 0) outcome = 'win';

                logger.logDuelEnd({
                    stageIndex: study.stageIndex,
                    layer: state.layer,
                    duelIndex: study.duelsInStage,
                    outcome: outcome as DuelOutcome,
                    totalTurns: next.turn
                })
            }
        }


        setHpDelta({p1: next.p1Hp - prevP1Hp, p2: next.p2Hp - prevP2Hp, turn: next.turn});
        setLastBotAction(result.info.p2Action);

    }
    function handleAcceptConsent() {
        logger.logConsent();
        study.acceptConsent();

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

    function handleStartPlaying() {
        reset({layer: study.currentLayer, seed: Date.now() });
        setLastBotAction(null);
        setHpDelta(null);
        study.startPlaying();
        logger.startTurnTimer();
    }
    function handleNextDuel() {
        logger.logNextDuelClick();
        if(study.duelsInStage + 1 >= DUELS_PER_STAGE) {
            logger.startTlxTimer();
        }else{
            logger.startTurnTimer();
        }
        reset({layer: study.currentLayer, seed: Date.now() });
        setLastBotAction(null);
        setHpDelta(null);
        study.completeDuel();
    }
    function handleSubmitTlx(ratings: NasaTlxRatings) {
        logger.logTlx({
            stageIndex: study.stageIndex,
            semesterNumber: study.stageIndex + 1,
            layer: study.currentLayer,
            ratings: ratings
        })
        study.submitTlx();
        if(studyConfig.group === 'B') {
            const nextLayer = studyConfig.stageLayers[study.stageIndex + 1]
            if (nextLayer){
                logger.startTurnTimer();
                reset({ layer: nextLayer, seed: Date.now() });
                setLastBotAction(null);
                setHpDelta(null);
            }
        }
    }

    return (
      <main>
          {study.phase === `consent` && (
              <ConsentScreen
                  onAccept={handleAcceptConsent}
              />
          )}
          {study.phase === 'rules' && (
              <RulesModal
                  layersToShow={studyConfig.group === 'A' ? [study.currentLayer] : [1,2,3,4]}
                  onContinue={handleStartPlaying}
              />
          )}
          {study.phase === 'tlx' && (
              <NasaTlxModal
                  semesterNumber={study.stageIndex + 1}
                  onSubmit={handleSubmitTlx}
              />
          )}
          {study.phase === 'playing' && (
              <>
                  <BattleHud
                      player1={player1}
                      player2={player2}
                      layer={state.layer}
                      turn={state.turn}
                      onSelectLayer={handleSelectLayer}
                      onReset={handleReset}
                      hideControls={studyConfig.isStudyMode}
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
                      onNextDuel={studyConfig.isStudyMode ? handleNextDuel : undefined}
                  />
              </>
          )}
          {study.phase === 'done' && (
              <div className='study-overlay'>
                  <div className='scroll-card'>
                      <h2>thanks for participating</h2>
                      <button type='button' onClick={() => downloadStudyLog(logger.getSessionLog())}>Download study data</button>
                  </div>
              </div>
          )}
      </main>
    );
}
export default App;