import {type Combatant, type LayerLevel} from "../core/domain/types";
import {ELEMENT_META} from "./uiMeta";



interface ArenaProps {
    readonly player1: Combatant
    readonly player2: Combatant
    readonly layer: LayerLevel

}

export function Arena({player1, player2, layer}: ArenaProps) {

    const p1Meta = ELEMENT_META[player1.element];
    const p2Meta = ELEMENT_META[player2.element];

    return(
        <section className="arena">
            <div className="player-field-left">
                <span className="wizard-name">Bot</span>
                <div className={`wizard-figure ${p2Meta.className}`}>
                    <img src="/wizard.png" alt="Wizard" className="wizard-sprite wizard-left"/>
                </div>
                <div className="status-pills">
                    <span className={`pill ${p2Meta.className}`}>{p2Meta.icon} {p2Meta.label}</span>
                    {layer >= 3 && player2.shield > 0 && (
                        <span className={`pill pill-shield`}>🛡️{player2.shield}</span>
                    )}
                </div>
            </div>
            <div className="player-field-right">
                <span className="wizard-name">You</span>
                <div className={`wizard-figure ${p1Meta.className}`}>
                    <img src="/wizard.png" alt="Wizard" className="wizard-sprite wizard-right"/>
                </div>
                <div className="status-pills">
                    <span className={`pill ${p1Meta.className}`}>{p1Meta.icon} {p1Meta.label}</span>
                    {layer >= 3 && player1.shield > 0 && (
                        <span className="pill pill-shield">🛡️{player1.shield}</span>
                    )}
                    {layer >= 3 && player1.burnTurns > 0 && (
                        <span className="pill-burn">🔥 Burn {player1.burnTurns} Turns</span>
                    )}
                </div>
            </div>
        </section>
    );


}