import {type StudyPhase, type StudyConfig, DUELS_PER_STAGE} from "./studyTypes";
import {useState} from "react";

export function useStudyFlow(config: StudyConfig) {

    const [phase, setPhase] = useState<StudyPhase>(config.isStudyMode ? 'consent' : 'playing');
    const [stageIndex, setStageIndex] = useState<number>(0);
    const [duelsInStage, setDuelsInStage] = useState<number>(0);

    const currentLayer = config.stageLayers[stageIndex];
    function acceptConsent(){
        setPhase('rules');
    }
    function startPlaying() {
        setPhase('playing');

    }
    function completeDuel() {
        if (!config.isStudyMode) return;
        const nextDuelStage = duelsInStage + 1;
        if (nextDuelStage >= DUELS_PER_STAGE){
            setPhase('tlx');
        }
        setDuelsInStage(nextDuelStage);
    }
    function submitTlx(){

        const nextStageIndex = stageIndex + 1;
        if (nextStageIndex === config.stageLayers.length) {
            setPhase('done');
            return;
        }
        setStageIndex(nextStageIndex);
        setPhase(config.group === 'A' ? 'rules' : 'playing');
        setDuelsInStage(0);

    }

    return {phase, stageIndex, duelsInStage, currentLayer, acceptConsent, startPlaying, submitTlx, completeDuel};


}