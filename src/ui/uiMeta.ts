import {type ElementId, ElementType} from "../core/domain/types";
import {SPELL_BOOK} from "../core/domain/spells.ts";

export const ELEMENT_META: Readonly<Record<ElementId, { label: string; icon: string; className: string }>> = {
    [ElementType.Neutral] : {label: 'Neutral', icon: '✨', className: 'el-neutral'},
    [ElementType.Water]: {label: 'Water', icon: '💧', className: 'el-water'},
    [ElementType.Plant]: {label: 'Plant', icon: '🌿', className: 'el-plant'},
    [ElementType.Fire]: {label: 'Fire', icon: '🔥', className: 'el-fire'},
}

export const PERSONA_META: Readonly<Record<ElementId, {manaCost: number; cooldown: number; className: string}>> = {
    [ElementType.Neutral]: {manaCost: SPELL_BOOK[2].manaCost, cooldown: SPELL_BOOK[2].cooldown, className: 'el-neutral'},
    [ElementType.Water]: {manaCost: SPELL_BOOK[2].manaCost, cooldown: SPELL_BOOK[2].cooldown, className: 'el-water'},
    [ElementType.Plant]: {manaCost: SPELL_BOOK[2].manaCost, cooldown: SPELL_BOOK[2].cooldown, className: 'el-plant'},
    [ElementType.Fire]: {manaCost: SPELL_BOOK[2].manaCost, cooldown: SPELL_BOOK[2].cooldown, className: 'el-fire'},
}


