import type {Combatant, LayerLevel} from "../core/domain/types";
import {COMBAT_CONSTANTS} from "../core/domain/spells";

interface BattleHudProps {
    readonly player1: Combatant;
    readonly player2: Combatant;
    readonly layer: LayerLevel;
    readonly turn: number;
    readonly onSelectLayer: (layer: LayerLevel) => void;
    readonly onReset: () => void;
    readonly hideControls?: boolean;
}

export function BattleHud({player1, player2, layer, turn, onSelectLayer, onReset, hideControls}: BattleHudProps) {
    const p1HpPercent = player1.hp /player1.maxHp * 100;
    const p2HpPercent = player2.hp /player2.maxHp * 100;
    const p1ManaPercent = player1.mana /player1.maxMana * 100;
    const p2ManaPercent = player2.mana /player2.maxMana * 100;
    const LAYERS = [1, 2, 3, 4] as const;
    const p1CritHp = (player1.hp > 0 && (player1.hp / player1.maxHp < COMBAT_CONSTANTS.lowHpThreshold));
    const p2CritHp = (player2.hp > 0 && (player2.hp / player2.maxHp < COMBAT_CONSTANTS.lowHpThreshold));

    return(
        <header className="hud">
            <div className="hud-controls">
                {!hideControls && (
                <>
                    {LAYERS.map((l) => (
                    <button key={l} type="button" onClick={() => onSelectLayer(l)} className={l === layer ? 'layer-btn active' : 'layer-btn'}>
                        Layer {l}
                    </button>
                    ))}
                </>
            )}
                <span>Turn {turn}</span>
                {!hideControls && (
                    <button type="button" onClick={onReset} className="reset-btn">
                        Reset
                    </button>
                )}
            </div>
            <div className="hud-bar-row">
                <div className="bar-track bar-left">
                    <div className="bar-fill bar-hp" style={{width: `${p2HpPercent}%`}}></div>
                </div>
                <span>{player2.hp}/{player2.maxHp}</span>
                <span>HP</span>
                <span>{player1.hp}/{player1.maxHp}</span>
                <div className="bar-track bar-right">
                    <div className="bar-fill bar-hp" style={{width: `${p1HpPercent}%`}}></div>
                </div>
            </div>
            {layer >=2 && (
                <div className="hud-bar-row">
                    <div className="bar-track bar-left">
                        <div className="bar-fill bar-mana" style={{width: `${p2ManaPercent}%`}}></div>
                    </div>
                    <span>{player2.mana}/{player2.maxMana}</span>
                    <span>Mana</span>
                    <span>{player1.mana}/{player1.maxMana}</span>
                    <div className="bar-track bar-right">
                        <div className="bar-fill bar-mana" style={{width: `${p1ManaPercent}%`}}></div>
                    </div>
                </div>
            )}
            {layer === 4 && (
                <div className="critical-hit-marker-row">
                    {p2CritHp && (
                        <div className="critical-hit-marker marker-left">
                            <span>Critical hits</span><span className="crit-diamond"><span>!!!</span></span>
                        </div>
                    )}
                    {p1CritHp && (
                        <div className="critical-hit-marker marker-right">
                            <span>Critical hits</span><span className="crit-diamond"><span>!!!</span></span>
                        </div>
                    )}
                </div>
            )}
        </header>
    );
}