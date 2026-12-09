// function TableStudent({ columns, data = [], actions = [] }) {
//   console.log("dtaa incoming is ", data)
//   const getStatusStyle = (status) => {
//     switch (status?.toLowerCase()) {
//       case "upcoming":
//         return "bg-[#5B61FF] text-white";
//       case "completed":
//         return "bg-[#4CAF50] text-white";
//       case "ongoing":
//         return "bg-[#FF9800] text-white";
//       case "cancelled":
//         return "bg-[#f44336] text-white";
//       case "expired":
//         return "bg-[#f44336] text-white";
//       case "mock test":
//         return "bg-[#f211ab] text-white";
//       case "terminated":
//         return "bg-[#3b1304] text-white";
//       default:
//         return "bg-gray-200 text-gray-700";
//     }
//   };

//   return (
//     <div className="overflow-x-auto bg-white rounded shadow">
//       <table className="min-w-full bg-white rounded-lg border border-gray-200 overflow-hidden">
//         <thead className="bg-gray-50 text-sm font-medium text-gray-700">
//           <tr>
//             {columns.map((col) => (
//               <th
//                 key={col.key}
//                 className="px-4 py-3 text-left whitespace-nowrap"
//               >
//                 {col.label}
//               </th>
//             ))}
//             {actions.length > 0 && (
//               <th className="px-4 py-3 text-left whitespace-nowrap">
//                 Actions
//               </th>
//             )}
//           </tr>
//         </thead>
//         <tbody className="text-sm text-gray-700">
//           {data.length === 0 ? (
//             <tr>
//               <td
//                 colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
//                 className="px-4 py-4 text-center"
//               >
//                 No data available.
//               </td>
//             </tr>
//           ) : (
//             data.map((item, index) => (
//               <tr
//                 key={index}
//                 className="border-t border-gray-100 hover:bg-gray-50 transition-all duration-150"
//               >
//                 {columns.map((col) => (
//                   <td key={col.key} className="px-4 py-3 whitespace-nowrap">
//                     {col.key === "status" ? (
//                       <span
//                         className={`text-xs font-semibold px-3 py-1 rounded-full inline-block ${getStatusStyle(
//                           item[col.key]
//                         )}`}
//                       >
//                         {item[col.key]}
//                       </span>
//                     ) : (
//                       item[col.key]
//                     )}
//                   </td>
//                 ))}
//                 {
//                   console.log("item is ", item)
//                 }

//                 {actions.length > 0 && (
//                   <td className="px-4 py-3 whitespace-nowrap">
//                     <div className="flex items-center gap-2">
//                       {actions.map((action) => {
//                         if (
//                           action.key === "report" &&
//                           !(
//                             item.status === "Completed" ||
//                             (item.status === "Ongoing" &&
//                               item.participation_status != null && item.is_resuming != 1) ||
//                             (item.status === "Mock Test" &&
//                               item.participation_status != null) ||
//                             item.status === "Suspended"
//                           )
//                         ) {
//                           return null;
//                         }

//                         if (
//                           action.key === "view" &&
//                           !(
//                             item.status === "Mock Test" ||
//                             item.status === "Upcoming" ||
//                             (item.status === "Ongoing" &&
//                               item.participation_status == null && !item.is_resuming)
//                             ||
//                             (item.status === "Ongoing" &&
//                               item.participation_status !== null && item.is_resuming)
//                           )
//                         ) {
//                           return null;
//                         }

//                         if (
//                           item.status === "Expired" ||
//                           (item.status === "Upcoming" &&
//                             action.key !== "view")
//                         ) {
//                           return null;
//                         }

//                         return (
//                           <div key={action.key} className="relative group">
//                             <button
//                               onClick={() => action.handler(item)}
//                               title={action.tooltip}
//                               className={`w-8 h-8 flex items-center justify-center rounded-full cursor-pointer text-white
//                                 ${action.key === "edit" ? "bg-[#5B61FF]" : ""}
//                                 ${action.key === "delete" ? "bg-[#FF4D4D]" : ""}
//                                 ${action.key === "view" ? "bg-[#7C4DFF]" : ""}
//                                 ${action.key === "report" ? "bg-[#009688]" : ""}
//                                 hover:opacity-90 transition`}
//                             >
//                               {action.icon}
//                             </button>
//                             {action.tooltip && (
//                               <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
//                                 {action.tooltip}
//                               </span>
//                             )}
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </td>
//                 )}
//               </tr>
//             ))
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }


// export default TableStudent;


import { useState, useEffect, useRef } from "react";

function TableStudent({ columns, data = [], actions = [] }) {
  console.log("dtaa incoming is ", data);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "upcoming":
        return "bg-[#5B61FF] text-white";
      case "completed":
        return "bg-[#4CAF50] text-white";
      case "ongoing":
        return "bg-[#FF9800] text-white";
      case "cancelled":
        return "bg-[#f44336] text-white";
      case "expired":
        return "bg-[#f44336] text-white";
      case "mock test":
        return "bg-[#f211ab] text-white";
      case "terminated":
        return "bg-[#3b1304] text-white";
      case "suspended":
        return "bg-[#3b1304] text-white";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  const isTruthyResume = (value) => {
    return value === true || value === 1 || value === "1" || value === "true";
  };

  const formatTime = (seconds) => {
    const safe = Math.max(0, Number(seconds) || 0);
    const m = Math.floor(safe / 60);
    const s = safe % 60;

    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const shouldShowResumeTimer = (item) => {
    return (
      item?.status === "Ongoing" &&
      item?.participation_status !== null &&
      item?.participation_status !== undefined &&
      isTruthyResume(item?.is_resuming) &&
      item?.remaining_resume_seconds !== null &&
      item?.remaining_resume_seconds !== undefined
    );
  };

  // ── Circular countdown timer ────────────────────────────────────────────
  // Ring is a PARTIAL arc whose length directly represents time remaining
  // out of a fixed 10-minute (600s) window — not a full circle that empties.
  // Red background (eye-catching), white bold text, blinking blue/red arc.
  const ResumeCountdownRing = ({ seedSeconds }) => {
    const TOTAL_SECONDS = 600; // 10 minutes
    const SIZE = 38;
    const STROKE = 4;
    const RADIUS = (SIZE - STROKE) / 2;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

    const [secondsLeft, setSecondsLeft] = useState(
      Math.max(0, Math.min(TOTAL_SECONDS, Number(seedSeconds) || 0))
    );

    // Re-seed whenever the parent gives us a fresh value (e.g. after a poll)
    useEffect(() => {
      const safeSeed = Math.max(0, Math.min(TOTAL_SECONDS, Number(seedSeconds) || 0));
      setSecondsLeft(safeSeed);
    }, [seedSeconds]);

    // Local 1-second ticking so the ring animates smoothly between polls
    useEffect(() => {
      if (secondsLeft <= 0) return;

      const interval = setInterval(() => {
        setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);

      return () => clearInterval(interval);
    }, [secondsLeft]);

    const progressRatio = Math.max(0, Math.min(1, secondsLeft / TOTAL_SECONDS));

    // Arc LENGTH represents time left — full circle at 600s, shrinking to 0 at 0s.
    const arcLength = CIRCUMFERENCE * progressRatio;

    const isUrgent = secondsLeft <= 120;

    return (
      <>
        {/* Scoped keyframes for the blinking arc effect */}
        <style>{`
          @keyframes resumeRingBlink {
            0%, 100% { stroke: #3b82f6; }
            50% { stroke: #ffffff; }
          }
          @keyframes resumeRingBlinkUrgent {
            0%, 100% { stroke: #fde047; }
            50% { stroke: #ffffff; }
          }
        `}</style>

        <div
          className="relative flex items-center justify-center flex-shrink-0 rounded-full"
          style={{ width: SIZE, height: SIZE, backgroundColor: "#dc2626" }}
          title="Time remaining to resume"
        >
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="-rotate-90 absolute inset-0"
          >
            {/* progress arc only — no background track circle, so unfilled = bare red bg */}
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${CIRCUMFERENCE}`}
              strokeDashoffset={0}
              style={{
                transition: "stroke-dasharray 1s linear",
                animation: isUrgent
                  ? "resumeRingBlinkUrgent 0.6s ease-in-out infinite"
                  : "resumeRingBlink 1.2s ease-in-out infinite",
              }}
            />
          </svg>

          <span
            className="relative text-[9px] font-mono font-bold text-white"
            style={{ lineHeight: 1 }}
          >
            {formatTime(secondsLeft)}
          </span>
        </div>
      </>
    );
  };
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="overflow-x-auto bg-white rounded shadow">
      <table className="min-w-full bg-white rounded-lg border border-gray-200 overflow-hidden">
        <thead className="bg-gray-50 text-sm font-medium text-gray-700">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left whitespace-nowrap">
                {col.label}
              </th>
            ))}
            {actions.length > 0 && (
              <th className="px-4 py-3 text-left whitespace-nowrap">
                Actions
              </th>
            )}
          </tr>
        </thead>

        <tbody className="text-sm text-gray-700">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (actions.length > 0 ? 1 : 0)}
                className="px-4 py-4 text-center"
              >
                No data available.
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr
                key={index}
                className="border-t border-gray-100 hover:bg-gray-50 transition-all duration-150"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                    {col.key === "status" ? (
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full inline-block ${getStatusStyle(
                          item[col.key]
                        )}`}
                      >
                        {item[col.key]}
                      </span>
                    ) : (
                      item[col.key]
                    )}
                  </td>
                ))}

                {actions.length > 0 && (
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {actions.map((action) => {
                        if (
                          action.key === "report" &&
                          !(
                            item.status === "Completed" ||
                            (item.status === "Ongoing" &&
                              item.participation_status != null &&
                              item.is_resuming != 1) ||
                            (item.status === "Mock Test" &&
                              item.participation_status != null) ||
                            item.status === "Suspended"
                          )
                        ) {
                          return null;
                        }

                        if (
                          action.key === "view" &&
                          !(
                            item.status === "Mock Test" ||
                            item.status === "Upcoming" ||
                            (item.status === "Ongoing" &&
                              item.participation_status == null &&
                              !item.is_resuming) ||
                            (item.status === "Ongoing" &&
                              item.participation_status !== null &&
                              item.is_resuming)
                          )
                        ) {
                          return null;
                        }

                        if (
                          item.status === "Expired" ||
                          (item.status === "Upcoming" &&
                            action.key !== "view")
                        ) {
                          return null;
                        }

                        return (
                          <div key={action.key} className="relative group">
                            <button
                              onClick={() => action.handler(item)}
                              title={action.tooltip}
                              className={`w-8 h-8 flex items-center justify-center rounded-full cursor-pointer text-white
                                ${action.key === "edit" ? "bg-[#5B61FF]" : ""}
                                ${action.key === "delete" ? "bg-[#FF4D4D]" : ""}
                                ${action.key === "view" ? "bg-[#7C4DFF]" : ""}
                                ${action.key === "report" ? "bg-[#009688]" : ""}
                                hover:opacity-90 transition`}
                            >
                              {action.icon}
                            </button>

                            {action.tooltip && (
                              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs text-white bg-black rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20">
                                {action.tooltip}
                              </span>
                            )}
                          </div>
                        );
                      })}

                      {/* ── Circular resume countdown — placed AFTER the action icons ── */}
                      {shouldShowResumeTimer(item) && (
                        <ResumeCountdownRing seedSeconds={item.remaining_resume_seconds} />
                      )}
                      {/* ──────────────────────────────────────────────────────────── */}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TableStudent;