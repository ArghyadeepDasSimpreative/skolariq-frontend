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


// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flatQuestions = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//         //   console.log("child is ", child.question_text);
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

//   const initialSectionAndTime = useMemo(
//     () => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime),
//     [sections, slotStartTime, slotEndTime]
//   );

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

//   // Keep a stable ref to addViolation so the listener setup (which runs once)
//   // always calls the latest version without needing to be re-registered.
//   const addViolationRef = useRef(addViolation);
//   useEffect(() => {
//     addViolationRef.current = addViolation;
//   });

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => {
//         toast.error("Violation detected.");
//         addViolationRef.current("window_blur");
//       },
//       onWindowFocus: () => {
//         addViolationRef.current("window_focus");
//       },
//       onVisibilityChange: (visibilityState) => {
//         if (visibilityState === "hidden") {
//           toast.error("Violation detected.");
//           addViolationRef.current("tab_switch");
//         } else if (visibilityState === "visible") {
//           addViolationRef.current("tab_visible");
//         }
//       },
//       onFullscreenChange: (isFullscreen) => {
//         if (!isFullscreen) {
//           toast.error("Violation detected.");
//           addViolationRef.current("fullscreen_exit");
//         } else {
//           addViolationRef.current("fullscreen_enter");
//         }
//       },
//       onCopy: (text) => {
//         toast.error("Violation detected.");
//         addViolationRef.current("copy", text || null);
//       },
//       onCut: (text) => {
//         toast.error("Violation detected.");
//         addViolationRef.current("cut", text || null);
//       },
//       onPaste: (text) => {
//         // console.log("jiji");
//         toast.error("Violation detected.");
//         addViolationRef.current("paste", text || null);
//       },
//       // ── Camera violations ───────────────────────────────────────────────────
//       onCameraOff: (info) => {
//         const msg = `Camera turned off at ${formatNow()}`;
//         toast.error("Violation detected: Camera turned off.");
//         addViolationRef.current("camera_off", info?.message || msg);
//       },
//       onCameraOn: (info) => {
//         const msg = `Camera turned back on at ${formatNow()}`;
//         toast.info("Camera turned back on.");
//         addViolationRef.current("camera_on", info?.message || msg);
//       },
//       // ── Microphone violations ───────────────────────────────────────────────
//       onMicOff: (info) => {
//         const msg = `Microphone turned off at ${formatNow()}`;
//         toast.error("Violation detected: Microphone turned off.");
//         addViolationRef.current("mic_off", info?.message || msg);
//       },
//       onMicOn: (info) => {
//         const msg = `Microphone turned back on at ${formatNow()}`;
//         toast.info("Microphone turned back on.");
//         addViolationRef.current("mic_on", info?.message || msg);
//       },
//     });

//     // Store the cleanup ref so attachMediaTrackListeners can call the
//     // cameraOn / cameraOff / micOn / micOff helpers exposed on it.
//     listenerCleanupRef.current = cleanup;

//     return () => {
//       if (typeof cleanup === "function") cleanup();
//       listenerCleanupRef.current = null;
//     };
//   }, []);

//   // Holds the return value of setupWindowAndFullscreenListeners so that
//   // attachMediaTrackListeners can reach the camera/mic helper methods.
//   const listenerCleanupRef = useRef(null);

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
//       const isVideo = track.kind === "video";
//       const kindLabel = isVideo ? "camera" : "microphone";

//       const onMute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${formatNow()}`;

//         // Route through the helper methods exposed by setupWindowAndFullscreenListeners
//         // so the violation flows through the same centralised pipeline.
//         if (listenerCleanupRef.current) {
//           if (isVideo) {
//             listenerCleanupRef.current.cameraOff?.({ message: msg });
//           } else {
//             listenerCleanupRef.current.micOff?.({ message: msg });
//           }
//         } else {
//           // Fallback: call addViolation directly if the ref isn't ready yet.
//           const violationType = isVideo ? "camera_off" : "mic_off";
//           toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`);
//           addViolationRef.current(violationType, msg);
//         }
//       };

//       const onUnmute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${formatNow()}`;

//         if (listenerCleanupRef.current) {
//           if (isVideo) {
//             listenerCleanupRef.current.cameraOn?.({ message: msg });
//           } else {
//             listenerCleanupRef.current.micOn?.({ message: msg });
//           }
//         } else {
//           const violationType = isVideo ? "camera_on" : "mic_on";
//           toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`);
//           addViolationRef.current(violationType, msg);
//         }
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
//     // console.log("calling submission", direction, mode, answerStateRef.current);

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

//     //   console.log("klopklo[p");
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
//             // console.log("auto moving to next section");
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
//     order = 0,
//   }) => {

//     console.log("time spent received in handleSetAnswer is ", answer_given, timeSpent);
//     if (question_id === undefined || question_name === undefined || answer_given === undefined)
//     {
//         console.log("jkljkl");
//         return;
//     }

//     console.log("njknjk")

//     const sectionName = sections[currentSectionIndex].section_name;
//     const sectionType = sections[currentSectionIndex].section_type;
//     const uuid = sections[currentSectionIndex].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const sectionIndex = updated.findIndex((sec) => sec.section_name === sectionName);
//       let existingTimeSpent = 0;
//       let existingAnswerIndex = -1;

//     //   console.log("section index is ", sectionIndex);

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
//         parent_id,
//         order,
//       };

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
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         // console.log("[camera] stream acquired");
//         localStream = stream;

//         setCameraStream(stream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }

//         attachMediaTrackListeners(stream);
//       } catch (e) {
//         // console.error("[camera] error acquiring stream", e);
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
//     // console.log("toggling mark for question id ", questionId);
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//     //   console.log("prev status wise is ", prev);
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) => {
//           if (q["question_id"] === questionId) {
//             // console.log("found question to toggle mark ", q);
//             return { ...q, marked: !q.marked };
//           }
//           return q;
//         }),
//       }));
//       setMarkLoading(false);
//     //   console.log("updated status wise is ", updated);
//       return updated;
//     });
//   };

//   const currentSectionType = sections[currentSectionIndex]?.section_type;

//   const currentQuestionId =
//     currentSectionType !== "psycometric"
//       ? sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id
//       : sections[currentSectionIndex]?.questions[currentQuestionIndex]?.id;

//   const currentMarkedStatus =
//     statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
//       (q) => q["question_id"] === currentQuestionId
//     )?.marked || false;
//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
//   const currentSection = sections[currentSectionIndex];

//   const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;

//   const handleAutoSubmit = () => {
//     console.log("pre calling submission auto");
//     handleNavigation("section", "auto");
//   };

//   return (
//     <div className="w-screen h-screen flex overflow-hidden">
//       <ModalComponent
//         isOpen={showReportError}
//         onClose={() => setShowReportError(false)}
//         title="Report an Error"
//       >
//         <ReportModal
//           serial={currentQuestionIndex + 1}
//           questionId={currentQuestion?.question_id}
//           onClose={() => setShowReportError(false)}
//         />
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
//               className={`${
//                 index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"
//               } text-lg p-2 font-semibold rounded-md`}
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
//                 addViolation={addViolation}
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
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${
//                 currentMarkedStatus
//                   ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                   : "bg-[#B80003] hover:bg-red-900 text-white"
//               }`}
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
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${
//                   isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//                 style={{ width: "120px" }}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${
//                   isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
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

//         {currentSection.section_type === "coding" && (
//           <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//             <p className="text-[#203B72] font-semibold text-sm self-start">
//               Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//             </p>
//             <div className="flex gap-2 w-full">
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${
//                   isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${
//                   isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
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
//   );
// }

//-----------------------------------------------------------------------------------------------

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
// import {
//   MdOutlineScreenShare,
//   MdVideocamOff,
//   MdMicOff,
//   MdVisibilityOff,
//   MdContentCopy,
//   MdContentCut,
//   MdContentPaste,
//   MdFullscreenExit,
//   MdWarning,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";


// // ─── VIOLATION META MAP ───────────────────────────────────────────────────────
// const VIOLATION_META = {
//   window_blur: {
//     icon: TbWindowMinimize,
//     label: "Window Focus Lost",
//     description:
//       "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment.",
//     color: "#E65100",
//     bgColor: "#FFF3E0",
//     borderColor: "#FF6D00",
//   },
//   window_focus: null, // non-penalizing, no overlay
//   tab_switch: {
//     icon: MdOutlineScreenShare,
//     label: "Tab Switch Detected",
//     description:
//       "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited.",
//     color: "#B71C1C",
//     bgColor: "#FFEBEE",
//     borderColor: "#D32F2F",
//   },
//   tab_visible: null,
//   fullscreen_exit: {
//     icon: MdFullscreenExit,
//     label: "Fullscreen Exited",
//     description:
//       "You exited fullscreen mode. The assessment must be taken in fullscreen at all times. Clicking OK will restore fullscreen.",
//     color: "#4A148C",
//     bgColor: "#F3E5F5",
//     borderColor: "#7B1FA2",
//   },
//   fullscreen_enter: null,
//   copy: {
//     icon: MdContentCopy,
//     label: "Copy Attempt Detected",
//     description:
//       "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies.",
//     color: "#B71C1C",
//     bgColor: "#FFEBEE",
//     borderColor: "#D32F2F",
//   },
//   cut: {
//     icon: MdContentCut,
//     label: "Cut Attempt Detected",
//     description:
//       "You attempted to cut content from the exam. This action is not permitted during the assessment.",
//     color: "#B71C1C",
//     bgColor: "#FFEBEE",
//     borderColor: "#D32F2F",
//   },
//   paste: {
//     icon: MdContentPaste,
//     label: "Paste Attempt Detected",
//     description:
//       "You attempted to paste content into the exam. Pasting external content is strictly prohibited.",
//     color: "#E65100",
//     bgColor: "#FFF3E0",
//     borderColor: "#FF6D00",
//   },
//   camera_off: {
//     icon: MdVideocamOff,
//     label: "Camera Turned Off",
//     description:
//       "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment.",
//     color: "#1A237E",
//     bgColor: "#E8EAF6",
//     borderColor: "#3949AB",
//   },
//   camera_on: null,
//   mic_off: {
//     icon: MdMicOff,
//     label: "Microphone Turned Off",
//     description:
//       "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment.",
//     color: "#1A237E",
//     bgColor: "#E8EAF6",
//     borderColor: "#3949AB",
//   },
//   mic_on: null,
// };

// // ─── PENALIZING VIOLATION TYPES ───────────────────────────────────────────────
// const PENALIZING_TYPES = new Set([
//   "window_blur",
//   "tab_switch",
//   "fullscreen_exit",
//   "copy",
//   "cut",
//   "paste",
//   "camera_off",
//   "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5; // number of penalizing violations before warning about auto-submit


// // ─── VIOLATION WARNING OVERLAY ────────────────────────────────────────────────
// function ViolationOverlay({ violation, violationCount, onDismiss }) {
//   const meta = violation ? VIOLATION_META[violation.violation_type] : null;
//   if (!meta) return null;

//   const Icon = meta.icon;
//   const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
//   const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         inset: 0,
//         zIndex: 99999,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         backgroundColor: "rgba(0,0,0,0.82)",
//         backdropFilter: "blur(6px)",
//         WebkitBackdropFilter: "blur(6px)",
//         fontFamily: "'Segoe UI', system-ui, sans-serif",
//       }}
//     >
//       {/* Pulsing ring behind card */}
//       <div
//         style={{
//           position: "absolute",
//           width: "520px",
//           height: "520px",
//           borderRadius: "50%",
//           border: `2px solid ${meta.borderColor}`,
//           opacity: 0.18,
//           animation: "pulseRing 2s ease-out infinite",
//         }}
//       />
//       <div
//         style={{
//           position: "absolute",
//           width: "420px",
//           height: "420px",
//           borderRadius: "50%",
//           border: `2px solid ${meta.borderColor}`,
//           opacity: 0.12,
//           animation: "pulseRing 2s ease-out infinite 0.5s",
//         }}
//       />

//       {/* Main card */}
//       <div
//         style={{
//           position: "relative",
//           background: "#FFFFFF",
//           borderRadius: "20px",
//           padding: "0",
//           width: "min(92vw, 500px)",
//           boxShadow: `0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px ${meta.borderColor}40`,
//           overflow: "hidden",
//           animation: "slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
//         }}
//       >
//         {/* Top accent bar */}
//         <div
//           style={{
//             height: "6px",
//             background: `linear-gradient(90deg, ${meta.borderColor}, ${meta.color})`,
//           }}
//         />

//         {/* Header section */}
//         <div
//           style={{
//             background: meta.bgColor,
//             padding: "28px 28px 20px",
//             borderBottom: `1px solid ${meta.borderColor}25`,
//             display: "flex",
//             alignItems: "flex-start",
//             gap: "16px",
//           }}
//         >
//           {/* Icon badge */}
//           <div
//             style={{
//               width: "56px",
//               height: "56px",
//               borderRadius: "14px",
//               background: "#FFFFFF",
//               border: `2px solid ${meta.borderColor}`,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               flexShrink: 0,
//               boxShadow: `0 4px 12px ${meta.borderColor}30`,
//             }}
//           >
//             <Icon size={28} color={meta.color} />
//           </div>

//           <div style={{ flex: 1 }}>
//             {/* VIOLATION badge */}
//             <div
//               style={{
//                 display: "inline-flex",
//                 alignItems: "center",
//                 gap: "5px",
//                 background: meta.color,
//                 color: "#fff",
//                 fontSize: "10px",
//                 fontWeight: "700",
//                 letterSpacing: "1.5px",
//                 textTransform: "uppercase",
//                 padding: "3px 10px",
//                 borderRadius: "20px",
//                 marginBottom: "8px",
//               }}
//             >
//               <MdWarning size={11} />
//               Violation Detected
//             </div>

//             <h2
//               style={{
//                 margin: 0,
//                 fontSize: "19px",
//                 fontWeight: "700",
//                 color: meta.color,
//                 lineHeight: 1.3,
//               }}
//             >
//               {meta.label}
//             </h2>
//           </div>
//         </div>

//         {/* Body */}
//         <div style={{ padding: "20px 28px 0" }}>
//           <p
//             style={{
//               margin: "0 0 16px",
//               fontSize: "14px",
//               color: "#374151",
//               lineHeight: "1.65",
//             }}
//           >
//             {meta.description}
//           </p>

//           {/* Violation counter */}
//           <div
//             style={{
//               background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA",
//               border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`,
//               borderRadius: "10px",
//               padding: "12px 16px",
//               display: "flex",
//               alignItems: "center",
//               gap: "10px",
//               marginBottom: "8px",
//             }}
//           >
//             {/* Violation dots */}
//             <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", flex: 1 }}>
//               {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map(
//                 (_, i) => (
//                   <div
//                     key={i}
//                     style={{
//                       width: "10px",
//                       height: "10px",
//                       borderRadius: "50%",
//                       background:
//                         i < violationCount
//                           ? isAtLimit
//                             ? "#D32F2F"
//                             : isNearLimit
//                               ? "#F57C00"
//                               : "#203B72"
//                           : "#E5E7EB",
//                       flexShrink: 0,
//                       transition: "background 0.3s",
//                     }}
//                   />
//                 )
//               )}
//             </div>
//             <span
//               style={{
//                 fontSize: "12px",
//                 fontWeight: "700",
//                 color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280",
//                 whiteSpace: "nowrap",
//               }}
//             >
//               {violationCount} / {AUTO_SUBMIT_THRESHOLD}
//             </span>
//           </div>

//           {/* Warning message */}
//           <div
//             style={{
//               background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF",
//               borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`,
//               borderRadius: "0 8px 8px 0",
//               padding: "10px 14px",
//               marginBottom: "20px",
//               display: "flex",
//               alignItems: "flex-start",
//               gap: "8px",
//             }}
//           >
//             <MdWarning
//               size={16}
//               color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}
//               style={{ flexShrink: 0, marginTop: "1px" }}
//             />
//             <p
//               style={{
//                 margin: 0,
//                 fontSize: "12.5px",
//                 color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E",
//                 lineHeight: "1.55",
//                 fontWeight: isNearLimit || isAtLimit ? "600" : "400",
//               }}
//             >
//               {isAtLimit
//                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment. Ensure full compliance immediately.`
//                 : isNearLimit
//                   ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission of your assessment.`
//                   : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission of your assessment.`}
//             </p>
//           </div>
//         </div>

//         {/* Footer */}
//         <div
//           style={{
//             padding: "0 28px 24px",
//             display: "flex",
//             justifyContent: "flex-end",
//           }}
//         >
//           <button
//             onClick={onDismiss}
//             style={{
//               background: "linear-gradient(135deg, #203B72, #10A4DE)",
//               color: "#FFFFFF",
//               border: "none",
//               borderRadius: "10px",
//               padding: "12px 32px",
//               fontSize: "14px",
//               fontWeight: "700",
//               cursor: "pointer",
//               letterSpacing: "0.3px",
//               boxShadow: "0 4px 14px rgba(32, 59, 114, 0.4)",
//               transition: "opacity 0.2s, transform 0.15s",
//             }}
//             onMouseEnter={(e) => {
//               e.currentTarget.style.opacity = "0.9";
//               e.currentTarget.style.transform = "translateY(-1px)";
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.opacity = "1";
//               e.currentTarget.style.transform = "translateY(0)";
//             }}
//           >
//             OK, Resume Assessment
//           </button>
//         </div>
//       </div>

//       {/* Keyframe styles injected inline */}
//       <style>{`
//         @keyframes pulseRing {
//           0% { transform: scale(0.85); opacity: 0.2; }
//           70% { transform: scale(1.05); opacity: 0.05; }
//           100% { transform: scale(1.1); opacity: 0; }
//         }
//         @keyframes slideUp {
//           from { opacity: 0; transform: translateY(30px) scale(0.96); }
//           to   { opacity: 1; transform: translateY(0)   scale(1); }
//         }
//       `}</style>
//     </div>
//   );
// }
// // ─────────────────────────────────────────────────────────────────────────────


// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flatQuestions = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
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

//   const initialSectionAndTime = useMemo(
//     () => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime),
//     [sections, slotStartTime, slotEndTime]
//   );

//   const fsLossCountRef = useRef(0);
//   const fsLossStartRef = useRef(null);
//   const totalFsLossTimeRef = useRef(0);

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   // ─── VIOLATION OVERLAY STATE ────────────────────────────────────────────────
//   const [activeViolation, setActiveViolation] = useState(null);       // the violation object to display
//   const [penalizingCount, setPenalizingCount] = useState(0);          // running count of penalizing violations
//   const penalizingCountRef = useRef(0);
//   // ─────────────────────────────────────────────────────────────────────────────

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

//     // ── Show overlay only for penalizing violations that have a meta entry ────
//     if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
//       penalizingCountRef.current += 1;
//       setPenalizingCount(penalizingCountRef.current);
//       setActiveViolation(entry);
//     }
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   // Dismiss overlay handler — also re-enters fullscreen
//   const handleDismissViolation = () => {
//     setActiveViolation(null);
//     goFullscreen();
//   };

//   // Keep a stable ref to addViolation so the listener setup (which runs once)
//   // always calls the latest version without needing to be re-registered.
//   const addViolationRef = useRef(addViolation);
//   useEffect(() => {
//     addViolationRef.current = addViolation;
//   });

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => {
//         // toast.error("Violation detected.");
//         addViolationRef.current("window_blur");
//       },
//       onWindowFocus: () => {
//         addViolationRef.current("window_focus");
//       },
//       onVisibilityChange: (visibilityState) => {
//         if (visibilityState === "hidden") {
//           // toast.error("Violation detected.");
//           addViolationRef.current("tab_switch");
//         } else if (visibilityState === "visible") {
//           addViolationRef.current("tab_visible");
//         }
//       },
//       onFullscreenChange: (isFullscreen) => {
//         if (!isFullscreen) {
//           // toast.error("Violation detected.");
//           addViolationRef.current("fullscreen_exit");
//         } else {
//           addViolationRef.current("fullscreen_enter");
//         }
//       },
//       onCopy: (text) => {
//         // toast.error("Violation detected.");
//         addViolationRef.current("copy", text || null);
//       },
//       onCut: (text) => {
//         // toast.error("Violation detected.");
//         addViolationRef.current("cut", text || null);
//       },
//       onPaste: (text) => {
//         // toast.error("Violation detected.");
//         addViolationRef.current("paste", text || null);
//       },
//       onCameraOff: (info) => {
//         const msg = `Camera turned off at ${formatNow()}`;
//         toast.error("Violation detected: Camera turned off.");
//         addViolationRef.current("camera_off", info?.message || msg);
//       },
//       onCameraOn: (info) => {
//         const msg = `Camera turned back on at ${formatNow()}`;
//         toast.info("Camera turned back on.");
//         addViolationRef.current("camera_on", info?.message || msg);
//       },
//       onMicOff: (info) => {
//         const msg = `Microphone turned off at ${formatNow()}`;
//         toast.error("Violation detected: Microphone turned off.");
//         addViolationRef.current("mic_off", info?.message || msg);
//       },
//       onMicOn: (info) => {
//         const msg = `Microphone turned back on at ${formatNow()}`;
//         toast.info("Microphone turned back on.");
//         addViolationRef.current("mic_on", info?.message || msg);
//       },
//     });

//     listenerCleanupRef.current = cleanup;

//     return () => {
//       if (typeof cleanup === "function") cleanup();
//       listenerCleanupRef.current = null;
//     };
//   }, []);

//   const listenerCleanupRef = useRef(null);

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
//       const isVideo = track.kind === "video";

//       const onMute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${formatNow()}`;
//         if (listenerCleanupRef.current) {
//           if (isVideo) listenerCleanupRef.current.cameraOff?.({ message: msg });
//           else listenerCleanupRef.current.micOff?.({ message: msg });
//         } else {
//           const violationType = isVideo ? "camera_off" : "mic_off";
//           toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`);
//           addViolationRef.current(violationType, msg);
//         }
//       };

//       const onUnmute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${formatNow()}`;
//         if (listenerCleanupRef.current) {
//           if (isVideo) listenerCleanupRef.current.cameraOn?.({ message: msg });
//           else listenerCleanupRef.current.micOn?.({ message: msg });
//         } else {
//           const violationType = isVideo ? "camera_on" : "mic_on";
//           toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`);
//           addViolationRef.current(violationType, msg);
//         }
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
//     order = 0,
//   }) => {

//     // console.log("time spent received in handleSetAnswer is ", answer_given, timeSpent);
//     if (question_id === undefined || question_name === undefined || answer_given === undefined)
//     {
//         console.log("jkljkl");
//         return;
//     }

//     // console.log("njknjk")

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
//         parent_id,
//         order,
//       };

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
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         localStream = stream;

//         setCameraStream(stream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }

//         attachMediaTrackListeners(stream);
//       } catch (e) {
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
//           try { track.stop(); } catch (e) { console.warn("Error stopping localStream track", e); }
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
//             try { track.stop(); } catch (e) { console.warn("Error stopping video.srcObject track", e); }
//           });
//         }
//         video.srcObject = null;
//       }

//       if (cameraStream && cameraStream.getTracks) {
//         console.log("[turnOffCamera] stopping tracks from cameraStream state");
//         cameraStream.getTracks().forEach((track) => {
//           try { track.stop(); } catch (e) { console.warn("Error stopping cameraStream state track", e); }
//         });
//       }

//       setCameraStream(null);
//     } catch (err) {
//       console.error("Error turning off camera", err);
//     }
//   };

//   useEffect(() => {
//     const handlePopState = () => { turnOffCamera(); };
//     const handleBeforeUnload = () => { turnOffCamera(); };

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
//           if (q["question_id"] === questionId) {
//             return { ...q, marked: !q.marked };
//           }
//           return q;
//         }),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   };

//   const currentSectionType = sections[currentSectionIndex]?.section_type;

//   const currentQuestionId =
//     currentSectionType !== "psycometric"
//       ? sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id
//       : sections[currentSectionIndex]?.questions[currentQuestionIndex]?.id;

//   const currentMarkedStatus =
//     statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
//       (q) => q["question_id"] === currentQuestionId
//     )?.marked || false;
//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
//   const currentSection = sections[currentSectionIndex];

//   const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;

//   const handleAutoSubmit = () => {
//     console.log("pre calling submission auto");
//     handleNavigation("section", "auto");
//   };

//   return (
//     <div className="w-screen h-screen flex overflow-hidden">

//       {/* ── VIOLATION WARNING OVERLAY ─────────────────────────────────────── */}
//       {activeViolation && (
//         <ViolationOverlay
//           violation={activeViolation}
//           violationCount={penalizingCount}
//           onDismiss={handleDismissViolation}
//         />
//       )}
//       {/* ──────────────────────────────────────────────────────────────────── */}

//       <ModalComponent
//         isOpen={showReportError}
//         onClose={() => setShowReportError(false)}
//         title="Report an Error"
//       >
//         <ReportModal
//           serial={currentQuestionIndex + 1}
//           questionId={currentQuestion?.question_id}
//           onClose={() => setShowReportError(false)}
//         />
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
//               className={`${
//                 index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"
//               } text-lg p-2 font-semibold rounded-md`}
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
//                 addViolation={addViolation}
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
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${
//                 currentMarkedStatus
//                   ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                   : "bg-[#B80003] hover:bg-red-900 text-white"
//               }`}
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
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${
//                   isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//                 style={{ width: "120px" }}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${
//                   isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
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

//         {currentSection.section_type === "coding" && (
//           <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//             <p className="text-[#203B72] font-semibold text-sm self-start">
//               Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//             </p>
//             <div className="flex gap-2 w-full">
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${
//                   isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${
//                   isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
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
//   );
// }

//-------------------------------------------------------------------------------------

// import { useState, useEffect, useRef, useMemo, useContext } from "react";
// import CodingQuestion from "./CodingQuestion";
// import NonCodingQuestion from "./NonCodingQuestion";
// import PsycometricQuestion from "./PsycometricQuestion";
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
// import {
//   MdOutlineScreenShare,
//   MdVideocamOff,
//   MdMicOff,
//   MdVisibilityOff,
//   MdContentCopy,
//   MdContentCut,
//   MdContentPaste,
//   MdFullscreen,
//   MdFullscreenExit,
//   MdWarning,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";
// import { UNSAFE_NavigationContext, useNavigate } from "react-router-dom";


// // ─── VIOLATION META MAP ───────────────────────────────────────────────────────
// const VIOLATION_META = {
//   window_blur: {
//     icon: TbWindowMinimize,
//     label: "Window Focus Lost",
//     description:
//       "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment.",
//     color: "#E65100",
//     bgColor: "#FFF3E0",
//     borderColor: "#FF6D00",
//   },
//   window_focus: null, // non-penalizing, no overlay
//   tab_switch: {
//     icon: MdOutlineScreenShare,
//     label: "Tab Switch Detected",
//     description:
//       "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited.",
//     color: "#B71C1C",
//     bgColor: "#FFEBEE",
//     borderColor: "#D32F2F",
//   },
//   tab_visible: null,
//   fullscreen_exit: {
//     icon: MdFullscreenExit,
//     label: "Fullscreen Exited",
//     description:
//       "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar.",
//     color: "#4A148C",
//     bgColor: "#F3E5F5",
//     borderColor: "#7B1FA2",
//   },
//   fullscreen_enter: null,
//   copy: {
//     icon: MdContentCopy,
//     label: "Copy Attempt Detected",
//     description:
//       "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies.",
//     color: "#B71C1C",
//     bgColor: "#FFEBEE",
//     borderColor: "#D32F2F",
//   },
//   cut: {
//     icon: MdContentCut,
//     label: "Cut Attempt Detected",
//     description:
//       "You attempted to cut content from the exam. This action is not permitted during the assessment.",
//     color: "#B71C1C",
//     bgColor: "#FFEBEE",
//     borderColor: "#D32F2F",
//   },
//   paste: {
//     icon: MdContentPaste,
//     label: "Paste Attempt Detected",
//     description:
//       "You attempted to paste content into the exam. Pasting external content is strictly prohibited.",
//     color: "#E65100",
//     bgColor: "#FFF3E0",
//     borderColor: "#FF6D00",
//   },
//   camera_off: {
//     icon: MdVideocamOff,
//     label: "Camera Turned Off",
//     description:
//       "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment.",
//     color: "#1A237E",
//     bgColor: "#E8EAF6",
//     borderColor: "#3949AB",
//   },
//   camera_on: null,
//   mic_off: {
//     icon: MdMicOff,
//     label: "Microphone Turned Off",
//     description:
//       "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment.",
//     color: "#1A237E",
//     bgColor: "#E8EAF6",
//     borderColor: "#3949AB",
//   },
//   mic_on: null,
// };

// // ─── PENALIZING VIOLATION TYPES ───────────────────────────────────────────────
// const PENALIZING_TYPES = new Set([
//   "window_blur",
//   "tab_switch",
//   "fullscreen_exit",
//   "copy",
//   "cut",
//   "paste",
//   "camera_off",
//   "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5; // number of penalizing violations before warning about auto-submit


// // ─── VIOLATION WARNING OVERLAY ────────────────────────────────────────────────
// function ViolationOverlay({ violation, violationCount, onDismiss }) {
//   const meta = violation ? VIOLATION_META[violation.violation_type] : null;
//   if (!meta) return null;

//   const Icon = meta.icon;
//   const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
//   const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         inset: 0,
//         zIndex: 99999,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         backgroundColor: "rgba(0,0,0,0.82)",
//         backdropFilter: "blur(6px)",
//         WebkitBackdropFilter: "blur(6px)",
//         fontFamily: "'Segoe UI', system-ui, sans-serif",
//       }}
//     >
//       {/* Pulsing ring behind card */}
//       <div
//         style={{
//           position: "absolute",
//           width: "520px",
//           height: "520px",
//           borderRadius: "50%",
//           border: `2px solid ${meta.borderColor}`,
//           opacity: 0.18,
//           animation: "pulseRing 2s ease-out infinite",
//         }}
//       />
//       <div
//         style={{
//           position: "absolute",
//           width: "420px",
//           height: "420px",
//           borderRadius: "50%",
//           border: `2px solid ${meta.borderColor}`,
//           opacity: 0.12,
//           animation: "pulseRing 2s ease-out infinite 0.5s",
//         }}
//       />

//       {/* Main card */}
//       <div
//         style={{
//           position: "relative",
//           background: "#FFFFFF",
//           borderRadius: "20px",
//           padding: "0",
//           width: "min(92vw, 500px)",
//           boxShadow: `0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px ${meta.borderColor}40`,
//           overflow: "hidden",
//           animation: "slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
//         }}
//       >
//         {/* Top accent bar */}
//         <div
//           style={{
//             height: "6px",
//             background: `linear-gradient(90deg, ${meta.borderColor}, ${meta.color})`,
//           }}
//         />

//         {/* Header section */}
//         <div
//           style={{
//             background: meta.bgColor,
//             padding: "28px 28px 20px",
//             borderBottom: `1px solid ${meta.borderColor}25`,
//             display: "flex",
//             alignItems: "flex-start",
//             gap: "16px",
//           }}
//         >
//           {/* Icon badge */}
//           <div
//             style={{
//               width: "56px",
//               height: "56px",
//               borderRadius: "14px",
//               background: "#FFFFFF",
//               border: `2px solid ${meta.borderColor}`,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               flexShrink: 0,
//               boxShadow: `0 4px 12px ${meta.borderColor}30`,
//             }}
//           >
//             <Icon size={28} color={meta.color} />
//           </div>

//           <div style={{ flex: 1 }}>
//             {/* VIOLATION badge */}
//             <div
//               style={{
//                 display: "inline-flex",
//                 alignItems: "center",
//                 gap: "5px",
//                 background: meta.color,
//                 color: "#fff",
//                 fontSize: "10px",
//                 fontWeight: "700",
//                 letterSpacing: "1.5px",
//                 textTransform: "uppercase",
//                 padding: "3px 10px",
//                 borderRadius: "20px",
//                 marginBottom: "8px",
//               }}
//             >
//               <MdWarning size={11} />
//               Violation Detected
//             </div>

//             <h2
//               style={{
//                 margin: 0,
//                 fontSize: "19px",
//                 fontWeight: "700",
//                 color: meta.color,
//                 lineHeight: 1.3,
//               }}
//             >
//               {meta.label}
//             </h2>
//           </div>
//         </div>

//         {/* Body */}
//         <div style={{ padding: "20px 28px 0" }}>
//           <p
//             style={{
//               margin: "0 0 16px",
//               fontSize: "14px",
//               color: "#374151",
//               lineHeight: "1.65",
//             }}
//           >
//             {meta.description}
//           </p>

//           {/* Violation counter */}
//           <div
//             style={{
//               background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA",
//               border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`,
//               borderRadius: "10px",
//               padding: "12px 16px",
//               display: "flex",
//               alignItems: "center",
//               gap: "10px",
//               marginBottom: "8px",
//             }}
//           >
//             {/* Violation dots */}
//             <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", flex: 1 }}>
//               {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map(
//                 (_, i) => (
//                   <div
//                     key={i}
//                     style={{
//                       width: "10px",
//                       height: "10px",
//                       borderRadius: "50%",
//                       background:
//                         i < violationCount
//                           ? isAtLimit
//                             ? "#D32F2F"
//                             : isNearLimit
//                               ? "#F57C00"
//                               : "#203B72"
//                           : "#E5E7EB",
//                       flexShrink: 0,
//                       transition: "background 0.3s",
//                     }}
//                   />
//                 )
//               )}
//             </div>
//             <span
//               style={{
//                 fontSize: "12px",
//                 fontWeight: "700",
//                 color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280",
//                 whiteSpace: "nowrap",
//               }}
//             >
//               {violationCount} / {AUTO_SUBMIT_THRESHOLD}
//             </span>
//           </div>

//           {/* Warning message */}
//           <div
//             style={{
//               background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF",
//               borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`,
//               borderRadius: "0 8px 8px 0",
//               padding: "10px 14px",
//               marginBottom: "20px",
//               display: "flex",
//               alignItems: "flex-start",
//               gap: "8px",
//             }}
//           >
//             <MdWarning
//               size={16}
//               color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}
//               style={{ flexShrink: 0, marginTop: "1px" }}
//             />
//             <p
//               style={{
//                 margin: 0,
//                 fontSize: "12.5px",
//                 color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E",
//                 lineHeight: "1.55",
//                 fontWeight: isNearLimit || isAtLimit ? "600" : "400",
//               }}
//             >
//               {isAtLimit
//                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment. Ensure full compliance immediately.`
//                 : isNearLimit
//                   ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission of your assessment.`
//                   : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission of your assessment.`}
//             </p>
//           </div>
//         </div>

//         {/* Footer — button now just dismisses, no forced fullscreen */}
//         <div
//           style={{
//             padding: "0 28px 24px",
//             display: "flex",
//             justifyContent: "flex-end",
//           }}
//         >
//           <button
//             onClick={onDismiss}
//             style={{
//               background: "linear-gradient(135deg, #203B72, #10A4DE)",
//               color: "#FFFFFF",
//               border: "none",
//               borderRadius: "10px",
//               padding: "12px 32px",
//               fontSize: "14px",
//               fontWeight: "700",
//               cursor: "pointer",
//               letterSpacing: "0.3px",
//               boxShadow: "0 4px 14px rgba(32, 59, 114, 0.4)",
//               transition: "opacity 0.2s, transform 0.15s",
//             }}
//             onMouseEnter={(e) => {
//               e.currentTarget.style.opacity = "0.9";
//               e.currentTarget.style.transform = "translateY(-1px)";
//             }}
//             onMouseLeave={(e) => {
//               e.currentTarget.style.opacity = "1";
//               e.currentTarget.style.transform = "translateY(0)";
//             }}
//           >
//             OK, Resume Assessment
//           </button>
//         </div>
//       </div>

//       {/* Keyframe styles injected inline */}
//       <style>{`
//         @keyframes pulseRing {
//           0% { transform: scale(0.85); opacity: 0.2; }
//           70% { transform: scale(1.05); opacity: 0.05; }
//           100% { transform: scale(1.1); opacity: 0; }
//         }
//         @keyframes slideUp {
//           from { opacity: 0; transform: translateY(30px) scale(0.96); }
//           to   { opacity: 1; transform: translateY(0)   scale(1); }
//         }
//       `}</style>
//     </div>
//   );
// }
// // ─────────────────────────────────────────────────────────────────────────────


// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flatQuestions = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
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

//   const initialSectionAndTime = useMemo(
//     () => computeInitialSectionAndTime(sections, slotStartTime, slotEndTime),
//     [sections, slotStartTime, slotEndTime]
//   );

//   const fsLossCountRef = useRef(0);
//   const fsLossStartRef = useRef(null);
//   const totalFsLossTimeRef = useRef(0);

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   // ─── VIOLATION OVERLAY STATE ────────────────────────────────────────────────
//   const [activeViolation, setActiveViolation] = useState(null);
//   const [penalizingCount, setPenalizingCount] = useState(0);
//   const penalizingCountRef = useRef(0);
//   // ─────────────────────────────────────────────────────────────────────────────

//   // ─── FULLSCREEN STATE (for optional top-bar button) ──────────────────────────
//   const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
//   // ─────────────────────────────────────────────────────────────────────────────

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

//   // Track fullscreen state changes to show/hide the top-bar button
//   useEffect(() => {
//     const onFsChange = () => {
//       setIsFullscreen(!!document.fullscreenElement);
//     };
//     document.addEventListener("fullscreenchange", onFsChange);
//     document.addEventListener("webkitfullscreenchange", onFsChange);
//     document.addEventListener("msfullscreenchange", onFsChange);
//     return () => {
//       document.removeEventListener("fullscreenchange", onFsChange);
//       document.removeEventListener("webkitfullscreenchange", onFsChange);
//       document.removeEventListener("msfullscreenchange", onFsChange);
//     };
//   }, []);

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

//     // ── Show overlay only for penalizing violations that have a meta entry ────
//     if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
//       penalizingCountRef.current += 1;
//       setPenalizingCount(penalizingCountRef.current);
//       setActiveViolation(entry);
//     }
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   // ─── DISMISS OVERLAY — no forced fullscreen ──────────────────────────────────
//   const handleDismissViolation = () => {
//     setActiveViolation(null);
//     // Fullscreen is NOT forced here. The student can use the top-bar button if needed.
//   };
//   // ─────────────────────────────────────────────────────────────────────────────

//   const addViolationRef = useRef(addViolation);
//   useEffect(() => {
//     addViolationRef.current = addViolation;
//   });

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => {
//         addViolationRef.current("window_blur");
//       },
//       onWindowFocus: () => {
//         addViolationRef.current("window_focus");
//       },
//       onVisibilityChange: (visibilityState) => {
//         if (visibilityState === "hidden") {
//           addViolationRef.current("tab_switch");
//         } else if (visibilityState === "visible") {
//           addViolationRef.current("tab_visible");
//         }
//       },
//       onFullscreenChange: (isFullscreen) => {
//         if (!isFullscreen) {
//           addViolationRef.current("fullscreen_exit");
//         } else {
//           addViolationRef.current("fullscreen_enter");
//         }
//       },
//       onCopy: (text) => {
//         addViolationRef.current("copy", text || null);
//       },
//       onCut: (text) => {
//         addViolationRef.current("cut", text || null);
//       },
//       onPaste: (text) => {
//         addViolationRef.current("paste", text || null);
//       },
//       onCameraOff: (info) => {
//         const msg = `Camera turned off at ${formatNow()}`;
//         toast.error("Violation detected: Camera turned off.");
//         addViolationRef.current("camera_off", info?.message || msg);
//       },
//       onCameraOn: (info) => {
//         const msg = `Camera turned back on at ${formatNow()}`;
//         toast.info("Camera turned back on.");
//         addViolationRef.current("camera_on", info?.message || msg);
//       },
//       onMicOff: (info) => {
//         const msg = `Microphone turned off at ${formatNow()}`;
//         toast.error("Violation detected: Microphone turned off.");
//         addViolationRef.current("mic_off", info?.message || msg);
//       },
//       onMicOn: (info) => {
//         const msg = `Microphone turned back on at ${formatNow()}`;
//         toast.info("Microphone turned back on.");
//         addViolationRef.current("mic_on", info?.message || msg);
//       },
//     });

//     listenerCleanupRef.current = cleanup;

//     return () => {
//       if (typeof cleanup === "function") cleanup();
//       listenerCleanupRef.current = null;
//     };
//   }, []);

//   const listenerCleanupRef = useRef(null);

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
//       const isVideo = track.kind === "video";

//       const onMute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${formatNow()}`;
//         if (listenerCleanupRef.current) {
//           if (isVideo) listenerCleanupRef.current.cameraOff?.({ message: msg });
//           else listenerCleanupRef.current.micOff?.({ message: msg });
//         } else {
//           const violationType = isVideo ? "camera_off" : "mic_off";
//           toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`);
//           addViolationRef.current(violationType, msg);
//         }
//       };

//       const onUnmute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${formatNow()}`;
//         if (listenerCleanupRef.current) {
//           if (isVideo) listenerCleanupRef.current.cameraOn?.({ message: msg });
//           else listenerCleanupRef.current.micOn?.({ message: msg });
//         } else {
//           const violationType = isVideo ? "camera_on" : "mic_on";
//           toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`);
//           addViolationRef.current(violationType, msg);
//         }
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
//     order = 0,
//   }) => {
//     if (question_id === undefined || question_name === undefined || answer_given === undefined)
//     {
//         console.log("jkljkl");
//         return;
//     }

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
//         parent_id,
//         order,
//       };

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
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         localStream = stream;

//         setCameraStream(stream);
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }

//         attachMediaTrackListeners(stream);
//       } catch (e) {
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
//           try { track.stop(); } catch (e) { console.warn("Error stopping localStream track", e); }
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
//             try { track.stop(); } catch (e) { console.warn("Error stopping video.srcObject track", e); }
//           });
//         }
//         video.srcObject = null;
//       }

//       if (cameraStream && cameraStream.getTracks) {
//         console.log("[turnOffCamera] stopping tracks from cameraStream state");
//         cameraStream.getTracks().forEach((track) => {
//           try { track.stop(); } catch (e) { console.warn("Error stopping cameraStream state track", e); }
//         });
//       }

//       setCameraStream(null);
//     } catch (err) {
//       console.error("Error turning off camera", err);
//     }
//   };

//   useEffect(() => {
//     const handlePopState = () => { turnOffCamera(); };
//     // const handleBeforeUnload = () => { turnOffCamera(); };

//     window.addEventListener("popstate", handlePopState);
//     // window.addEventListener("beforeunload", handleBeforeUnload);

//     return () => {
//       window.removeEventListener("popstate", handlePopState);
//       // window.removeEventListener("beforeunload", handleBeforeUnload);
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
//           if (q["question_id"] === questionId) {
//             return { ...q, marked: !q.marked };
//           }
//           return q;
//         }),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   };

//   const currentSectionType = sections[currentSectionIndex]?.section_type;

//   const currentQuestionId =
//     currentSectionType !== "psycometric"
//       ? sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id
//       : sections[currentSectionIndex]?.questions[currentQuestionIndex]?.id;

//   const currentMarkedStatus =
//     statusWiseQuestions?.[currentSectionIndex]?.questions?.find(
//       (q) => q["question_id"] === currentQuestionId
//     )?.marked || false;
//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
//   const currentSection = sections[currentSectionIndex];

//   const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;

//   const handleAutoSubmit = () => {
//     console.log("pre calling submission auto");
//     handleNavigation("section", "auto");
//   };

//   return (
//     <div className="w-screen h-screen flex overflow-hidden">

//       {/* ── VIOLATION WARNING OVERLAY ─────────────────────────────────────── */}
//       {activeViolation && (
//         <ViolationOverlay
//           violation={activeViolation}
//           violationCount={penalizingCount}
//           onDismiss={handleDismissViolation}
//         />
//       )}
//       {/* ──────────────────────────────────────────────────────────────────── */}

//       <ModalComponent
//         isOpen={showReportError}
//         onClose={() => setShowReportError(false)}
//         title="Report an Error"
//       >
//         <ReportModal
//           serial={currentQuestionIndex + 1}
//           questionId={currentQuestion?.question_id}
//           onClose={() => setShowReportError(false)}
//         />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions}
//         handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []}
//         sectionType={currentSection?.section_type}
//       />

//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

//         {/* ── TOP BAR: section tabs + optional fullscreen button ─────────── */}
//         <div className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden">
//           {/* Scrollable section tabs row */}
//           <div className="flex gap-2 overflow-x-auto flex-1 min-w-0 scrollbar-hide"
//             style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
//           >
//             {sections.map((section, index) => (
//               <div
//                 key={index}
//                 title={section.section_name}
//                 className={`
//                   flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm
//                   whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200
//                   ${index === currentSectionIndex
//                     ? "bg-[#203B72] text-white shadow-sm"
//                     : "bg-white text-gray-700 border border-gray-300"
//                   }
//                 `}
//                 style={{ cursor: "default" }}
//               >
//                 {section.section_name}
//               </div>
//             ))}
//           </div>

//           {/* Fullscreen toggle button — only visible when NOT in fullscreen */}
//           {!isFullscreen && (
//             <button
//               onClick={goFullscreen}
//               title="Enter Fullscreen"
//               className="flex-shrink-0 flex items-center gap-1.5 bg-[#203B72] hover:bg-blue-950 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
//               style={{ boxShadow: "0 2px 8px rgba(32,59,114,0.25)" }}
//             >
//               <MdFullscreen size={16} />
//               Fullscreen
//             </button>
//           )}
//         </div>
//         {/* ────────────────────────────────────────────────────────────────── */}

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
//                 addViolation={addViolation}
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
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${
//                 currentMarkedStatus
//                   ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                   : "bg-[#B80003] hover:bg-red-900 text-white"
//               }`}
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
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${
//                   isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//                 style={{ width: "120px" }}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${
//                   isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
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

//         {currentSection.section_type === "coding" && (
//           <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//             <p className="text-[#203B72] font-semibold text-sm self-start">
//               Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//             </p>
//             <div className="flex gap-2 w-full">
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${
//                   isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>

//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${
//                   isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                 }`}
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
//   );
// }
//----------------------------------------------------------------------