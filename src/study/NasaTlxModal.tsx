import type {NasaTlxRatings} from "./studyTypes";
import {useState} from "react";

interface NasaTlxModalProps {
    readonly semesterNumber: number,
    readonly onSubmit: (ratings: NasaTlxRatings) => void;
}

export function NasaTlxModal({semesterNumber, onSubmit}: NasaTlxModalProps) {
    const [ratings, setRatings] = useState<NasaTlxRatings>({mentalDemand: 10, temporalDemand: 10, performance: 10, effort: 10, frustration: 10})

    return (
        <div className="study-overlay">
            <div className='scroll-card'>
                <h2>Semester {semesterNumber} Completed</h2>
                <label className="tlx-row">
                    <span>Mental Demand: {ratings.mentalDemand} / 20</span>
                    <input type="range"
                           min={1}
                           max={20}
                           value={ratings.mentalDemand}
                           onChange={(e) => setRatings({...ratings, mentalDemand: Number(e.target.value)})}
                    />

                </label>
                <label className="tlx-row">
                    <span>Temporal Demand: {ratings.temporalDemand} / 20</span>
                    <input type="range"
                           min={1}
                           max={20}
                           value={ratings.temporalDemand}
                           onChange={(e) => setRatings({...ratings, temporalDemand: Number(e.target.value)})}
                    />
                </label>

                <label className="tlx-row">
                    <span>Performance: {ratings.performance} / 20</span>
                    <input type="range"
                           min={1}
                           max={20}
                           value={ratings.performance}
                           onChange={(e) => setRatings({...ratings, performance: Number(e.target.value)})}
                    />
                </label>

                <label className="tlx-row">
                    <span>Effort: {ratings.effort} / 20</span>
                    <input type="range"
                           min={1}
                           max={20}
                           value={ratings.effort}
                           onChange={(e) => setRatings({...ratings, effort: Number(e.target.value)})}
                    />
                </label>

                <label className="tlx-row">
                    <span>Frustration: {ratings.frustration} / 20</span>
                    <input type="range"
                           min={1}
                           max={20}
                           value={ratings.frustration}
                           onChange={(e) => setRatings({...ratings, frustration: Number(e.target.value)})}
                    />
                </label>
                <button type="button" onClick={() => onSubmit(ratings)}>Submit</button>
            </div>
        </div>
    )
}