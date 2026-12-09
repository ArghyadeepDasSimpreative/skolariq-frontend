// import { useState, useRef, useEffect } from "react";

// /**
//  * Timer
//  *
//  * Props (all existing props preserved, fully backward compatible):
//  *   time               {number}   — seconds for the current section (full or remaining)
//  *   onFinish           {function} — called once when the timer reaches 0
//  *   currentSectionIndex{number}   — used to reset the timer on section change
//  *
//  * The component simply counts down from whatever `time` is passed in.
//  * ExamScreenV3 is responsible for passing the correct remaining seconds
//  * (computed from the resume state) — Timer has no knowledge of resume logic.
//  */
// export default function Timer({ time, onFinish, currentSectionIndex }) {
//     useEffect(() => console.log(time), [time]);
//     const [remainingTime, setRemainingTime] = useState(time);
//     const hasFinishedRef = useRef(false);

//     useEffect(() => {
//         // Reset to whatever `time` is passed in — could be full duration or
//         // remaining seconds when resuming an exam.
//         setRemainingTime(time);

//         if (!time || time <= 0) return;

//         hasFinishedRef.current = false;

//         const interval = setInterval(() => {
//             setRemainingTime((prev) => {
//                 if (prev < 1 && !hasFinishedRef.current) {
//                     hasFinishedRef.current = true;
//                     clearInterval(interval);
//                     onFinish?.();
//                     return 0;
//                 }
//                 return prev - 1;
//             });
//         }, 1000);

//         return () => {
//             clearInterval(interval);
//         };
//     }, [time, currentSectionIndex]); // eslint-disable-line react-hooks/exhaustive-deps

//     const formatTime = (seconds) => {
//         const h = Math.floor(seconds / 3600).toString().padStart(1, "0");
//         const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
//         const s = Math.floor(seconds % 60).toString().padStart(2, "0");
//         return `${h}:${m}:${s}`;
//     };

//     return (
//         <div className="bg-[#DFFFD9] text-[#4A965A] font-regular text-lg px-4 py-1 rounded-2xl inline-block">
//             {formatTime(remainingTime)}
//         </div>
//     );
// }

import { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";

export default function Timer({
    time,
    onFinish,
    currentSectionIndex,
}) {
    const [remainingTime, setRemainingTime] = useState(
        Number(time) > 0 ? Number(time) : 0
    );

    const hasFinishedRef = useRef(false);
    const timeoutRef = useRef(null);

    useEffect(() => {
        const initialTime = Number(time) || 0;

        setRemainingTime(initialTime > 0 ? initialTime : 0);
        hasFinishedRef.current = false;

        // Cleanup any previous timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        /*
         * Resume case:
         * No time left in this section.
         * Show a toast, wait one second, then move to next section.
         */
        if (initialTime <= 0) {
            // toast.info(
            //     "This section is already completed. Moving to the next section..."
            // );

            timeoutRef.current = setTimeout(() => {
                if (!hasFinishedRef.current) {
                    hasFinishedRef.current = true;
                    onFinish?.();
                }
            }, 1000);

            return () => {
                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                }
            };
        }

        const interval = setInterval(() => {
            setRemainingTime((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);

                    if (!hasFinishedRef.current) {
                        hasFinishedRef.current = true;
                        onFinish?.();
                    }

                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => {
            clearInterval(interval);

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [time, currentSectionIndex]); // eslint-disable-line react-hooks/exhaustive-deps

    const formatTime = (seconds) => {
        const safeSeconds = Math.max(0, Number(seconds) || 0);

        const h = Math.floor(safeSeconds / 3600)
            .toString()
            .padStart(1, "0");

        const m = Math.floor((safeSeconds % 3600) / 60)
            .toString()
            .padStart(2, "0");

        const s = Math.floor(safeSeconds % 60)
            .toString()
            .padStart(2, "0");

        return `${h}:${m}:${s}`;
    };

    console.log("Remaining Time:", remainingTime);

    return (
        <div className="bg-[#DFFFD9] text-[#4A965A] font-regular text-lg px-4 py-1 rounded-2xl inline-block">
            {formatTime(remainingTime)}
        </div>
    );
}