// import { useState, useRef, useEffect } from "react";

// export default function Timer({ time, onFinish, currentSectionIndex }) {
//   const [remainingTime, setRemainingTime] = useState(time);
//   const hasFinishedRef = useRef(false); // ← flag to prevent double onFinish

//   useEffect(() => {
//     // Reset timer when `time` changes (new section)
//     // console.log("current section index changed in Timer:", currentSectionIndex);
//     setRemainingTime(time);
//     // console.log("time set to:", time);

//     if (!time || time <= 0) return;

//     // Reset the finished flag when time changes (new section)
//     hasFinishedRef.current = false;

//     // console.log("Timer started for section:", currentSectionIndex);
//     const interval = setInterval(() => {
//       setRemainingTime((prev) => {


//         if (prev < 1 && !hasFinishedRef.current) {
//           hasFinishedRef.current = true; // mark as finished
//           clearInterval(interval);
//           onFinish?.(); // call onFinish only once
//           return 0;
//         }

//         return prev - 1;
//       });
//     }, 1000);

//     // Cleanup the interval when the component unmounts or `currentSectionIndex` changes
//     return () => {

//       clearInterval(interval);
//     };
//   }, [time, currentSectionIndex]);

//   const formatTime = (seconds) => {
//     const h = Math.floor(seconds / 3600).toString().padStart(1, "0");
//     const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
//     const s = Math.floor(seconds % 60).toString().padStart(2, "0");
//     return `${h}:${m}:${s}`;
//   };

//   return (
//     <div className="bg-[#DFFFD9] text-[#4A965A] font-regular text-lg px-4 py-1 rounded-2xl inline-block">
//       {formatTime(remainingTime)}
//     </div>
//   );
// }


import { useState, useRef, useEffect } from "react";

/**
 * Timer
 *
 * Props (all existing props preserved, fully backward compatible):
 *   time               {number}   — seconds for the current section (full or remaining)
 *   onFinish           {function} — called once when the timer reaches 0
 *   currentSectionIndex{number}   — used to reset the timer on section change
 *
 * The component simply counts down from whatever `time` is passed in.
 * ExamScreenV3 is responsible for passing the correct remaining seconds
 * (computed from the resume state) — Timer has no knowledge of resume logic.
 */
export default function Timer({ time, onFinish, currentSectionIndex }) {
  const [remainingTime, setRemainingTime] = useState(time);
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    // Reset to whatever `time` is passed in — could be full duration or
    // remaining seconds when resuming an exam.
    setRemainingTime(time);

    if (!time || time <= 0) return;

    hasFinishedRef.current = false;

    const interval = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev < 1 && !hasFinishedRef.current) {
          hasFinishedRef.current = true;
          clearInterval(interval);
          onFinish?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [time, currentSectionIndex]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600).toString().padStart(1, "0");
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  return (
    <div className="bg-[#DFFFD9] text-[#4A965A] font-regular text-lg px-4 py-1 rounded-2xl inline-block">
      {formatTime(remainingTime)}
    </div>
  );
}