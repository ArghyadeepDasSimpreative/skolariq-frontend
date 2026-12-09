// import NotAnsweredImage from "../../../assets/Vector 4.png";
// import AnsweredImage from "../../../assets/Vector 5.png";
// import MarkedImage from "../../../assets/Rectangle 74.png";
// import NormalImage from "../../../assets/Rectangle 68.png";
// import CircleImage from "../../../assets/Ellipse 1.png";
// import { useEffect, useMemo } from "react";

// export default function QuestionIndex({
//   data,
//   questionNumber,
//   navigateQuestion,
//   traversingIndexLoading,
// }) {
//   const questions = useMemo(
//     () =>
//       Array.isArray(data?.questions) && data.questions.length
//         ? data.questions
//         : Array.from({ length: questionNumber || 20 }, (_, i) => ({
//             question_id: i + 1,
//             visited: false,
//             attempted: false,
//             marked: false,
//           })),
//     [data?.questions, questionNumber]
//   );

//   const getImageByStatus = (q) => {
//     if (q.marked && q.attempted) return CircleImage;
//     if (q.marked && !q.attempted) return MarkedImage;
//     if (q.attempted) return AnsweredImage;
//     if (q.visited) return NotAnsweredImage;
//     return NormalImage;
//   };


//   const answeredCount = questions.filter((q) => q.attempted).length;
//   const notAnsweredCount = questions.filter(
//     (q) => !q.attempted && q.visited
//   ).length;
//   const notVisitedCount = questions.filter(
//     (q) => !q.visited && !q.attempted && !q.marked
//   ).length;
//   const markedCount = questions.filter((q) => q.marked).length;
//   const markedAndAnsweredCount = questions.filter(
//     (q) => q.marked && q.attempted
//   ).length;

//   const isLoading =
//     traversingIndexLoading === true || traversingIndexLoading === "true";

//   return (
//     <div className="w-full p-5">
//       <div className="grid grid-cols-2 gap-4 mb-6">
//         {[
//           { label: "Answered", img: AnsweredImage, count: answeredCount },
//           { label: "Not Answered", img: NotAnsweredImage, count: notAnsweredCount },
//           { label: "Not Visited", img: NormalImage, count: notVisitedCount },
//           { label: "Marked for Review", img: MarkedImage, count: markedCount },
//         ].map((item, i) => (
//           <div key={i} className="flex items-center gap-3">
//             <div className="relative">
//               <img
//                 src={item.img}
//                 alt={item.label}
//                 className="w-[30px] h-[30px]"
//               />
//               <span className="absolute inset-0 flex items-center justify-center text-white font-semibold text-sm">
//                 {item.count}
//               </span>
//             </div>
//             <span
//               className="text-black font-regular break-words w-[100px]"
//               style={{ fontSize: "13px" }}
//             >
//               {item.label}
//             </span>
//           </div>
//         ))}
//       </div>

//       <div className="flex items-center gap-3 border-b border-[#AFAFAF] pb-4 mb-4">
//         <div className="relative w-[64px] h-[64px]">
//           <img
//             src={CircleImage}
//             alt="Answered & Marked"
//             className="w-full h-full object-contain"
//           />
//           <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
//             {markedAndAnsweredCount}
//           </span>
//           <div
//             className="absolute w-[10px] h-[10px] rounded-full"
//             style={{ backgroundColor: "#64e309", bottom: "10px", right: "1px" }}
//           />
//         </div>
//         <p className="text-black" style={{ fontSize: "13px" }}>
//           Answered & Marked for Review (will be considered for evaluation)
//         </p>
//       </div>

//       <div
//         className="font-semibold text-md w-full text-center mb-4"
//         style={{ fontSize: "15px" }}
//       >
//         Choose Question
//       </div>

//       <div className="relative max-h-[260px] overflow-y-auto px-7 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200">
//         <div className="grid grid-cols-5 gap-4 pb-2">
//           {questions.map((q, index) => {
//             const image = getImageByStatus(q);
//             return (
//               <div
//                 key={q.question_id ?? index}
//                 className="relative w-[40px] h-[40px] cursor-pointer"
//                 onClick={() => !isLoading && navigateQuestion(index)}
//               >
//                 <img
//                   src={image}
//                   alt={`status-${q.question_id}`}
//                   className={`w-full h-full object-contain ${
//                     isLoading ? "blur-[1px]" : ""
//                   }`}
//                 />
//                 <span
//                   className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white !text-sm font-semibold"
//                   style={{ fontSize: "15px" }}
//                 >
//                   {index + 1}
//                 </span>
//               </div>
//             );
//           })}
//         </div>

//         {isLoading && (
//           <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-md">
//             <div className="bg-white/90 px-4 py-2 rounded-md text-sm font-semibold text-gray-700 shadow">
//               Please wait...
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

import NotAnsweredImage from "../../../assets/Vector 4.png";
import AnsweredImage from "../../../assets/Vector 5.png";
import MarkedImage from "../../../assets/Rectangle 74.png";
import NormalImage from "../../../assets/Rectangle 68.png";
import CircleImage from "../../../assets/Ellipse 1.png";
import { useEffect, useMemo } from "react";

export default function QuestionIndex({
  data,
  questionNumber,
  navigateQuestion,
  traversingIndexLoading,
}) {
  // useEffect(() => {
  //   console.log("Received data in QuestionIndex:", data);
  // }, [data]);
  const questions = useMemo(
    () =>
      Array.isArray(data?.questions) && data.questions.length
        ? data.questions
        : Array.from({ length: questionNumber || 20 }, (_, i) => ({
            question_id: i + 1,
            visited: false,
            attempted: false,
            marked: false,
          })),
    [data?.questions, questionNumber]
  );

  const getImageByStatus = (q) => {
    if (q.marked && q.attempted) return CircleImage;
    if (q.marked && !q.attempted) return MarkedImage;
    if (q.attempted) return AnsweredImage;
    if (q.visited) return NotAnsweredImage;
    return NormalImage;
  };

  const answeredCount = questions.filter((q) => q.attempted).length;
  const notAnsweredCount = questions.filter(
    (q) => !q.attempted && q.visited
  ).length;
  const notVisitedCount = questions.filter(
    (q) => !q.visited && !q.attempted && !q.marked
  ).length;
  const markedCount = questions.filter((q) => q.marked).length;
  const markedAndAnsweredCount = questions.filter(
    (q) => q.marked && q.attempted
  ).length;

  const isLoading =
    traversingIndexLoading === true || traversingIndexLoading === "true";

  return (
    <div className="relative w-full p-5">
      {/* Main content */}
      <div className={`${isLoading ? "pointer-events-none select-none" : ""}`}>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[
            { label: "Answered", img: AnsweredImage, count: answeredCount },
            { label: "Not Answered", img: NotAnsweredImage, count: notAnsweredCount },
            { label: "Not Visited", img: NormalImage, count: notVisitedCount },
            { label: "Marked for Review", img: MarkedImage, count: markedCount },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={item.img}
                  alt={item.label}
                  className="w-[30px] h-[30px]"
                />
                <span className="absolute inset-0 flex items-center justify-center text-white font-semibold text-sm">
                  {item.count}
                </span>
              </div>
              <span
                className="text-black font-regular break-words w-[100px]"
                style={{ fontSize: "13px" }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 border-b border-[#AFAFAF] pb-4 mb-4">
          <div className="relative w-[64px] h-[64px]">
            <img
              src={CircleImage}
              alt="Answered & Marked"
              className="w-full h-full object-contain"
            />
            <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
              {markedAndAnsweredCount}
            </span>
            <div
              className="absolute w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#64e309", bottom: "10px", right: "1px" }}
            />
          </div>
          <p className="text-black" style={{ fontSize: "13px" }}>
            Answered & Marked for Review (will be considered for evaluation)
          </p>
        </div>

        <div
          className="font-semibold text-md w-full text-center mb-4"
          style={{ fontSize: "15px" }}
        >
          Choose Question
        </div>

        <div className="relative max-h-[260px] overflow-y-auto px-7 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200">
          <div className="grid grid-cols-5 gap-4 pb-2">
            {questions.map((q, index) => {
              const image = getImageByStatus(q);
              return (
                <div
                  key={q.question_id ?? index}
                  className="relative w-[40px] h-[40px] cursor-pointer"
                  onClick={() => !isLoading && navigateQuestion(index)}
                >
                  <img
                    src={image}
                    alt={`status-${q.question_id}`}
                    className="w-full h-full object-contain"
                  />
                  <span
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white !text-sm font-semibold"
                    style={{ fontSize: "15px" }}
                  >
                    {index + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-cover loading overlay over the entire QuestionIndex area */}
      {isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-md">
          <div className="bg-white/90 px-4 py-2 rounded-md text-sm font-semibold text-gray-700 shadow">
            Please wait...
          </div>
        </div>
      )}
    </div>
  );
}

