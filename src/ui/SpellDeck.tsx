import type {ActionId, Combatant, LayerLevel} from "../core/domain/types";
import {SPELL_BOOK, COMBAT_CONSTANTS} from "../core/domain/spells.ts";
import {ELEMENT_META, PERSONA_META} from "./uiMeta.ts";


interface SpellDeckProps {
    player1: Combatant;
    player2: Combatant;
    layer: LayerLevel;
    validActionMask: readonly number[];
    lastBotAction: number | null;
    onAction: (action: ActionId) => void;
}

export function SpellDeck({player1, player2, layer, validActionMask, lastBotAction, onAction}: SpellDeckProps) {
    const p1Meta = ELEMENT_META[player1.element];
    const SHIFT_ACTIONS = [3,4,5] as const;
    const personaEffect = SPELL_BOOK[2].personaEffects?.[player1.element];




    return(
        <section className="spell-deck">
            <div className="deck-col">
                <button className="spell-btn meditate" onClick={() => onAction(0)} disabled={validActionMask[0] === 0}>
                    {layer >= 2 && (
                        <>
                            <span>Arcane Meditate</span>
                            <span>+{SPELL_BOOK[0].manaGain} Mana → Neutral</span>
                        </>

                    )}
                </button>
                <button className="spell-btn persona-mastery" onClick={() => onAction(2)}
                        disabled={validActionMask[2] === 0}>
                    {layer >= 3 && player1.personaCooldown <= 0 && (
                        <>
                            <span>Persona Mastery</span>
                            <span>-{PERSONA_META[player1.element].manaCost} Mana</span>
                            {personaEffect?.bonusDamage && <span>{personaEffect.bonusDamage} Dmg</span>}
                            {personaEffect?.healAmount && <span>+{personaEffect.healAmount} HP</span>}
                            {personaEffect?.cleansesBurn && <span>Heals burn</span>}
                            {personaEffect?.shieldGain && <span>+{personaEffect.shieldGain} 🛡️</span>}
                            {personaEffect?.burnTurns && <span>🔥 Burn: {COMBAT_CONSTANTS.burnDamagePerTurn} Dmg/turn (3T)</span>}

                        </>
                    )}
                    {player1.personaCooldown > 0 && (
                        <>
                            <span>Persona Mastery</span>
                            <span>cooldown: {player1.personaCooldown}</span>
                        </>

                    )}
                </button>
            </div>
            <div className="deck-center">
                <span className="game-info">💧 {'>'} 🔥 {'>'} 🌿 {'>'} 💧</span>
                {player1.hp <= 0 && player2.hp > 0 && (
                    <span className="looser-text">You Lost</span>
                )}
                {player1.hp > 0 && player2.hp <= 0 && (
                    <span className="winner-text">You Win!</span>
                )}
                {lastBotAction !== null && lastBotAction >= 0 && (
                    <span className="game-info">Last Bot spell: {SPELL_BOOK[lastBotAction as ActionId].name}</span>
                )}
            </div>
            <div className="deck-col">
                <button className={`spell-btn elemental-strike ${p1Meta.className}`} onClick={() => onAction(1)} disabled={validActionMask[1] === 0}>
                    <span>{p1Meta.label} Strike</span>
                    <span>{SPELL_BOOK[1].baseDamage} Dmg</span>
                    {layer >= 2 && (
                        <span>-{SPELL_BOOK[1].manaCost} Mana</span>
                    )}
                </button>
                <div className="shift-split">
                    {SHIFT_ACTIONS.filter((id) => (SPELL_BOOK[id].element !== player1.element)).map((spellId) => (
                        <button className={`spell-btn ${ELEMENT_META[SPELL_BOOK[spellId].element].className}`}
                                type="button" onClick={() => onAction(spellId)} key={spellId}
                                disabled={validActionMask[spellId] === 0}>
                            <span>{SPELL_BOOK[spellId].name}</span>
                            {layer >= 2 && player1.shiftCooldown <= 0 && (
                                <span> -10 Mana → {ELEMENT_META[SPELL_BOOK[spellId].element].icon}</span>
                            )}
                            {layer >= 2 && player1.shiftCooldown > 0 && (
                                <span>cooldown: {player1.shiftCooldown}</span>
                            )}
                        </button>
                        ))}

                </div>

            </div>


        </section>

    );
}