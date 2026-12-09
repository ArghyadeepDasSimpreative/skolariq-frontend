// import { useState, useEffect, useRef, useMemo } from "react";
// import CodingQuestion from "./CodingQuestion";
// import NonCodingQuestion from "./NonCodingQuestion";
// import PsycometricQuestion from "./PsycometricQuestion";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { handleTemporaryAnswerSubmit, upsertExamTime } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndex";
// import Timer from "./Timer";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "./QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "./ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";

// // Flatten non-coding questions function
// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flatQuestions = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//           console.log("child is ", child.question_text)
//           flatQuestions.push({
//             question_text: child.question_text,
//             question_id: child.question_id,
//             type: child.type || "MCQ",
//             answers: child.answers,
//             order: child.order,
//             parent_question_text: q.question_text,
//             parent_id: q.question_id,
//           });
//         });
//       } else {
//         flatQuestions.push({ ...q, parent_question_text: null, parent_id: 0 });
//       }
//     }
//     return { ...section, questions: flatQuestions };
//   });
// }

// // Simplified version of the computeInitialSectionAndTime function
// function computeInitialSectionAndTime(sections, slotStartTime, slotEndTime) {
//   // Always start from section 0 with full duration
//   const initialDurationSec = (sections?.[0]?.duration || 0) * 60;
//   return { sectionIndex: 0, secondsRemaining: initialDurationSec };
// }

// export default function ExamScreen({
//   sections: originalSections,
//   testId,
//   schedule_id,
//   startDate,
//   endDate,
//   slotStartTime,
//   slotEndTime,
// }) {
//   const navigate = useNavigate();

//   // Memoized sections (flatten non-coding questions)
//   const sections = useMemo(() => flattenNonCodingQuestions(originalSections), [originalSections]);

//   // Initial section and time setup
//   const initialSectionAndTime = useMemo(() => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime), [
//     sections,
//     slotStartTime,
//     slotEndTime,
//   ]);

//   const fsLossCountRef = useRef(0);
//   const fsLossStartRef = useRef(null);
//   const totalFsLossTimeRef = useRef(0);

//   // Track elapsed time per section (in seconds)
//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   // Fullscreen control functions
//   function goFullscreen() {
//     const elem = document.documentElement;
//     if (elem.requestFullscreen) elem.requestFullscreen();
//     else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
//     else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
//   }

//   function exitFullscreen() {
//     if (document.exitFullscreen) document.exitFullscreen();
//     else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
//     else if (document.msExitFullscreen) document.msExitFullscreen();
//   }

//   useEffect(() => {
//     goFullscreen();
//     return () => {
//       exitFullscreen();
//     };
//   }, []);

//   const formatNow = () => {
//     return new Date().toLocaleString("en-IN", {
//       year: "numeric",
//       month: "short",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//     });
//   };

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => {
//         toast.warn(`Window lost focus at ${formatNow()}`);
//       },
//       onWindowFocus: () => {
//         toast.info(`Window focused at ${formatNow()}`);
//       },
//       onVisibilityChange: (visibilityState) => {
//         if (visibilityState === "hidden") {
//           toast.warn(`Tab hidden or switched at ${formatNow()}`);
//         } else if (visibilityState === "visible") {
//           toast.info(`Tab visible again at ${formatNow()}`);
//         }
//       },
//       onFullscreenChange: (isFullscreen) => {
//         if (!isFullscreen) {
//           toast.error(`Fullscreen exited at ${formatNow()}`);
//         } else {
//           toast.success(`Entered fullscreen at ${formatNow()}`);
//         }
//       },
//     });

//     return cleanup;
//   }, []);

//   const videoRef = useRef(null);
//   const [currentSectionIndex, setCurrentSectionIndex] = useState(initialSectionAndTime.sectionIndex);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [answerState, setAnswersState] = useState([]);
//   const [questionsVisited, setQuestionsVisited] = useState([]);
//   const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//   const [cameraStream, setCameraStream] = useState(null);

//   const [markLoading, setMarkLoading] = useState(false);
//   const [prevLoading, setPrevLoading] = useState(false);
//   const [nextLoading, setNextLoading] = useState(false);
//   const [saveNextLoading, setSaveNextLoading] = useState(false);
//   const [showQuestions, setShowQuestions] = useState(false);
//   const [showReportError, setShowReportError] = useState(false);
//   const [codeQuestionFalseLoading, setCodeQuestionFalseLaoding] = useState(false);
//   const [time, setTime] = useState(initialSectionAndTime.secondsRemaining);
//   const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);

//   const userId = JSON.parse(localStorage.getItem("userData"))?.user_id;
//   const [sectionTimings, setSectionTimings] = useState(
//     sections.map(() => ({ start_time: null, end_time: null }))
//   );
//   const [examStartTime, setExamStartTime] = useState(null);

//   // ─── STALE CLOSURE FIX ───────────────────────────────────────────────────────
//   // Keep refs in sync with the latest state so that callbacks captured by Timer
//   // (or any other component that holds onto a stale closure) always read
//   // up-to-date values without needing to re-capture the function.
//   const answerStateRef = useRef(answerState);
//   useEffect(() => {
//     answerStateRef.current = answerState;
//   }, [answerState]);

//   const sectionTimingsRef = useRef(sectionTimings);
//   useEffect(() => {
//     sectionTimingsRef.current = sectionTimings;
//   }, [sectionTimings]);

//   const currentSectionIndexRef = useRef(currentSectionIndex);
//   useEffect(() => {
//     currentSectionIndexRef.current = currentSectionIndex;
//   }, [currentSectionIndex]);
//   // ─────────────────────────────────────────────────────────────────────────────

//   useEffect(() => {
//     if (!examStartTime) setExamStartTime(new Date().toISOString());
//   }, [examStartTime]);

//   useEffect(() => {
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }, [currentQuestionIndex]);

//   useEffect(() => {
//     if (sections.length > 0 && currentSectionIndex < sections.length) {
//       // Update section timings on section change
//       setSectionTimings((prev) => {
//         const updated = [...prev];
//         if (!updated[currentSectionIndex]?.start_time) {
//           updated[currentSectionIndex].start_time = new Date().toISOString();
//         }
//         return updated;
//       });

//       // Reset elapsed time tracker for the new section
//       sectionStartTimeRef.current = Date.now();

//       // For the first section on initial mount, keep computed remaining time
//       if (currentSectionIndex !== initialSectionAndTime.sectionIndex || time === 0) {
//         setTime(sections[currentSectionIndex]?.duration * 60);
//       }
//     }
//   }, [currentSectionIndex, sections]);

//   // Helper: compute section stats for the Swal dialog
//   const getSectionStats = (sectionIdx) => {
//     const section = sections[sectionIdx];
//     const totalQuestions = section?.questions?.length || 0;

//     const sectionName = section?.section_name;
//     const sectionAnswers = answerStateRef.current.find((sec) => sec.section_name === sectionName)?.answers || [];
//     const attemptedQuestions = sectionAnswers.length;
//     const skippedQuestions = totalQuestions - attemptedQuestions;

//     // Time taken = elapsed seconds since this section started
//     const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//     const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     const timeTakenLabel = hrs > 0
//       ? `${hrs}h ${mins}m ${secs}s`
//       : mins > 0
//         ? `${mins}m ${secs}s`
//         : `${secs}s`;

//     return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//   };

//   const handleNavigation = async (direction, mode = null) => {
//     console.log("calling submission", direction, mode, answerStateRef.current);

//     // ── read latest values from refs so stale closures (e.g. Timer) are safe ──
//     const latestAnswerState = answerStateRef.current;
//     const latestSectionTimings = sectionTimingsRef.current;
//     const latestSectionIndex = currentSectionIndexRef.current;
//     // ──────────────────────────────────────────────────────────────────────────

//     let setLoader;
//     if (direction === "prev") setLoader = setPrevLoading;
//     else if (direction === "next") setLoader = setNextLoading;
//     else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
//     else setLoader = setSaveNextLoading;

//     const currentSectionIdx = latestSectionIndex;
//     const currentIsLastQuestion = isLastQuestion;
//     const currentIsFirstQuestion = isFirstQuestion;

//     try {
//       if (sections[currentSectionIdx].section_type === "coding" && !mode) {
//         setCodeQuestionFalseLaoding(true);
//       }
//       setLoader(true);

//       const shouldEndSectionTiming =
//         direction === "section" ||
//         (direction === "next" && currentIsLastQuestion) ||
//         (direction === "prev" && currentIsFirstQuestion);

//       let newSectionTimings = latestSectionTimings;

//       if (shouldEndSectionTiming) {
//         setSectionTimings((prev) => {
//           const updated = [...prev];
//           updated[currentSectionIdx].end_time = new Date().toISOString();
//           newSectionTimings = updated;
//           return updated;
//         });
//       }

//       const payload = {
//         test_id: testId,
//         student_id: userId,
//         section_wise_answers: latestAnswerState,   // ← always fresh via ref
//         exam_completed: false,
//         start_date: startDate,
//         end_date: endDate,
//         schedule_id,
//         section_timings: newSectionTimings,
//       };

//       if (direction === "section" && currentSectionIdx === sections.length - 1) {
//         payload.exam_completed = true;
//       }

//       // if(direction === "section" && mode === "auto") {
//       //   console.log("payload is ", payload)
//       //   throw new Error("Auto-submission failed. Please try submitting manually.");
//       // }

//       await handleTemporaryAnswerSubmit(payload);

//       if (direction === "next") {
//         setCurrentQuestionIndex((prev) => prev + 1);
//         return;
//       }
//       if (direction === "prev") {
//         setCurrentQuestionIndex((prev) => prev - 1);
//         return;
//       }
//       if (!Number.isNaN(Number(direction))) {
//         setCurrentQuestionIndex(Number(direction));
//         return;
//       }

//       console.log("klopklo[p")
//       if (direction === "section") {
//         if (!mode) {
//           const isLastSection = currentSectionIdx === sections.length - 1;
//           const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } = getSectionStats(currentSectionIdx);

//           Swal.fire({
//             title: isLastSection
//               ? "Are you sure you want to submit the assessment?"
//               : "Are you sure you want to save and move to next section?",
//             html: `
//               <p style="font-size:13px; color:#555; margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
//               <table style="width:100%; font-size:13px; border-collapse:collapse; text-align:left;">
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Time Taken</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${timeTakenLabel}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Total Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${totalQuestions}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Attempted Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#22863a; border-bottom:1px solid #eee;">${attemptedQuestions}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444;">Skipped Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#B80003;">${skippedQuestions}</td>
//                 </tr>
//               </table>
//             `,
//             icon: undefined,
//             showCancelButton: true,
//             confirmButtonColor: "#203B72",
//             cancelButtonColor: "#B80003",
//             confirmButtonText: "Submit",
//             cancelButtonText: "Cancel",
//             customClass: {
//               title: "swal2-custom-title",
//             },
//           }).then(async (result) => {
//             if (!result.isConfirmed) return;

//             if (currentSectionIdx === sections.length - 1) {
//               try {
//                 const examEndTime = new Date().toISOString();
//                 const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
//                 await upsertExamTime({
//                   exam_id: testId,
//                   schedule_id,
//                   start_time: examStartTime,
//                   end_time: examEndTime,
//                   studentId,
//                 });
//               } catch (err) {
//                 toast.error("Failed to save exam start/end time.");
//               }
//               toast.success("Your answers and exam timing have been saved successfully.");
//               turnOffCamera();
//               if (document.fullscreenElement) {
//                 document
//                   .exitFullscreen()
//                   .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                   .catch((err) => console.log(err));
//               } else {
//                 navigate("/student/my-tests/?exam-completed=true");
//               }
//             } else {
//               setCurrentSectionIndex((prev) => prev + 1);
//               setCurrentQuestionIndex(0);
//             }
//           });
//         } else {
//           if (currentSectionIdx === sections.length - 1) {
//             try {
//               const examEndTime = new Date().toISOString();
//               const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
//               await upsertExamTime({
//                 exam_id: testId,
//                 schedule_id,
//                 start_time: examStartTime,
//                 end_time: examEndTime,
//                 studentId,
//               });
//             } catch (err) {
//               toast.error("Failed to save exam start/end time.");
//             }
//             toast.success("Your exam is being submitted. Your answers and exam timing have been saved successfully.");
//             turnOffCamera();
//             if (document.fullscreenElement) {
//               document
//                 .exitFullscreen()
//                 .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                 .catch((err) => console.log(err));
//             } else {
//               navigate("/student/my-tests/?exam-completed=true");
//             }
//           } else {
//             toast.success("Answers saved. Moving to next section.");
//             console.log("auto mobving to next section")
//             setCurrentSectionIndex((prev) => prev + 1);
//             setCurrentQuestionIndex(0);
//           }
//         }
//       }
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || "Failed to auto-save before navigation.");
//     } finally {
//       setLoader(false);
//       setCodeQuestionFalseLaoding(false);
//     }
//   };

//   // Handling set answers logic
//   const handleSetAnswer = ({
//     question_id,
//     question_name = null,
//     answer_given,
//     language = null,
//     timeSpent = null,
//     parent_id = null,
//     order = 0
//   }) => {
//     if (question_id === undefined || question_name === undefined || answer_given === undefined)
//       return;

//     const sectionName = sections[currentSectionIndex].section_name;
//     const sectionType = sections[currentSectionIndex].section_type;
//     const uuid = sections[currentSectionIndex].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const sectionIndex = updated.findIndex((sec) => sec.section_name === sectionName);
//       let existingTimeSpent = 0;
//       let existingAnswerIndex = -1;

//       if (sectionIndex !== -1) {
//         existingAnswerIndex = updated[sectionIndex].answers.findIndex(
//           (ans) => ans.question_id === question_id
//         );
//         if (existingAnswerIndex !== -1) {
//           existingTimeSpent = updated[sectionIndex].answers[existingAnswerIndex].timeSpent || 0;
//         }
//       }
//       const newAnswer = {
//         question_id,
//         question_name,
//         answer_given,
//         language,
//         timeSpent:
//           timeSpent !== null && timeSpent !== undefined ? timeSpent : existingTimeSpent,
//         parent_id: parent_id,
//         order
//       };

//       console.log("new answer is ", newAnswer);

//       if (sectionIndex === -1) {
//         updated.push({
//           section_name: sectionName,
//           section_type: sectionType,
//           uuid,
//           answers: [newAnswer],
//           timeSpent: newAnswer.timeSpent,
//         });
//       } else {
//         if (existingAnswerIndex === -1) updated[sectionIndex].answers.push(newAnswer);
//         else updated[sectionIndex].answers[existingAnswerIndex] = newAnswer;
//       }
//       return updated;
//     });
//   };

//   // Track visited questions
//   useEffect(() => {
//     const currentQuestionId =
//       sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;
//     setQuestionsVisited((prevArray) =>
//       prevArray.includes(currentQuestionId) ? prevArray : [...prevArray, currentQuestionId]
//     );
//   }, [currentQuestionIndex, currentSectionIndex, sections]);

//   useEffect(() => {
//     let localStream = null;

//     const requestCamera = async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         console.log("[camera] stream acquired");
//         localStream = stream; // local reference in case state lags

//         setCameraStream(stream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }
//       } catch (e) {
//         console.error("[camera] error acquiring stream", e);
//         Swal.fire("Camera access is required to continue the test.");
//       }
//     };

//     requestCamera();

//     return () => {
//       console.log("[camera] cleanup on unmount");

//       // First, stop via local reference to avoid any state timing issues
//       if (localStream && localStream.getTracks) {
//         console.log("[camera] stopping localStream tracks in cleanup");
//         localStream.getTracks().forEach((track) => {
//           try {
//             track.stop();
//           } catch (e) {
//             console.warn("Error stopping localStream track", e);
//           }
//         });
//       }

//       // Then run the shared turnOffCamera to be extra sure
//       turnOffCamera();
//     };
//   }, []); // keep []

//   const turnOffCamera = () => {
//     try {
//       console.log("[turnOffCamera] called");

//       // 1) Kill anything attached to the video element
//       const video = videoRef.current;
//       if (video) {
//         const srcObject = video.srcObject;
//         if (srcObject && srcObject.getTracks) {
//           console.log("[turnOffCamera] stopping tracks from video.srcObject");
//           srcObject.getTracks().forEach((track) => {
//             try {
//               track.stop();
//             } catch (e) {
//               console.warn("Error stopping video.srcObject track", e);
//             }
//           });
//         }
//         video.srcObject = null;
//       }

//       // 2) Kill anything stored in state
//       if (cameraStream && cameraStream.getTracks) {
//         console.log("[turnOffCamera] stopping tracks from cameraStream state");
//         cameraStream.getTracks().forEach((track) => {
//           try {
//             track.stop();
//           } catch (e) {
//             console.warn("Error stopping cameraStream state track", e);
//           }
//         });
//       }

//       // 3) Clear state reference
//       setCameraStream(null);
//     } catch (err) {
//       console.error("Error turning off camera", err);
//     }
//   };

//   useEffect(() => {
//     const handlePopState = () => {
//       // Browser back/forward within this tab
//       turnOffCamera();
//     };

//     const handleBeforeUnload = () => {
//       // Reload, close tab, typing another URL
//       turnOffCamera();
//     };

//     window.addEventListener("popstate", handlePopState);
//     window.addEventListener("beforeunload", handleBeforeUnload);

//     return () => {
//       window.removeEventListener("popstate", handlePopState);
//       window.removeEventListener("beforeunload", handleBeforeUnload);
//     };
//   }, []); // no deps



//   useEffect(() => {
//     const updatedStatus = sections.map((section, sectionIndex) => ({
//       uuid: section.uuid,
//       sectionIndex,
//       questions: section.questions?.map((q, i) => {
//         const questionKey = section.section_type !== "non-coding" ? "id" : "question_id";
//         const questionId = q[questionKey];

//         let visited = false;
//         let attempted = false;
//         let marked = false;

//         const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;

//         if (section.section_type === "coding") {
//           if (isCurrent) {
//             visited = true;
//             attempted = true;
//           }
//         } else {
//           if (isCurrent) visited = true;

//           const answerField = section.section_type === "coding" ? "id" : "question_id";
//           const currentSectionAnswers = answerState.find(
//             (sec) => sec.section_name === section.section_name
//           )?.answers;
//           if (currentSectionAnswers?.some((ans) => ans[answerField] === questionId)) {
//             attempted = true;
//           }
//         }

//         return { question_id: questionId, visited, attempted, marked };
//       }),
//     }));

//     setStatusWiseQuestions((prev) =>
//       updatedStatus.map((sectionStatus, sIdx) => ({
//         ...sectionStatus,
//         questions: sectionStatus.questions.map((qStatus, qIdx) => {
//           const prevQuestion = prev?.[sIdx]?.questions?.[qIdx];
//           const prevMarked = prevQuestion?.marked ?? false;
//           const prevVisited = prevQuestion?.visited ?? false;

//           return {
//             ...qStatus,
//             marked: prevMarked,
//             visited: qStatus.visited || prevVisited,
//           };
//         }),
//       }))
//     );
//   }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//   const isLastQuestion = currentQuestionIndex >= sections[currentSectionIndex]?.questions?.length - 1;
//   const isFirstQuestion = currentQuestionIndex === 0;

//   // Toggle marked question
//   const toggleMarkedStatus = (questionId) => {
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) => {
//           if (q.question_id === questionId) return { ...q, marked: !q.marked };
//           return q;
//         }),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   };

//   const currentQuestionId = sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;

//   const currentMarkedStatus =
//     statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
//       (q) => q.question_id === currentQuestionId
//     )?.marked || false;
//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
//   const currentSection = sections[currentSectionIndex];

//   const currentQuestion =
//     currentSection?.questions?.[currentQuestionIndex] ?? null;

//   const handleAutoSubmit = () => {
//     console.log("pre calling submission auto")
//     handleNavigation("section", "auto");
//   };


//   return (
//     <div className="w-screen h-screen flex overflow-hidden">
//       <ModalComponent
//         isOpen={showReportError}
//         onClose={() => setShowReportError(false)}
//         title="Report an Error"
//       >
//         <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions}
//         handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []}
//         sectionType={currentSection?.section_type}
//       />

//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
//         <div className="w-full flex gap-8 bg-[#EAEAEA] h-[65px] py-3 px-12 shrink-0">
//           {sections.map((section, index) => (
//             <div
//               key={index}
//               className={`${index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"
//                 } text-lg p-2 font-semibold rounded-md`}
//             >
//               {section.section_name}
//             </div>
//           ))}
//         </div>

//         <div className="flex-1 overflow-y-auto p-7">
//           {currentSection?.section_type === "coding" ? (
//             codeQuestionFalseLoading ? (
//               <div className="flex justify-center items-center h-full">
//                 <ClipLoader size={50} color="#203B72" />
//               </div>
//             ) : (
//               <CodingQuestion
//                 section={currentSection?.section_name}
//                 questionDetails={currentQuestion}
//                 setAnswer={handleSetAnswer}
//                 answerState={answerState}
//                 index={currentQuestionIndex + 1}
//               />
//             )
//           ) : currentSection?.section_type === "psycometric" ? (
//             <PsycometricQuestion
//               questionDetails={currentQuestion}
//               setAnswer={handleSetAnswer}
//               answerState={answerState}
//               index={currentQuestionIndex + 1}
//             />
//           ) : (
//             <NonCodingQuestion
//               questionDetails={currentQuestion}
//               parentQuestionText={currentQuestion?.parent_question_text}
//               setAnswer={handleSetAnswer}
//               answerState={answerState}
//               index={currentQuestionIndex}
//             />
//           )}
//         </div>

//         <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//           <button
//             className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//               ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//               : "bg-[#B80003] hover:bg-red-900 text-white"
//               }`}
//             style={{ width: "200px" }}
//             onClick={() => toggleMarkedStatus(currentQuestionId)}
//             disabled={anyButtonLoading}
//           >
//             {markLoading ? (
//               <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
//             ) : currentMarkedStatus ? (
//               "Unmark Review"
//             ) : (
//               "Mark for Review"
//             )}
//           </button>

//           <div className="flex gap-2">
//             <button
//               className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                 ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                 : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//               style={{ width: "120px" }}
//               disabled={isFirstQuestion || anyButtonLoading}
//               onClick={() => handleNavigation("prev")}
//             >
//               {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//             </button>

//             <button
//               className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                 ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                 : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//               style={{ width: "120px" }}
//               disabled={isLastQuestion || anyButtonLoading}
//               onClick={() => handleNavigation("next")}
//             >
//               {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//             </button>
//           </div>

//           <button
//             className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
//             onClick={() => handleNavigation("section")}
//             style={{ width: "150px" }}
//             disabled={anyButtonLoading}
//           >
//             {saveNextLoading ? (
//               <ClipLoader size={20} color="#fff" />
//             ) : currentSectionIndex < sections.length - 1 ? (
//               "Save & Next"
//             ) : (
//               "Submit Test"
//             )}
//           </button>
//         </div>
//       </div>

//       <div
//         className="w-[22vw] h-screen overflow-y-auto"
//         style={{ boxShadow: "4px 0 15px rgba(0, 0, 0, 0.5)" }}
//       >
//         <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
//           <p className="font-semibold text-md">Time Left</p>
//         </div>

//         <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
//           <span className="text-[#203B72] text-md">Remaining Time</span>
//           <Timer
//             time={parseInt(time)}
//             onFinish={handleAutoSubmit}
//             currentSectionIndex={currentSectionIndex}
//           />
//         </div>

//         <div className="w-full flex px-4 justify-between items-center my-10">
//           <div
//             className="flex justify-between items-center cursor-pointer gap-1 text-md"
//             onClick={() => setShowReportError(true)}
//           >
//             <BiSolidError className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//           </div>

//           <div
//             className="flex justify-between items-center cursor-pointer gap-1 text-md"
//             onClick={() => setShowQuestions(true)}
//           >
//             <BsQuestionSquare className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//           </div>
//         </div>

//         <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//           <QuestionIndex
//             data={statusWiseQuestions[currentSectionIndex]}
//             questionNumber={currentSection?.questions?.length}
//             navigateQuestion={(index) => handleNavigation(index)}
//             traversingIndexLoading={traversingIndexLoading}
//           />
//         </div>
//       </div>
//     </div>
//   )
// }

// import { useState, useEffect, useRef, useMemo } from "react";
// import CodingQuestion from "./CodingQuestion";
// import NonCodingQuestion from "./NonCodingQuestion";
// import PsycometricQuestion from "./PsycometricQuestion";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { handleTemporaryAnswerSubmit, upsertExamTime } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndex";
// import Timer from "./Timer";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "./QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "./ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";


// // Flatten non-coding questions function
// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flatQuestions = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//           console.log("child is ", child.question_text)
//           flatQuestions.push({
//             question_text: child.question_text,
//             question_id: child.question_id,
//             type: child.type || "MCQ",
//             answers: child.answers,
//             order: child.order,
//             parent_question_text: q.question_text,
//             parent_id: q.question_id,
//           });
//         });
//       } else {
//         flatQuestions.push({ ...q, parent_question_text: null, parent_id: 0 });
//       }
//     }
//     return { ...section, questions: flatQuestions };
//   });
// }


// // Simplified version of the computeInitialSectionAndTime function
// function computeInitialSectionAndTime(sections, slotStartTime, slotEndTime) {
//   const initialDurationSec = (sections?.[0]?.duration || 0) * 60;
//   return { sectionIndex: 0, secondsRemaining: initialDurationSec };
// }


// export default function ExamScreen({
//   sections: originalSections,
//   testId,
//   schedule_id,
//   startDate,
//   endDate,
//   slotStartTime,
//   slotEndTime,
// }) {
//   const navigate = useNavigate();

//   const sections = useMemo(() => flattenNonCodingQuestions(originalSections), [originalSections]);

//   const initialSectionAndTime = useMemo(() => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime), [
//     sections,
//     slotStartTime,
//     slotEndTime,
//   ]);

//   const fsLossCountRef = useRef(0);
//   const fsLossStartRef = useRef(null);
//   const totalFsLossTimeRef = useRef(0);

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   function goFullscreen() {
//     const elem = document.documentElement;
//     if (elem.requestFullscreen) elem.requestFullscreen();
//     else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
//     else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
//   }

//   function exitFullscreen() {
//     if (document.exitFullscreen) document.exitFullscreen();
//     else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
//     else if (document.msExitFullscreen) document.msExitFullscreen();
//   }

//   useEffect(() => {
//     goFullscreen();
//     return () => {
//       exitFullscreen();
//     };
//   }, []);

//   const formatNow = () => {
//     return new Date().toLocaleString("en-IN", {
//       year: "numeric",
//       month: "short",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//     });
//   };

//   // ─── VIOLATIONS STATE ────────────────────────────────────────────────────────
//   // Each violation is shaped to match the violation_audit DB model:
//   // { student_id, exam_id, schedule_id, question_id, section_name,
//   //   section_type, violation_type, content, timestamp }
//   const [violations, setViolations] = useState([]);
//   const violationsRef = useRef(violations);
//   useEffect(() => {
//     violationsRef.current = violations;
//   }, [violations]);

//   // Refs so that violation callbacks (captured in useEffect closure) always
//   // read the latest section context without needing re-registration.
//   const currentSectionIndexForViolation = useRef(0);
//   const sectionsForViolation = useRef(sections);
//   useEffect(() => {
//     sectionsForViolation.current = sections;
//   }, [sections]);

//   const userId = JSON.parse(localStorage.getItem("userData"))?.user_id;

//   /**
//    * Build and append one violation record that matches violation_audit columns.
//    * @param {string} violation_type  - e.g. "window_blur", "tab_switch", "copy" …
//    * @param {string|null} content    - clipboard text or descriptive note; null otherwise
//    */
//   const addViolation = (violation_type, content = null) => {
//     const sectionIdx = currentSectionIndexForViolation.current;
//     const currentSec = sectionsForViolation.current?.[sectionIdx];

//     const entry = {
//       student_id: userId ?? null,
//       exam_id: testId ?? null,
//       schedule_id: schedule_id ?? null,
//       question_id: null,                          // kept null as per requirement
//       section_name: currentSec?.section_name ?? null,
//       section_type: currentSec?.section_type ?? null,
//       violation_type,
//       content,
//       timestamp: new Date().toISOString(),
//     };

//     setViolations((prev) => [...prev, entry]);
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => {
//         toast.warn(`Violation detected.`);
//         addViolation("window_blur");
//       },
//       onWindowFocus: () => {
//         // toast.warn(`Violation detected: window focus at ${formatNow()}`);
//         addViolation("window_focus");
//       },
//       onVisibilityChange: (visibilityState) => {
//         if (visibilityState === "hidden") {
//           toast.warn(`Violation detected.`);
//           addViolation("tab_switch");
//         } else if (visibilityState === "visible") {
//           // toast.warn(`Violation detected: tab became visible at ${formatNow()}`);
//           addViolation("tab_visible");
//         }
//       },
//       onFullscreenChange: (isFullscreen) => {
//         if (!isFullscreen) {
//           toast.warn(`Violation detected.`);
//           addViolation("fullscreen_exit");
//         } else {
//           // toast.warn(`Violation detected: fullscreen entered at ${formatNow()}`);
//           addViolation("fullscreen_enter");
//         }
//       },
//       onCopy: (text) => {
//         toast.warn(`Violation detected.`);
//         addViolation("copy", text || null);
//       },
//       onCut: (text) => {
//         toast.warn(`Violation detected.`);
//         addViolation("cut", text || null);
//       },
//       onPaste: (text) => {
//         toast.warn(`Violation detected.`);
//         addViolation("paste", text || null);
//       },
//     });

//     return cleanup;
//   }, []);

//   const videoRef = useRef(null);
//   const [currentSectionIndex, setCurrentSectionIndex] = useState(initialSectionAndTime.sectionIndex);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [answerState, setAnswersState] = useState([]);
//   const [questionsVisited, setQuestionsVisited] = useState([]);
//   const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//   const [cameraStream, setCameraStream] = useState(null);

//   const [markLoading, setMarkLoading] = useState(false);
//   const [prevLoading, setPrevLoading] = useState(false);
//   const [nextLoading, setNextLoading] = useState(false);
//   const [saveNextLoading, setSaveNextLoading] = useState(false);
//   const [showQuestions, setShowQuestions] = useState(false);
//   const [showReportError, setShowReportError] = useState(false);
//   const [codeQuestionFalseLoading, setCodeQuestionFalseLaoding] = useState(false);
//   const [time, setTime] = useState(initialSectionAndTime.secondsRemaining);
//   const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);

//   const [sectionTimings, setSectionTimings] = useState(
//     sections.map(() => ({ start_time: null, end_time: null }))
//   );
//   const [examStartTime, setExamStartTime] = useState(null);

//   // ─── STALE CLOSURE FIX ───────────────────────────────────────────────────────
//   const answerStateRef = useRef(answerState);
//   useEffect(() => {
//     answerStateRef.current = answerState;
//   }, [answerState]);

//   const sectionTimingsRef = useRef(sectionTimings);
//   useEffect(() => {
//     sectionTimingsRef.current = sectionTimings;
//   }, [sectionTimings]);

//   const currentSectionIndexRef = useRef(currentSectionIndex);
//   useEffect(() => {
//     currentSectionIndexRef.current = currentSectionIndex;
//     // Keep violation-context ref in sync with the same value
//     currentSectionIndexForViolation.current = currentSectionIndex;
//   }, [currentSectionIndex]);
//   // ─────────────────────────────────────────────────────────────────────────────

//   // ─── CAMERA / MIC TRACK MONITORING ──────────────────────────────────────────
//   // We attach 'mute'/'unmute' listeners to each media track so that camera-off
//   // and mic-off events (hardware switch, OS permission revoke, browser toggle)
//   // are captured as violations even while the exam is running.
//   const mediaTrackListenersRef = useRef([]);   // [{track, onMute, onUnmute}, …]

//   const detachMediaTrackListeners = () => {
//     mediaTrackListenersRef.current.forEach(({ track, onMute, onUnmute }) => {
//       try { track.removeEventListener("mute", onMute); } catch (_) { /* ignore */ }
//       try { track.removeEventListener("unmute", onUnmute); } catch (_) { /* ignore */ }
//     });
//     mediaTrackListenersRef.current = [];
//   };

//   const attachMediaTrackListeners = (stream) => {
//     detachMediaTrackListeners();   // clear any previous

//     stream.getTracks().forEach((track) => {
//       const kindLabel = track.kind === "video" ? "camera" : "microphone";

//       const onMute = () => {
//         const msg = `${kindLabel === "camera" ? "Camera" : "Microphone"} turned off at ${formatNow()}`;
//         toast.error(msg);
//         addViolation(`${kindLabel}_off`, msg);
//       };

//       const onUnmute = () => {
//         const msg = `${kindLabel === "camera" ? "Camera" : "Microphone"} turned back on at ${formatNow()}`;
//         toast.info(msg);
//         addViolation(`${kindLabel}_on`, msg);
//       };

//       track.addEventListener("mute", onMute);
//       track.addEventListener("unmute", onUnmute);
//       mediaTrackListenersRef.current.push({ track, onMute, onUnmute });
//     });
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   useEffect(() => {
//     if (!examStartTime) setExamStartTime(new Date().toISOString());
//   }, [examStartTime]);

//   useEffect(() => {
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }, [currentQuestionIndex]);

//   useEffect(() => {
//     if (sections.length > 0 && currentSectionIndex < sections.length) {
//       setSectionTimings((prev) => {
//         const updated = [...prev];
//         if (!updated[currentSectionIndex]?.start_time) {
//           updated[currentSectionIndex].start_time = new Date().toISOString();
//         }
//         return updated;
//       });

//       sectionStartTimeRef.current = Date.now();

//       if (currentSectionIndex !== initialSectionAndTime.sectionIndex || time === 0) {
//         setTime(sections[currentSectionIndex]?.duration * 60);
//       }
//     }
//   }, [currentSectionIndex, sections]);

//   const getSectionStats = (sectionIdx) => {
//     const section = sections[sectionIdx];
//     const totalQuestions = section?.questions?.length || 0;

//     const sectionName = section?.section_name;
//     const sectionAnswers = answerStateRef.current.find((sec) => sec.section_name === sectionName)?.answers || [];
//     const attemptedQuestions = sectionAnswers.length;
//     const skippedQuestions = totalQuestions - attemptedQuestions;

//     const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//     const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     const timeTakenLabel = hrs > 0
//       ? `${hrs}h ${mins}m ${secs}s`
//       : mins > 0
//         ? `${mins}m ${secs}s`
//         : `${secs}s`;

//     return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//   };

//   const handleNavigation = async (direction, mode = null) => {
//     console.log("calling submission", direction, mode, answerStateRef.current);

//     const latestAnswerState = answerStateRef.current;
//     const latestSectionTimings = sectionTimingsRef.current;
//     const latestSectionIndex = currentSectionIndexRef.current;
//     // Snapshot violations at the moment of this submission call
//     const latestViolations = violationsRef.current;

//     let setLoader;
//     if (direction === "prev") setLoader = setPrevLoading;
//     else if (direction === "next") setLoader = setNextLoading;
//     else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
//     else setLoader = setSaveNextLoading;

//     const currentSectionIdx = latestSectionIndex;
//     const currentIsLastQuestion = isLastQuestion;
//     const currentIsFirstQuestion = isFirstQuestion;

//     try {
//       if (sections[currentSectionIdx].section_type === "coding" && !mode) {
//         setCodeQuestionFalseLaoding(true);
//       }
//       setLoader(true);

//       const shouldEndSectionTiming =
//         direction === "section" ||
//         (direction === "next" && currentIsLastQuestion) ||
//         (direction === "prev" && currentIsFirstQuestion);

//       let newSectionTimings = latestSectionTimings;

//       if (shouldEndSectionTiming) {
//         setSectionTimings((prev) => {
//           const updated = [...prev];
//           updated[currentSectionIdx].end_time = new Date().toISOString();
//           newSectionTimings = updated;
//           return updated;
//         });
//       }

//       const payload = {
//         test_id: testId,
//         student_id: userId,
//         section_wise_answers: latestAnswerState,
//         exam_completed: false,
//         start_date: startDate,
//         end_date: endDate,
//         schedule_id,
//         section_timings: newSectionTimings,
//         // ─── VIOLATIONS: snapshot of current batch, cleared after success ──
//         // Each entry is already shaped to match violation_audit columns.
//         violations: latestViolations,
//         // ─────────────────────────────────────────────────────────────────────
//       };

//       if (direction === "section" && currentSectionIdx === sections.length - 1) {
//         payload.exam_completed = true;
//       }

//       await handleTemporaryAnswerSubmit(payload);

//       if (direction === "next") {
//         setCurrentQuestionIndex((prev) => prev + 1);
//         return;
//       }
//       if (direction === "prev") {
//         setCurrentQuestionIndex((prev) => prev - 1);
//         return;
//       }
//       if (!Number.isNaN(Number(direction))) {
//         setCurrentQuestionIndex(Number(direction));
//         return;
//       }

//       console.log("klopklo[p")
//       if (direction === "section") {
//         if (!mode) {
//           const isLastSection = currentSectionIdx === sections.length - 1;
//           const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } = getSectionStats(currentSectionIdx);

//           Swal.fire({
//             title: isLastSection
//               ? "Are you sure you want to submit the assessment?"
//               : "Are you sure you want to save and move to next section?",
//             html: `
//               <p style="font-size:13px; color:#555; margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
//               <table style="width:100%; font-size:13px; border-collapse:collapse; text-align:left;">
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Time Taken</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${timeTakenLabel}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Total Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${totalQuestions}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Attempted Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#22863a; border-bottom:1px solid #eee;">${attemptedQuestions}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444;">Skipped Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#B80003;">${skippedQuestions}</td>
//                 </tr>
//               </table>
//             `,
//             icon: undefined,
//             showCancelButton: true,
//             confirmButtonColor: "#203B72",
//             cancelButtonColor: "#B80003",
//             confirmButtonText: "Submit",
//             cancelButtonText: "Cancel",
//             customClass: {
//               title: "swal2-custom-title",
//             },
//           }).then(async (result) => {
//             if (!result.isConfirmed) return;

//             if (currentSectionIdx === sections.length - 1) {
//               try {
//                 const examEndTime = new Date().toISOString();
//                 const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
//                 await upsertExamTime({
//                   exam_id: testId,
//                   schedule_id,
//                   start_time: examStartTime,
//                   end_time: examEndTime,
//                   studentId,
//                 });
//               } catch (err) {
//                 toast.error("Failed to save exam start/end time.");
//               }
//               toast.success("Your answers and exam timing have been saved successfully.");
//               turnOffCamera();
//               if (document.fullscreenElement) {
//                 document
//                   .exitFullscreen()
//                   .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                   .catch((err) => console.log(err));
//               } else {
//                 navigate("/student/my-tests/?exam-completed=true");
//               }
//             } else {
//               setCurrentSectionIndex((prev) => prev + 1);
//               setCurrentQuestionIndex(0);
//             }
//           });
//         } else {
//           if (currentSectionIdx === sections.length - 1) {
//             try {
//               const examEndTime = new Date().toISOString();
//               const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
//               await upsertExamTime({
//                 exam_id: testId,
//                 schedule_id,
//                 start_time: examStartTime,
//                 end_time: examEndTime,
//                 studentId,
//               });
//             } catch (err) {
//               toast.error("Failed to save exam start/end time.");
//             }
//             toast.success("Your exam is being submitted. Your answers and exam timing have been saved successfully.");
//             turnOffCamera();
//             if (document.fullscreenElement) {
//               document
//                 .exitFullscreen()
//                 .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                 .catch((err) => console.log(err));
//             } else {
//               navigate("/student/my-tests/?exam-completed=true");
//             }
//           } else {
//             toast.success("Answers saved. Moving to next section.");
//             console.log("auto mobving to next section")
//             setCurrentSectionIndex((prev) => prev + 1);
//             setCurrentQuestionIndex(0);
//           }
//         }
//       }
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || "Failed to auto-save before navigation.");
//     } finally {
//       setLoader(false);
//       setCodeQuestionFalseLaoding(false);
//       // ─── Clear only the violations that were sent in this submission ─────
//       // Slice from latestViolations.length so any violations that fired
//       // during the async API call are preserved for the next submission.
//       setViolations((prev) => prev.slice(latestViolations.length));
//       // ─────────────────────────────────────────────────────────────────────
//     }
//   };

//   const handleSetAnswer = ({
//     question_id,
//     question_name = null,
//     answer_given,
//     language = null,
//     timeSpent = null,
//     parent_id = null,
//     order = 0
//   }) => {
//     if (question_id === undefined || question_name === undefined || answer_given === undefined)
//       return;

//     const sectionName = sections[currentSectionIndex].section_name;
//     const sectionType = sections[currentSectionIndex].section_type;
//     const uuid = sections[currentSectionIndex].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const sectionIndex = updated.findIndex((sec) => sec.section_name === sectionName);
//       let existingTimeSpent = 0;
//       let existingAnswerIndex = -1;

//       if (sectionIndex !== -1) {
//         existingAnswerIndex = updated[sectionIndex].answers.findIndex(
//           (ans) => ans.question_id === question_id
//         );
//         if (existingAnswerIndex !== -1) {
//           existingTimeSpent = updated[sectionIndex].answers[existingAnswerIndex].timeSpent || 0;
//         }
//       }
//       const newAnswer = {
//         question_id,
//         question_name,
//         answer_given,
//         language,
//         timeSpent:
//           timeSpent !== null && timeSpent !== undefined ? timeSpent : existingTimeSpent,
//         parent_id: parent_id,
//         order
//       };

//       console.log("new answer is ", newAnswer);

//       if (sectionIndex === -1) {
//         updated.push({
//           section_name: sectionName,
//           section_type: sectionType,
//           uuid,
//           answers: [newAnswer],
//           timeSpent: newAnswer.timeSpent,
//         });
//       } else {
//         if (existingAnswerIndex === -1) updated[sectionIndex].answers.push(newAnswer);
//         else updated[sectionIndex].answers[existingAnswerIndex] = newAnswer;
//       }
//       return updated;
//     });
//   };

//   useEffect(() => {
//     const currentQuestionId =
//       sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;
//     setQuestionsVisited((prevArray) =>
//       prevArray.includes(currentQuestionId) ? prevArray : [...prevArray, currentQuestionId]
//     );
//   }, [currentQuestionIndex, currentSectionIndex, sections]);

//   useEffect(() => {
//     let localStream = null;

//     const requestCamera = async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         console.log("[camera] stream acquired");
//         localStream = stream;

//         setCameraStream(stream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }

//         // ── attach mute/unmute violation listeners to every track ──
//         attachMediaTrackListeners(stream);
//       } catch (e) {
//         console.error("[camera] error acquiring stream", e);
//         Swal.fire("Camera access is required to continue the test.");
//       }
//     };

//     requestCamera();

//     return () => {
//       console.log("[camera] cleanup on unmount");

//       detachMediaTrackListeners();

//       if (localStream && localStream.getTracks) {
//         console.log("[camera] stopping localStream tracks in cleanup");
//         localStream.getTracks().forEach((track) => {
//           try {
//             track.stop();
//           } catch (e) {
//             console.warn("Error stopping localStream track", e);
//           }
//         });
//       }

//       turnOffCamera();
//     };
//   }, []);

//   const turnOffCamera = () => {
//     try {
//       console.log("[turnOffCamera] called");

//       const video = videoRef.current;
//       if (video) {
//         const srcObject = video.srcObject;
//         if (srcObject && srcObject.getTracks) {
//           console.log("[turnOffCamera] stopping tracks from video.srcObject");
//           srcObject.getTracks().forEach((track) => {
//             try {
//               track.stop();
//             } catch (e) {
//               console.warn("Error stopping video.srcObject track", e);
//             }
//           });
//         }
//         video.srcObject = null;
//       }

//       if (cameraStream && cameraStream.getTracks) {
//         console.log("[turnOffCamera] stopping tracks from cameraStream state");
//         cameraStream.getTracks().forEach((track) => {
//           try {
//             track.stop();
//           } catch (e) {
//             console.warn("Error stopping cameraStream state track", e);
//           }
//         });
//       }

//       setCameraStream(null);
//     } catch (err) {
//       console.error("Error turning off camera", err);
//     }
//   };

//   useEffect(() => {
//     const handlePopState = () => {
//       turnOffCamera();
//     };

//     const handleBeforeUnload = () => {
//       turnOffCamera();
//     };

//     window.addEventListener("popstate", handlePopState);
//     window.addEventListener("beforeunload", handleBeforeUnload);

//     return () => {
//       window.removeEventListener("popstate", handlePopState);
//       window.removeEventListener("beforeunload", handleBeforeUnload);
//     };
//   }, []);

//   useEffect(() => {
//     const updatedStatus = sections.map((section, sectionIndex) => ({
//       uuid: section.uuid,
//       sectionIndex,
//       questions: section.questions?.map((q, i) => {
//         const questionKey = section.section_type !== "non-coding" ? "id" : "question_id";
//         const questionId = q[questionKey];

//         let visited = false;
//         let attempted = false;
//         let marked = false;

//         const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;

//         if (section.section_type === "coding") {
//           if (isCurrent) {
//             visited = true;
//             attempted = true;
//           }
//         } else {
//           if (isCurrent) visited = true;

//           const answerField = section.section_type === "coding" ? "id" : "question_id";
//           const currentSectionAnswers = answerState.find(
//             (sec) => sec.section_name === section.section_name
//           )?.answers;
//           if (currentSectionAnswers?.some((ans) => ans[answerField] === questionId)) {
//             attempted = true;
//           }
//         }

//         return { question_id: questionId, visited, attempted, marked };
//       }),
//     }));

//     setStatusWiseQuestions((prev) =>
//       updatedStatus.map((sectionStatus, sIdx) => ({
//         ...sectionStatus,
//         questions: sectionStatus.questions.map((qStatus, qIdx) => {
//           const prevQuestion = prev?.[sIdx]?.questions?.[qIdx];
//           const prevMarked = prevQuestion?.marked ?? false;
//           const prevVisited = prevQuestion?.visited ?? false;

//           return {
//             ...qStatus,
//             marked: prevMarked,
//             visited: qStatus.visited || prevVisited,
//           };
//         }),
//       }))
//     );
//   }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//   const isLastQuestion = currentQuestionIndex >= sections[currentSectionIndex]?.questions?.length - 1;
//   const isFirstQuestion = currentQuestionIndex === 0;

//   const toggleMarkedStatus = (questionId) => {
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) => {
//           if (q.question_id === questionId) return { ...q, marked: !q.marked };
//           return q;
//         }),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   };

//   const currentQuestionId = sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;

//   const currentMarkedStatus =
//     statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
//       (q) => q.question_id === currentQuestionId
//     )?.marked || false;
//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
//   const currentSection = sections[currentSectionIndex];

//   const currentQuestion =
//     currentSection?.questions?.[currentQuestionIndex] ?? null;

//   const handleAutoSubmit = () => {
//     console.log("pre calling submission auto")
//     handleNavigation("section", "auto");
//   };

//   return (
//     <div className="w-screen h-screen flex overflow-hidden">
//       <ModalComponent
//         isOpen={showReportError}
//         onClose={() => setShowReportError(false)}
//         title="Report an Error"
//       >
//         <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions}
//         handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []}
//         sectionType={currentSection?.section_type}
//       />

//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
//         <div className="w-full flex gap-8 bg-[#EAEAEA] h-[65px] py-3 px-12 shrink-0">
//           {sections.map((section, index) => (
//             <div
//               key={index}
//               className={`${index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"
//                 } text-lg p-2 font-semibold rounded-md`}
//             >
//               {section.section_name}
//             </div>
//           ))}
//         </div>

//         <div className="flex-1 overflow-y-auto p-7">
//           {currentSection?.section_type === "coding" ? (
//             codeQuestionFalseLoading ? (
//               <div className="flex justify-center items-center h-full">
//                 <ClipLoader size={50} color="#203B72" />
//               </div>
//             ) : (
//               <CodingQuestion
//                 section={currentSection?.section_name}
//                 questionDetails={currentQuestion}
//                 setAnswer={handleSetAnswer}
//                 answerState={answerState}
//                 index={currentQuestionIndex + 1}
//               />
//             )
//           ) : currentSection?.section_type === "psycometric" ? (
//             <PsycometricQuestion
//               questionDetails={currentQuestion}
//               setAnswer={handleSetAnswer}
//               answerState={answerState}
//               index={currentQuestionIndex + 1}
//             />
//           ) : (
//             <NonCodingQuestion
//               questionDetails={currentQuestion}
//               parentQuestionText={currentQuestion?.parent_question_text}
//               setAnswer={handleSetAnswer}
//               answerState={answerState}
//               index={currentQuestionIndex}
//             />
//           )}
//         </div>

//         {currentSection.section_type != "coding" &&
//           (<div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//             <button
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                 ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                 : "bg-[#B80003] hover:bg-red-900 text-white"
//                 }`}
//               style={{ width: "200px" }}
//               onClick={() => toggleMarkedStatus(currentQuestionId)}
//               disabled={anyButtonLoading}
//             >
//               {markLoading ? (
//                 <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
//               ) : currentMarkedStatus ? (
//                 "Unmark Review"
//               ) : (
//                 "Mark for Review"
//               )}
//             </button>

//             <div className="flex gap-2">
//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 style={{ width: "120px" }}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 style={{ width: "120px" }}
//                 disabled={isLastQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("next")}
//               >
//                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//               </button>
//             </div>

//             <button
//               className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
//               onClick={() => handleNavigation("section")}
//               style={{ width: "150px" }}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading ? (
//                 <ClipLoader size={20} color="#fff" />
//               ) : currentSectionIndex < sections.length - 1 ? (
//                 "Save & Next"
//               ) : (
//                 "Submit Test"
//               )}
//             </button>
//           </div>)}
//       </div>

//       <div
//         className="w-[22vw] h-screen overflow-y-auto"
//         style={{ boxShadow: "4px 0 15px rgba(0, 0, 0, 0.5)" }}
//       >
//         <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
//           <p className="font-semibold text-md">Time Left</p>
//         </div>

//         <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
//           <span className="text-[#203B72] text-md">Remaining Time</span>
//           <Timer
//             time={parseInt(time)}
//             onFinish={handleAutoSubmit}
//             currentSectionIndex={currentSectionIndex}
//           />
//         </div>

//         <div className="w-full flex px-4 justify-between items-center my-10">
//           <div
//             className="flex justify-between items-center cursor-pointer gap-1 text-md"
//             onClick={() => setShowReportError(true)}
//           >
//             <BiSolidError className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//           </div>

//           <div
//             className="flex justify-between items-center cursor-pointer gap-1 text-md"
//             onClick={() => setShowQuestions(true)}
//           >
//             <BsQuestionSquare className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//           </div>
//         </div>

//         {currentSection.section_type != "coding" && (
//           <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//             <QuestionIndex
//               data={statusWiseQuestions[currentSectionIndex]}
//               questionNumber={currentSection?.questions?.length}
//               navigateQuestion={(index) => handleNavigation(index)}
//               traversingIndexLoading={traversingIndexLoading}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }


//third time----------------------------------

// import { useState, useEffect, useRef, useMemo } from "react";
// import CodingQuestion from "./CodingQuestion";
// import NonCodingQuestion from "./NonCodingQuestion";
// import PsycometricQuestion from "./PsycometricQuestion";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { handleTemporaryAnswerSubmit, upsertExamTime } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndex";
// import Timer from "./Timer";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "./QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "./ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";


// // Flatten non-coding questions function
// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flatQuestions = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//           console.log("child is ", child.question_text)
//           flatQuestions.push({
//             question_text: child.question_text,
//             question_id: child.question_id,
//             type: child.type || "MCQ",
//             answers: child.answers,
//             order: child.order,
//             parent_question_text: q.question_text,
//             parent_id: q.question_id,
//           });
//         });
//       } else {
//         flatQuestions.push({ ...q, parent_question_text: null, parent_id: 0 });
//       }
//     }
//     return { ...section, questions: flatQuestions };
//   });
// }


// // Simplified version of the computeInitialSectionAndTime function
// function computeInitialSectionAndTime(sections, slotStartTime, slotEndTime) {
//   const initialDurationSec = (sections?.[0]?.duration || 0) * 60;
//   return { sectionIndex: 0, secondsRemaining: initialDurationSec };
// }


// export default function ExamScreen({
//   sections: originalSections,
//   testId,
//   schedule_id,
//   startDate,
//   endDate,
//   slotStartTime,
//   slotEndTime,
// }) {
//   const navigate = useNavigate();

//   const sections = useMemo(() => flattenNonCodingQuestions(originalSections), [originalSections]);

//   const initialSectionAndTime = useMemo(() => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime), [
//     sections,
//     slotStartTime,
//     slotEndTime,
//   ]);

//   const fsLossCountRef = useRef(0);
//   const fsLossStartRef = useRef(null);
//   const totalFsLossTimeRef = useRef(0);

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   function goFullscreen() {
//     const elem = document.documentElement;
//     if (elem.requestFullscreen) elem.requestFullscreen();
//     else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
//     else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
//   }

//   function exitFullscreen() {
//     if (document.exitFullscreen) document.exitFullscreen();
//     else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
//     else if (document.msExitFullscreen) document.msExitFullscreen();
//   }

//   useEffect(() => {
//     goFullscreen();
//     return () => {
//       exitFullscreen();
//     };
//   }, []);

//   const formatNow = () => {
//     return new Date().toLocaleString("en-IN", {
//       year: "numeric",
//       month: "short",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//     });
//   };

//   // ─── VIOLATIONS STATE ────────────────────────────────────────────────────────
//   const [violations, setViolations] = useState([]);
//   const violationsRef = useRef(violations);
//   useEffect(() => {
//     violationsRef.current = violations;
//   }, [violations]);

//   const currentSectionIndexForViolation = useRef(0);
//   const sectionsForViolation = useRef(sections);
//   useEffect(() => {
//     sectionsForViolation.current = sections;
//   }, [sections]);

//   const userId = JSON.parse(localStorage.getItem("userData"))?.user_id;

//   const addViolation = (violation_type, content = null) => {
//     const sectionIdx = currentSectionIndexForViolation.current;
//     const currentSec = sectionsForViolation.current?.[sectionIdx];

//     const entry = {
//       student_id: userId ?? null,
//       exam_id: testId ?? null,
//       schedule_id: schedule_id ?? null,
//       question_id: null,
//       section_name: currentSec?.section_name ?? null,
//       section_type: currentSec?.section_type ?? null,
//       violation_type,
//       content,
//       timestamp: new Date().toISOString(),
//     };

//     setViolations((prev) => [...prev, entry]);
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => {
//         toast.error(`Violation detected.`);
//         addViolation("window_blur");
//       },
//       onWindowFocus: () => {
//         addViolation("window_focus");
//       },
//       onVisibilityChange: (visibilityState) => {
//         if (visibilityState === "hidden") {
//           toast.error(`Violation detected.`);
//           addViolation("tab_switch");
//         } else if (visibilityState === "visible") {
//           addViolation("tab_visible");
//         }
//       },
//       onFullscreenChange: (isFullscreen) => {
//         if (!isFullscreen) {
//           toast.error(`Violation detected.`);
//           addViolation("fullscreen_exit");
//         } else {
//           addViolation("fullscreen_enter");
//         }
//       },
//       onCopy: (text) => {
//         toast.error(`Violation detected.`);
//         addViolation("copy", text || null);
//       },
//       onCut: (text) => {
//         toast.error(`Violation detected.`);
//         addViolation("cut", text || null);
//       },
//       onPaste: (text) => {
//         toast.error(`Violation detected.`);
//         addViolation("paste", text || null);
//       },
//     });

//     return cleanup;
//   }, []);

//   const videoRef = useRef(null);
//   const [currentSectionIndex, setCurrentSectionIndex] = useState(initialSectionAndTime.sectionIndex);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [answerState, setAnswersState] = useState([]);
//   const [questionsVisited, setQuestionsVisited] = useState([]);
//   const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//   const [cameraStream, setCameraStream] = useState(null);

//   const [markLoading, setMarkLoading] = useState(false);
//   const [prevLoading, setPrevLoading] = useState(false);
//   const [nextLoading, setNextLoading] = useState(false);
//   const [saveNextLoading, setSaveNextLoading] = useState(false);
//   const [showQuestions, setShowQuestions] = useState(false);
//   const [showReportError, setShowReportError] = useState(false);
//   const [codeQuestionFalseLoading, setCodeQuestionFalseLaoding] = useState(false);
//   const [time, setTime] = useState(initialSectionAndTime.secondsRemaining);
//   const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);

//   const [sectionTimings, setSectionTimings] = useState(
//     sections.map(() => ({ start_time: null, end_time: null }))
//   );
//   const [examStartTime, setExamStartTime] = useState(null);

//   // ─── STALE CLOSURE FIX ───────────────────────────────────────────────────────
//   const answerStateRef = useRef(answerState);
//   useEffect(() => {
//     answerStateRef.current = answerState;
//   }, [answerState]);

//   const sectionTimingsRef = useRef(sectionTimings);
//   useEffect(() => {
//     sectionTimingsRef.current = sectionTimings;
//   }, [sectionTimings]);

//   const currentSectionIndexRef = useRef(currentSectionIndex);
//   useEffect(() => {
//     currentSectionIndexRef.current = currentSectionIndex;
//     currentSectionIndexForViolation.current = currentSectionIndex;
//   }, [currentSectionIndex]);
//   // ─────────────────────────────────────────────────────────────────────────────

//   // ─── CAMERA / MIC TRACK MONITORING ──────────────────────────────────────────
//   const mediaTrackListenersRef = useRef([]);

//   const detachMediaTrackListeners = () => {
//     mediaTrackListenersRef.current.forEach(({ track, onMute, onUnmute }) => {
//       try { track.removeEventListener("mute", onMute); } catch (_) { /* ignore */ }
//       try { track.removeEventListener("unmute", onUnmute); } catch (_) { /* ignore */ }
//     });
//     mediaTrackListenersRef.current = [];
//   };

//   const attachMediaTrackListeners = (stream) => {
//     detachMediaTrackListeners();

//     stream.getTracks().forEach((track) => {
//       const kindLabel = track.kind === "video" ? "camera" : "microphone";

//       const onMute = () => {
//         const msg = `${kindLabel === "camera" ? "Camera" : "Microphone"} turned off at ${formatNow()}`;
//         toast.error(msg);
//         addViolation(`${kindLabel}_off`, msg);
//       };

//       const onUnmute = () => {
//         const msg = `${kindLabel === "camera" ? "Camera" : "Microphone"} turned back on at ${formatNow()}`;
//         toast.info(msg);
//         addViolation(`${kindLabel}_on`, msg);
//       };

//       track.addEventListener("mute", onMute);
//       track.addEventListener("unmute", onUnmute);
//       mediaTrackListenersRef.current.push({ track, onMute, onUnmute });
//     });
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   useEffect(() => {
//     if (!examStartTime) setExamStartTime(new Date().toISOString());
//   }, [examStartTime]);

//   useEffect(() => {
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }, [currentQuestionIndex]);

//   useEffect(() => {
//     if (sections.length > 0 && currentSectionIndex < sections.length) {
//       setSectionTimings((prev) => {
//         const updated = [...prev];
//         if (!updated[currentSectionIndex]?.start_time) {
//           updated[currentSectionIndex].start_time = new Date().toISOString();
//         }
//         return updated;
//       });

//       sectionStartTimeRef.current = Date.now();

//       if (currentSectionIndex !== initialSectionAndTime.sectionIndex || time === 0) {
//         setTime(sections[currentSectionIndex]?.duration * 60);
//       }
//     }
//   }, [currentSectionIndex, sections]);

//   const getSectionStats = (sectionIdx) => {
//     const section = sections[sectionIdx];
//     const totalQuestions = section?.questions?.length || 0;

//     const sectionName = section?.section_name;
//     const sectionAnswers = answerStateRef.current.find((sec) => sec.section_name === sectionName)?.answers || [];
//     const attemptedQuestions = sectionAnswers.length;
//     const skippedQuestions = totalQuestions - attemptedQuestions;

//     const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//     const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     const timeTakenLabel = hrs > 0
//       ? `${hrs}h ${mins}m ${secs}s`
//       : mins > 0
//         ? `${mins}m ${secs}s`
//         : `${secs}s`;

//     return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//   };

//   const handleNavigation = async (direction, mode = null) => {
//     console.log("calling submission", direction, mode, answerStateRef.current);

//     const latestAnswerState = answerStateRef.current;
//     const latestSectionTimings = sectionTimingsRef.current;
//     const latestSectionIndex = currentSectionIndexRef.current;
//     const latestViolations = violationsRef.current;

//     let setLoader;
//     if (direction === "prev") setLoader = setPrevLoading;
//     else if (direction === "next") setLoader = setNextLoading;
//     else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
//     else setLoader = setSaveNextLoading;

//     const currentSectionIdx = latestSectionIndex;
//     const currentIsLastQuestion = isLastQuestion;
//     const currentIsFirstQuestion = isFirstQuestion;

//     try {
//       if (sections[currentSectionIdx].section_type === "coding" && !mode) {
//         setCodeQuestionFalseLaoding(true);
//       }
//       setLoader(true);

//       const shouldEndSectionTiming =
//         direction === "section" ||
//         (direction === "next" && currentIsLastQuestion) ||
//         (direction === "prev" && currentIsFirstQuestion);

//       let newSectionTimings = latestSectionTimings;

//       if (shouldEndSectionTiming) {
//         setSectionTimings((prev) => {
//           const updated = [...prev];
//           updated[currentSectionIdx].end_time = new Date().toISOString();
//           newSectionTimings = updated;
//           return updated;
//         });
//       }

//       const payload = {
//         test_id: testId,
//         student_id: userId,
//         section_wise_answers: latestAnswerState,
//         exam_completed: false,
//         start_date: startDate,
//         end_date: endDate,
//         schedule_id,
//         section_timings: newSectionTimings,
//         violations: latestViolations,
//       };

//       if (direction === "section" && currentSectionIdx === sections.length - 1) {
//         payload.exam_completed = true;
//       }

//       await handleTemporaryAnswerSubmit(payload);

//       if (direction === "next") {
//         setCurrentQuestionIndex((prev) => prev + 1);
//         return;
//       }
//       if (direction === "prev") {
//         setCurrentQuestionIndex((prev) => prev - 1);
//         return;
//       }
//       if (!Number.isNaN(Number(direction))) {
//         setCurrentQuestionIndex(Number(direction));
//         return;
//       }

//       console.log("klopklo[p")
//       if (direction === "section") {
//         if (!mode) {
//           const isLastSection = currentSectionIdx === sections.length - 1;
//           const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } = getSectionStats(currentSectionIdx);

//           Swal.fire({
//             title: isLastSection
//               ? "Are you sure you want to submit the assessment?"
//               : "Are you sure you want to save and move to next section?",
//             html: `
//               <p style="font-size:13px; color:#555; margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
//               <table style="width:100%; font-size:13px; border-collapse:collapse; text-align:left;">
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Time Taken</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${timeTakenLabel}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Total Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${totalQuestions}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Attempted Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#22863a; border-bottom:1px solid #eee;">${attemptedQuestions}</td>
//                 </tr>
//                 <tr>
//                   <td style="padding:6px 10px; color:#444;">Skipped Questions</td>
//                   <td style="padding:6px 10px; font-weight:600; color:#B80003;">${skippedQuestions}</td>
//                 </tr>
//               </table>
//             `,
//             icon: undefined,
//             showCancelButton: true,
//             confirmButtonColor: "#203B72",
//             cancelButtonColor: "#B80003",
//             confirmButtonText: "Submit",
//             cancelButtonText: "Cancel",
//             customClass: {
//               title: "swal2-custom-title",
//             },
//           }).then(async (result) => {
//             if (!result.isConfirmed) return;

//             if (currentSectionIdx === sections.length - 1) {
//               try {
//                 const examEndTime = new Date().toISOString();
//                 const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
//                 await upsertExamTime({
//                   exam_id: testId,
//                   schedule_id,
//                   start_time: examStartTime,
//                   end_time: examEndTime,
//                   studentId,
//                 });
//               } catch (err) {
//                 toast.error("Failed to save exam start/end time.");
//               }
//               toast.success("Your answers and exam timing have been saved successfully.");
//               turnOffCamera();
//               if (document.fullscreenElement) {
//                 document
//                   .exitFullscreen()
//                   .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                   .catch((err) => console.log(err));
//               } else {
//                 navigate("/student/my-tests/?exam-completed=true");
//               }
//             } else {
//               setCurrentSectionIndex((prev) => prev + 1);
//               setCurrentQuestionIndex(0);
//             }
//           });
//         } else {
//           if (currentSectionIdx === sections.length - 1) {
//             try {
//               const examEndTime = new Date().toISOString();
//               const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
//               await upsertExamTime({
//                 exam_id: testId,
//                 schedule_id,
//                 start_time: examStartTime,
//                 end_time: examEndTime,
//                 studentId,
//               });
//             } catch (err) {
//               toast.error("Failed to save exam start/end time.");
//             }
//             toast.success("Your exam is being submitted. Your answers and exam timing have been saved successfully.");
//             turnOffCamera();
//             if (document.fullscreenElement) {
//               document
//                 .exitFullscreen()
//                 .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                 .catch((err) => console.log(err));
//             } else {
//               navigate("/student/my-tests/?exam-completed=true");
//             }
//           } else {
//             toast.success("Answers saved. Moving to next section.");
//             console.log("auto mobving to next section")
//             setCurrentSectionIndex((prev) => prev + 1);
//             setCurrentQuestionIndex(0);
//           }
//         }
//       }
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || "Failed to auto-save before navigation.");
//     } finally {
//       setLoader(false);
//       setCodeQuestionFalseLaoding(false);
//       setViolations((prev) => prev.slice(latestViolations.length));
//     }
//   };

//   const handleSetAnswer = ({
//     question_id,
//     question_name = null,
//     answer_given,
//     language = null,
//     timeSpent = null,
//     parent_id = null,
//     order = 0
//   }) => {
//     if (question_id === undefined || question_name === undefined || answer_given === undefined)
//       return;

//     const sectionName = sections[currentSectionIndex].section_name;
//     const sectionType = sections[currentSectionIndex].section_type;
//     const uuid = sections[currentSectionIndex].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const sectionIndex = updated.findIndex((sec) => sec.section_name === sectionName);
//       let existingTimeSpent = 0;
//       let existingAnswerIndex = -1;

//       if (sectionIndex !== -1) {
//         existingAnswerIndex = updated[sectionIndex].answers.findIndex(
//           (ans) => ans.question_id === question_id
//         );
//         if (existingAnswerIndex !== -1) {
//           existingTimeSpent = updated[sectionIndex].answers[existingAnswerIndex].timeSpent || 0;
//         }
//       }
//       const newAnswer = {
//         question_id,
//         question_name,
//         answer_given,
//         language,
//         timeSpent:
//           timeSpent !== null && timeSpent !== undefined ? timeSpent : existingTimeSpent,
//         parent_id: parent_id,
//         order
//       };

//       console.log("new answer is ", newAnswer);

//       if (sectionIndex === -1) {
//         updated.push({
//           section_name: sectionName,
//           section_type: sectionType,
//           uuid,
//           answers: [newAnswer],
//           timeSpent: newAnswer.timeSpent,
//         });
//       } else {
//         if (existingAnswerIndex === -1) updated[sectionIndex].answers.push(newAnswer);
//         else updated[sectionIndex].answers[existingAnswerIndex] = newAnswer;
//       }
//       return updated;
//     });
//   };

//   useEffect(() => {
//     const currentQuestionId =
//       sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;
//     setQuestionsVisited((prevArray) =>
//       prevArray.includes(currentQuestionId) ? prevArray : [...prevArray, currentQuestionId]
//     );
//   }, [currentQuestionIndex, currentSectionIndex, sections]);

//   useEffect(() => {
//     let localStream = null;

//     const requestCamera = async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         console.log("[camera] stream acquired");
//         localStream = stream;

//         setCameraStream(stream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }

//         attachMediaTrackListeners(stream);
//       } catch (e) {
//         console.error("[camera] error acquiring stream", e);
//         Swal.fire("Camera access is required to continue the test.");
//       }
//     };

//     requestCamera();

//     return () => {
//       console.log("[camera] cleanup on unmount");

//       detachMediaTrackListeners();

//       if (localStream && localStream.getTracks) {
//         console.log("[camera] stopping localStream tracks in cleanup");
//         localStream.getTracks().forEach((track) => {
//           try {
//             track.stop();
//           } catch (e) {
//             console.warn("Error stopping localStream track", e);
//           }
//         });
//       }

//       turnOffCamera();
//     };
//   }, []);

//   const turnOffCamera = () => {
//     try {
//       console.log("[turnOffCamera] called");

//       const video = videoRef.current;
//       if (video) {
//         const srcObject = video.srcObject;
//         if (srcObject && srcObject.getTracks) {
//           console.log("[turnOffCamera] stopping tracks from video.srcObject");
//           srcObject.getTracks().forEach((track) => {
//             try {
//               track.stop();
//             } catch (e) {
//               console.warn("Error stopping video.srcObject track", e);
//             }
//           });
//         }
//         video.srcObject = null;
//       }

//       if (cameraStream && cameraStream.getTracks) {
//         console.log("[turnOffCamera] stopping tracks from cameraStream state");
//         cameraStream.getTracks().forEach((track) => {
//           try {
//             track.stop();
//           } catch (e) {
//             console.warn("Error stopping cameraStream state track", e);
//           }
//         });
//       }

//       setCameraStream(null);
//     } catch (err) {
//       console.error("Error turning off camera", err);
//     }
//   };

//   useEffect(() => {
//     const handlePopState = () => {
//       turnOffCamera();
//     };

//     const handleBeforeUnload = () => {
//       turnOffCamera();
//     };

//     window.addEventListener("popstate", handlePopState);
//     window.addEventListener("beforeunload", handleBeforeUnload);

//     return () => {
//       window.removeEventListener("popstate", handlePopState);
//       window.removeEventListener("beforeunload", handleBeforeUnload);
//     };
//   }, []);

//   useEffect(() => {
//     const updatedStatus = sections.map((section, sectionIndex) => ({
//       uuid: section.uuid,
//       sectionIndex,
//       questions: section.questions?.map((q, i) => {
//         const questionKey = section.section_type !== "non-coding" ? "id" : "question_id";
//         const questionId = q[questionKey];

//         let visited = false;
//         let attempted = false;
//         let marked = false;

//         const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;

//         if (section.section_type === "coding") {
//           if (isCurrent) {
//             visited = true;
//             attempted = true;
//           }
//         } else {
//           if (isCurrent) visited = true;

//           const answerField = section.section_type === "coding" ? "id" : "question_id";
//           const currentSectionAnswers = answerState.find(
//             (sec) => sec.section_name === section.section_name
//           )?.answers;
//           if (currentSectionAnswers?.some((ans) => ans[answerField] === questionId)) {
//             attempted = true;
//           }
//         }

//         return { question_id: questionId, visited, attempted, marked };
//       }),
//     }));

//     setStatusWiseQuestions((prev) =>
//       updatedStatus.map((sectionStatus, sIdx) => ({
//         ...sectionStatus,
//         questions: sectionStatus.questions.map((qStatus, qIdx) => {
//           const prevQuestion = prev?.[sIdx]?.questions?.[qIdx];
//           const prevMarked = prevQuestion?.marked ?? false;
//           const prevVisited = prevQuestion?.visited ?? false;

//           return {
//             ...qStatus,
//             marked: prevMarked,
//             visited: qStatus.visited || prevVisited,
//           };
//         }),
//       }))
//     );
//   }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//   const isLastQuestion = currentQuestionIndex >= sections[currentSectionIndex]?.questions?.length - 1;
//   const isFirstQuestion = currentQuestionIndex === 0;

//   const toggleMarkedStatus = (questionId) => {
//     console.log("toggling mark for question id ", questionId);
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//       console.log("prev status wise is ", prev);
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) => {
//           if (q["question_id"] === questionId) 
//           {
//             console.log("found question to toggle mark ", q);
//             return { ...q, marked: !q.marked };
//           }
//           return q;
//         }),
//       }));
//       setMarkLoading(false);
//       console.log("updated status wise is ", updated);
//       return updated;
//     });
//   };

//   const currentSectionType = sections[currentSectionIndex]?.section_type;

//   // console.log("currentSectionType is ", currentSectionType, sections[currentSectionIndex], currentQuestionIndex)

//   const currentQuestionId = currentSectionType !== "psycometric" ? sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id : sections[currentSectionIndex]?.questions[currentQuestionIndex]?.id;

//   const currentMarkedStatus =
//     statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
//       (q) => q["question_id"] === currentQuestionId
//     )?.marked || false;
//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
//   const currentSection = sections[currentSectionIndex];

//   const currentQuestion =
//     currentSection?.questions?.[currentQuestionIndex] ?? null;

//   const handleAutoSubmit = () => {
//     console.log("pre calling submission auto")
//     handleNavigation("section", "auto");
//   };

//   return (
//     <div className="w-screen h-screen flex overflow-hidden">
//       <ModalComponent
//         isOpen={showReportError}
//         onClose={() => setShowReportError(false)}
//         title="Report an Error"
//       >
//         <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions}
//         handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []}
//         sectionType={currentSection?.section_type}
//       />

//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
//         <div className="w-full flex gap-8 bg-[#EAEAEA] h-[65px] py-3 px-12 shrink-0">
//           {sections.map((section, index) => (
//             <div
//               key={index}
//               className={`${index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"
//                 } text-lg p-2 font-semibold rounded-md`}
//             >
//               {section.section_name}
//             </div>
//           ))}
//         </div>

//         <div className="flex-1 overflow-y-auto p-7">
//           {currentSection?.section_type === "coding" ? (
//             codeQuestionFalseLoading ? (
//               <div className="flex justify-center items-center h-full">
//                 <ClipLoader size={50} color="#203B72" />
//               </div>
//             ) : (
//               <CodingQuestion
//                 section={currentSection?.section_name}
//                 questionDetails={currentQuestion}
//                 setAnswer={handleSetAnswer}
//                 answerState={answerState}
//                 index={currentQuestionIndex + 1}
//               />
//             )
//           ) : currentSection?.section_type === "psycometric" ? (
//             <PsycometricQuestion
//               questionDetails={currentQuestion}
//               setAnswer={handleSetAnswer}
//               answerState={answerState}
//               index={currentQuestionIndex + 1}
//             />
//           ) : (
//             <NonCodingQuestion
//               questionDetails={currentQuestion}
//               parentQuestionText={currentQuestion?.parent_question_text}
//               setAnswer={handleSetAnswer}
//               answerState={answerState}
//               index={currentQuestionIndex}
//             />
//           )}
//         </div>

//         {currentSection.section_type !== "coding" && (
//           <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//             <button
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                 ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                 : "bg-[#B80003] hover:bg-red-900 text-white"
//                 }`}
//               style={{ width: "200px" }}
//               onClick={() => toggleMarkedStatus(currentQuestionId)}
//               disabled={anyButtonLoading}
//             >
//               {markLoading ? (
//                 <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
//               ) : currentMarkedStatus ? (
//                 "Unmark Review"
//               ) : (
//                 "Mark for Review"
//               )}
//             </button>

//             <div className="flex gap-2">
//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 style={{ width: "120px" }}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 style={{ width: "120px" }}
//                 disabled={isLastQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("next")}
//               >
//                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//               </button>
//             </div>

//             <button
//               className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
//               onClick={() => handleNavigation("section")}
//               style={{ width: "150px" }}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading ? (
//                 <ClipLoader size={20} color="#fff" />
//               ) : currentSectionIndex < sections.length - 1 ? (
//                 "Save & Next"
//               ) : (
//                 "Submit Test"
//               )}
//             </button>
//           </div>
//         )}
//       </div>

//       <div
//         className="w-[22vw] h-screen overflow-y-auto"
//         style={{ boxShadow: "4px 0 15px rgba(0, 0, 0, 0.5)" }}
//       >
//         <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
//           <p className="font-semibold text-md">Time Left</p>
//         </div>

//         <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
//           <span className="text-[#203B72] text-md">Remaining Time</span>
//           <Timer
//             time={parseInt(time)}
//             onFinish={handleAutoSubmit}
//             currentSectionIndex={currentSectionIndex}
//           />
//         </div>

//         <div className="w-full flex px-4 justify-between items-center my-10">
//           <div
//             className="flex justify-between items-center cursor-pointer gap-1 text-md"
//             onClick={() => setShowReportError(true)}
//           >
//             <BiSolidError className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//           </div>

//           <div
//             className="flex justify-between items-center cursor-pointer gap-1 text-md"
//             onClick={() => setShowQuestions(true)}
//           >
//             <BsQuestionSquare className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//           </div>
//         </div>

//         {/* ── CODING SECTION: show prev/next in sidebar instead of QuestionIndex ── */}
//         {currentSection.section_type === "coding" && (
//           <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//             <p className="text-[#203B72] font-semibold text-sm self-start">
//               Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//             </p>
//             <div className="flex gap-2 w-full">
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isLastQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("next")}
//               >
//                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//               </button>
//             </div>

//             <button
//               className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
//               onClick={() => handleNavigation("section")}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading ? (
//                 <ClipLoader size={20} color="#fff" />
//               ) : currentSectionIndex < sections.length - 1 ? (
//                 "Save & Next"
//               ) : (
//                 "Submit Test"
//               )}
//             </button>
//           </div>
//         )}
//         {/* ─────────────────────────────────────────────────────────────────────── */}

//         {currentSection.section_type !== "coding" && (
//           <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//             <QuestionIndex
//               data={statusWiseQuestions[currentSectionIndex]}
//               questionNumber={currentSection?.questions?.length}
//               navigateQuestion={(index) => handleNavigation(index)}
//               traversingIndexLoading={traversingIndexLoading}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

import { useState, useEffect, useRef, useMemo } from "react";
import CodingQuestion from "./CodingQuestion";
import NonCodingQuestion from "./NonCodingQuestion";
import PsycometricQuestion from "./PsycometricQuestion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { handleTemporaryAnswerSubmit, upsertExamTime } from "../../../api/exam/examApi";
import ClipLoader from "react-spinners/ClipLoader";
import QuestionIndex from "./QuestionIndex";
import Timer from "./Timer";
import Swal from "sweetalert2";
import { BiSolidError } from "react-icons/bi";
import { BsQuestionSquare } from "react-icons/bs";
import QuestionsModal from "./QuestionsModal";
import ModalComponent from "../../../components/Modal";
import ReportModal from "./ReportModal";
import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";


// Flatten non-coding questions function
function flattenNonCodingQuestions(sections) {
  return sections.map((section) => {
    if (!section.questions || section.section_type !== "non-coding") return section;
    const flatQuestions = [];
    for (const q of section.questions) {
      if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
        q.sub_questions.forEach((child) => {
          console.log("child is ", child.question_text)
          flatQuestions.push({
            question_text: child.question_text,
            question_id: child.question_id,
            type: child.type || "MCQ",
            answers: child.answers,
            order: child.order,
            parent_question_text: q.question_text,
            parent_id: q.question_id,
          });
        });
      } else {
        flatQuestions.push({ ...q, parent_question_text: null, parent_id: 0 });
      }
    }
    return { ...section, questions: flatQuestions };
  });
}


// Simplified version of the computeInitialSectionAndTime function
function computeInitialSectionAndTime(sections, slotStartTime, slotEndTime) {
  const initialDurationSec = (sections?.[0]?.duration || 0) * 60;
  return { sectionIndex: 0, secondsRemaining: initialDurationSec };
}


export default function ExamScreen({
  sections: originalSections,
  testId,
  schedule_id,
  startDate,
  endDate,
  slotStartTime,
  slotEndTime,
}) {
  const navigate = useNavigate();

  const sections = useMemo(() => flattenNonCodingQuestions(originalSections), [originalSections]);

  const initialSectionAndTime = useMemo(() => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime), [
    sections,
    slotStartTime,
    slotEndTime,
  ]);

  const fsLossCountRef = useRef(0);
  const fsLossStartRef = useRef(null);
  const totalFsLossTimeRef = useRef(0);

  const sectionStartTimeRef = useRef(Date.now());
  const sectionElapsedRef = useRef(sections.map(() => 0));

  function goFullscreen() {
    const elem = document.documentElement;
    if (elem.requestFullscreen) elem.requestFullscreen();
    else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
  }

  function exitFullscreen() {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    else if (document.msExitFullscreen) document.msExitFullscreen();
  }

  useEffect(() => {
    goFullscreen();
    return () => {
      exitFullscreen();
    };
  }, []);

  const formatNow = () => {
    return new Date().toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // ─── VIOLATIONS STATE ────────────────────────────────────────────────────────
  const [violations, setViolations] = useState([]);
  const violationsRef = useRef(violations);
  useEffect(() => {
    violationsRef.current = violations;
  }, [violations]);

  const currentSectionIndexForViolation = useRef(0);
  const sectionsForViolation = useRef(sections);
  useEffect(() => {
    sectionsForViolation.current = sections;
  }, [sections]);

  const userId = JSON.parse(localStorage.getItem("userData"))?.user_id;

  const addViolation = (violation_type, content = null) => {
    const sectionIdx = currentSectionIndexForViolation.current;
    const currentSec = sectionsForViolation.current?.[sectionIdx];

    const entry = {
      student_id: userId ?? null,
      exam_id: testId ?? null,
      schedule_id: schedule_id ?? null,
      question_id: null,
      section_name: currentSec?.section_name ?? null,
      section_type: currentSec?.section_type ?? null,
      violation_type,
      content,
      timestamp: new Date().toISOString(),
    };

    setViolations((prev) => [...prev, entry]);
  };
  // ─────────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    // ── WHY THIS WORKS ──────────────────────────────────────────────────────────
    // proctoringHelper registers its clipboard listeners without `useCapture`
    // (i.e. bubble phase, the default). We do the same here — both listeners
    // coexist and both fire, because NEITHER calls preventDefault or
    // stopImmediatePropagation. The native browser clipboard action (copy/cut/
    // paste into Monaco or any input) is therefore never suppressed.
    //
    // We just pass the violation tracking callbacks directly through
    // setupWindowAndFullscreenListeners — no separate useEffect needed.
    // ───────────────────────────────────────────────────────────────────────────
    const cleanup = setupWindowAndFullscreenListeners({
      onWindowBlur: () => {
        toast.error("Violation detected.");
        addViolation("window_blur");
      },
      onWindowFocus: () => {
        addViolation("window_focus");
      },
      onVisibilityChange: (visibilityState) => {
        if (visibilityState === "hidden") {
          toast.error("Violation detected.");
          addViolation("tab_switch");
        } else if (visibilityState === "visible") {
          addViolation("tab_visible");
        }
      },
      onFullscreenChange: (isFullscreen) => {
        if (!isFullscreen) {
          toast.error("Violation detected.");
          addViolation("fullscreen_exit");
        } else {
          addViolation("fullscreen_enter");
        }
      },
      // ── Clipboard: track the event, show the toast, DO NOT block the action ──
      // proctoringHelper passes `text` and `event` — we only need text here.
      // Neither this callback nor the helper itself calls preventDefault, so
      // the browser's copy/cut/paste completes normally every time.
      onCopy: (text) => {
        toast.error("Violation detected.");
        addViolation("copy", text || null);
      },
      onCut: (text) => {
        toast.error("Violation detected.");
        addViolation("cut", text || null);
      },
      onPaste: (text) => {
        console.log("jiji")
        toast.error("Violation detected.");
        addViolation("paste", text || null);
      },
    });

    return cleanup;
  }, []);

  const videoRef = useRef(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(initialSectionAndTime.sectionIndex);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerState, setAnswersState] = useState([]);
  const [questionsVisited, setQuestionsVisited] = useState([]);
  const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
  const [cameraStream, setCameraStream] = useState(null);

  const [markLoading, setMarkLoading] = useState(false);
  const [prevLoading, setPrevLoading] = useState(false);
  const [nextLoading, setNextLoading] = useState(false);
  const [saveNextLoading, setSaveNextLoading] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [showReportError, setShowReportError] = useState(false);
  const [codeQuestionFalseLoading, setCodeQuestionFalseLaoding] = useState(false);
  const [time, setTime] = useState(initialSectionAndTime.secondsRemaining);
  const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);

  const [sectionTimings, setSectionTimings] = useState(
    sections.map(() => ({ start_time: null, end_time: null }))
  );
  const [examStartTime, setExamStartTime] = useState(null);

  // ─── STALE CLOSURE FIX ───────────────────────────────────────────────────────
  const answerStateRef = useRef(answerState);
  useEffect(() => {
    answerStateRef.current = answerState;
  }, [answerState]);

  const sectionTimingsRef = useRef(sectionTimings);
  useEffect(() => {
    sectionTimingsRef.current = sectionTimings;
  }, [sectionTimings]);

  const currentSectionIndexRef = useRef(currentSectionIndex);
  useEffect(() => {
    currentSectionIndexRef.current = currentSectionIndex;
    currentSectionIndexForViolation.current = currentSectionIndex;
  }, [currentSectionIndex]);
  // ─────────────────────────────────────────────────────────────────────────────

  // ─── CAMERA / MIC TRACK MONITORING ──────────────────────────────────────────
  const mediaTrackListenersRef = useRef([]);

  const detachMediaTrackListeners = () => {
    mediaTrackListenersRef.current.forEach(({ track, onMute, onUnmute }) => {
      try { track.removeEventListener("mute", onMute); } catch (_) { /* ignore */ }
      try { track.removeEventListener("unmute", onUnmute); } catch (_) { /* ignore */ }
    });
    mediaTrackListenersRef.current = [];
  };

  const attachMediaTrackListeners = (stream) => {
    detachMediaTrackListeners();

    stream.getTracks().forEach((track) => {
      const kindLabel = track.kind === "video" ? "camera" : "microphone";

      const onMute = () => {
        const msg = `${kindLabel === "camera" ? "Camera" : "Microphone"} turned off at ${formatNow()}`;
        toast.error(msg);
        addViolation(`${kindLabel}_off`, msg);
      };

      const onUnmute = () => {
        const msg = `${kindLabel === "camera" ? "Camera" : "Microphone"} turned back on at ${formatNow()}`;
        toast.info(msg);
        addViolation(`${kindLabel}_on`, msg);
      };

      track.addEventListener("mute", onMute);
      track.addEventListener("unmute", onUnmute);
      mediaTrackListenersRef.current.push({ track, onMute, onUnmute });
    });
  };
  // ─────────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!examStartTime) setExamStartTime(new Date().toISOString());
  }, [examStartTime]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (sections.length > 0 && currentSectionIndex < sections.length) {
      setSectionTimings((prev) => {
        const updated = [...prev];
        if (!updated[currentSectionIndex]?.start_time) {
          updated[currentSectionIndex].start_time = new Date().toISOString();
        }
        return updated;
      });

      sectionStartTimeRef.current = Date.now();

      if (currentSectionIndex !== initialSectionAndTime.sectionIndex || time === 0) {
        setTime(sections[currentSectionIndex]?.duration * 60);
      }
    }
  }, [currentSectionIndex, sections]);

  const getSectionStats = (sectionIdx) => {
    const section = sections[sectionIdx];
    const totalQuestions = section?.questions?.length || 0;

    const sectionName = section?.section_name;
    const sectionAnswers = answerStateRef.current.find((sec) => sec.section_name === sectionName)?.answers || [];
    const attemptedQuestions = sectionAnswers.length;
    const skippedQuestions = totalQuestions - attemptedQuestions;

    const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
    const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const timeTakenLabel = hrs > 0
      ? `${hrs}h ${mins}m ${secs}s`
      : mins > 0
        ? `${mins}m ${secs}s`
        : `${secs}s`;

    return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
  };

  const handleNavigation = async (direction, mode = null) => {
    console.log("calling submission", direction, mode, answerStateRef.current);

    const latestAnswerState = answerStateRef.current;
    const latestSectionTimings = sectionTimingsRef.current;
    const latestSectionIndex = currentSectionIndexRef.current;
    const latestViolations = violationsRef.current;

    let setLoader;
    if (direction === "prev") setLoader = setPrevLoading;
    else if (direction === "next") setLoader = setNextLoading;
    else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
    else setLoader = setSaveNextLoading;

    const currentSectionIdx = latestSectionIndex;
    const currentIsLastQuestion = isLastQuestion;
    const currentIsFirstQuestion = isFirstQuestion;

    try {
      if (sections[currentSectionIdx].section_type === "coding" && !mode) {
        setCodeQuestionFalseLaoding(true);
      }
      setLoader(true);

      const shouldEndSectionTiming =
        direction === "section" ||
        (direction === "next" && currentIsLastQuestion) ||
        (direction === "prev" && currentIsFirstQuestion);

      let newSectionTimings = latestSectionTimings;

      if (shouldEndSectionTiming) {
        setSectionTimings((prev) => {
          const updated = [...prev];
          updated[currentSectionIdx].end_time = new Date().toISOString();
          newSectionTimings = updated;
          return updated;
        });
      }

      const payload = {
        test_id: testId,
        student_id: userId,
        section_wise_answers: latestAnswerState,
        exam_completed: false,
        start_date: startDate,
        end_date: endDate,
        schedule_id,
        section_timings: newSectionTimings,
        violations: latestViolations,
      };

      if (direction === "section" && currentSectionIdx === sections.length - 1) {
        payload.exam_completed = true;
      }

      await handleTemporaryAnswerSubmit(payload);

      if (direction === "next") {
        setCurrentQuestionIndex((prev) => prev + 1);
        return;
      }
      if (direction === "prev") {
        setCurrentQuestionIndex((prev) => prev - 1);
        return;
      }
      if (!Number.isNaN(Number(direction))) {
        setCurrentQuestionIndex(Number(direction));
        return;
      }

      console.log("klopklo[p")
      if (direction === "section") {
        if (!mode) {
          const isLastSection = currentSectionIdx === sections.length - 1;
          const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } = getSectionStats(currentSectionIdx);

          Swal.fire({
            title: isLastSection
              ? "Are you sure you want to submit the assessment?"
              : "Are you sure you want to save and move to next section?",
            html: `
              <p style="font-size:13px; color:#555; margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
              <table style="width:100%; font-size:13px; border-collapse:collapse; text-align:left;">
                <tr>
                  <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Time Taken</td>
                  <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${timeTakenLabel}</td>
                </tr>
                <tr>
                  <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Total Questions</td>
                  <td style="padding:6px 10px; font-weight:600; color:#203B72; border-bottom:1px solid #eee;">${totalQuestions}</td>
                </tr>
                <tr>
                  <td style="padding:6px 10px; color:#444; border-bottom:1px solid #eee;">Attempted Questions</td>
                  <td style="padding:6px 10px; font-weight:600; color:#22863a; border-bottom:1px solid #eee;">${attemptedQuestions}</td>
                </tr>
                <tr>
                  <td style="padding:6px 10px; color:#444;">Skipped Questions</td>
                  <td style="padding:6px 10px; font-weight:600; color:#B80003;">${skippedQuestions}</td>
                </tr>
              </table>
            `,
            icon: undefined,
            showCancelButton: true,
            confirmButtonColor: "#203B72",
            cancelButtonColor: "#B80003",
            confirmButtonText: "Submit",
            cancelButtonText: "Cancel",
            customClass: {
              title: "swal2-custom-title",
            },
          }).then(async (result) => {
            if (!result.isConfirmed) return;

            if (currentSectionIdx === sections.length - 1) {
              try {
                const examEndTime = new Date().toISOString();
                const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
                await upsertExamTime({
                  exam_id: testId,
                  schedule_id,
                  start_time: examStartTime,
                  end_time: examEndTime,
                  studentId,
                });
              } catch (err) {
                toast.error("Failed to save exam start/end time.");
              }
              toast.success("Your answers and exam timing have been saved successfully.");
              turnOffCamera();
              if (document.fullscreenElement) {
                document
                  .exitFullscreen()
                  .then(() => navigate("/student/my-tests/?exam-completed=true"))
                  .catch((err) => console.log(err));
              } else {
                navigate("/student/my-tests/?exam-completed=true");
              }
            } else {
              setCurrentSectionIndex((prev) => prev + 1);
              setCurrentQuestionIndex(0);
            }
          });
        } else {
          if (currentSectionIdx === sections.length - 1) {
            try {
              const examEndTime = new Date().toISOString();
              const studentId = JSON.parse(localStorage.getItem("userData")).user_id;
              await upsertExamTime({
                exam_id: testId,
                schedule_id,
                start_time: examStartTime,
                end_time: examEndTime,
                studentId,
              });
            } catch (err) {
              toast.error("Failed to save exam start/end time.");
            }
            toast.success("Your exam is being submitted. Your answers and exam timing have been saved successfully.");
            turnOffCamera();
            if (document.fullscreenElement) {
              document
                .exitFullscreen()
                .then(() => navigate("/student/my-tests/?exam-completed=true"))
                .catch((err) => console.log(err));
            } else {
              navigate("/student/my-tests/?exam-completed=true");
            }
          } else {
            toast.success("Answers saved. Moving to next section.");
            console.log("auto mobving to next section")
            setCurrentSectionIndex((prev) => prev + 1);
            setCurrentQuestionIndex(0);
          }
        }
      }
    } catch (err) {
      console.log(err);
      toast.error(err?.message || "Failed to auto-save before navigation.");
    } finally {
      setLoader(false);
      setCodeQuestionFalseLaoding(false);
      setViolations((prev) => prev.slice(latestViolations.length));
    }
  };

  const handleSetAnswer = ({
    question_id,
    question_name = null,
    answer_given,
    language = null,
    timeSpent = null,
    parent_id = null,
    order = 0
  }) => {
    if (question_id === undefined || question_name === undefined || answer_given === undefined)
      return;

    const sectionName = sections[currentSectionIndex].section_name;
    const sectionType = sections[currentSectionIndex].section_type;
    const uuid = sections[currentSectionIndex].uuid;

    setAnswersState((prev) => {
      const updated = [...prev];
      const sectionIndex = updated.findIndex((sec) => sec.section_name === sectionName);
      let existingTimeSpent = 0;
      let existingAnswerIndex = -1;

      if (sectionIndex !== -1) {
        existingAnswerIndex = updated[sectionIndex].answers.findIndex(
          (ans) => ans.question_id === question_id
        );
        if (existingAnswerIndex !== -1) {
          existingTimeSpent = updated[sectionIndex].answers[existingAnswerIndex].timeSpent || 0;
        }
      }
      const newAnswer = {
        question_id,
        question_name,
        answer_given,
        language,
        timeSpent:
          timeSpent !== null && timeSpent !== undefined ? timeSpent : existingTimeSpent,
        parent_id: parent_id,
        order
      };

      console.log("new answer is ", newAnswer);

      if (sectionIndex === -1) {
        updated.push({
          section_name: sectionName,
          section_type: sectionType,
          uuid,
          answers: [newAnswer],
          timeSpent: newAnswer.timeSpent,
        });
      } else {
        if (existingAnswerIndex === -1) updated[sectionIndex].answers.push(newAnswer);
        else updated[sectionIndex].answers[existingAnswerIndex] = newAnswer;
      }
      return updated;
    });
  };

  useEffect(() => {
    const currentQuestionId =
      sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;
    setQuestionsVisited((prevArray) =>
      prevArray.includes(currentQuestionId) ? prevArray : [...prevArray, currentQuestionId]
    );
  }, [currentQuestionIndex, currentSectionIndex, sections]);

  useEffect(() => {
    let localStream = null;

    const requestCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        console.log("[camera] stream acquired");
        localStream = stream;

        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        attachMediaTrackListeners(stream);
      } catch (e) {
        console.error("[camera] error acquiring stream", e);
        Swal.fire("Camera access is required to continue the test.");
      }
    };

    requestCamera();

    return () => {
      console.log("[camera] cleanup on unmount");

      detachMediaTrackListeners();

      if (localStream && localStream.getTracks) {
        console.log("[camera] stopping localStream tracks in cleanup");
        localStream.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (e) {
            console.warn("Error stopping localStream track", e);
          }
        });
      }

      turnOffCamera();
    };
  }, []);

  const turnOffCamera = () => {
    try {
      console.log("[turnOffCamera] called");

      const video = videoRef.current;
      if (video) {
        const srcObject = video.srcObject;
        if (srcObject && srcObject.getTracks) {
          console.log("[turnOffCamera] stopping tracks from video.srcObject");
          srcObject.getTracks().forEach((track) => {
            try {
              track.stop();
            } catch (e) {
              console.warn("Error stopping video.srcObject track", e);
            }
          });
        }
        video.srcObject = null;
      }

      if (cameraStream && cameraStream.getTracks) {
        console.log("[turnOffCamera] stopping tracks from cameraStream state");
        cameraStream.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (e) {
            console.warn("Error stopping cameraStream state track", e);
          }
        });
      }

      setCameraStream(null);
    } catch (err) {
      console.error("Error turning off camera", err);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      turnOffCamera();
    };

    const handleBeforeUnload = () => {
      turnOffCamera();
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    const updatedStatus = sections.map((section, sectionIndex) => ({
      uuid: section.uuid,
      sectionIndex,
      questions: section.questions?.map((q, i) => {
        const questionKey = section.section_type !== "non-coding" ? "id" : "question_id";
        const questionId = q[questionKey];

        let visited = false;
        let attempted = false;
        let marked = false;

        const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;

        if (section.section_type === "coding") {
          if (isCurrent) {
            visited = true;
            attempted = true;
          }
        } else {
          if (isCurrent) visited = true;

          const answerField = section.section_type === "coding" ? "id" : "question_id";
          const currentSectionAnswers = answerState.find(
            (sec) => sec.section_name === section.section_name
          )?.answers;
          if (currentSectionAnswers?.some((ans) => ans[answerField] === questionId)) {
            attempted = true;
          }
        }

        return { question_id: questionId, visited, attempted, marked };
      }),
    }));

    setStatusWiseQuestions((prev) =>
      updatedStatus.map((sectionStatus, sIdx) => ({
        ...sectionStatus,
        questions: sectionStatus.questions.map((qStatus, qIdx) => {
          const prevQuestion = prev?.[sIdx]?.questions?.[qIdx];
          const prevMarked = prevQuestion?.marked ?? false;
          const prevVisited = prevQuestion?.visited ?? false;

          return {
            ...qStatus,
            marked: prevMarked,
            visited: qStatus.visited || prevVisited,
          };
        }),
      }))
    );
  }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

  const isLastQuestion = currentQuestionIndex >= sections[currentSectionIndex]?.questions?.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  const toggleMarkedStatus = (questionId) => {
    console.log("toggling mark for question id ", questionId);
    setMarkLoading(true);
    setStatusWiseQuestions((prev) => {
      console.log("prev status wise is ", prev);
      const updated = prev.map((section) => ({
        ...section,
        questions: section.questions.map((q) => {
          if (q["question_id"] === questionId)
          {
            console.log("found question to toggle mark ", q);
            return { ...q, marked: !q.marked };
          }
          return q;
        }),
      }));
      setMarkLoading(false);
      console.log("updated status wise is ", updated);
      return updated;
    });
  };

  const currentSectionType = sections[currentSectionIndex]?.section_type;

  const currentQuestionId = currentSectionType !== "psycometric" ? sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id : sections[currentSectionIndex]?.questions[currentQuestionIndex]?.id;

  const currentMarkedStatus =
    statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
      (q) => q["question_id"] === currentQuestionId
    )?.marked || false;
  const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
  const currentSection = sections[currentSectionIndex];

  const currentQuestion =
    currentSection?.questions?.[currentQuestionIndex] ?? null;

  const handleAutoSubmit = () => {
    console.log("pre calling submission auto")
    handleNavigation("section", "auto");
  };

  return (
    <div className="w-screen h-screen flex overflow-hidden">
      <ModalComponent
        isOpen={showReportError}
        onClose={() => setShowReportError(false)}
        title="Report an Error"
      >
        <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
      </ModalComponent>

      <QuestionsModal
        isOpen={showQuestions}
        handleClose={() => setShowQuestions(false)}
        questions={currentSection?.questions || []}
        sectionType={currentSection?.section_type}
      />

      <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
        <div className="w-full flex gap-8 bg-[#EAEAEA] h-[65px] py-3 px-12 shrink-0">
          {sections.map((section, index) => (
            <div
              key={index}
              className={`${index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"
                } text-lg p-2 font-semibold rounded-md`}
            >
              {section.section_name}
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-7">
          {currentSection?.section_type === "coding" ? (
            codeQuestionFalseLoading ? (
              <div className="flex justify-center items-center h-full">
                <ClipLoader size={50} color="#203B72" />
              </div>
            ) : (
              <CodingQuestion
                section={currentSection?.section_name}
                questionDetails={currentQuestion}
                setAnswer={handleSetAnswer}
                answerState={answerState}
                index={currentQuestionIndex + 1}
                addViolation={addViolation}
              />
            )
          ) : currentSection?.section_type === "psycometric" ? (
            <PsycometricQuestion
              questionDetails={currentQuestion}
              setAnswer={handleSetAnswer}
              answerState={answerState}
              index={currentQuestionIndex + 1}
            />
          ) : (
            <NonCodingQuestion
              questionDetails={currentQuestion}
              parentQuestionText={currentQuestion?.parent_question_text}
              setAnswer={handleSetAnswer}
              answerState={answerState}
              index={currentQuestionIndex}
            />
          )}
        </div>

        {currentSection.section_type !== "coding" && (
          <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
            <button
              className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
                ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                : "bg-[#B80003] hover:bg-red-900 text-white"
                }`}
              style={{ width: "200px" }}
              onClick={() => toggleMarkedStatus(currentQuestionId)}
              disabled={anyButtonLoading}
            >
              {markLoading ? (
                <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
              ) : currentMarkedStatus ? (
                "Unmark Review"
              ) : (
                "Mark for Review"
              )}
            </button>

            <div className="flex gap-2">
              <button
                className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
                  ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                  : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                  }`}
                style={{ width: "120px" }}
                disabled={isFirstQuestion || anyButtonLoading}
                onClick={() => handleNavigation("prev")}
              >
                {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
              </button>

              <button
                className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
                  ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                  : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                  }`}
                style={{ width: "120px" }}
                disabled={isLastQuestion || anyButtonLoading}
                onClick={() => handleNavigation("next")}
              >
                {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
              </button>
            </div>

            <button
              className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
              onClick={() => handleNavigation("section")}
              style={{ width: "150px" }}
              disabled={anyButtonLoading}
            >
              {saveNextLoading ? (
                <ClipLoader size={20} color="#fff" />
              ) : currentSectionIndex < sections.length - 1 ? (
                "Save & Next"
              ) : (
                "Submit Test"
              )}
            </button>
          </div>
        )}
      </div>

      <div
        className="w-[22vw] h-screen overflow-y-auto"
        style={{ boxShadow: "4px 0 15px rgba(0, 0, 0, 0.5)" }}
      >
        <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
          <p className="font-semibold text-md">Time Left</p>
        </div>

        <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
          <span className="text-[#203B72] text-md">Remaining Time</span>
          <Timer
            time={parseInt(time)}
            onFinish={handleAutoSubmit}
            currentSectionIndex={currentSectionIndex}
          />
        </div>

        <div className="w-full flex px-4 justify-between items-center my-10">
          <div
            className="flex justify-between items-center cursor-pointer gap-1 text-md"
            onClick={() => setShowReportError(true)}
          >
            <BiSolidError className="text-[#203B72]" />
            <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
          </div>

          <div
            className="flex justify-between items-center cursor-pointer gap-1 text-md"
            onClick={() => setShowQuestions(true)}
          >
            <BsQuestionSquare className="text-[#203B72]" />
            <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
          </div>
        </div>

        {currentSection.section_type === "coding" && (
          <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
            <p className="text-[#203B72] font-semibold text-sm self-start">
              Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
            </p>
            <div className="flex gap-2 w-full">
              <button
                className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
                  ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                  : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                  }`}
                disabled={isFirstQuestion || anyButtonLoading}
                onClick={() => handleNavigation("prev")}
              >
                {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
              </button>

              <button
                className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
                  ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                  : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                  }`}
                disabled={isLastQuestion || anyButtonLoading}
                onClick={() => handleNavigation("next")}
              >
                {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
              </button>
            </div>

            <button
              className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
              onClick={() => handleNavigation("section")}
              disabled={anyButtonLoading}
            >
              {saveNextLoading ? (
                <ClipLoader size={20} color="#fff" />
              ) : currentSectionIndex < sections.length - 1 ? (
                "Save & Next"
              ) : (
                "Submit Test"
              )}
            </button>
          </div>
        )}

        {currentSection.section_type !== "coding" && (
          <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
            <QuestionIndex
              data={statusWiseQuestions[currentSectionIndex]}
              questionNumber={currentSection?.questions?.length}
              navigateQuestion={(index) => handleNavigation(index)}
              traversingIndexLoading={traversingIndexLoading}
            />
          </div>
        )}
      </div>
    </div>
  )
}