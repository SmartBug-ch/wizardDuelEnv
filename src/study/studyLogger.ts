import type { ActionId, ElementId, LayerLevel} from "../core/domain/types";
import type { NasaTlxRatings, StudyGroup} from "./studyTypes";

export type ApprenticeFollow = 'A' | 'B' | 'both' | 'none';
export type DuelOutcome = 'win' | 'loss' | 'draw';

export interface DecisionEvent {
    readonly timestampIso: string;
    readonly stageIndex: number;
    readonly layer: LayerLevel;
    readonly duelIndex: number;
    readonly turn: number;
    readonly chosenAction: ActionId;
    readonly botAction: ActionId;
    readonly suggestions: readonly [ActionId, ActionId] | null;
    readonly followedApprentice: ApprenticeFollow;
    readonly reactionTimeMs: number;
    readonly p1Hp: number;
    readonly p2Hp: number;
    readonly p1Mana: number;
    readonly p2Mana: number;
    readonly p1Element: ElementId;
    readonly p2Element: ElementId;
}

export interface DuelSummaryEvent {
    readonly stageIndex: number;
    readonly layer: LayerLevel;
    readonly duelIndex: number;
    readonly outcome: DuelOutcome;
    readonly totalTurns: number;
    readonly interMatchLatencyMs: number | null;
}

export interface TlxEvent {
    readonly timestampIso: string;
    readonly stageIndex: number;
    readonly semesterNumber: number;
    readonly layer: LayerLevel;
    readonly ratings: NasaTlxRatings;
    readonly durationMs: number;
}
export interface StudySessionLog {
    readonly sessionId: string;
    readonly group: StudyGroup;
    readonly startedAtIso: string;
    readonly consentAcceptedAtIso: string | null;
    readonly decisions: readonly DecisionEvent[];
    readonly duels: readonly DuelSummaryEvent[];
    readonly tlxResponses: readonly TlxEvent[];
}

export function classifyApprenticeFollow( chosen: ActionId, suggestions: readonly [ActionId, ActionId] | null ): ApprenticeFollow {
    if (!suggestions) return 'none';
    if (chosen === suggestions[0] && chosen === suggestions[1]) return 'both';
    if (chosen !== suggestions[0] && chosen !== suggestions[1]) return 'none';
    return chosen === suggestions[0] ? 'A' : 'B'
}

export class StudyLogger {
    private sessionId: string;
    private group: StudyGroup;
    private startedAtIso: string;
    private consentAcceptedAtIso: string | null = null;
    private decisions: DecisionEvent[];
    private duels: DuelSummaryEvent[];
    private tlxResponses: TlxEvent[];
    private turnStartedAtMs: number | null = null;
    private duelEndsAtMs: number| null = null;
    private tlxStartedAtMs: number | null = null;


    constructor(group: StudyGroup) {
        this.sessionId = crypto.randomUUID();
        this.group = group;
        this.startedAtIso = new Date().toISOString();
        this.decisions = [];
        this.duels = [];
        this.tlxResponses = [];

    }

    logConsent(){
        this.consentAcceptedAtIso = new Date().toISOString();
    }
    startTurnTimer(){
        this.turnStartedAtMs = performance.now();
    }
    startTlxTimer() {
        this.tlxStartedAtMs = performance.now();
    }
    logDecision(entry: Omit<DecisionEvent, 'timestampIso' | 'followedApprentice' | 'reactionTimeMs'>){
        let reactionTimeMs = 0;
        if ( this.turnStartedAtMs !== null) {
            reactionTimeMs = Math.round(performance.now() - this.turnStartedAtMs);
        }
        this.decisions.push({...entry, timestampIso: new Date().toISOString(), followedApprentice: classifyApprenticeFollow(entry.chosenAction, entry.suggestions), reactionTimeMs: reactionTimeMs });
        this.turnStartedAtMs = performance.now();

    }
    logDuelEnd(entry: Omit<DuelSummaryEvent, 'interMatchLatencyMs'>) {
        this.duels.push( {...entry, interMatchLatencyMs: null} );
        this.duelEndsAtMs = performance.now();
        this.turnStartedAtMs = null;
    }
    logNextDuelClick() {
        const lastIndex = this.duels.length - 1;
        if (this.duels.length > 0 && this.duelEndsAtMs !== null) {
            this.duels[lastIndex] = { ...this.duels[lastIndex], interMatchLatencyMs: Math.round(performance.now() - this.duelEndsAtMs)}
            this.duelEndsAtMs = null;
        }
    }
    logTlx(entry: Omit<TlxEvent, 'timestampIso' |'durationMs'>) {
        let durationMs = 0;
        if (this.tlxStartedAtMs !== null) {
            durationMs = Math.round(performance.now() - this.tlxStartedAtMs);
        }
        this.tlxResponses.push({ ...entry, timestampIso: new Date().toISOString(), durationMs: durationMs})
        this.tlxStartedAtMs = null;

    }
    getSessionLog(): StudySessionLog {
        return {
            sessionId: this.sessionId,
            group: this.group,
            startedAtIso: this.startedAtIso,
            consentAcceptedAtIso: this.consentAcceptedAtIso,
            decisions: [...this.decisions],
            duels: [...this.duels],
            tlxResponses: [...this.tlxResponses],
        }

    }

}
declare global {
    interface Window{
        getStudyLog?: () => StudySessionLog;
    }
}
export function attachWindowStudyLog(logger: StudyLogger): void {
    window.getStudyLog = () => logger.getSessionLog();
}

export function downloadStudyLog(log: StudySessionLog): void {
    const json = JSON.stringify(log, null, 2);
    const blob = new Blob([json], {type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wizard-duel-group-${log.group}-${log.sessionId.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(url);
}
