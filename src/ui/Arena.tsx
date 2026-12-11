import {type Combatant, type LayerLevel} from "../core/domain/types";
import {ELEMENT_META} from "./uiMeta";



interface ArenaProps {
    readonly player1: Combatant
    readonly player2: Combatant
    readonly layer: LayerLevel
    readonly hpDelta: {readonly p1: number, readonly p2: number, readonly turn: number} | null

}

const wizardSpriteUrl = `${import.meta.env.BASE_URL}wizard.png`;

export function Arena({player1, player2, layer, hpDelta}: ArenaProps) {

    const p1Meta = ELEMENT_META[player1.element];
    const p2Meta = ELEMENT_META[player2.element];

    return(
        <section className="arena">
            <div className="player-field-left">
                <span className="wizard-name">Bot</span>
                <div className={`wizard-figure ${p2Meta.className}`}>
                    {hpDelta && hpDelta.p2 !== 0 && (
                        <span key={`p2-${hpDelta.turn}`} className={`floating-delta ${hpDelta.p2 > 0 ? `delta-heal` : `delta-damage`}`}>
                            {hpDelta.p2 > 0 ? `+${hpDelta.p2}` : hpDelta.p2}
                        </span>
                    )}
                    <img src={wizardSpriteUrl} alt="Wizard" className="wizard-sprite wizard-left"/>
                </div>
                <div className="status-pills">
                    <span className={`pill ${p2Meta.className}`}>{p2Meta.icon} {p2Meta.label}</span>
                    {layer >= 3 && player2.shield > 0 && (
                        <span className={`pill pill-shield`}>🛡️{player2.shield}</span>
                    )}
                    {layer >= 3 && player2.burnTurns > 0 && (
                        <span className="pill pill-burn">🔥 Burn {player2.burnTurns} Turns</span>
                    )}
                </div>
            </div>
            <div className="player-field-right">
                <span className="wizard-name">You</span>
                <div className="wizard-stage-row">
                    <div className={`wizard-figure ${p1Meta.className}`}>
                        {hpDelta && hpDelta.p1 !== 0 && (
                            <span key={`p1-${hpDelta.turn}`}
                                  className={`floating-delta ${hpDelta.p1 > 0 ? `delta-heal` : `delta-damage`}`}>
                            {hpDelta.p1 > 0 ? `+${hpDelta.p1}` : hpDelta.p1}
                        </span>
                        )}
                        <img src={wizardSpriteUrl} alt="Wizard" className="wizard-sprite wizard-right"/>
                    </div>
                    <div className="own-stats">
                        <span className="pill">⚔️ {player1.attack.toFixed(2)}x </span>
                        <span className="pill">🛡️ {player1.defense.toFixed(2)}x</span>
                    </div>

                </div>

                <div className="status-pills">
                    <span className={`pill ${p1Meta.className}`}>{p1Meta.icon} {p1Meta.label}</span>
                    {layer >= 3 && player1.shield > 0 && (
                        <span className="pill pill-shield">🛡️{player1.shield}</span>
                    )}
                    {layer >= 3 && player1.burnTurns > 0 && (
                        <span className="pill pill-burn">🔥 Burn {player1.burnTurns} Turns</span>
                    )}
                </div>
            </div>
        </section>
    );


}