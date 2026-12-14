import {type LayerLevel} from "../core/domain/types";
import {LAYER_RULE_BOOK} from "./studyTypes";

export interface RulesModalProps {
    readonly layersToShow: readonly LayerLevel[],
    readonly onContinue: () => void,
}

export function RulesModal({layersToShow, onContinue}: RulesModalProps) {

    return(
        <div className="study-overlay">
            <div className='scroll-card'>
                {layersToShow.map((layer: LayerLevel) => {
                    const doc = LAYER_RULE_BOOK[layer];
                    return (
                        <div key={layer} className="rule-section">
                            <h3>{doc.title}</h3>
                            {doc.bullets.map((text, i) => <p key={i}>{text}</p>)}
                        </div>
                    );

                })}
                <button type="button" onClick={onContinue}>Enter Arena</button>
            </div>
        </div>

    )
}