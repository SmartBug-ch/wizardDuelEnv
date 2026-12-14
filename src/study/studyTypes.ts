import {type LayerLevel} from "../core/domain/types";

export const DUELS_PER_STAGE = 10;
export type StudyGroup = 'A' | 'B';
export type StudyPhase = 'consent' | 'rules' | 'playing' | 'tlx' | 'done';
export interface StudyConfig {
    readonly isStudyMode: boolean;
    readonly group: StudyGroup;
    readonly stageLayers: readonly LayerLevel[];
}
export interface NasaTlxRatings {
    readonly mentalDemand: number;
    readonly temporalDemand: number;
    readonly performance: number;
    readonly effort: number;
    readonly frustration: number;
}

export function readStudyConfigFromUrl(): StudyConfig {

    const params = new URLSearchParams(window.location.search);
    const isStudyMode = params.get('mode') === 'study';
    const group = params.get('group') === 'B' ? 'B' : 'A';
    const stageLayers = group === 'A' ? [1, 2, 3, 4] as const : [4, 4, 4, 4] as const;

    return {isStudyMode: isStudyMode, group: group, stageLayers: stageLayers};
}


export const LAYER_RULE_BOOK: Readonly<Record<LayerLevel, {title: string; bullets: readonly string[]}>> = {
    1: {
        title: "First Lection",
        bullets: ["We have the following rules when we talk about the elemental triangle, try to remember this and use it " +
            "to your advantage magician good luck!!"],
    },
    2: {
        title: "Second Lection",
        bullets: ["You will now encounter a mana usage per spell, you may felled it you self by casting some spells that" +
            " you felt more exhausted, this is the mana you loose, but with a proper meditate session you can reload your mana" +
            "by exchange of your current element, so you will fall back to the neutral element good luck!!"],
    },
    3: {
        title: 'Third Lection',
        bullets: ["Now have learnt feeling well in diffrent elements, and cast the base spells of it, from now on you can use " +
            " the special persona abilitys of the diffrent elements, thsi means you can deal additional burn damage for 3 turn " +
            "with the fire element, and can heal this with the special ability of water, and even heal with this one, and to protect you" +
            "you can cast a shield with the plant special effect ... good luck!!"],
    },
    4: {
        title: 'Last Lection',
        bullets: ["You reached the last semester in your magician journey, well done so far. you are getting stronger and have leanrt " +
            "how to spare your power until it gets critical, so you are able now to deal more damage when your HP is at a critical level " +
            "you will see this when you see the sign 'critical hits' on top of your magician good luck!!"]
    }
}