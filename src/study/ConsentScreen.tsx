import {useState} from "react";

interface ConsentScreenProps {
    readonly onAccept: () => void;
}

export function ConsentScreen({onAccept}: ConsentScreenProps) {
    const [agreed, setAgreed] = useState<boolean>(false);

    return(
        <div className='study-overlay'>
            <div className='scroll-card'>
                <span>Consent Form</span>
                <span>Here comes the consent text i have to await from my supervisor</span>
                <label className='consent-check'>
                    <input type='checkbox' checked={agreed} onChange={(e) => setAgreed(e.target.checked)}/>
                    I agree to participate
                </label>
                <button type='button' onClick={onAccept} disabled={!agreed}>I Agree & Continue</button>
            </div>
        </div>

    )
}