// import {
//     useState,
//     useEffect,
//     useRef,
//     useMemo,
//     useCallback,
// } from "react";
// import CodingQuestionV4 from "./CodingQuestionV4";
// import NonCodingQuestionV4 from "./NonCodingQuestionV4";
// import PsycometricQuestionV4 from "./PsychometricQuestionV4";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import {
//     upsertExamTime,
//     createAnswerEvent,
//     storeViolations,
//     sendExamHeartbeat,
// } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndexV4";
// import Timer from "./TimerV4";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "../assessments-new/QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "../assessments-new/ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
// import {
//     MdOutlineScreenShare,
//     MdVideocamOff,
//     MdMicOff,
//     MdContentCopy,
//     MdContentCut,
//     MdContentPaste,
//     MdFullscreen,
//     MdFullscreenExit,
//     MdWarning,
//     MdBlock,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";

// const VIOLATION_META = {
//     window_blur: {
//         icon: TbWindowMinimize,
//         label: "Window Focus Lost",
//         color: "#E65100",
//         bgColor: "#FFF3E0",
//         borderColor: "#FF6D00",
//         description:
//             "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment.",
//     },
//     window_focus: null,
//     tab_switch: {
//         icon: MdOutlineScreenShare,
//         label: "Tab Switch Detected",
//         color: "#B71C1C",
//         bgColor: "#FFEBEE",
//         borderColor: "#D32F2F",
//         description:
//             "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited.",
//     },
//     tab_visible: null,
//     fullscreen_exit: {
//         icon: MdFullscreenExit,
//         label: "Fullscreen Exited",
//         color: "#4A148C",
//         bgColor: "#F3E5F5",
//         borderColor: "#7B1FA2",
//         description:
//             "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar.",
//     },
//     fullscreen_enter: null,
//     copy: {
//         icon: MdContentCopy,
//         label: "Copy Attempt Detected",
//         color: "#B71C1C",
//         bgColor: "#FFEBEE",
//         borderColor: "#D32F2F",
//         description:
//             "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies.",
//     },
//     cut: {
//         icon: MdContentCut,
//         label: "Cut Attempt Detected",
//         color: "#B71C1C",
//         bgColor: "#FFEBEE",
//         borderColor: "#D32F2F",
//         description:
//             "You attempted to cut content from the exam. This action is not permitted during the assessment.",
//     },
//     paste: {
//         icon: MdContentPaste,
//         label: "Paste Attempt Detected",
//         color: "#E65100",
//         bgColor: "#FFF3E0",
//         borderColor: "#FF6D00",
//         description:
//             "You attempted to paste content into the exam. Pasting external content is strictly prohibited.",
//     },
//     camera_off: {
//         icon: MdVideocamOff,
//         label: "Camera Turned Off",
//         color: "#1A237E",
//         bgColor: "#E8EAF6",
//         borderColor: "#3949AB",
//         description:
//             "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment.",
//     },
//     camera_on: null,
//     mic_off: {
//         icon: MdMicOff,
//         label: "Microphone Turned Off",
//         color: "#1A237E",
//         bgColor: "#E8EAF6",
//         borderColor: "#3949AB",
//         description:
//             "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment.",
//     },
//     mic_on: null,
// };

// const PENALIZING_TYPES = new Set([
//     "window_blur",
//     "tab_switch",
//     "fullscreen_exit",
//     "copy",
//     "cut",
//     "paste",
//     "camera_off",
//     "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5;

// const EXAM_TYPE_MAP = {
//     "non-coding": "aptitude",
//     psycometric: "psychometric",
//     coding: "coding",
// };

// const HEARTBEAT_INTERVAL_MS = 5000;
// const MARKED_EVENT_TYPE = "marked";

// // ==================================================
// // PROCTOR SESSION ID VALIDITY CHECK
// //
// // Some upstream callers pass the literal string "NULL"
// // (instead of a real null/undefined) when there is no
// // active proctor session. This helper treats that case
// // the same as null/undefined/empty so proctored-exam
// // checks behave correctly regardless of which "empty"
// // representation was passed in.
// // ==================================================
// function isProctorSessionActive(proctorSessionId) {
//     if (
//         proctorSessionId === null ||
//         proctorSessionId === undefined ||
//         (
//             typeof proctorSessionId === "string" &&
//             proctorSessionId.trim() === ""
//         )
//     ) {
//         return null;
//     }

//     if (
//         typeof proctorSessionId === "string" &&
//         proctorSessionId.trim().toUpperCase() === "NULL"
//     ) {
//         return false;
//     }

//     return true;
// }

// function normalizeStudentAnswers(studentAnswers) {
//     if (!studentAnswers) return [];

//     if (Array.isArray(studentAnswers)) {
//         return studentAnswers;
//     }

//     if (Array.isArray(studentAnswers.answers)) {
//         return studentAnswers.answers;
//     }

//     if (Array.isArray(studentAnswers.data)) {
//         return studentAnswers.data;
//     }

//     if (Array.isArray(studentAnswers.data?.answers)) {
//         return studentAnswers.data.answers;
//     }

//     return [];
// }

// function extractMarkedQuestionIds(studentAnswers) {
//     const markedIds = new Set();

//     if (!studentAnswers) {
//         return markedIds;
//     }

//     const collectFromArray = (arr) => {
//         if (!Array.isArray(arr)) {
//             return;
//         }

//         arr.forEach((entry) => {
//             if (entry === null || entry === undefined) {
//                 return;
//             }

//             if (
//                 typeof entry === "number" ||
//                 typeof entry === "string"
//             ) {
//                 markedIds.add(entry);
//                 return;
//             }

//             if (typeof entry === "object") {
//                 const id =
//                     entry.question_id ??
//                     entry.questionId ??
//                     entry.id;

//                 if (id !== undefined && id !== null) {
//                     markedIds.add(id);
//                 }
//             }
//         });
//     };

//     collectFromArray(studentAnswers.marked_questions);
//     collectFromArray(studentAnswers.markedQuestions);
//     collectFromArray(studentAnswers.data?.marked_questions);
//     collectFromArray(studentAnswers.data?.markedQuestions);

//     const sections = normalizeStudentAnswers(studentAnswers);

//     sections.forEach((section) => {
//         if (!section) {
//             return;
//         }

//         collectFromArray(section.marked_questions);
//         collectFromArray(section.markedQuestions);

//         if (Array.isArray(section.answers)) {
//             section.answers.forEach((answer) => {
//                 if (
//                     answer &&
//                     (
//                         answer.marked === true ||
//                         answer.is_marked === true
//                     )
//                 ) {
//                     const id =
//                         answer.question_id ??
//                         answer.questionId;

//                     if (id !== undefined && id !== null) {
//                         markedIds.add(id);
//                     }
//                 }
//             });
//         }
//     });

//     return markedIds;
// }

// function hasUsefulAnswer(answer) {
//     const value = answer?.answer_given;

//     if (Array.isArray(value)) {
//         return value.length > 0;
//     }

//     if (typeof value === "string") {
//         return value.trim() !== "";
//     }

//     return value !== null && value !== undefined;
// }

// function getSectionKey(section) {
//     return `${section?.section_name ?? ""}__${section?.section_type ?? ""}`;
// }

// function getSavedTimeSpentSeconds(savedTimeSpent) {
//     if (
//         savedTimeSpent === null ||
//         savedTimeSpent === undefined
//     ) {
//         return null;
//     }

//     if (
//         typeof savedTimeSpent === "number" ||
//         typeof savedTimeSpent === "string"
//     ) {
//         const numericValue = Number(savedTimeSpent);

//         return Number.isFinite(numericValue) && numericValue >= 0
//             ? numericValue
//             : null;
//     }

//     if (typeof savedTimeSpent !== "object") {
//         return null;
//     }

//     const secondCandidates = [
//         savedTimeSpent.seconds,
//         savedTimeSpent.totalSeconds,
//         savedTimeSpent.total_seconds,
//         savedTimeSpent.timeSpent,
//         savedTimeSpent.time_spent,
//         savedTimeSpent.timeSpentSeconds,
//         savedTimeSpent.time_spent_seconds,
//     ];

//     for (const value of secondCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue;
//         }
//     }

//     const minuteCandidates = [
//         savedTimeSpent.minutes,
//         savedTimeSpent.totalMinutes,
//         savedTimeSpent.total_minutes,
//     ];

//     for (const value of minuteCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue * 60;
//         }
//     }

//     return null;
// }

// function getSavedSectionTimeSpentSeconds(savedSection) {
//     if (
//         !savedSection ||
//         typeof savedSection !== "object"
//     ) {
//         return null;
//     }

//     const secondCandidates = [
//         savedSection.timeSpent,
//         savedSection.time_spent,
//         savedSection.timeSpentSeconds,
//         savedSection.time_spent_seconds,
//     ];

//     for (const value of secondCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue;
//         }
//     }

//     const minuteCandidates = [
//         savedSection.timeSpentMinutes,
//         savedSection.time_spent_minutes,
//     ];

//     for (const value of minuteCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue * 60;
//         }
//     }

//     return null;
// }

// function deriveResumePositionFromTotalTime(
//     totalElapsedSeconds,
//     sections
// ) {
//     if (
//         !Array.isArray(sections) ||
//         sections.length === 0
//     ) {
//         return {
//             sectionIndex: 0,
//             elapsedInSection: 0,
//         };
//     }

//     const safeTotalElapsed = Math.max(
//         0,
//         Number(totalElapsedSeconds) || 0
//     );

//     let remainingElapsed = safeTotalElapsed;

//     for (let i = 0; i < sections.length; i++) {
//         const fullSecs = Math.max(
//             0,
//             Number(sections[i]?.duration ?? 0) * 60
//         );

//         if (i === sections.length - 1) {
//             return {
//                 sectionIndex: i,
//                 elapsedInSection: Math.min(
//                     fullSecs,
//                     remainingElapsed
//                 ),
//             };
//         }

//         if (remainingElapsed < fullSecs) {
//             return {
//                 sectionIndex: i,
//                 elapsedInSection: remainingElapsed,
//             };
//         }

//         remainingElapsed -= fullSecs;
//     }

//     return {
//         sectionIndex: sections.length - 1,
//         elapsedInSection: Math.max(
//             0,
//             Number(
//                 sections[sections.length - 1]?.duration ?? 0
//             ) * 60
//         ),
//     };
// }

// function computeResumeState(
//     studentAnswers,
//     sections,
//     savedTimeSpent = null,
//     additionalResumeTimeSpentSeconds = 0
// ) {
//     const savedSections =
//         normalizeStudentAnswers(studentAnswers);

//     if (
//         !Array.isArray(sections) ||
//         sections.length === 0
//     ) {
//         return {
//             initialAnswerState: [],
//             resumeSectionIndex: 0,
//             remainingTimePerSection: {},
//         };
//     }

//     const savedSectionMap = {};
//     const savedSectionNameMap = {};

//     for (const saved of savedSections) {
//         if (!saved) {
//             continue;
//         }

//         savedSectionMap[getSectionKey(saved)] = saved;

//         if (saved.section_name) {
//             savedSectionNameMap[saved.section_name] = saved;
//         }
//     }

//     const getSavedForSection = (section) => {
//         return (
//             savedSectionMap[getSectionKey(section)] ||
//             savedSectionNameMap[section?.section_name] ||
//             null
//         );
//     };

//     const initialAnswerState = [];

//     for (const section of sections) {
//         const saved = getSavedForSection(section);

//         if (
//             !saved ||
//             !Array.isArray(saved.answers) ||
//             saved.answers.length === 0
//         ) {
//             continue;
//         }

//         const answers = saved.answers
//             .filter(hasUsefulAnswer)
//             .map((answer) => ({
//                 question_id: answer.question_id,
//                 question_name:
//                     answer.question_name ?? null,
//                 answer_given:
//                     answer.answer_given,
//                 language:
//                     answer.language ?? null,
//                 parent_id:
//                     answer.parent_id ?? null,
//                 order:
//                     answer.order ?? 0,
//             }));

//         if (answers.length === 0) {
//             continue;
//         }

//         initialAnswerState.push({
//             section_name:
//                 section.section_name,
//             section_type:
//                 section.section_type,
//             uuid:
//                 section.uuid ??
//                 saved.uuid ??
//                 null,
//             answers,
//         });
//     }

//     let latestSavedSectionIndex = -1;

//     for (let i = 0; i < sections.length; i++) {
//         if (getSavedForSection(sections[i])) {
//             latestSavedSectionIndex = i;
//         }
//     }

//     const totalElapsedSeconds =
//         getSavedTimeSpentSeconds(savedTimeSpent);

//     const additionalElapsedSeconds =
//         Math.max(
//             0,
//             Number(additionalResumeTimeSpentSeconds) || 0
//         );

//     const effectiveTotalElapsedSeconds =
//         totalElapsedSeconds !== null
//             ? Math.max(
//                 0,
//                 totalElapsedSeconds +
//                 additionalElapsedSeconds
//             )
//             : null;

//     const hasTotalElapsedTime =
//         effectiveTotalElapsedSeconds !== null &&
//         effectiveTotalElapsedSeconds > 0;

//     let resumeSectionIndex =
//         latestSavedSectionIndex >= 0
//             ? latestSavedSectionIndex
//             : 0;

//     let derivedElapsedInSection = null;

//     if (
//         latestSavedSectionIndex < 0 &&
//         hasTotalElapsedTime
//     ) {
//         const derivedPosition =
//             deriveResumePositionFromTotalTime(
//                 effectiveTotalElapsedSeconds,
//                 sections
//             );

//         resumeSectionIndex =
//             derivedPosition.sectionIndex;

//         derivedElapsedInSection =
//             derivedPosition.elapsedInSection;
//     }

//     const remainingTimePerSection = {};

//     for (let i = 0; i < sections.length; i++) {
//         const fullSecs = Math.max(
//             0,
//             Number(sections[i]?.duration ?? 0) * 60
//         );

//         if (i < resumeSectionIndex) {
//             remainingTimePerSection[i] = 0;
//             continue;
//         }

//         if (i > resumeSectionIndex) {
//             remainingTimePerSection[i] = fullSecs;
//             continue;
//         }

//         const saved =
//             getSavedForSection(sections[i]);

//         const savedSectionElapsed =
//             getSavedSectionTimeSpentSeconds(saved);

//         if (savedSectionElapsed !== null) {
//             const effectiveSavedSectionElapsed =
//                 Math.max(
//                     0,
//                     savedSectionElapsed +
//                     additionalElapsedSeconds
//                 );

//             remainingTimePerSection[i] =
//                 Math.max(
//                     0,
//                     fullSecs -
//                     effectiveSavedSectionElapsed
//                 );

//             continue;
//         }

//         if (derivedElapsedInSection !== null) {
//             remainingTimePerSection[i] =
//                 Math.max(
//                     0,
//                     fullSecs -
//                     derivedElapsedInSection
//                 );

//             continue;
//         }

//         if (hasTotalElapsedTime) {
//             const fullSecondsBeforeCurrentSection =
//                 sections
//                     .slice(0, i)
//                     .reduce(
//                         (sum, section) =>
//                             sum +
//                             Math.max(
//                                 0,
//                                 Number(
//                                     section?.duration ?? 0
//                                 ) * 60
//                             ),
//                         0
//                     );

//             if (
//                 effectiveTotalElapsedSeconds >=
//                 fullSecondsBeforeCurrentSection
//             ) {
//                 const fallbackElapsedInCurrentSection =
//                     Math.min(
//                         fullSecs,
//                         Math.max(
//                             0,
//                             effectiveTotalElapsedSeconds -
//                             fullSecondsBeforeCurrentSection
//                         )
//                     );

//                 remainingTimePerSection[i] =
//                     Math.max(
//                         0,
//                         fullSecs -
//                         fallbackElapsedInCurrentSection
//                     );

//                 continue;
//             }
//         }

//         remainingTimePerSection[i] = fullSecs;
//     }

//     return {
//         initialAnswerState,
//         resumeSectionIndex,
//         remainingTimePerSection,
//     };
// }

// function resolveQuestionId(sectionType, question) {
//     if (!question) {
//         return null;
//     }

//     return (
//         sectionType === "coding" ||
//         sectionType === "psycometric"
//     )
//         ? question.id ?? null
//         : question.question_id ?? null;
// }

// function flattenNonCodingQuestions(sections) {
//     return sections.map((section) => {
//         if (
//             !section.questions ||
//             section.section_type !== "non-coding"
//         ) {
//             return section;
//         }

//         const flat = [];

//         for (const question of section.questions) {
//             if (
//                 (
//                     question.type === "grouped" ||
//                     Array.isArray(question.sub_questions)
//                 ) &&
//                 Array.isArray(question.sub_questions)
//             ) {
//                 question.sub_questions.forEach(
//                     (child) =>
//                         flat.push({
//                             question_text:
//                                 child.question_text,
//                             question_id:
//                                 child.question_id,
//                             type:
//                                 child.type || "MCQ",
//                             answers:
//                                 child.answers,
//                             order:
//                                 child.order,
//                             parent_question_text:
//                                 question.question_text,
//                             parent_id:
//                                 question.question_id,
//                         })
//                 );
//             } else {
//                 flat.push({
//                     ...question,
//                     parent_question_text: null,
//                     parent_id: 0,
//                 });
//             }
//         }

//         return {
//             ...section,
//             questions: flat,
//         };
//     });
// }

// function makeTimestamp() {
//     return new Date().toLocaleString("en-IN", {
//         year: "numeric",
//         month: "short",
//         day: "2-digit",
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//         hour12: false,
//     });
// }

// function goFullscreen() {
//     const element = document.documentElement;

//     if (element.requestFullscreen) {
//         element.requestFullscreen();
//     } else if (element.webkitRequestFullscreen) {
//         element.webkitRequestFullscreen();
//     } else if (element.msRequestFullscreen) {
//         element.msRequestFullscreen();
//     }
// }

// function exitFullscreen() {
//     try {
//         if (!document.fullscreenElement) {
//             return;
//         }

//         const promise =
//             document.exitFullscreen?.() ||
//             document.webkitExitFullscreen?.() ||
//             document.msExitFullscreen?.();

//         if (
//             promise &&
//             typeof promise.catch === "function"
//         ) {
//             promise.catch((err) =>
//                 console.warn("[exitFullscreen]", err)
//             );
//         }
//     } catch (err) {
//         console.warn(
//             "[exitFullscreen] error:",
//             err
//         );
//     }
// }

// function Watermark() {
//     const userData = (() => {
//         try {
//             return (
//                 JSON.parse(
//                     localStorage.getItem("userData")
//                 ) || {}
//             );
//         } catch {
//             return {};
//         }
//     })();

//     const name =
//         [
//             userData.first_name,
//             userData.last_name,
//         ]
//             .filter(Boolean)
//             .join(" ") || "Student";

//     const email = userData.email || "";

//     const text = email
//         ? `${name} · ${email}`
//         : name;

//     return (
//         <div
//             aria-hidden="true"
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 pointerEvents: "none",
//                 zIndex: 9998,
//                 overflow: "hidden",
//             }}
//         >
//             {Array.from({ length: 8 }).map((_, row) =>
//                 Array.from({ length: 5 }).map((_, col) => (
//                     <div
//                         key={`${row}-${col}`}
//                         style={{
//                             position: "absolute",
//                             top: `${row * 14 +
//                                 (col % 2 === 0 ? 0 : 7)
//                                 }%`,
//                             left: `${col * 22}%`,
//                             transform: "rotate(-25deg)",
//                             fontSize: "15px",
//                             fontWeight: 500,
//                             color: "rgba(0,0,0,0.07)",
//                             whiteSpace: "nowrap",
//                             userSelect: "none",
//                             lineHeight: 1.4,
//                             letterSpacing: "0.02em",
//                         }}
//                     >
//                         {text}
//                     </div>
//                 ))
//             )}
//         </div>
//     );
// }

// function BackNavigationBlockedOverlay({
//     onResume,
// }) {
//     return (
//         <div
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 zIndex: 99998,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor:
//                     "rgba(0,0,0,0.72)",
//                 backdropFilter: "blur(4px)",
//                 WebkitBackdropFilter: "blur(4px)",
//                 fontFamily:
//                     "'Segoe UI',system-ui,sans-serif",
//             }}
//         >
//             <div
//                 style={{
//                     position: "relative",
//                     background: "#FFF",
//                     borderRadius: 18,
//                     width: "min(92vw,440px)",
//                     boxShadow:
//                         "0 28px 70px rgba(0,0,0,0.45), 0 0 0 1px #20334040",
//                     overflow: "hidden",
//                     animation:
//                         "backBlockSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",
//                 }}
//             >
//                 <div
//                     style={{
//                         height: 6,
//                         background:
//                             "linear-gradient(90deg,#203B72,#10A4DE)",
//                     }}
//                 />

//                 <div
//                     style={{
//                         padding: "26px 26px 20px",
//                         display: "flex",
//                         flexDirection: "column",
//                         alignItems: "center",
//                         textAlign: "center",
//                     }}
//                 >
//                     <div
//                         style={{
//                             width: 56,
//                             height: 56,
//                             borderRadius: "50%",
//                             background: "#EAF1FB",
//                             border:
//                                 "2px solid #203B72",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             marginBottom: 14,
//                         }}
//                     >
//                         <MdBlock
//                             size={28}
//                             color="#203B72"
//                         />
//                     </div>

//                     <h2
//                         style={{
//                             margin: 0,
//                             fontSize: 18,
//                             fontWeight: 700,
//                             color: "#203B72",
//                             lineHeight: 1.35,
//                         }}
//                     >
//                         Navigation Disabled During Exam
//                     </h2>

//                     <p
//                         style={{
//                             margin: "10px 0 0",
//                             fontSize: 13.5,
//                             color: "#4B5563",
//                             lineHeight: 1.6,
//                         }}
//                     >
//                         You cannot go back to a previous page while the
//                         assessment is in progress, whether by using the
//                         browser's back button, a mouse back button, or a
//                         trackpad back gesture. Please continue with your
//                         exam.
//                     </p>
//                 </div>

//                 <div
//                     style={{
//                         padding: "0 26px 26px",
//                         display: "flex",
//                         justifyContent: "center",
//                     }}
//                 >
//                     <button
//                         onClick={onResume}
//                         autoFocus
//                         style={{
//                             background:
//                                 "linear-gradient(135deg,#203B72,#10A4DE)",
//                             color: "#fff",
//                             border: "none",
//                             borderRadius: 10,
//                             padding: "12px 40px",
//                             fontSize: 14,
//                             fontWeight: 700,
//                             cursor: "pointer",
//                             letterSpacing: "0.3px",
//                             boxShadow:
//                                 "0 4px 14px rgba(32,59,114,0.4)",
//                             transition:
//                                 "opacity 0.2s,transform 0.15s",
//                         }}
//                         onMouseEnter={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "0.9";
//                             e.currentTarget.style.transform =
//                                 "translateY(-1px)";
//                         }}
//                         onMouseLeave={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "1";
//                             e.currentTarget.style.transform =
//                                 "translateY(0)";
//                         }}
//                     >
//                         Resume Exam
//                     </button>
//                 </div>
//             </div>

//             <style>
//                 {`@keyframes backBlockSlideUp{from{opacity:0;transform:translateY(24px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}`}
//             </style>
//         </div>
//     );
// }

// function ViolationOverlay({
//     violation,
//     violationCount,
//     onDismiss,
// }) {
//     const meta = violation
//         ? VIOLATION_META[violation.violation_type]
//         : null;

//     if (!meta) {
//         return null;
//     }

//     const Icon = meta.icon;

//     const isNearLimit =
//         violationCount >=
//         AUTO_SUBMIT_THRESHOLD - 1;

//     const isAtLimit =
//         violationCount >=
//         AUTO_SUBMIT_THRESHOLD;

//     return (
//         <div
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 zIndex: 99999,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor:
//                     "rgba(0,0,0,0.82)",
//                 backdropFilter: "blur(6px)",
//                 WebkitBackdropFilter: "blur(6px)",
//                 fontFamily:
//                     "'Segoe UI',system-ui,sans-serif",
//             }}
//         >
//             {[520, 420].map((size, i) => (
//                 <div
//                     key={size}
//                     style={{
//                         position: "absolute",
//                         width: size,
//                         height: size,
//                         borderRadius: "50%",
//                         border: `2px solid ${meta.borderColor}`,
//                         opacity:
//                             i === 0 ? 0.18 : 0.12,
//                         animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"
//                             }`,
//                     }}
//                 />
//             ))}

//             <div
//                 style={{
//                     position: "relative",
//                     background: "#FFF",
//                     borderRadius: 20,
//                     width: "min(92vw,500px)",
//                     boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`,
//                     overflow: "hidden",
//                     animation:
//                         "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)",
//                 }}
//             >
//                 <div
//                     style={{
//                         height: 6,
//                         background: `linear-gradient(90deg,${meta.borderColor},${meta.color})`,
//                     }}
//                 />

//                 <div
//                     style={{
//                         background: meta.bgColor,
//                         padding: "28px 28px 20px",
//                         borderBottom: `1px solid ${meta.borderColor}25`,
//                         display: "flex",
//                         alignItems: "flex-start",
//                         gap: 16,
//                     }}
//                 >
//                     <div
//                         style={{
//                             width: 56,
//                             height: 56,
//                             borderRadius: 14,
//                             background: "#fff",
//                             border: `2px solid ${meta.borderColor}`,
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             flexShrink: 0,
//                             boxShadow: `0 4px 12px ${meta.borderColor}30`,
//                         }}
//                     >
//                         <Icon
//                             size={28}
//                             color={meta.color}
//                         />
//                     </div>

//                     <div style={{ flex: 1 }}>
//                         <div
//                             style={{
//                                 display: "inline-flex",
//                                 alignItems: "center",
//                                 gap: 5,
//                                 background: meta.color,
//                                 color: "#fff",
//                                 fontSize: 10,
//                                 fontWeight: 700,
//                                 letterSpacing: "1.5px",
//                                 textTransform: "uppercase",
//                                 padding: "3px 10px",
//                                 borderRadius: 20,
//                                 marginBottom: 8,
//                             }}
//                         >
//                             <MdWarning size={11} />{" "}
//                             Violation Detected
//                         </div>

//                         <h2
//                             style={{
//                                 margin: 0,
//                                 fontSize: 19,
//                                 fontWeight: 700,
//                                 color: meta.color,
//                                 lineHeight: 1.3,
//                             }}
//                         >
//                             {meta.label}
//                         </h2>
//                     </div>
//                 </div>

//                 <div
//                     style={{
//                         padding: "20px 28px 0",
//                     }}
//                 >
//                     <p
//                         style={{
//                             margin: "0 0 16px",
//                             fontSize: 14,
//                             color: "#374151",
//                             lineHeight: 1.65,
//                         }}
//                     >
//                         {meta.description}
//                     </p>

//                     <div
//                         style={{
//                             background: isAtLimit
//                                 ? "#FFF0F0"
//                                 : isNearLimit
//                                     ? "#FFF8E1"
//                                     : "#F8F9FA",
//                             border: `1px solid ${isAtLimit
//                                 ? "#FFCDD2"
//                                 : isNearLimit
//                                     ? "#FFE082"
//                                     : "#E5E7EB"
//                                 }`,
//                             borderRadius: 10,
//                             padding: "12px 16px",
//                             display: "flex",
//                             alignItems: "center",
//                             gap: 10,
//                             marginBottom: 8,
//                         }}
//                     >
//                         <div
//                             style={{
//                                 display: "flex",
//                                 gap: 5,
//                                 flexWrap: "wrap",
//                                 flex: 1,
//                             }}
//                         >
//                             {Array.from({
//                                 length: Math.max(
//                                     AUTO_SUBMIT_THRESHOLD,
//                                     violationCount
//                                 ),
//                             }).map((_, i) => (
//                                 <div
//                                     key={i}
//                                     style={{
//                                         width: 10,
//                                         height: 10,
//                                         borderRadius: "50%",
//                                         flexShrink: 0,
//                                         transition:
//                                             "background 0.3s",
//                                         background:
//                                             i < violationCount
//                                                 ? isAtLimit
//                                                     ? "#D32F2F"
//                                                     : isNearLimit
//                                                         ? "#F57C00"
//                                                         : "#203B72"
//                                                 : "#E5E7EB",
//                                     }}
//                                 />
//                             ))}
//                         </div>

//                         <span
//                             style={{
//                                 fontSize: 12,
//                                 fontWeight: 700,
//                                 whiteSpace: "nowrap",
//                                 color: isAtLimit
//                                     ? "#B71C1C"
//                                     : isNearLimit
//                                         ? "#E65100"
//                                         : "#6B7280",
//                             }}
//                         >
//                             {violationCount} /{" "}
//                             {AUTO_SUBMIT_THRESHOLD}
//                         </span>
//                     </div>

//                     <div
//                         style={{
//                             background: isAtLimit
//                                 ? "#FFEBEE"
//                                 : isNearLimit
//                                     ? "#FFF3E0"
//                                     : "#EFF6FF",
//                             borderLeft: `3px solid ${isAtLimit
//                                 ? "#D32F2F"
//                                 : isNearLimit
//                                     ? "#FF6D00"
//                                     : "#203B72"
//                                 }`,
//                             borderRadius:
//                                 "0 8px 8px 0",
//                             padding: "10px 14px",
//                             marginBottom: 20,
//                             display: "flex",
//                             alignItems: "flex-start",
//                             gap: 8,
//                         }}
//                     >
//                         <MdWarning
//                             size={16}
//                             color={
//                                 isAtLimit
//                                     ? "#D32F2F"
//                                     : isNearLimit
//                                         ? "#FF6D00"
//                                         : "#203B72"
//                             }
//                             style={{
//                                 flexShrink: 0,
//                                 marginTop: 1,
//                             }}
//                         />

//                         <p
//                             style={{
//                                 margin: 0,
//                                 fontSize: 12.5,
//                                 lineHeight: 1.55,
//                                 color: isAtLimit
//                                     ? "#B71C1C"
//                                     : isNearLimit
//                                         ? "#BF360C"
//                                         : "#1E3A6E",
//                                 fontWeight:
//                                     isNearLimit ||
//                                         isAtLimit
//                                         ? 600
//                                         : 400,
//                             }}
//                         >
//                             {isAtLimit
//                                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
//                                 : isNearLimit
//                                     ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
//                                     : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
//                         </p>
//                     </div>
//                 </div>

//                 <div
//                     style={{
//                         padding: "0 28px 24px",
//                         display: "flex",
//                         justifyContent: "flex-end",
//                     }}
//                 >
//                     <button
//                         onClick={onDismiss}
//                         style={{
//                             background:
//                                 "linear-gradient(135deg,#203B72,#10A4DE)",
//                             color: "#fff",
//                             border: "none",
//                             borderRadius: 10,
//                             padding: "12px 32px",
//                             fontSize: 14,
//                             fontWeight: 700,
//                             cursor: "pointer",
//                             letterSpacing: "0.3px",
//                             boxShadow:
//                                 "0 4px 14px rgba(32,59,114,0.4)",
//                             transition:
//                                 "opacity 0.2s,transform 0.15s",
//                         }}
//                         onMouseEnter={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "0.9";
//                             e.currentTarget.style.transform =
//                                 "translateY(-1px)";
//                         }}
//                         onMouseLeave={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "1";
//                             e.currentTarget.style.transform =
//                                 "translateY(0)";
//                         }}
//                     >
//                         OK, Resume Assessment
//                     </button>
//                 </div>
//             </div>

//             <style>
//                 {`@keyframes pulseRing{0%{transform:scale(0.85);opacity:0.2}70%{transform:scale(1.05);opacity:0.05}100%{transform:scale(1.1);opacity:0}}@keyframes slideUp{from{opacity:0;transform:translateY(30px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}
//             </style>
//         </div>
//     );
// }

// export default function ExamScreenV4({
//     sections: originalSections,
//     testId,
//     schedule_id,
//     startDate,
//     endDate,
//     slotStartTime,
//     slotEndTime,
//     studentAnswers = null,
//     savedTimeSpent = null,
//     additionalResumeTimeSpentSeconds = 0,
//     proctor_session_id = null,
// }) {
//     const navigate = useNavigate();

//     const sections = useMemo(
//         () =>
//             flattenNonCodingQuestions(
//                 originalSections
//             ),
//         [originalSections]
//     );

//     const resumeAppliedRef = useRef(false);

//     const [resumeReady, setResumeReady] =
//         useState(() => {
//             const hasSavedSections =
//                 normalizeStudentAnswers(
//                     studentAnswers
//                 ).length > 0;

//             const totalSavedSeconds =
//                 getSavedTimeSpentSeconds(
//                     savedTimeSpent
//                 );

//             const hasSavedTime =
//                 totalSavedSeconds !== null &&
//                 totalSavedSeconds > 0;

//             const hasAdditionalResumeTime =
//                 Number(
//                     additionalResumeTimeSpentSeconds
//                 ) > 0;

//             return (
//                 !hasSavedSections &&
//                 !hasSavedTime &&
//                 !hasAdditionalResumeTime
//             );
//         });

//     const proctorSessionIdRef = useRef(
//         proctor_session_id
//     );

//     useEffect(() => {
//         proctorSessionIdRef.current =
//             proctor_session_id;
//     }, [proctor_session_id]);

//     const [
//         questionRenderVersion,
//         setQuestionRenderVersion,
//     ] = useState(0);

//     const remainingTimeMapRef = useRef({});

//     const [
//         currentSectionIndex,
//         setCurrentSectionIndex,
//     ] = useState(0);

//     const [
//         currentQuestionIndex,
//         setCurrentQuestionIndex,
//     ] = useState(0);

//     const [
//         answerState,
//         setAnswersState,
//     ] = useState([]);

//     const answerStateRef = useRef([]);

//     useEffect(() => {
//         answerStateRef.current =
//             answerState;
//     }, [answerState]);

//     const [
//         markedQuestionIds,
//         setMarkedQuestionIds,
//     ] = useState(() =>
//         extractMarkedQuestionIds(
//             studentAnswers
//         )
//     );

//     const markedQuestionIdsRef =
//         useRef(markedQuestionIds);

//     useEffect(() => {
//         markedQuestionIdsRef.current =
//             markedQuestionIds;
//     }, [markedQuestionIds]);

//     const [time, setTime] = useState(
//         (sections?.[0]?.duration ?? 0) * 60
//     );

//     useEffect(() => {
//         if (resumeAppliedRef.current) {
//             return;
//         }

//         const savedSections =
//             normalizeStudentAnswers(
//                 studentAnswers
//             );

//         const totalSavedSeconds =
//             getSavedTimeSpentSeconds(
//                 savedTimeSpent
//             );

//         const hasSavedSections =
//             savedSections.length > 0;

//         const hasSavedTime =
//             totalSavedSeconds !== null &&
//             totalSavedSeconds > 0;

//         const hasAdditionalResumeTime =
//             Number(
//                 additionalResumeTimeSpentSeconds
//             ) > 0;

//         const restoredMarkedIds =
//             extractMarkedQuestionIds(
//                 studentAnswers
//             );

//         if (restoredMarkedIds.size > 0) {
//             setMarkedQuestionIds((prev) => {
//                 const merged =
//                     new Set(prev);

//                 restoredMarkedIds.forEach(
//                     (id) =>
//                         merged.add(id)
//                 );

//                 return merged;
//             });
//         }

//         if (
//             !hasSavedSections &&
//             !hasSavedTime &&
//             !hasAdditionalResumeTime
//         ) {
//             setResumeReady(true);
//             return;
//         }

//         if (
//             !Array.isArray(sections) ||
//             sections.length === 0
//         ) {
//             return;
//         }

//         setResumeReady(false);

//         resumeAppliedRef.current = true;

//         const {
//             initialAnswerState,
//             resumeSectionIndex,
//             remainingTimePerSection,
//         } = computeResumeState(
//             savedSections,
//             sections,
//             savedTimeSpent,
//             additionalResumeTimeSpentSeconds
//         );

//         remainingTimeMapRef.current =
//             remainingTimePerSection;

//         if (
//             initialAnswerState.length > 0
//         ) {
//             setAnswersState(
//                 initialAnswerState
//             );

//             answerStateRef.current =
//                 initialAnswerState;
//         }

//         setCurrentSectionIndex(
//             resumeSectionIndex
//         );

//         setCurrentQuestionIndex(0);

//         const remainingSecs =
//             remainingTimePerSection[
//             resumeSectionIndex
//             ] ??
//             (
//                 sections[
//                     resumeSectionIndex
//                 ]?.duration ?? 0
//             ) *
//             60;

//         setTime(remainingSecs);

//         setQuestionRenderVersion(
//             (prev) => prev + 1
//         );

//         setResumeReady(true);
//     }, [
//         studentAnswers,
//         savedTimeSpent,
//         additionalResumeTimeSpentSeconds,
//         sections,
//     ]);

//     const sectionStartTimeRef =
//         useRef(Date.now());

//     const sectionElapsedRef =
//         useRef(
//             sections.map(() => 0)
//         );

//     const userData = (() => {
//         try {
//             return (
//                 JSON.parse(
//                     localStorage.getItem(
//                         "userData"
//                     )
//                 ) || {}
//             );
//         } catch {
//             return {};
//         }
//     })();

//     const userId =
//         userData.user_id;

//     const scheduleIdRef =
//         useRef(schedule_id);

//     useEffect(() => {
//         scheduleIdRef.current =
//             schedule_id;
//     }, [schedule_id]);

//     useEffect(() => {
//         const sendHeartbeat = () => {
//             const sid =
//                 scheduleIdRef.current;

//             if (!sid) {
//                 return;
//             }

//             sendExamHeartbeat(sid).catch(
//                 (err) => {
//                     console.error(
//                         "[Heartbeat] failed",
//                         err
//                     );
//                 }
//             );
//         };

//         sendHeartbeat();

//         const heartbeatIntervalId =
//             setInterval(
//                 sendHeartbeat,
//                 HEARTBEAT_INTERVAL_MS
//             );

//         return () => {
//             clearInterval(
//                 heartbeatIntervalId
//             );
//         };
//     }, []);

//     const [
//         showBackBlockedOverlay,
//         setShowBackBlockedOverlay,
//     ] = useState(false);

//     useEffect(() => {
//         const previousHtmlOverscrollX =
//             document.documentElement.style
//                 .overscrollBehaviorX;

//         const previousBodyOverscrollX =
//             document.body.style
//                 .overscrollBehaviorX;

//         document.documentElement.style.overscrollBehaviorX =
//             "none";

//         document.body.style.overscrollBehaviorX =
//             "none";

//         window.history.pushState(
//             null,
//             "",
//             window.location.href
//         );

//         const handlePopState = () => {
//             window.history.pushState(
//                 null,
//                 "",
//                 window.location.href
//             );

//             setShowBackBlockedOverlay(
//                 true
//             );
//         };

//         window.addEventListener(
//             "popstate",
//             handlePopState
//         );

//         return () => {
//             window.removeEventListener(
//                 "popstate",
//                 handlePopState
//             );

//             document.documentElement.style.overscrollBehaviorX =
//                 previousHtmlOverscrollX;

//             document.body.style.overscrollBehaviorX =
//                 previousBodyOverscrollX;
//         };
//     }, []);

//     const handleResumeFromBackBlock =
//         () => {
//             setShowBackBlockedOverlay(
//                 false
//             );
//         };

//     useEffect(() => {
//         const handleBeforeUnload = (
//             event
//         ) => {
//             event.preventDefault();
//             event.returnValue = "";
//             return "";
//         };

//         window.addEventListener(
//             "beforeunload",
//             handleBeforeUnload
//         );

//         return () =>
//             window.removeEventListener(
//                 "beforeunload",
//                 handleBeforeUnload
//             );
//     }, []);

//     const [
//         isFullscreen,
//         setIsFullscreen,
//     ] = useState(
//         !!document.fullscreenElement
//     );

//     useEffect(() => {
//         const handleFullscreen = () =>
//             setIsFullscreen(
//                 !!document.fullscreenElement
//             );

//         document.addEventListener(
//             "fullscreenchange",
//             handleFullscreen
//         );

//         document.addEventListener(
//             "webkitfullscreenchange",
//             handleFullscreen
//         );

//         document.addEventListener(
//             "msfullscreenchange",
//             handleFullscreen
//         );

//         return () => {
//             document.removeEventListener(
//                 "fullscreenchange",
//                 handleFullscreen
//             );

//             document.removeEventListener(
//                 "webkitfullscreenchange",
//                 handleFullscreen
//             );

//             document.removeEventListener(
//                 "msfullscreenchange",
//                 handleFullscreen
//             );
//         };
//     }, []);

//     const [
//         activeViolation,
//         setActiveViolation,
//     ] = useState(null);

//     const [
//         penalizingCount,
//         setPenalizingCount,
//     ] = useState(0);

//     const penalizingCountRef =
//         useRef(0);

//     useEffect(() => {
//         goFullscreen();

//         return () =>
//             exitFullscreen();
//     }, []);

//     const [
//         violations,
//         setViolations,
//     ] = useState([]);

//     const violationsRef =
//         useRef([]);

//     useEffect(() => {
//         violationsRef.current =
//             violations;
//     }, [violations]);

//     const currentSectionIndexRef =
//         useRef(0);

//     const currentQuestionIndexRef =
//         useRef(0);

//     const sectionsForViolation =
//         useRef(sections);

//     useEffect(() => {
//         sectionsForViolation.current =
//             sections;
//     }, [sections]);

//     useEffect(() => {
//         currentSectionIndexRef.current =
//             currentSectionIndex;
//     }, [currentSectionIndex]);

//     useEffect(() => {
//         currentQuestionIndexRef.current =
//             currentQuestionIndex;
//     }, [currentQuestionIndex]);

//     const addViolationRef =
//         useRef(null);

//     function addViolation(
//         violation_type,
//         content = null
//     ) {
//         const sectionIdx =
//             currentSectionIndexRef.current;

//         const questionIdx =
//             currentQuestionIndexRef.current;

//         const currentSec =
//             sectionsForViolation.current?.[
//             sectionIdx
//             ];

//         const currentQ =
//             currentSec?.questions?.[
//             questionIdx
//             ];

//         const question_id =
//             resolveQuestionId(
//                 currentSec?.section_type,
//                 currentQ
//             );

//         const entry = {
//             student_id:
//                 userId ?? null,
//             exam_id:
//                 testId ?? null,
//             schedule_id:
//                 schedule_id ?? null,
//             question_id,
//             section_name:
//                 currentSec?.section_name ??
//                 null,
//             section_type:
//                 currentSec?.section_type ??
//                 null,
//             violation_type,
//             content,
//             timestamp:
//                 new Date().toISOString(),
//         };

//         setViolations((prev) => [
//             ...prev,
//             entry,
//         ]);

//         if (
//             PENALIZING_TYPES.has(
//                 violation_type
//             ) &&
//             VIOLATION_META[
//             violation_type
//             ]
//         ) {
//             penalizingCountRef.current += 1;

//             setPenalizingCount(
//                 penalizingCountRef.current
//             );

//             setActiveViolation(entry);
//         }
//     }

//     useEffect(() => {
//         addViolationRef.current =
//             addViolation;
//     });

//     const handleDismissViolation =
//         () => {
//             setActiveViolation(null);
//         };

//     const listenerCleanupRef =
//         useRef(null);

//     useEffect(() => {
//         const cleanup =
//             setupWindowAndFullscreenListeners({
//                 onWindowBlur: () =>
//                     addViolationRef.current(
//                         "window_blur"
//                     ),

//                 onWindowFocus: () =>
//                     addViolationRef.current(
//                         "window_focus"
//                     ),

//                 onVisibilityChange: (
//                     visibility
//                 ) =>
//                     addViolationRef.current(
//                         visibility === "hidden"
//                             ? "tab_switch"
//                             : "tab_visible"
//                     ),

//                 onFullscreenChange: (
//                     fullscreen
//                 ) =>
//                     addViolationRef.current(
//                         fullscreen
//                             ? "fullscreen_enter"
//                             : "fullscreen_exit"
//                     ),

//                 onCopy: (text) =>
//                     addViolationRef.current(
//                         "copy",
//                         text || null
//                     ),

//                 onCut: (text) =>
//                     addViolationRef.current(
//                         "cut",
//                         text || null
//                     ),

//                 onPaste: (text) =>
//                     addViolationRef.current(
//                         "paste",
//                         text || null
//                     ),

//                 onCameraOff: (info) => {
//                     toast.error(
//                         "Violation detected: Camera turned off."
//                     );

//                     addViolationRef.current(
//                         "camera_off",
//                         info?.message ||
//                         `Camera turned off at ${makeTimestamp()}`
//                     );
//                 },

//                 onCameraOn: (info) => {
//                     toast.info(
//                         "Camera turned back on."
//                     );

//                     addViolationRef.current(
//                         "camera_on",
//                         info?.message ||
//                         `Camera turned back on at ${makeTimestamp()}`
//                     );
//                 },

//                 onMicOff: (info) => {
//                     toast.error(
//                         "Violation detected: Microphone turned off."
//                     );

//                     addViolationRef.current(
//                         "mic_off",
//                         info?.message ||
//                         `Microphone turned off at ${makeTimestamp()}`
//                     );
//                 },

//                 onMicOn: (info) => {
//                     toast.info(
//                         "Microphone turned back on."
//                     );

//                     addViolationRef.current(
//                         "mic_on",
//                         info?.message ||
//                         `Microphone turned back on at ${makeTimestamp()}`
//                     );
//                 },
//             });

//         listenerCleanupRef.current =
//             cleanup;

//         return () => {
//             if (
//                 typeof cleanup ===
//                 "function"
//             ) {
//                 cleanup();
//             }

//             listenerCleanupRef.current =
//                 null;
//         };
//     }, []);

//     const videoRef = useRef(null);

//     const [
//         cameraStream,
//         setCameraStream,
//     ] = useState(null);

//     const cameraStreamRef =
//         useRef(null);

//     const mediaTrackListeners =
//         useRef([]);

//     useEffect(() => {
//         cameraStreamRef.current =
//             cameraStream;
//     }, [cameraStream]);

//     function detachMediaTrackListeners() {
//         mediaTrackListeners.current.forEach(
//             ({
//                 track,
//                 onMute,
//                 onUnmute,
//             }) => {
//                 try {
//                     track.removeEventListener(
//                         "mute",
//                         onMute
//                     );
//                 } catch (_) { }

//                 try {
//                     track.removeEventListener(
//                         "unmute",
//                         onUnmute
//                     );
//                 } catch (_) { }
//             }
//         );

//         mediaTrackListeners.current = [];
//     }

//     function turnOffCamera() {
//         try {
//             const video =
//                 videoRef.current;

//             if (video) {
//                 if (
//                     video.srcObject?.getTracks
//                 ) {
//                     video.srcObject
//                         .getTracks()
//                         .forEach((track) => {
//                             try {
//                                 track.stop();
//                             } catch (_) { }
//                         });
//                 }

//                 video.srcObject = null;
//             }

//             const stream =
//                 cameraStreamRef.current;

//             if (stream?.getTracks) {
//                 stream
//                     .getTracks()
//                     .forEach((track) => {
//                         try {
//                             track.stop();
//                         } catch (_) { }
//                     });
//             }

//             setCameraStream(null);
//         } catch (err) {
//             console.error(
//                 "turnOffCamera",
//                 err
//             );
//         }
//     }

//     function attachMediaTrackListeners(
//         stream
//     ) {
//         detachMediaTrackListeners();

//         stream
//             .getTracks()
//             .forEach((track) => {
//                 const isVideo =
//                     track.kind === "video";

//                 const onMute = () => {
//                     const message = `${isVideo
//                         ? "Camera"
//                         : "Microphone"
//                         } turned off at ${makeTimestamp()}`;

//                     if (
//                         listenerCleanupRef.current
//                     ) {
//                         if (isVideo) {
//                             listenerCleanupRef.current.cameraOff?.({
//                                 message,
//                             });
//                         } else {
//                             listenerCleanupRef.current.micOff?.({
//                                 message,
//                             });
//                         }
//                     } else {
//                         toast.error(
//                             `Violation detected: ${isVideo
//                                 ? "Camera"
//                                 : "Microphone"
//                             } turned off.`
//                         );

//                         addViolationRef.current(
//                             isVideo
//                                 ? "camera_off"
//                                 : "mic_off",
//                             message
//                         );
//                     }
//                 };

//                 const onUnmute = () => {
//                     const message = `${isVideo
//                         ? "Camera"
//                         : "Microphone"
//                         } turned back on at ${makeTimestamp()}`;

//                     if (
//                         listenerCleanupRef.current
//                     ) {
//                         if (isVideo) {
//                             listenerCleanupRef.current.cameraOn?.({
//                                 message,
//                             });
//                         } else {
//                             listenerCleanupRef.current.micOn?.({
//                                 message,
//                             });
//                         }
//                     } else {
//                         toast.info(
//                             `${isVideo
//                                 ? "Camera"
//                                 : "Microphone"
//                             } turned back on.`
//                         );

//                         addViolationRef.current(
//                             isVideo
//                                 ? "camera_on"
//                                 : "mic_on",
//                             message
//                         );
//                     }
//                 };

//                 track.addEventListener(
//                     "mute",
//                     onMute
//                 );

//                 track.addEventListener(
//                     "unmute",
//                     onUnmute
//                 );

//                 mediaTrackListeners.current.push({
//                     track,
//                     onMute,
//                     onUnmute,
//                 });
//             });
//     }

//     // ==================================================
//     // CAMERA ACQUISITION (proctored-aware)
//     //
//     // For a PROCTORED exam, the native Python Skolariq
//     // Proctor application owns the physical webcam via
//     // OpenCV + YuNet. This component must NOT call
//     // navigator.mediaDevices.getUserMedia() or otherwise
//     // acquire the browser camera/mic in that case.
//     //
//     // For a NON-PROCTORED exam, the existing browser
//     // camera/mic behavior is preserved exactly as before.
//     //
//     // Proctoring status is derived from the existing
//     // `proctor_session_id` prop (already used elsewhere in
//     // this component, e.g. in finalizeExam(), to gate
//     // proctor-specific behavior) rather than introducing a
//     // new source of truth. isProctorSessionActive() also
//     // treats the literal string "NULL" as "no session".
//     // ==================================================
//     useEffect(() => {
//         let localStream = null;

//         if (
//             proctor_session_id === null ||
//             proctor_session_id === undefined ||
//             (
//                 typeof proctor_session_id === "string" &&
//                 proctor_session_id.trim() === ""
//             )
//         ) {
//             console.log(
//                 "[PROCTOR] Proctor session status is not resolved yet. Browser camera initialization skipped."
//             );

//             return () => {
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             };
//         }

//         const isProctoredExam =
//             isProctorSessionActive(
//                 proctor_session_id
//             );

//         if (isProctoredExam === null) {
//             console.log(
//                 "[PROCTOR] Proctor session status is unresolved. Browser camera initialization skipped."
//             );

//             return () => {
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             };
//         }

//         if (isProctoredExam === true) {
//             console.log(
//                 "[PROCTOR] Proctored exam detected. Browser camera initialization skipped."
//             );

//             return () => {
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             };
//         }

//         console.log(
//             "[PROCTOR] Confirmed non-proctored exam. Existing browser camera initialization enabled."
//         );

//         (async () => {
//             try {
//                 const stream =
//                     await navigator.mediaDevices.getUserMedia({
//                         video: true,
//                         audio: true,
//                     });

//                 localStream = stream;

//                 setCameraStream(stream);

//                 cameraStreamRef.current = stream;

//                 if (videoRef.current) {
//                     videoRef.current.srcObject = stream;
//                 }

//                 attachMediaTrackListeners(stream);
//             } catch (_) {
//                 Swal.fire(
//                     "Camera access is required to continue the test."
//                 );
//             }
//         })();

//         return () => {
//             detachMediaTrackListeners();

//             if (localStream?.getTracks) {
//                 localStream
//                     .getTracks()
//                     .forEach((track) => {
//                         try {
//                             track.stop();
//                         } catch (_) { }
//                     });
//             }

//             turnOffCamera();
//         };
//     }, [proctor_session_id]);

//     useEffect(() => {
//         const handleExit = () =>
//             turnOffCamera();

//         window.addEventListener(
//             "popstate",
//             handleExit
//         );

//         window.addEventListener(
//             "beforeunload",
//             handleExit
//         );

//         return () => {
//             window.removeEventListener(
//                 "popstate",
//                 handleExit
//             );

//             window.removeEventListener(
//                 "beforeunload",
//                 handleExit
//             );
//         };
//     }, []);

//     const [
//         statusWiseQuestions,
//         setStatusWiseQuestions,
//     ] = useState([]);

//     const [
//         markLoading,
//         setMarkLoading,
//     ] = useState(false);

//     const [
//         prevLoading,
//         setPrevLoading,
//     ] = useState(false);

//     const [
//         nextLoading,
//         setNextLoading,
//     ] = useState(false);

//     const [
//         saveNextLoading,
//         setSaveNextLoading,
//     ] = useState(false);

//     const [
//         showQuestions,
//         setShowQuestions,
//     ] = useState(false);

//     const [
//         showReportError,
//         setShowReportError,
//     ] = useState(false);

//     const [
//         codeQuestionFalseLoading,
//         setCodeQuestionFalseLoading,
//     ] = useState(false);

//     const [
//         traversingIndexLoading,
//         setTraversingIndexLoading,
//     ] = useState(false);

//     const [
//         sectionTimings,
//         setSectionTimings,
//     ] = useState(
//         sections.map(() => ({
//             start_time: null,
//             end_time: null,
//         }))
//     );

//     const [
//         examStartTime,
//         setExamStartTime,
//     ] = useState(null);

//     const sectionTimingsRef =
//         useRef(sectionTimings);

//     useEffect(() => {
//         sectionTimingsRef.current =
//             sectionTimings;
//     }, [sectionTimings]);

//     useEffect(() => {
//         if (!examStartTime) {
//             setExamStartTime(
//                 new Date().toISOString()
//             );
//         }
//     }, [examStartTime]);

//     useEffect(() => {
//         window.scrollTo({
//             top: 0,
//             behavior: "smooth",
//         });
//     }, [currentQuestionIndex]);

//     useEffect(() => {
//         if (
//             sections.length === 0 ||
//             currentSectionIndex >=
//             sections.length
//         ) {
//             return;
//         }

//         setSectionTimings((prev) => {
//             const updated = [...prev];

//             if (
//                 !updated[
//                     currentSectionIndex
//                 ]?.start_time
//             ) {
//                 updated[
//                     currentSectionIndex
//                 ] = {
//                     ...updated[
//                     currentSectionIndex
//                     ],
//                     start_time:
//                         new Date().toISOString(),
//                 };
//             }

//             return updated;
//         });

//         sectionStartTimeRef.current =
//             Date.now();

//         const map =
//             remainingTimeMapRef.current;

//         if (
//             map[currentSectionIndex] !==
//             undefined
//         ) {
//             setTime(
//                 map[currentSectionIndex]
//             );
//         } else {
//             setTime(
//                 (
//                     sections[
//                         currentSectionIndex
//                     ]?.duration ?? 0
//                 ) * 60
//             );
//         }
//     }, [
//         currentSectionIndex,
//         sections,
//     ]);

//     const currentQuestionRef =
//         useRef(null);

//     const buildAnswerEventPayload =
//         useCallback(
//             (
//                 snapshot,
//                 extraFields = {}
//             ) => {
//                 const sectionType =
//                     snapshot.section_type ??
//                     "non-coding";

//                 return {
//                     test_id: testId,
//                     schedule_id,
//                     question_id:
//                         snapshot.question_id,
//                     section_name:
//                         snapshot.section_name,
//                     section_type:
//                         sectionType,
//                     exam_type:
//                         EXAM_TYPE_MAP[
//                         sectionType
//                         ] ?? "aptitude",
//                     language:
//                         snapshot.language ??
//                         undefined,
//                     answer:
//                         snapshot.answer ??
//                         null,
//                     type:
//                         snapshot.type,
//                     ...extraFields,
//                 };
//             },
//             [testId, schedule_id]
//         );

//     const fireAnswerEvent =
//         useCallback(async (payload) => {
//             try {
//                 await createAnswerEvent(
//                     payload
//                 );
//             } catch (err) {
//                 console.error(
//                     "[AnswerEvent] failed",
//                     err
//                 );
//             }
//         }, []);

//     const handleTrackingEvent =
//         useCallback(
//             (event) => {
//                 const sectionType =
//                     event.section_type ??
//                     "coding";

//                 fireAnswerEvent({
//                     test_id: testId,
//                     schedule_id,
//                     question_id:
//                         event.question_id,
//                     section_name:
//                         event.section_name,
//                     section_type:
//                         sectionType,
//                     exam_type:
//                         EXAM_TYPE_MAP[
//                         sectionType
//                         ] ?? "coding",
//                     language:
//                         event.language ??
//                         undefined,
//                     answer:
//                         event.answer ??
//                         null,
//                     type:
//                         event.type,
//                 });
//             },
//             [
//                 testId,
//                 schedule_id,
//                 fireAnswerEvent,
//             ]
//         );

//     const fireMarkedEvent =
//         useCallback(
//             (
//                 questionId,
//                 sectionMeta,
//                 isMarked
//             ) => {
//                 if (
//                     questionId === undefined ||
//                     questionId === null
//                 ) {
//                     return;
//                 }

//                 const sectionType =
//                     sectionMeta?.section_type ??
//                     "non-coding";

//                 fireAnswerEvent({
//                     test_id: testId,
//                     schedule_id,
//                     question_id:
//                         questionId,
//                     section_name:
//                         sectionMeta?.section_name ??
//                         null,
//                     section_type:
//                         sectionType,
//                     exam_type:
//                         EXAM_TYPE_MAP[
//                         sectionType
//                         ] ?? "aptitude",
//                     answer: null,
//                     type:
//                         MARKED_EVENT_TYPE,
//                     marked:
//                         isMarked,
//                 });
//             },
//             [
//                 testId,
//                 schedule_id,
//                 fireAnswerEvent,
//             ]
//         );

//     const fireNavigationTracking =
//         useCallback(
//             async (
//                 examCompleted = false
//             ) => {
//                 const questionRef =
//                     currentQuestionRef.current;

//                 if (
//                     !questionRef ||
//                     typeof questionRef.getTrackingSnapshot !==
//                     "function"
//                 ) {
//                     return;
//                 }

//                 if (
//                     typeof questionRef.flushAnswer ===
//                     "function"
//                 ) {
//                     questionRef.flushAnswer();
//                 }

//                 const snapshot =
//                     questionRef.getTrackingSnapshot();

//                 await fireAnswerEvent(
//                     buildAnswerEventPayload(
//                         snapshot,
//                         examCompleted
//                             ? {
//                                 exam_completed:
//                                     true,
//                             }
//                             : {}
//                     )
//                 );
//             },
//             [
//                 buildAnswerEventPayload,
//                 fireAnswerEvent,
//             ]
//         );

//     const fireViolations =
//         useCallback(
//             async (violationList) => {
//                 if (
//                     !violationList?.length
//                 ) {
//                     return;
//                 }

//                 try {
//                     await storeViolations({
//                         student_id:
//                             userId,
//                         test_id:
//                             testId,
//                         schedule_id,
//                         violations:
//                             violationList,
//                     });
//                 } catch (err) {
//                     console.error(
//                         "[Violations] failed to store",
//                         err
//                     );
//                 }
//             },
//             [
//                 userId,
//                 testId,
//                 schedule_id,
//             ]
//         );

//     function getSectionStats(
//         sectionIdx
//     ) {
//         const section =
//             sections[sectionIdx];

//         const totalQuestions =
//             section?.questions?.length || 0;

//         const sectionAnswers =
//             answerStateRef.current.find(
//                 (item) =>
//                     item.section_name ===
//                     section?.section_name
//             )?.answers || [];

//         const attemptedQuestions =
//             sectionAnswers.length;

//         const skippedQuestions =
//             totalQuestions -
//             attemptedQuestions;

//         const elapsedSeconds =
//             Math.floor(
//                 (
//                     Date.now() -
//                     sectionStartTimeRef.current
//                 ) / 1000
//             );

//         const totalSeconds =
//             (
//                 sectionElapsedRef.current[
//                 sectionIdx
//                 ] || 0
//             ) + elapsedSeconds;

//         const hrs = Math.floor(
//             totalSeconds / 3600
//         );

//         const mins = Math.floor(
//             (totalSeconds % 3600) / 60
//         );

//         const secs =
//             totalSeconds % 60;

//         const timeTakenLabel =
//             hrs > 0
//                 ? `${hrs}h ${mins}m ${secs}s`
//                 : mins > 0
//                     ? `${mins}m ${secs}s`
//                     : `${secs}s`;

//         return {
//             totalQuestions,
//             attemptedQuestions,
//             skippedQuestions,
//             timeTakenLabel,
//         };
//     }

//     function advanceSection() {
//         setAnswersState([]);

//         setCurrentSectionIndex(
//             (prev) => prev + 1
//         );

//         setCurrentQuestionIndex(0);
//     }

//     async function finalizeExam() {
//         try {
//             await upsertExamTime({
//                 exam_id:
//                     testId,
//                 schedule_id,
//                 start_time:
//                     examStartTime,
//                 end_time:
//                     new Date().toISOString(),
//                 studentId:
//                     userId,
//             });
//         } catch (err) {
//             toast.error(
//                 "Failed to save exam start/end time."
//             );
//         }

//         if (
//             isProctorSessionActive(
//                 proctorSessionIdRef.current
//             )
//         ) {
//             try {
//                 window.dispatchEvent(
//                     new CustomEvent(
//                         "proctor-exam-completed",
//                         {
//                             detail: {
//                                 proctor_session_id:
//                                     proctorSessionIdRef.current,
//                                 test_id:
//                                     testId,
//                                 schedule_id,
//                             },
//                         }
//                     )
//                 );
//             } catch (err) {
//                 console.error(
//                     "[Proctor] Exam completion event failed",
//                     err
//                 );
//             }
//         }

//         toast.success(
//             "Your answers and exam timing have been saved successfully."
//         );

//         turnOffCamera();

//         if (
//             document.fullscreenElement
//         ) {
//             document
//                 .exitFullscreen()
//                 .then(() =>
//                     navigate(
//                         "/student/assessments-center/?exam-completed=true"
//                     )
//                 )
//                 .catch((err) =>
//                     console.log(err)
//                 );
//         } else {
//             navigate(
//                 "/student/assessments-center/?exam-completed=true"
//             );
//         }
//     }

//     async function handleNavigation(
//         direction,
//         mode = null
//     ) {
//         const latestSectionTimings =
//             sectionTimingsRef.current;

//         const latestSectionIndex =
//             currentSectionIndexRef.current;

//         const latestViolations =
//             violationsRef.current;

//         let setLoader =
//             direction === "prev"
//                 ? setPrevLoading
//                 : direction === "next"
//                     ? setNextLoading
//                     : !Number.isNaN(
//                         Number(direction)
//                     )
//                         ? setTraversingIndexLoading
//                         : setSaveNextLoading;

//         const currentIsLastQuestion =
//             isLastQuestion;

//         const currentIsFirstQuestion =
//             isFirstQuestion;

//         if (
//             direction === "section" &&
//             !mode
//         ) {
//             const isLastSection =
//                 latestSectionIndex ===
//                 sections.length - 1;

//             const {
//                 totalQuestions,
//                 attemptedQuestions,
//                 skippedQuestions,
//                 timeTakenLabel,
//             } = getSectionStats(
//                 latestSectionIndex
//             );

//             const result =
//                 await Swal.fire({
//                     title: isLastSection
//                         ? "Are you sure you want to submit the assessment?"
//                         : "Are you sure you want to submit this section?",
//                     html: `<p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p><table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;"><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td><td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td><td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr></table>`,
//                     icon: undefined,
//                     showCancelButton: true,
//                     confirmButtonColor:
//                         "#203B72",
//                     cancelButtonColor:
//                         "#B80003",
//                     confirmButtonText:
//                         "Submit",
//                     cancelButtonText:
//                         "Cancel",
//                     customClass: {
//                         title:
//                             "swal2-custom-title",
//                     },
//                 });

//             if (!result.isConfirmed) {
//                 return;
//             }

//             await doNavigate(
//                 "section",
//                 "confirmed",
//                 latestSectionIndex,
//                 latestSectionTimings,
//                 latestViolations,
//                 currentIsLastQuestion,
//                 currentIsFirstQuestion,
//                 setLoader
//             );

//             return;
//         }

//         await doNavigate(
//             direction,
//             mode,
//             latestSectionIndex,
//             latestSectionTimings,
//             latestViolations,
//             currentIsLastQuestion,
//             currentIsFirstQuestion,
//             setLoader
//         );
//     }

//     async function doNavigate(
//         direction,
//         mode,
//         latestSectionIndex,
//         latestSectionTimings,
//         latestViolations,
//         currentIsLastQuestion,
//         currentIsFirstQuestion,
//         setLoader
//     ) {
//         let shouldClearViolations =
//             false;

//         try {
//             if (
//                 sections[
//                     latestSectionIndex
//                 ].section_type ===
//                 "coding" &&
//                 direction !== "section"
//             ) {
//                 setCodeQuestionFalseLoading(
//                     true
//                 );
//             }

//             setLoader(true);

//             const isLastSection =
//                 latestSectionIndex ===
//                 sections.length - 1;

//             const shouldEndSectionTiming =
//                 direction === "section" ||
//                 (
//                     direction ===
//                     "next" &&
//                     currentIsLastQuestion
//                 ) ||
//                 (
//                     direction ===
//                     "prev" &&
//                     currentIsFirstQuestion
//                 );

//             if (
//                 shouldEndSectionTiming
//             ) {
//                 setSectionTimings(
//                     (prev) => {
//                         const updated = [
//                             ...prev,
//                         ];

//                         updated[
//                             latestSectionIndex
//                         ] = {
//                             ...updated[
//                             latestSectionIndex
//                             ],
//                             end_time:
//                                 new Date().toISOString(),
//                         };

//                         return updated;
//                     }
//                 );
//             }

//             const isFinalSubmit =
//                 direction === "section" &&
//                 isLastSection;

//             await Promise.all([
//                 fireNavigationTracking(
//                     isFinalSubmit
//                 ),
//                 fireViolations(
//                     latestViolations
//                 ),
//             ]);

//             shouldClearViolations = true;

//             if (
//                 direction === "next"
//             ) {
//                 setCurrentQuestionIndex(
//                     (prev) => prev + 1
//                 );
//                 return;
//             }

//             if (
//                 direction === "prev"
//             ) {
//                 setCurrentQuestionIndex(
//                     (prev) => prev - 1
//                 );
//                 return;
//             }

//             if (
//                 !Number.isNaN(
//                     Number(direction)
//                 )
//             ) {
//                 setCurrentQuestionIndex(
//                     Number(direction)
//                 );
//                 return;
//             }

//             if (
//                 direction === "section"
//             ) {
//                 if (isLastSection) {
//                     await finalizeExam();
//                 } else {
//                     toast.success(
//                         "Section submitted. Moving to next section."
//                     );

//                     advanceSection();
//                 }
//             }
//         } catch (err) {
//             console.log(err);

//             toast.error(
//                 err?.message ||
//                 "Failed to save before navigation."
//             );
//         } finally {
//             setLoader(false);

//             setCodeQuestionFalseLoading(
//                 false
//             );

//             if (
//                 shouldClearViolations
//             ) {
//                 setViolations(
//                     (prev) =>
//                         prev.slice(
//                             latestViolations.length
//                         )
//                 );
//             }
//         }
//     }

//     const handleAutoSubmit =
//         useCallback(() => {
//             doNavigate(
//                 "section",
//                 "auto",
//                 currentSectionIndexRef.current,
//                 sectionTimingsRef.current,
//                 violationsRef.current,
//                 isLastQuestion,
//                 isFirstQuestion,
//                 setSaveNextLoading
//             );
//         }, []);

//     function handleSetAnswer({
//         question_id,
//         question_name = null,
//         answer_given,
//         language = null,
//         parent_id = null,
//         order = 0,
//     }) {
//         if (
//             question_id === undefined ||
//             answer_given === undefined
//         ) {
//             return;
//         }

//         const sectionName =
//             sections[
//                 currentSectionIndexRef.current
//             ].section_name;

//         const sectionType =
//             sections[
//                 currentSectionIndexRef.current
//             ].section_type;

//         const uuid =
//             sections[
//                 currentSectionIndexRef.current
//             ].uuid;

//         setAnswersState((prev) => {
//             const updated = [...prev];

//             const sectionIndex =
//                 updated.findIndex(
//                     (section) =>
//                         section.section_name ===
//                         sectionName
//                 );

//             const newAnswer = {
//                 question_id,
//                 question_name,
//                 answer_given,
//                 language,
//                 parent_id,
//                 order,
//             };

//             if (sectionIndex === -1) {
//                 updated.push({
//                     section_name:
//                         sectionName,
//                     section_type:
//                         sectionType,
//                     uuid,
//                     answers: [
//                         newAnswer,
//                     ],
//                 });
//             } else {
//                 const answerIndex =
//                     updated[
//                         sectionIndex
//                     ].answers.findIndex(
//                         (answer) =>
//                             answer.question_id ===
//                             question_id
//                     );

//                 if (answerIndex === -1) {
//                     updated[
//                         sectionIndex
//                     ].answers.push(
//                         newAnswer
//                     );
//                 } else {
//                     updated[
//                         sectionIndex
//                     ].answers[
//                         answerIndex
//                     ] = newAnswer;
//                 }
//             }

//             return updated;
//         });
//     }

//     useEffect(() => {
//         const updatedStatus =
//             sections.map(
//                 (
//                     section,
//                     sectionIndex
//                 ) => ({
//                     uuid:
//                         section.uuid,
//                     sectionIndex,
//                     questions:
//                         section.questions?.map(
//                             (
//                                 question,
//                                 questionIndex
//                             ) => {
//                                 const questionId =
//                                     resolveQuestionId(
//                                         section.section_type,
//                                         question
//                                     );

//                                 const isCurrent =
//                                     sectionIndex ===
//                                     currentSectionIndex &&
//                                     questionIndex ===
//                                     currentQuestionIndex;

//                                 let attempted =
//                                     false;

//                                 if (
//                                     section.section_type ===
//                                     "coding"
//                                 ) {
//                                     if (isCurrent) {
//                                         attempted =
//                                             true;
//                                     }
//                                 } else {
//                                     const sectionAnswers =
//                                         answerState.find(
//                                             (item) =>
//                                                 item.section_name ===
//                                                 section.section_name
//                                         )?.answers;

//                                     if (
//                                         sectionAnswers?.some(
//                                             (answer) =>
//                                                 answer.question_id ===
//                                                 questionId
//                                         )
//                                     ) {
//                                         attempted =
//                                             true;
//                                     }
//                                 }

//                                 return {
//                                     question_id:
//                                         questionId,
//                                     visited:
//                                         isCurrent,
//                                     attempted,
//                                     marked:
//                                         markedQuestionIdsRef.current.has(
//                                             questionId
//                                         ),
//                                 };
//                             }
//                         ),
//                 })
//             );

//         setStatusWiseQuestions(
//             (prev) =>
//                 updatedStatus.map(
//                     (
//                         statusSection,
//                         sectionIndex
//                     ) => ({
//                         ...statusSection,
//                         questions:
//                             statusSection.questions.map(
//                                 (
//                                     questionStatus,
//                                     questionIndex
//                                 ) => {
//                                     const previousQuestion =
//                                         prev?.[
//                                             sectionIndex
//                                         ]?.questions?.[
//                                         questionIndex
//                                         ];

//                                     return {
//                                         ...questionStatus,
//                                         visited:
//                                             questionStatus.visited ||
//                                             (
//                                                 previousQuestion?.visited ??
//                                                 false
//                                             ),
//                                     };
//                                 }
//                             ),
//                     })
//                 )
//         );
//     }, [
//         answerState,
//         currentQuestionIndex,
//         currentSectionIndex,
//         sections,
//         markedQuestionIds,
//     ]);

//     const currentSection =
//         sections[currentSectionIndex];

//     const currentSectionType =
//         currentSection?.section_type;

//     const currentQuestion =
//         currentSection?.questions?.[
//         currentQuestionIndex
//         ] ?? null;

//     const isLastQuestion =
//         currentQuestionIndex >=
//         (
//             currentSection?.questions
//                 ?.length ?? 1
//         ) -
//         1;

//     const isFirstQuestion =
//         currentQuestionIndex === 0;

//     const currentQuestionId =
//         resolveQuestionId(
//             currentSectionType,
//             currentQuestion
//         );

//     function toggleMarkedStatus(
//         questionId
//     ) {
//         if (
//             questionId === undefined ||
//             questionId === null
//         ) {
//             return;
//         }

//         setMarkLoading(true);

//         const wasMarked =
//             markedQuestionIdsRef.current.has(
//                 questionId
//             );

//         const nextMarked =
//             !wasMarked;

//         setMarkedQuestionIds(
//             (prev) => {
//                 const updated =
//                     new Set(prev);

//                 if (nextMarked) {
//                     updated.add(
//                         questionId
//                     );
//                 } else {
//                     updated.delete(
//                         questionId
//                     );
//                 }

//                 return updated;
//             }
//         );

//         fireMarkedEvent(
//             questionId,
//             {
//                 section_name:
//                     currentSection?.section_name,
//                 section_type:
//                     currentSection?.section_type,
//             },
//             nextMarked
//         );

//         setMarkLoading(false);
//     }

//     const currentMarkedStatus =
//         statusWiseQuestions?.[
//             currentSectionIndex
//         ]?.questions?.find(
//             (question) =>
//                 question.question_id ===
//                 currentQuestionId
//         )?.marked || false;

//     const anyButtonLoading =
//         markLoading ||
//         prevLoading ||
//         nextLoading ||
//         saveNextLoading;

//     const commonQuestionProps = {
//         sectionName:
//             currentSection?.section_name,
//         sectionType:
//             currentSection?.section_type,
//         sectionAnswerState:
//             answerState,
//         answerState,
//         onTrackingEvent:
//             handleTrackingEvent,
//     };

//     return (
//         <div className="w-screen h-screen flex overflow-hidden">
//             <Watermark />

//             {showBackBlockedOverlay && (
//                 <BackNavigationBlockedOverlay
//                     onResume={
//                         handleResumeFromBackBlock
//                     }
//                 />
//             )}

//             {activeViolation && (
//                 <ViolationOverlay
//                     violation={
//                         activeViolation
//                     }
//                     violationCount={
//                         penalizingCount
//                     }
//                     onDismiss={
//                         handleDismissViolation
//                     }
//                 />
//             )}

//             <ModalComponent
//                 isOpen={
//                     showReportError
//                 }
//                 onClose={() =>
//                     setShowReportError(
//                         false
//                     )
//                 }
//                 title="Report an Error"
//             >
//                 <ReportModal
//                     serial={
//                         currentQuestionIndex +
//                         1
//                     }
//                     questionId={
//                         currentQuestion?.question_id
//                     }
//                     onClose={() =>
//                         setShowReportError(
//                             false
//                         )
//                     }
//                 />
//             </ModalComponent>

//             <QuestionsModal
//                 isOpen={
//                     showQuestions
//                 }
//                 handleClose={() =>
//                     setShowQuestions(
//                         false
//                     )
//                 }
//                 questions={
//                     currentSection?.questions ||
//                     []
//                 }
//                 sectionType={
//                     currentSection?.section_type
//                 }
//             />

//             <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
//                 <div className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden">
//                     <div
//                         className="flex gap-2 overflow-x-auto flex-1 min-w-0"
//                         style={{
//                             scrollbarWidth:
//                                 "none",
//                             msOverflowStyle:
//                                 "none",
//                         }}
//                     >
//                         {sections.map(
//                             (
//                                 section,
//                                 index
//                             ) => (
//                                 <div
//                                     key={
//                                         index
//                                     }
//                                     title={
//                                         section.section_name
//                                     }
//                                     className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200"
//                                     style={{
//                                         cursor:
//                                             "default",
//                                         background:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "#203B72"
//                                                 : "#ffffff",
//                                         color:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "#ffffff"
//                                                 : "#374151",
//                                         border:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "none"
//                                                 : "1px solid #D1D5DB",
//                                         boxShadow:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "0 2px 6px rgba(32,59,114,0.25)"
//                                                 : "none",
//                                     }}
//                                 >
//                                     {
//                                         section.section_name
//                                     }
//                                 </div>
//                             )
//                         )}
//                     </div>

//                     {!isFullscreen && (
//                         <button
//                             onClick={
//                                 goFullscreen
//                             }
//                             title="Enter Fullscreen"
//                             className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
//                             style={{
//                                 background:
//                                     "#203B72",
//                                 boxShadow:
//                                     "0 2px 8px rgba(32,59,114,0.25)",
//                             }}
//                             onMouseEnter={(
//                                 event
//                             ) => {
//                                 event.currentTarget.style.background =
//                                     "#162c58";
//                             }}
//                             onMouseLeave={(
//                                 event
//                             ) => {
//                                 event.currentTarget.style.background =
//                                     "#203B72";
//                             }}
//                         >
//                             <MdFullscreen
//                                 size={16}
//                             />{" "}
//                             Fullscreen
//                         </button>
//                     )}
//                 </div>

//                 <div className="flex-1 overflow-y-auto p-7">
//                     {!resumeReady ? (
//                         <div className="flex justify-center items-center h-full">
//                             <ClipLoader
//                                 size={50}
//                                 color="#203B72"
//                             />
//                         </div>
//                     ) : currentSectionType ===
//                         "coding" ? (
//                         codeQuestionFalseLoading ? (
//                             <div className="flex justify-center items-center h-full">
//                                 <ClipLoader
//                                     size={
//                                         50
//                                     }
//                                     color="#203B72"
//                                 />
//                             </div>
//                         ) : (
//                             <CodingQuestionV4
//                                 key={`coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                                 {...commonQuestionProps}
//                                 ref={
//                                     currentQuestionRef
//                                 }
//                                 section={
//                                     currentSection?.section_name
//                                 }
//                                 questionDetails={
//                                     currentQuestion
//                                 }
//                                 setAnswer={
//                                     handleSetAnswer
//                                 }
//                                 index={
//                                     currentQuestionIndex +
//                                     1
//                                 }
//                                 addViolation={
//                                     addViolation
//                                 }
//                             />
//                         )
//                     ) : currentSectionType ===
//                         "psycometric" ? (
//                         <PsycometricQuestionV4
//                             key={`psy-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                             {...commonQuestionProps}
//                             ref={
//                                 currentQuestionRef
//                             }
//                             questionDetails={
//                                 currentQuestion
//                             }
//                             setAnswer={
//                                 handleSetAnswer
//                             }
//                             index={
//                                 currentQuestionIndex +
//                                 1
//                             }
//                         />
//                     ) : (
//                         <NonCodingQuestionV4
//                             key={`non-coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                             {...commonQuestionProps}
//                             ref={
//                                 currentQuestionRef
//                             }
//                             questionDetails={
//                                 currentQuestion
//                             }
//                             parentQuestionText={
//                                 currentQuestion?.parent_question_text
//                             }
//                             setAnswer={
//                                 handleSetAnswer
//                             }
//                             index={
//                                 currentQuestionIndex
//                             }
//                         />
//                     )}
//                 </div>

//                 {currentSectionType !==
//                     "coding" && (
//                         <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//                             <button
//                                 style={{
//                                     width: 200,
//                                 }}
//                                 className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                                     ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                                     : "bg-[#B80003] hover:bg-red-900 text-white"
//                                     }`}
//                                 onClick={() =>
//                                     toggleMarkedStatus(
//                                         currentQuestionId
//                                     )
//                                 }
//                                 disabled={
//                                     anyButtonLoading
//                                 }
//                             >
//                                 {markLoading ? (
//                                     <ClipLoader
//                                         size={
//                                             20
//                                         }
//                                         color={
//                                             currentMarkedStatus
//                                                 ? "#000"
//                                                 : "#fff"
//                                         }
//                                     />
//                                 ) : currentMarkedStatus ? (
//                                     "Unmark Review"
//                                 ) : (
//                                     "Mark for Review"
//                                 )}
//                             </button>

//                             <div className="flex gap-2">
//                                 <button
//                                     style={{
//                                         width: 120,
//                                     }}
//                                     className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isFirstQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "prev"
//                                         )
//                                     }
//                                 >
//                                     {prevLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Previous"
//                                     )}
//                                 </button>

//                                 <button
//                                     style={{
//                                         width: 120,
//                                     }}
//                                     className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isLastQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "next"
//                                         )
//                                     }
//                                 >
//                                     {nextLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Next"
//                                     )}
//                                 </button>
//                             </div>

//                             <button
//                                 className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-5 min-w-[140px] cursor-pointer hover:bg-blue-950 transition-all duration-300"
//                                 onClick={() =>
//                                     handleNavigation(
//                                         "section"
//                                     )
//                                 }
//                                 disabled={
//                                     anyButtonLoading
//                                 }
//                             >
//                                 {saveNextLoading ? (
//                                     <ClipLoader size={20} color="#fff" />
//                                 ) : currentSectionIndex < sections.length - 1 ? (
//                                     "Submit Section"
//                                 ) : (
//                                     "Submit Test"
//                                 )}
//                             </button>
//                         </div>
//                     )}
//             </div>

//             <div
//                 className="w-[22vw] h-screen overflow-y-auto"
//                 style={{
//                     boxShadow:
//                         "4px 0 15px rgba(0,0,0,0.5)",
//                 }}
//             >
//                 <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
//                     <p className="font-semibold text-md">
//                         Time Left
//                     </p>
//                 </div>

//                 <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
//                     <span className="text-[#203B72] text-md">
//                         Remaining Time
//                     </span>

//                     <Timer
//                         time={time}
//                         onFinish={
//                             handleAutoSubmit
//                         }
//                         currentSectionIndex={
//                             currentSectionIndex
//                         }
//                     />
//                 </div>

//                 <div className="w-full flex px-4 justify-between items-center my-10">
//                     <div
//                         className="flex justify-between items-center cursor-pointer gap-1 text-md"
//                         onClick={() =>
//                             setShowReportError(
//                                 true
//                             )
//                         }
//                     >
//                         <BiSolidError className="text-[#203B72]" />

//                         <span className="text-[#203B72] font-semibold text-sm">
//                             Report an error
//                         </span>
//                     </div>

//                     <div
//                         className="flex justify-between items-center cursor-pointer gap-1 text-md"
//                         onClick={() =>
//                             setShowQuestions(
//                                 true
//                             )
//                         }
//                     >
//                         <BsQuestionSquare className="text-[#203B72]" />

//                         <span className="text-[#203B72] font-semibold text-sm">
//                             Question Paper
//                         </span>
//                     </div>
//                 </div>

//                 {currentSectionType ===
//                     "coding" && (
//                         <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//                             <p className="text-[#203B72] font-semibold text-sm self-start">
//                                 Question{" "}
//                                 {currentQuestionIndex +
//                                     1}{" "}
//                                 /{" "}
//                                 {
//                                     currentSection
//                                         ?.questions
//                                         ?.length
//                                 }
//                             </p>

//                             <div className="flex gap-2 w-full">
//                                 <button
//                                     className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isFirstQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "prev"
//                                         )
//                                     }
//                                 >
//                                     {prevLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Previous"
//                                     )}
//                                 </button>

//                                 <button
//                                     className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isLastQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "next"
//                                         )
//                                     }
//                                 >
//                                     {nextLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Next"
//                                     )}
//                                 </button>
//                             </div>

//                             <button
//                                 className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300 min-w-[140px]"
//                                 onClick={() =>
//                                     handleNavigation(
//                                         "section"
//                                     )
//                                 }
//                                 disabled={
//                                     anyButtonLoading
//                                 }
//                             >
//                                 {saveNextLoading ? (
//                                     <ClipLoader
//                                         size={20}
//                                         color="#fff"
//                                     />
//                                 ) : currentSectionIndex < sections.length - 1 ? (
//                                     "Submit Section"
//                                 ) : (
//                                     "Submit Test"
//                                 )}
//                             </button>
//                         </div>
//                     )}

//                 {currentSectionType !==
//                     "coding" && (
//                         <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//                             <QuestionIndex
//                                 data={
//                                     statusWiseQuestions[
//                                     currentSectionIndex
//                                     ]
//                                 }
//                                 questionNumber={
//                                     currentSection
//                                         ?.questions
//                                         ?.length
//                                 }
//                                 navigateQuestion={(
//                                     index
//                                 ) =>
//                                     handleNavigation(
//                                         index
//                                     )
//                                 }
//                                 traversingIndexLoading={
//                                     traversingIndexLoading
//                                 }
//                                 prevLoading={
//                                     prevLoading
//                                 }
//                                 nextLoading={
//                                     nextLoading
//                                 }
//                             />
//                         </div>
//                     )}
//             </div>
//         </div>
//     );
// }

//---------------------------------

// import {
//     useState,
//     useEffect,
//     useRef,
//     useMemo,
//     useCallback,
// } from "react";
// import CodingQuestionV4 from "./CodingQuestionV4";
// import NonCodingQuestionV4 from "./NonCodingQuestionV4";
// import PsycometricQuestionV4 from "./PsychometricQuestionV4";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import {
//     upsertExamTime,
//     createAnswerEvent,
//     storeViolations,
//     sendExamHeartbeat,
// } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndexV4";
// import Timer from "./TimerV4";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "../assessments-new/QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "../assessments-new/ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
// import {
//     MdOutlineScreenShare,
//     MdVideocamOff,
//     MdMicOff,
//     MdContentCopy,
//     MdContentCut,
//     MdContentPaste,
//     MdFullscreen,
//     MdFullscreenExit,
//     MdWarning,
//     MdBlock,
//     MdCheckCircle,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";

// const VIOLATION_META = {
//     window_blur: {
//         icon: TbWindowMinimize,
//         label: "Window Focus Lost",
//         color: "#E65100",
//         bgColor: "#FFF3E0",
//         borderColor: "#FF6D00",
//         description:
//             "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment.",
//     },
//     window_focus: null,
//     tab_switch: {
//         icon: MdOutlineScreenShare,
//         label: "Tab Switch Detected",
//         color: "#B71C1C",
//         bgColor: "#FFEBEE",
//         borderColor: "#D32F2F",
//         description:
//             "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited.",
//     },
//     tab_visible: null,
//     fullscreen_exit: {
//         icon: MdFullscreenExit,
//         label: "Fullscreen Exited",
//         color: "#4A148C",
//         bgColor: "#F3E5F5",
//         borderColor: "#7B1FA2",
//         description:
//             "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar.",
//     },
//     fullscreen_enter: null,
//     copy: {
//         icon: MdContentCopy,
//         label: "Copy Attempt Detected",
//         color: "#B71C1C",
//         bgColor: "#FFEBEE",
//         borderColor: "#D32F2F",
//         description:
//             "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies.",
//     },
//     cut: {
//         icon: MdContentCut,
//         label: "Cut Attempt Detected",
//         color: "#B71C1C",
//         bgColor: "#FFEBEE",
//         borderColor: "#D32F2F",
//         description:
//             "You attempted to cut content from the exam. This action is not permitted during the assessment.",
//     },
//     paste: {
//         icon: MdContentPaste,
//         label: "Paste Attempt Detected",
//         color: "#E65100",
//         bgColor: "#FFF3E0",
//         borderColor: "#FF6D00",
//         description:
//             "You attempted to paste content into the exam. Pasting external content is strictly prohibited.",
//     },
//     camera_off: {
//         icon: MdVideocamOff,
//         label: "Camera Turned Off",
//         color: "#1A237E",
//         bgColor: "#E8EAF6",
//         borderColor: "#3949AB",
//         description:
//             "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment.",
//     },
//     camera_on: null,
//     mic_off: {
//         icon: MdMicOff,
//         label: "Microphone Turned Off",
//         color: "#1A237E",
//         bgColor: "#E8EAF6",
//         borderColor: "#3949AB",
//         description:
//             "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment.",
//     },
//     mic_on: null,
// };

// const PENALIZING_TYPES = new Set([
//     "window_blur",
//     "tab_switch",
//     "fullscreen_exit",
//     "copy",
//     "cut",
//     "paste",
//     "camera_off",
//     "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5;

// const EXAM_TYPE_MAP = {
//     "non-coding": "aptitude",
//     psycometric: "psychometric",
//     coding: "coding",
// };

// const HEARTBEAT_INTERVAL_MS = 5000;
// const MARKED_EVENT_TYPE = "marked";

// // ==================================================
// // PROCTOR SESSION ID VALIDITY CHECK
// //
// // Some upstream callers pass the literal string "NULL"
// // (instead of a real null/undefined) when there is no
// // active proctor session. This helper treats that case
// // the same as null/undefined/empty so proctored-exam
// // checks behave correctly regardless of which "empty"
// // representation was passed in.
// // ==================================================
// function isProctorSessionActive(proctorSessionId) {
//     if (
//         proctorSessionId === null ||
//         proctorSessionId === undefined ||
//         (
//             typeof proctorSessionId === "string" &&
//             proctorSessionId.trim() === ""
//         )
//     ) {
//         return null;
//     }

//     if (
//         typeof proctorSessionId === "string" &&
//         proctorSessionId.trim().toUpperCase() === "NULL"
//     ) {
//         return false;
//     }

//     return true;
// }

// function normalizeStudentAnswers(studentAnswers) {
//     if (!studentAnswers) return [];

//     if (Array.isArray(studentAnswers)) {
//         return studentAnswers;
//     }

//     if (Array.isArray(studentAnswers.answers)) {
//         return studentAnswers.answers;
//     }

//     if (Array.isArray(studentAnswers.data)) {
//         return studentAnswers.data;
//     }

//     if (Array.isArray(studentAnswers.data?.answers)) {
//         return studentAnswers.data.answers;
//     }

//     return [];
// }

// function extractMarkedQuestionIds(studentAnswers) {
//     const markedIds = new Set();

//     if (!studentAnswers) {
//         return markedIds;
//     }

//     const collectFromArray = (arr) => {
//         if (!Array.isArray(arr)) {
//             return;
//         }

//         arr.forEach((entry) => {
//             if (entry === null || entry === undefined) {
//                 return;
//             }

//             if (
//                 typeof entry === "number" ||
//                 typeof entry === "string"
//             ) {
//                 markedIds.add(entry);
//                 return;
//             }

//             if (typeof entry === "object") {
//                 const id =
//                     entry.question_id ??
//                     entry.questionId ??
//                     entry.id;

//                 if (id !== undefined && id !== null) {
//                     markedIds.add(id);
//                 }
//             }
//         });
//     };

//     collectFromArray(studentAnswers.marked_questions);
//     collectFromArray(studentAnswers.markedQuestions);
//     collectFromArray(studentAnswers.data?.marked_questions);
//     collectFromArray(studentAnswers.data?.markedQuestions);

//     const sections = normalizeStudentAnswers(studentAnswers);

//     sections.forEach((section) => {
//         if (!section) {
//             return;
//         }

//         collectFromArray(section.marked_questions);
//         collectFromArray(section.markedQuestions);

//         if (Array.isArray(section.answers)) {
//             section.answers.forEach((answer) => {
//                 if (
//                     answer &&
//                     (
//                         answer.marked === true ||
//                         answer.is_marked === true
//                     )
//                 ) {
//                     const id =
//                         answer.question_id ??
//                         answer.questionId;

//                     if (id !== undefined && id !== null) {
//                         markedIds.add(id);
//                     }
//                 }
//             });
//         }
//     });

//     return markedIds;
// }

// function hasUsefulAnswer(answer) {
//     const value = answer?.answer_given;

//     if (Array.isArray(value)) {
//         return value.length > 0;
//     }

//     if (typeof value === "string") {
//         return value.trim() !== "";
//     }

//     return value !== null && value !== undefined;
// }

// function getSectionKey(section) {
//     return `${section?.section_name ?? ""}__${section?.section_type ?? ""}`;
// }

// function getSavedTimeSpentSeconds(savedTimeSpent) {
//     if (
//         savedTimeSpent === null ||
//         savedTimeSpent === undefined
//     ) {
//         return null;
//     }

//     if (
//         typeof savedTimeSpent === "number" ||
//         typeof savedTimeSpent === "string"
//     ) {
//         const numericValue = Number(savedTimeSpent);

//         return Number.isFinite(numericValue) && numericValue >= 0
//             ? numericValue
//             : null;
//     }

//     if (typeof savedTimeSpent !== "object") {
//         return null;
//     }

//     const secondCandidates = [
//         savedTimeSpent.seconds,
//         savedTimeSpent.totalSeconds,
//         savedTimeSpent.total_seconds,
//         savedTimeSpent.timeSpent,
//         savedTimeSpent.time_spent,
//         savedTimeSpent.timeSpentSeconds,
//         savedTimeSpent.time_spent_seconds,
//     ];

//     for (const value of secondCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue;
//         }
//     }

//     const minuteCandidates = [
//         savedTimeSpent.minutes,
//         savedTimeSpent.totalMinutes,
//         savedTimeSpent.total_minutes,
//     ];

//     for (const value of minuteCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue * 60;
//         }
//     }

//     return null;
// }

// function getSavedSectionTimeSpentSeconds(savedSection) {
//     if (
//         !savedSection ||
//         typeof savedSection !== "object"
//     ) {
//         return null;
//     }

//     const secondCandidates = [
//         savedSection.timeSpent,
//         savedSection.time_spent,
//         savedSection.timeSpentSeconds,
//         savedSection.time_spent_seconds,
//     ];

//     for (const value of secondCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue;
//         }
//     }

//     const minuteCandidates = [
//         savedSection.timeSpentMinutes,
//         savedSection.time_spent_minutes,
//     ];

//     for (const value of minuteCandidates) {
//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             continue;
//         }

//         const numericValue = Number(value);

//         if (
//             Number.isFinite(numericValue) &&
//             numericValue >= 0
//         ) {
//             return numericValue * 60;
//         }
//     }

//     return null;
// }

// function deriveResumePositionFromTotalTime(
//     totalElapsedSeconds,
//     sections
// ) {
//     if (
//         !Array.isArray(sections) ||
//         sections.length === 0
//     ) {
//         return {
//             sectionIndex: 0,
//             elapsedInSection: 0,
//         };
//     }

//     const safeTotalElapsed = Math.max(
//         0,
//         Number(totalElapsedSeconds) || 0
//     );

//     let remainingElapsed = safeTotalElapsed;

//     for (let i = 0; i < sections.length; i++) {
//         const fullSecs = Math.max(
//             0,
//             Number(sections[i]?.duration ?? 0) * 60
//         );

//         if (i === sections.length - 1) {
//             return {
//                 sectionIndex: i,
//                 elapsedInSection: Math.min(
//                     fullSecs,
//                     remainingElapsed
//                 ),
//             };
//         }

//         if (remainingElapsed < fullSecs) {
//             return {
//                 sectionIndex: i,
//                 elapsedInSection: remainingElapsed,
//             };
//         }

//         remainingElapsed -= fullSecs;
//     }

//     return {
//         sectionIndex: sections.length - 1,
//         elapsedInSection: Math.max(
//             0,
//             Number(
//                 sections[sections.length - 1]?.duration ?? 0
//             ) * 60
//         ),
//     };
// }

// function computeResumeState(
//     studentAnswers,
//     sections,
//     savedTimeSpent = null,
//     additionalResumeTimeSpentSeconds = 0
// ) {
//     const savedSections =
//         normalizeStudentAnswers(studentAnswers);

//     if (
//         !Array.isArray(sections) ||
//         sections.length === 0
//     ) {
//         return {
//             initialAnswerState: [],
//             resumeSectionIndex: 0,
//             remainingTimePerSection: {},
//         };
//     }

//     const savedSectionMap = {};
//     const savedSectionNameMap = {};

//     for (const saved of savedSections) {
//         if (!saved) {
//             continue;
//         }

//         savedSectionMap[getSectionKey(saved)] = saved;

//         if (saved.section_name) {
//             savedSectionNameMap[saved.section_name] = saved;
//         }
//     }

//     const getSavedForSection = (section) => {
//         return (
//             savedSectionMap[getSectionKey(section)] ||
//             savedSectionNameMap[section?.section_name] ||
//             null
//         );
//     };

//     const initialAnswerState = [];

//     for (const section of sections) {
//         const saved = getSavedForSection(section);

//         if (
//             !saved ||
//             !Array.isArray(saved.answers) ||
//             saved.answers.length === 0
//         ) {
//             continue;
//         }

//         const answers = saved.answers
//             .filter(hasUsefulAnswer)
//             .map((answer) => ({
//                 question_id: answer.question_id,
//                 question_name:
//                     answer.question_name ?? null,
//                 answer_given:
//                     answer.answer_given,
//                 language:
//                     answer.language ?? null,
//                 parent_id:
//                     answer.parent_id ?? null,
//                 order:
//                     answer.order ?? 0,
//             }));

//         if (answers.length === 0) {
//             continue;
//         }

//         initialAnswerState.push({
//             section_name:
//                 section.section_name,
//             section_type:
//                 section.section_type,
//             uuid:
//                 section.uuid ??
//                 saved.uuid ??
//                 null,
//             answers,
//         });
//     }

//     let latestSavedSectionIndex = -1;

//     for (let i = 0; i < sections.length; i++) {
//         if (getSavedForSection(sections[i])) {
//             latestSavedSectionIndex = i;
//         }
//     }

//     const totalElapsedSeconds =
//         getSavedTimeSpentSeconds(savedTimeSpent);

//     const additionalElapsedSeconds =
//         Math.max(
//             0,
//             Number(additionalResumeTimeSpentSeconds) || 0
//         );

//     const effectiveTotalElapsedSeconds =
//         totalElapsedSeconds !== null
//             ? Math.max(
//                 0,
//                 totalElapsedSeconds +
//                 additionalElapsedSeconds
//             )
//             : null;

//     const hasTotalElapsedTime =
//         effectiveTotalElapsedSeconds !== null &&
//         effectiveTotalElapsedSeconds > 0;

//     let resumeSectionIndex =
//         latestSavedSectionIndex >= 0
//             ? latestSavedSectionIndex
//             : 0;

//     let derivedElapsedInSection = null;

//     if (
//         latestSavedSectionIndex < 0 &&
//         hasTotalElapsedTime
//     ) {
//         const derivedPosition =
//             deriveResumePositionFromTotalTime(
//                 effectiveTotalElapsedSeconds,
//                 sections
//             );

//         resumeSectionIndex =
//             derivedPosition.sectionIndex;

//         derivedElapsedInSection =
//             derivedPosition.elapsedInSection;
//     }

//     const remainingTimePerSection = {};

//     for (let i = 0; i < sections.length; i++) {
//         const fullSecs = Math.max(
//             0,
//             Number(sections[i]?.duration ?? 0) * 60
//         );

//         if (i < resumeSectionIndex) {
//             remainingTimePerSection[i] = 0;
//             continue;
//         }

//         if (i > resumeSectionIndex) {
//             remainingTimePerSection[i] = fullSecs;
//             continue;
//         }

//         const saved =
//             getSavedForSection(sections[i]);

//         const savedSectionElapsed =
//             getSavedSectionTimeSpentSeconds(saved);

//         if (savedSectionElapsed !== null) {
//             const effectiveSavedSectionElapsed =
//                 Math.max(
//                     0,
//                     savedSectionElapsed +
//                     additionalElapsedSeconds
//                 );

//             remainingTimePerSection[i] =
//                 Math.max(
//                     0,
//                     fullSecs -
//                     effectiveSavedSectionElapsed
//                 );

//             continue;
//         }

//         if (derivedElapsedInSection !== null) {
//             remainingTimePerSection[i] =
//                 Math.max(
//                     0,
//                     fullSecs -
//                     derivedElapsedInSection
//                 );

//             continue;
//         }

//         if (hasTotalElapsedTime) {
//             const fullSecondsBeforeCurrentSection =
//                 sections
//                     .slice(0, i)
//                     .reduce(
//                         (sum, section) =>
//                             sum +
//                             Math.max(
//                                 0,
//                                 Number(
//                                     section?.duration ?? 0
//                                 ) * 60
//                             ),
//                         0
//                     );

//             if (
//                 effectiveTotalElapsedSeconds >=
//                 fullSecondsBeforeCurrentSection
//             ) {
//                 const fallbackElapsedInCurrentSection =
//                     Math.min(
//                         fullSecs,
//                         Math.max(
//                             0,
//                             effectiveTotalElapsedSeconds -
//                             fullSecondsBeforeCurrentSection
//                         )
//                     );

//                 remainingTimePerSection[i] =
//                     Math.max(
//                         0,
//                         fullSecs -
//                         fallbackElapsedInCurrentSection
//                     );

//                 continue;
//             }
//         }

//         remainingTimePerSection[i] = fullSecs;
//     }

//     return {
//         initialAnswerState,
//         resumeSectionIndex,
//         remainingTimePerSection,
//     };
// }

// function resolveQuestionId(sectionType, question) {
//     if (!question) {
//         return null;
//     }

//     return (
//         sectionType === "coding" ||
//         sectionType === "psycometric"
//     )
//         ? question.id ?? null
//         : question.question_id ?? null;
// }

// function flattenNonCodingQuestions(sections) {
//     return sections.map((section) => {
//         if (
//             !section.questions ||
//             section.section_type !== "non-coding"
//         ) {
//             return section;
//         }

//         const flat = [];

//         for (const question of section.questions) {
//             if (
//                 (
//                     question.type === "grouped" ||
//                     Array.isArray(question.sub_questions)
//                 ) &&
//                 Array.isArray(question.sub_questions)
//             ) {
//                 question.sub_questions.forEach(
//                     (child) =>
//                         flat.push({
//                             question_text:
//                                 child.question_text,
//                             question_id:
//                                 child.question_id,
//                             type:
//                                 child.type || "MCQ",
//                             answers:
//                                 child.answers,
//                             order:
//                                 child.order,
//                             parent_question_text:
//                                 question.question_text,
//                             parent_id:
//                                 question.question_id,
//                         })
//                 );
//             } else {
//                 flat.push({
//                     ...question,
//                     parent_question_text: null,
//                     parent_id: 0,
//                 });
//             }
//         }

//         return {
//             ...section,
//             questions: flat,
//         };
//     });
// }

// function makeTimestamp() {
//     return new Date().toLocaleString("en-IN", {
//         year: "numeric",
//         month: "short",
//         day: "2-digit",
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//         hour12: false,
//     });
// }

// function goFullscreen() {
//     const element = document.documentElement;

//     if (element.requestFullscreen) {
//         element.requestFullscreen();
//     } else if (element.webkitRequestFullscreen) {
//         element.webkitRequestFullscreen();
//     } else if (element.msRequestFullscreen) {
//         element.msRequestFullscreen();
//     }
// }

// function exitFullscreen() {
//     try {
//         if (!document.fullscreenElement) {
//             return;
//         }

//         const promise =
//             document.exitFullscreen?.() ||
//             document.webkitExitFullscreen?.() ||
//             document.msExitFullscreen?.();

//         if (
//             promise &&
//             typeof promise.catch === "function"
//         ) {
//             promise.catch((err) =>
//                 console.warn("[exitFullscreen]", err)
//             );
//         }
//     } catch (err) {
//         console.warn(
//             "[exitFullscreen] error:",
//             err
//         );
//     }
// }

// function Watermark() {
//     const userData = (() => {
//         try {
//             return (
//                 JSON.parse(
//                     localStorage.getItem("userData")
//                 ) || {}
//             );
//         } catch {
//             return {};
//         }
//     })();

//     const name =
//         [
//             userData.first_name,
//             userData.last_name,
//         ]
//             .filter(Boolean)
//             .join(" ") || "Student";

//     const email = userData.email || "";

//     const text = email
//         ? `${name} · ${email}`
//         : name;

//     return (
//         <div
//             aria-hidden="true"
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 pointerEvents: "none",
//                 zIndex: 9998,
//                 overflow: "hidden",
//             }}
//         >
//             {Array.from({ length: 8 }).map((_, row) =>
//                 Array.from({ length: 5 }).map((_, col) => (
//                     <div
//                         key={`${row}-${col}`}
//                         style={{
//                             position: "absolute",
//                             top: `${row * 14 +
//                                 (col % 2 === 0 ? 0 : 7)
//                                 }%`,
//                             left: `${col * 22}%`,
//                             transform: "rotate(-25deg)",
//                             fontSize: "15px",
//                             fontWeight: 500,
//                             color: "rgba(0,0,0,0.07)",
//                             whiteSpace: "nowrap",
//                             userSelect: "none",
//                             lineHeight: 1.4,
//                             letterSpacing: "0.02em",
//                         }}
//                     >
//                         {text}
//                     </div>
//                 ))
//             )}
//         </div>
//     );
// }

// function BackNavigationBlockedOverlay({
//     onResume,
// }) {
//     return (
//         <div
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 zIndex: 99998,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor:
//                     "rgba(0,0,0,0.72)",
//                 backdropFilter: "blur(4px)",
//                 WebkitBackdropFilter: "blur(4px)",
//                 fontFamily:
//                     "'Segoe UI',system-ui,sans-serif",
//             }}
//         >
//             <div
//                 style={{
//                     position: "relative",
//                     background: "#FFF",
//                     borderRadius: 18,
//                     width: "min(92vw,440px)",
//                     boxShadow:
//                         "0 28px 70px rgba(0,0,0,0.45), 0 0 0 1px #20334040",
//                     overflow: "hidden",
//                     animation:
//                         "backBlockSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",
//                 }}
//             >
//                 <div
//                     style={{
//                         height: 6,
//                         background:
//                             "linear-gradient(90deg,#203B72,#10A4DE)",
//                     }}
//                 />

//                 <div
//                     style={{
//                         padding: "26px 26px 20px",
//                         display: "flex",
//                         flexDirection: "column",
//                         alignItems: "center",
//                         textAlign: "center",
//                     }}
//                 >
//                     <div
//                         style={{
//                             width: 56,
//                             height: 56,
//                             borderRadius: "50%",
//                             background: "#EAF1FB",
//                             border:
//                                 "2px solid #203B72",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             marginBottom: 14,
//                         }}
//                     >
//                         <MdBlock
//                             size={28}
//                             color="#203B72"
//                         />
//                     </div>

//                     <h2
//                         style={{
//                             margin: 0,
//                             fontSize: 18,
//                             fontWeight: 700,
//                             color: "#203B72",
//                             lineHeight: 1.35,
//                         }}
//                     >
//                         Navigation Disabled During Exam
//                     </h2>

//                     <p
//                         style={{
//                             margin: "10px 0 0",
//                             fontSize: 13.5,
//                             color: "#4B5563",
//                             lineHeight: 1.6,
//                         }}
//                     >
//                         You cannot go back to a previous page while the
//                         assessment is in progress, whether by using the
//                         browser's back button, a mouse back button, or a
//                         trackpad back gesture. Please continue with your
//                         exam.
//                     </p>
//                 </div>

//                 <div
//                     style={{
//                         padding: "0 26px 26px",
//                         display: "flex",
//                         justifyContent: "center",
//                     }}
//                 >
//                     <button
//                         onClick={onResume}
//                         autoFocus
//                         style={{
//                             background:
//                                 "linear-gradient(135deg,#203B72,#10A4DE)",
//                             color: "#fff",
//                             border: "none",
//                             borderRadius: 10,
//                             padding: "12px 40px",
//                             fontSize: 14,
//                             fontWeight: 700,
//                             cursor: "pointer",
//                             letterSpacing: "0.3px",
//                             boxShadow:
//                                 "0 4px 14px rgba(32,59,114,0.4)",
//                             transition:
//                                 "opacity 0.2s,transform 0.15s",
//                         }}
//                         onMouseEnter={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "0.9";
//                             e.currentTarget.style.transform =
//                                 "translateY(-1px)";
//                         }}
//                         onMouseLeave={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "1";
//                             e.currentTarget.style.transform =
//                                 "translateY(0)";
//                         }}
//                     >
//                         Resume Exam
//                     </button>
//                 </div>
//             </div>

//             <style>
//                 {`@keyframes backBlockSlideUp{from{opacity:0;transform:translateY(24px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}`}
//             </style>
//         </div>
//     );
// }

// function ViolationOverlay({
//     violation,
//     violationCount,
//     onDismiss,
// }) {
//     const meta = violation
//         ? VIOLATION_META[violation.violation_type]
//         : null;

//     if (!meta) {
//         return null;
//     }

//     const Icon = meta.icon;

//     const isNearLimit =
//         violationCount >=
//         AUTO_SUBMIT_THRESHOLD - 1;

//     const isAtLimit =
//         violationCount >=
//         AUTO_SUBMIT_THRESHOLD;

//     return (
//         <div
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 zIndex: 99999,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor:
//                     "rgba(0,0,0,0.82)",
//                 backdropFilter: "blur(6px)",
//                 WebkitBackdropFilter: "blur(6px)",
//                 fontFamily:
//                     "'Segoe UI',system-ui,sans-serif",
//             }}
//         >
//             {[520, 420].map((size, i) => (
//                 <div
//                     key={size}
//                     style={{
//                         position: "absolute",
//                         width: size,
//                         height: size,
//                         borderRadius: "50%",
//                         border: `2px solid ${meta.borderColor}`,
//                         opacity:
//                             i === 0 ? 0.18 : 0.12,
//                         animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"
//                             }`,
//                     }}
//                 />
//             ))}

//             <div
//                 style={{
//                     position: "relative",
//                     background: "#FFF",
//                     borderRadius: 20,
//                     width: "min(92vw,500px)",
//                     boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`,
//                     overflow: "hidden",
//                     animation:
//                         "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)",
//                 }}
//             >
//                 <div
//                     style={{
//                         height: 6,
//                         background: `linear-gradient(90deg,${meta.borderColor},${meta.color})`,
//                     }}
//                 />

//                 <div
//                     style={{
//                         background: meta.bgColor,
//                         padding: "28px 28px 20px",
//                         borderBottom: `1px solid ${meta.borderColor}25`,
//                         display: "flex",
//                         alignItems: "flex-start",
//                         gap: 16,
//                     }}
//                 >
//                     <div
//                         style={{
//                             width: 56,
//                             height: 56,
//                             borderRadius: 14,
//                             background: "#fff",
//                             border: `2px solid ${meta.borderColor}`,
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             flexShrink: 0,
//                             boxShadow: `0 4px 12px ${meta.borderColor}30`,
//                         }}
//                     >
//                         <Icon
//                             size={28}
//                             color={meta.color}
//                         />
//                     </div>

//                     <div style={{ flex: 1 }}>
//                         <div
//                             style={{
//                                 display: "inline-flex",
//                                 alignItems: "center",
//                                 gap: 5,
//                                 background: meta.color,
//                                 color: "#fff",
//                                 fontSize: 10,
//                                 fontWeight: 700,
//                                 letterSpacing: "1.5px",
//                                 textTransform: "uppercase",
//                                 padding: "3px 10px",
//                                 borderRadius: 20,
//                                 marginBottom: 8,
//                             }}
//                         >
//                             <MdWarning size={11} />{" "}
//                             Violation Detected
//                         </div>

//                         <h2
//                             style={{
//                                 margin: 0,
//                                 fontSize: 19,
//                                 fontWeight: 700,
//                                 color: meta.color,
//                                 lineHeight: 1.3,
//                             }}
//                         >
//                             {meta.label}
//                         </h2>
//                     </div>
//                 </div>

//                 <div
//                     style={{
//                         padding: "20px 28px 0",
//                     }}
//                 >
//                     <p
//                         style={{
//                             margin: "0 0 16px",
//                             fontSize: 14,
//                             color: "#374151",
//                             lineHeight: 1.65,
//                         }}
//                     >
//                         {meta.description}
//                     </p>

//                     <div
//                         style={{
//                             background: isAtLimit
//                                 ? "#FFF0F0"
//                                 : isNearLimit
//                                     ? "#FFF8E1"
//                                     : "#F8F9FA",
//                             border: `1px solid ${isAtLimit
//                                 ? "#FFCDD2"
//                                 : isNearLimit
//                                     ? "#FFE082"
//                                     : "#E5E7EB"
//                                 }`,
//                             borderRadius: 10,
//                             padding: "12px 16px",
//                             display: "flex",
//                             alignItems: "center",
//                             gap: 10,
//                             marginBottom: 8,
//                         }}
//                     >
//                         <div
//                             style={{
//                                 display: "flex",
//                                 gap: 5,
//                                 flexWrap: "wrap",
//                                 flex: 1,
//                             }}
//                         >
//                             {Array.from({
//                                 length: Math.max(
//                                     AUTO_SUBMIT_THRESHOLD,
//                                     violationCount
//                                 ),
//                             }).map((_, i) => (
//                                 <div
//                                     key={i}
//                                     style={{
//                                         width: 10,
//                                         height: 10,
//                                         borderRadius: "50%",
//                                         flexShrink: 0,
//                                         transition:
//                                             "background 0.3s",
//                                         background:
//                                             i < violationCount
//                                                 ? isAtLimit
//                                                     ? "#D32F2F"
//                                                     : isNearLimit
//                                                         ? "#F57C00"
//                                                         : "#203B72"
//                                                 : "#E5E7EB",
//                                     }}
//                                 />
//                             ))}
//                         </div>

//                         <span
//                             style={{
//                                 fontSize: 12,
//                                 fontWeight: 700,
//                                 whiteSpace: "nowrap",
//                                 color: isAtLimit
//                                     ? "#B71C1C"
//                                     : isNearLimit
//                                         ? "#E65100"
//                                         : "#6B7280",
//                             }}
//                         >
//                             {violationCount} /{" "}
//                             {AUTO_SUBMIT_THRESHOLD}
//                         </span>
//                     </div>

//                     <div
//                         style={{
//                             background: isAtLimit
//                                 ? "#FFEBEE"
//                                 : isNearLimit
//                                     ? "#FFF3E0"
//                                     : "#EFF6FF",
//                             borderLeft: `3px solid ${isAtLimit
//                                 ? "#D32F2F"
//                                 : isNearLimit
//                                     ? "#FF6D00"
//                                     : "#203B72"
//                                 }`,
//                             borderRadius:
//                                 "0 8px 8px 0",
//                             padding: "10px 14px",
//                             marginBottom: 20,
//                             display: "flex",
//                             alignItems: "flex-start",
//                             gap: 8,
//                         }}
//                     >
//                         <MdWarning
//                             size={16}
//                             color={
//                                 isAtLimit
//                                     ? "#D32F2F"
//                                     : isNearLimit
//                                         ? "#FF6D00"
//                                         : "#203B72"
//                             }
//                             style={{
//                                 flexShrink: 0,
//                                 marginTop: 1,
//                             }}
//                         />

//                         <p
//                             style={{
//                                 margin: 0,
//                                 fontSize: 12.5,
//                                 lineHeight: 1.55,
//                                 color: isAtLimit
//                                     ? "#B71C1C"
//                                     : isNearLimit
//                                         ? "#BF360C"
//                                         : "#1E3A6E",
//                                 fontWeight:
//                                     isNearLimit ||
//                                         isAtLimit
//                                         ? 600
//                                         : 400,
//                             }}
//                         >
//                             {isAtLimit
//                                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
//                                 : isNearLimit
//                                     ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
//                                     : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
//                         </p>
//                     </div>
//                 </div>

//                 <div
//                     style={{
//                         padding: "0 28px 24px",
//                         display: "flex",
//                         justifyContent: "flex-end",
//                     }}
//                 >
//                     <button
//                         onClick={onDismiss}
//                         style={{
//                             background:
//                                 "linear-gradient(135deg,#203B72,#10A4DE)",
//                             color: "#fff",
//                             border: "none",
//                             borderRadius: 10,
//                             padding: "12px 32px",
//                             fontSize: 14,
//                             fontWeight: 700,
//                             cursor: "pointer",
//                             letterSpacing: "0.3px",
//                             boxShadow:
//                                 "0 4px 14px rgba(32,59,114,0.4)",
//                             transition:
//                                 "opacity 0.2s,transform 0.15s",
//                         }}
//                         onMouseEnter={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "0.9";
//                             e.currentTarget.style.transform =
//                                 "translateY(-1px)";
//                         }}
//                         onMouseLeave={(e) => {
//                             e.currentTarget.style.opacity =
//                                 "1";
//                             e.currentTarget.style.transform =
//                                 "translateY(0)";
//                         }}
//                     >
//                         OK, Resume Assessment
//                     </button>
//                 </div>
//             </div>

//             <style>
//                 {`@keyframes pulseRing{0%{transform:scale(0.85);opacity:0.2}70%{transform:scale(1.05);opacity:0.05}100%{transform:scale(1.1);opacity:0}}@keyframes slideUp{from{opacity:0;transform:translateY(30px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}
//             </style>
//         </div>
//     );
// }

// // ==================================================
// // PROCTORED EXAM COMPLETION OVERLAY
// //
// // Shown only for proctored exams, immediately after the
// // existing `proctor-exam-completed` event has been
// // dispatched. It is intentionally NON-DISMISSIBLE: it has
// // no buttons, ignores clicks, and swallows keyboard input
// // (including ESC / Tab / Enter) and the context menu.
// //
// // The overlay stays mounted until the native kiosk/proctor
// // application closes the kiosk session externally. This
// // component never navigates anywhere.
// // ==================================================
// function ProctorSessionClosingOverlay({ status = "closing", onRetry }) {
//     const confirmed = status === "closing";
//     const legacy = status === "legacy";
//     const failed = status === "retry";
//     const containerRef = useRef(null);

//     useEffect(() => {
//         const blockEvent = (event) => {
//             if (failed && (event.key === "Tab" || event.key === "Enter" || event.key === " ")) return;
//             event.preventDefault();
//             event.stopPropagation();

//             if (
//                 typeof event.stopImmediatePropagation ===
//                 "function"
//             ) {
//                 event.stopImmediatePropagation();
//             }

//             return false;
//         };

//         document.addEventListener(
//             "keydown",
//             blockEvent,
//             true
//         );

//         document.addEventListener(
//             "keypress",
//             blockEvent,
//             true
//         );

//         document.addEventListener(
//             "keyup",
//             blockEvent,
//             true
//         );

//         document.addEventListener(
//             "contextmenu",
//             blockEvent,
//             true
//         );

//         try {
//             if (
//                 document.activeElement &&
//                 typeof document.activeElement.blur ===
//                 "function"
//             ) {
//                 document.activeElement.blur();
//             }

//             containerRef.current?.focus();
//         } catch (_) { }

//         return () => {
//             document.removeEventListener(
//                 "keydown",
//                 blockEvent,
//                 true
//             );

//             document.removeEventListener(
//                 "keypress",
//                 blockEvent,
//                 true
//             );

//             document.removeEventListener(
//                 "keyup",
//                 blockEvent,
//                 true
//             );

//             document.removeEventListener(
//                 "contextmenu",
//                 blockEvent,
//                 true
//             );
//         };
//     }, [failed]);

//     return (
//         <div
//             ref={containerRef}
//             role="alertdialog"
//             aria-modal="true"
//             aria-live="assertive"
//             aria-labelledby="proctor-closing-title"
//             aria-describedby="proctor-closing-desc"
//             tabIndex={-1}
//             onClick={(event) => {
//                 if (failed && event.target.closest?.("button")) return;
//                 event.preventDefault();
//                 event.stopPropagation();
//             }}
//             onMouseDown={(event) => {
//                 if (failed && event.target.closest?.("button")) return;
//                 event.preventDefault();
//                 event.stopPropagation();
//             }}
//             onContextMenu={(event) => {
//                 if (failed && event.target.closest?.("button")) return;
//                 event.preventDefault();
//                 event.stopPropagation();
//             }}
//             style={{
//                 position: "fixed",
//                 inset: 0,
//                 zIndex: 100000,
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 background:
//                     "linear-gradient(135deg,#0F1F44 0%,#203B72 55%,#10A4DE 130%)",
//                 fontFamily:
//                     "'Segoe UI',system-ui,sans-serif",
//                 pointerEvents: "all",
//                 cursor: "default",
//                 userSelect: "none",
//                 outline: "none",
//             }}
//         >
//             <div
//                 style={{
//                     position: "relative",
//                     background: "#FFFFFF",
//                     borderRadius: 22,
//                     width: "min(92vw,540px)",
//                     boxShadow:
//                         "0 36px 90px rgba(0,0,0,0.5)",
//                     overflow: "hidden",
//                     animation:
//                         "proctorClosingSlideUp 0.4s cubic-bezier(0.34,1.56,0.64,1)",
//                 }}
//             >
//                 <div
//                     style={{
//                         height: 6,
//                         background:
//                             "linear-gradient(90deg,#22863a,#10A4DE)",
//                     }}
//                 />

//                 <div
//                     style={{
//                         padding: "36px 36px 30px",
//                         display: "flex",
//                         flexDirection: "column",
//                         alignItems: "center",
//                         textAlign: "center",
//                     }}
//                 >
//                     <div
//                         style={{
//                             width: 76,
//                             height: 76,
//                             borderRadius: "50%",
//                             background: "#E8F5E9",
//                             border: "2px solid #22863a",
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             marginBottom: 20,
//                         }}
//                     >
//                         {confirmed ? <MdCheckCircle size={44} color="#22863a" /> : <ClipLoader size={36} color="#203B72" />}
//                     </div>

//                     <h2
//                         id="proctor-closing-title"
//                         style={{
//                             margin: 0,
//                             fontSize: 22,
//                             fontWeight: 700,
//                             color: "#203B72",
//                             lineHeight: 1.35,
//                         }}
//                     >
//                         {confirmed ? "Assessment Completed Successfully" : failed ? "Completion confirmation pending" : legacy ? "Waiting for secure session closure" : "Confirming assessment completion"}
//                     </h2>

//                     <p
//                         id="proctor-closing-desc"
//                         style={{
//                             margin: "12px 0 0",
//                             fontSize: 14.5,
//                             color: "#4B5563",
//                             lineHeight: 1.65,
//                         }}
//                     >
//                         {confirmed ? "Your final submission has been accepted. The secure proctoring session is now closing. Please do not close this window manually." : failed ? "Your final submission was sent, but secure session completion could not be confirmed. Retry the confirmation without resubmitting your answers." : "Confirming your submission with the secure proctoring server. Please keep this window open."}
//                     </p>

//                     <div
//                         style={{
//                             marginTop: 24,
//                             display: "flex",
//                             alignItems: "center",
//                             gap: 10,
//                             background: "#EFF6FF",
//                             border: "1px solid #D6E4FF",
//                             borderRadius: 999,
//                             padding: "9px 18px",
//                             color: "#203B72",
//                             fontSize: 13,
//                             fontWeight: 600,
//                         }}
//                     >
//                         <ClipLoader
//                             size={16}
//                             color="#203B72"
//                         />
//                         {confirmed ? "Closing secure proctoring session…" : failed ? "Waiting for confirmation" : "Confirming secure session…"}
//                     </div>
//                     {failed && <button type="button" onClick={onRetry} style={{ marginTop: 20, background: "#203B72", color: "white", border: 0, borderRadius: 10, padding: "12px 24px", cursor: "pointer" }}>Retry confirmation</button>}
//                 </div>
//             </div>

//             <style>
//                 {`@keyframes proctorClosingSlideUp{from{opacity:0;transform:translateY(28px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}
//             </style>
//         </div>
//     );
// }

// export default function ExamScreenV4({
//     sections: originalSections,
//     testId,
//     schedule_id,
//     startDate,
//     endDate,
//     slotStartTime,
//     slotEndTime,
//     studentAnswers = null,
//     savedTimeSpent = null,
//     additionalResumeTimeSpentSeconds = 0,
//     proctor_session_id = null,
//     onProctorExamCompleted,
// }) {
//     const navigate = useNavigate();

//     const sections = useMemo(
//         () =>
//             flattenNonCodingQuestions(
//                 originalSections
//             ),
//         [originalSections]
//     );

//     const resumeAppliedRef = useRef(false);

//     const [resumeReady, setResumeReady] =
//         useState(() => {
//             const hasSavedSections =
//                 normalizeStudentAnswers(
//                     studentAnswers
//                 ).length > 0;

//             const totalSavedSeconds =
//                 getSavedTimeSpentSeconds(
//                     savedTimeSpent
//                 );

//             const hasSavedTime =
//                 totalSavedSeconds !== null &&
//                 totalSavedSeconds > 0;

//             const hasAdditionalResumeTime =
//                 Number(
//                     additionalResumeTimeSpentSeconds
//                 ) > 0;

//             return (
//                 !hasSavedSections &&
//                 !hasSavedTime &&
//                 !hasAdditionalResumeTime
//             );
//         });

//     const proctorSessionIdRef = useRef(
//         proctor_session_id
//     );

//     useEffect(() => {
//         proctorSessionIdRef.current =
//             proctor_session_id;
//     }, [proctor_session_id]);

//     // ==================================================
//     // PROCTORED COMPLETION LOCK
//     //
//     // `examCompletedRef` is set (only for proctored exams)
//     // once the final completion has been dispatched. It
//     // guards against duplicate submits (e.g. timer onFinish
//     // firing after completion), further violations and
//     // heartbeats, because the component is NOT unmounted
//     // via navigation in this case.
//     //
//     // `proctorCompletionLocked` drives the non-dismissible
//     // overlay.
//     // ==================================================
//     const examCompletedRef = useRef(false);
//     const navigationInFlightRef = useRef(false);
//     const finalAnswerSavedRef = useRef(false);
//     const completionInFlightRef = useRef(false);
//     const pendingAutoSubmitRef = useRef(null);
//     const autoSubmitActionRef = useRef(null);
//     const [completionStatus, setCompletionStatus] = useState("confirming");

//     const [
//         proctorCompletionLocked,
//         setProctorCompletionLocked,
//     ] = useState(false);

//     const [
//         questionRenderVersion,
//         setQuestionRenderVersion,
//     ] = useState(0);

//     const remainingTimeMapRef = useRef({});

//     const [
//         currentSectionIndex,
//         setCurrentSectionIndex,
//     ] = useState(0);

//     const [
//         currentQuestionIndex,
//         setCurrentQuestionIndex,
//     ] = useState(0);

//     const [
//         answerState,
//         setAnswersState,
//     ] = useState([]);

//     const answerStateRef = useRef([]);

//     useEffect(() => {
//         answerStateRef.current =
//             answerState;
//     }, [answerState]);

//     const [
//         markedQuestionIds,
//         setMarkedQuestionIds,
//     ] = useState(() =>
//         extractMarkedQuestionIds(
//             studentAnswers
//         )
//     );

//     const markedQuestionIdsRef =
//         useRef(markedQuestionIds);

//     useEffect(() => {
//         markedQuestionIdsRef.current =
//             markedQuestionIds;
//     }, [markedQuestionIds]);

//     const [time, setTime] = useState(
//         (sections?.[0]?.duration ?? 0) * 60
//     );

//     useEffect(() => {
//         if (resumeAppliedRef.current) {
//             return;
//         }

//         const savedSections =
//             normalizeStudentAnswers(
//                 studentAnswers
//             );

//         const totalSavedSeconds =
//             getSavedTimeSpentSeconds(
//                 savedTimeSpent
//             );

//         const hasSavedSections =
//             savedSections.length > 0;

//         const hasSavedTime =
//             totalSavedSeconds !== null &&
//             totalSavedSeconds > 0;

//         const hasAdditionalResumeTime =
//             Number(
//                 additionalResumeTimeSpentSeconds
//             ) > 0;

//         const restoredMarkedIds =
//             extractMarkedQuestionIds(
//                 studentAnswers
//             );

//         if (restoredMarkedIds.size > 0) {
//             setMarkedQuestionIds((prev) => {
//                 const merged =
//                     new Set(prev);

//                 restoredMarkedIds.forEach(
//                     (id) =>
//                         merged.add(id)
//                 );

//                 return merged;
//             });
//         }

//         if (
//             !hasSavedSections &&
//             !hasSavedTime &&
//             !hasAdditionalResumeTime
//         ) {
//             setResumeReady(true);
//             return;
//         }

//         if (
//             !Array.isArray(sections) ||
//             sections.length === 0
//         ) {
//             return;
//         }

//         setResumeReady(false);

//         resumeAppliedRef.current = true;

//         const {
//             initialAnswerState,
//             resumeSectionIndex,
//             remainingTimePerSection,
//         } = computeResumeState(
//             savedSections,
//             sections,
//             savedTimeSpent,
//             additionalResumeTimeSpentSeconds
//         );

//         remainingTimeMapRef.current =
//             remainingTimePerSection;

//         if (
//             initialAnswerState.length > 0
//         ) {
//             setAnswersState(
//                 initialAnswerState
//             );

//             answerStateRef.current =
//                 initialAnswerState;
//         }

//         setCurrentSectionIndex(
//             resumeSectionIndex
//         );

//         setCurrentQuestionIndex(0);

//         const remainingSecs =
//             remainingTimePerSection[
//             resumeSectionIndex
//             ] ??
//             (
//                 sections[
//                     resumeSectionIndex
//                 ]?.duration ?? 0
//             ) *
//             60;

//         setTime(remainingSecs);

//         setQuestionRenderVersion(
//             (prev) => prev + 1
//         );

//         setResumeReady(true);
//     }, [
//         studentAnswers,
//         savedTimeSpent,
//         additionalResumeTimeSpentSeconds,
//         sections,
//     ]);

//     const sectionStartTimeRef =
//         useRef(Date.now());

//     const sectionElapsedRef =
//         useRef(
//             sections.map(() => 0)
//         );

//     const userData = (() => {
//         try {
//             return (
//                 JSON.parse(
//                     localStorage.getItem(
//                         "userData"
//                     )
//                 ) || {}
//             );
//         } catch {
//             return {};
//         }
//     })();

//     const userId =
//         userData.user_id;

//     const scheduleIdRef =
//         useRef(schedule_id);

//     useEffect(() => {
//         scheduleIdRef.current =
//             schedule_id;
//     }, [schedule_id]);

//     useEffect(() => {
//         const sendHeartbeat = () => {
//             // After a proctored completion the component stays
//             // mounted (no navigation), so stop heartbeats just
//             // like the previous unmount-on-navigate did.
//             if (examCompletedRef.current || finalAnswerSavedRef.current) {
//                 return;
//             }

//             const sid =
//                 scheduleIdRef.current;

//             if (!sid) {
//                 return;
//             }

//             sendExamHeartbeat(sid).catch(
//                 (err) => {
//                     console.error(
//                         "[Heartbeat] failed",
//                         err
//                     );
//                 }
//             );
//         };

//         sendHeartbeat();

//         const heartbeatIntervalId =
//             setInterval(
//                 sendHeartbeat,
//                 HEARTBEAT_INTERVAL_MS
//             );

//         return () => {
//             clearInterval(
//                 heartbeatIntervalId
//             );
//         };
//     }, []);

//     const [
//         showBackBlockedOverlay,
//         setShowBackBlockedOverlay,
//     ] = useState(false);

//     useEffect(() => {
//         const previousHtmlOverscrollX =
//             document.documentElement.style
//                 .overscrollBehaviorX;

//         const previousBodyOverscrollX =
//             document.body.style
//                 .overscrollBehaviorX;

//         document.documentElement.style.overscrollBehaviorX =
//             "none";

//         document.body.style.overscrollBehaviorX =
//             "none";

//         window.history.pushState(
//             null,
//             "",
//             window.location.href
//         );

//         const handlePopState = () => {
//             if (examCompletedRef.current) return;
//             window.history.pushState(
//                 null,
//                 "",
//                 window.location.href
//             );

//             setShowBackBlockedOverlay(
//                 true
//             );
//         };

//         window.addEventListener(
//             "popstate",
//             handlePopState
//         );

//         return () => {
//             window.removeEventListener(
//                 "popstate",
//                 handlePopState
//             );

//             document.documentElement.style.overscrollBehaviorX =
//                 previousHtmlOverscrollX;

//             document.body.style.overscrollBehaviorX =
//                 previousBodyOverscrollX;
//         };
//     }, []);

//     const handleResumeFromBackBlock =
//         () => {
//             setShowBackBlockedOverlay(
//                 false
//             );
//         };

//     useEffect(() => {
//         const handleBeforeUnload = (
//             event
//         ) => {
//             if (examCompletedRef.current) return;
//             event.preventDefault();
//             event.returnValue = "";
//             return "";
//         };

//         window.addEventListener(
//             "beforeunload",
//             handleBeforeUnload
//         );

//         return () =>
//             window.removeEventListener(
//                 "beforeunload",
//                 handleBeforeUnload
//             );
//     }, []);

//     const [
//         isFullscreen,
//         setIsFullscreen,
//     ] = useState(
//         !!document.fullscreenElement
//     );

//     useEffect(() => {
//         const handleFullscreen = () =>
//             setIsFullscreen(
//                 !!document.fullscreenElement
//             );

//         document.addEventListener(
//             "fullscreenchange",
//             handleFullscreen
//         );

//         document.addEventListener(
//             "webkitfullscreenchange",
//             handleFullscreen
//         );

//         document.addEventListener(
//             "msfullscreenchange",
//             handleFullscreen
//         );

//         return () => {
//             document.removeEventListener(
//                 "fullscreenchange",
//                 handleFullscreen
//             );

//             document.removeEventListener(
//                 "webkitfullscreenchange",
//                 handleFullscreen
//             );

//             document.removeEventListener(
//                 "msfullscreenchange",
//                 handleFullscreen
//             );
//         };
//     }, []);

//     const [
//         activeViolation,
//         setActiveViolation,
//     ] = useState(null);

//     const [
//         penalizingCount,
//         setPenalizingCount,
//     ] = useState(0);

//     const penalizingCountRef =
//         useRef(0);

//     useEffect(() => {
//         goFullscreen();

//         return () =>
//             exitFullscreen();
//     }, []);

//     const [
//         violations,
//         setViolations,
//     ] = useState([]);

//     const violationsRef =
//         useRef([]);

//     useEffect(() => {
//         violationsRef.current =
//             violations;
//     }, [violations]);

//     const currentSectionIndexRef =
//         useRef(0);

//     const currentQuestionIndexRef =
//         useRef(0);

//     const sectionsForViolation =
//         useRef(sections);

//     useEffect(() => {
//         sectionsForViolation.current =
//             sections;
//     }, [sections]);

//     useEffect(() => {
//         currentSectionIndexRef.current =
//             currentSectionIndex;
//     }, [currentSectionIndex]);

//     useEffect(() => {
//         currentQuestionIndexRef.current =
//             currentQuestionIndex;
//     }, [currentQuestionIndex]);

//     const addViolationRef =
//         useRef(null);

//     function addViolation(
//         violation_type,
//         content = null
//     ) {
//         // Once a proctored exam has been completed, the session
//         // is closing: ignore any late events (blur, fullscreen
//         // changes, camera/mic teardown, etc.) so no violation
//         // overlay or record appears on top of the closing screen.
//         if (examCompletedRef.current || finalAnswerSavedRef.current) {
//             return;
//         }

//         const sectionIdx =
//             currentSectionIndexRef.current;

//         const questionIdx =
//             currentQuestionIndexRef.current;

//         const currentSec =
//             sectionsForViolation.current?.[
//             sectionIdx
//             ];

//         const currentQ =
//             currentSec?.questions?.[
//             questionIdx
//             ];

//         const question_id =
//             resolveQuestionId(
//                 currentSec?.section_type,
//                 currentQ
//             );

//         const entry = {
//             student_id:
//                 userId ?? null,
//             exam_id:
//                 testId ?? null,
//             schedule_id:
//                 schedule_id ?? null,
//             question_id,
//             section_name:
//                 currentSec?.section_name ??
//                 null,
//             section_type:
//                 currentSec?.section_type ??
//                 null,
//             violation_type,
//             content,
//             timestamp:
//                 new Date().toISOString(),
//         };

//         setViolations((prev) => [
//             ...prev,
//             entry,
//         ]);

//         if (
//             PENALIZING_TYPES.has(
//                 violation_type
//             ) &&
//             VIOLATION_META[
//             violation_type
//             ]
//         ) {
//             penalizingCountRef.current += 1;

//             setPenalizingCount(
//                 penalizingCountRef.current
//             );

//             setActiveViolation(entry);
//         }
//     }

//     useEffect(() => {
//         addViolationRef.current =
//             addViolation;
//     });

//     const handleDismissViolation =
//         () => {
//             setActiveViolation(null);
//         };

//     const listenerCleanupRef =
//         useRef(null);

//     useEffect(() => {
//         const cleanup =
//             setupWindowAndFullscreenListeners({
//                 onWindowBlur: () =>
//                     addViolationRef.current(
//                         "window_blur"
//                     ),

//                 onWindowFocus: () =>
//                     addViolationRef.current(
//                         "window_focus"
//                     ),

//                 onVisibilityChange: (
//                     visibility
//                 ) =>
//                     addViolationRef.current(
//                         visibility === "hidden"
//                             ? "tab_switch"
//                             : "tab_visible"
//                     ),

//                 onFullscreenChange: (
//                     fullscreen
//                 ) =>
//                     addViolationRef.current(
//                         fullscreen
//                             ? "fullscreen_enter"
//                             : "fullscreen_exit"
//                     ),

//                 onCopy: (text) =>
//                     addViolationRef.current(
//                         "copy",
//                         text || null
//                     ),

//                 onCut: (text) =>
//                     addViolationRef.current(
//                         "cut",
//                         text || null
//                     ),

//                 onPaste: (text) =>
//                     addViolationRef.current(
//                         "paste",
//                         text || null
//                     ),

//                 onCameraOff: (info) => {
//                     // Suppress the toast too once the proctored
//                     // exam is complete and the session is closing.
//                     if (examCompletedRef.current) {
//                         return;
//                     }

//                     toast.error(
//                         "Violation detected: Camera turned off."
//                     );

//                     addViolationRef.current(
//                         "camera_off",
//                         info?.message ||
//                         `Camera turned off at ${makeTimestamp()}`
//                     );
//                 },

//                 onCameraOn: (info) => {
//                     if (examCompletedRef.current) {
//                         return;
//                     }

//                     toast.info(
//                         "Camera turned back on."
//                     );

//                     addViolationRef.current(
//                         "camera_on",
//                         info?.message ||
//                         `Camera turned back on at ${makeTimestamp()}`
//                     );
//                 },

//                 onMicOff: (info) => {
//                     if (examCompletedRef.current) {
//                         return;
//                     }

//                     toast.error(
//                         "Violation detected: Microphone turned off."
//                     );

//                     addViolationRef.current(
//                         "mic_off",
//                         info?.message ||
//                         `Microphone turned off at ${makeTimestamp()}`
//                     );
//                 },

//                 onMicOn: (info) => {
//                     if (examCompletedRef.current) {
//                         return;
//                     }

//                     toast.info(
//                         "Microphone turned back on."
//                     );

//                     addViolationRef.current(
//                         "mic_on",
//                         info?.message ||
//                         `Microphone turned back on at ${makeTimestamp()}`
//                     );
//                 },
//             });

//         listenerCleanupRef.current =
//             cleanup;

//         return () => {
//             if (
//                 typeof cleanup ===
//                 "function"
//             ) {
//                 cleanup();
//             }

//             listenerCleanupRef.current =
//                 null;
//         };
//     }, []);

//     const videoRef = useRef(null);

//     const [
//         cameraStream,
//         setCameraStream,
//     ] = useState(null);

//     const cameraStreamRef =
//         useRef(null);

//     const mediaTrackListeners =
//         useRef([]);

//     useEffect(() => {
//         cameraStreamRef.current =
//             cameraStream;
//     }, [cameraStream]);

//     function detachMediaTrackListeners() {
//         mediaTrackListeners.current.forEach(
//             ({
//                 track,
//                 onMute,
//                 onUnmute,
//             }) => {
//                 try {
//                     track.removeEventListener(
//                         "mute",
//                         onMute
//                     );
//                 } catch (_) { }

//                 try {
//                     track.removeEventListener(
//                         "unmute",
//                         onUnmute
//                     );
//                 } catch (_) { }
//             }
//         );

//         mediaTrackListeners.current = [];
//     }

//     function turnOffCamera() {
//         try {
//             const video =
//                 videoRef.current;

//             if (video) {
//                 if (
//                     video.srcObject?.getTracks
//                 ) {
//                     video.srcObject
//                         .getTracks()
//                         .forEach((track) => {
//                             try {
//                                 track.stop();
//                             } catch (_) { }
//                         });
//                 }

//                 video.srcObject = null;
//             }

//             const stream =
//                 cameraStreamRef.current;

//             if (stream?.getTracks) {
//                 stream
//                     .getTracks()
//                     .forEach((track) => {
//                         try {
//                             track.stop();
//                         } catch (_) { }
//                     });
//             }

//             setCameraStream(null);
//         } catch (err) {
//             console.error(
//                 "turnOffCamera",
//                 err
//             );
//         }
//     }

//     function attachMediaTrackListeners(
//         stream
//     ) {
//         detachMediaTrackListeners();

//         stream
//             .getTracks()
//             .forEach((track) => {
//                 const isVideo =
//                     track.kind === "video";

//                 const onMute = () => {
//                     const message = `${isVideo
//                         ? "Camera"
//                         : "Microphone"
//                         } turned off at ${makeTimestamp()}`;

//                     if (
//                         listenerCleanupRef.current
//                     ) {
//                         if (isVideo) {
//                             listenerCleanupRef.current.cameraOff?.({
//                                 message,
//                             });
//                         } else {
//                             listenerCleanupRef.current.micOff?.({
//                                 message,
//                             });
//                         }
//                     } else {
//                         toast.error(
//                             `Violation detected: ${isVideo
//                                 ? "Camera"
//                                 : "Microphone"
//                             } turned off.`
//                         );

//                         addViolationRef.current(
//                             isVideo
//                                 ? "camera_off"
//                                 : "mic_off",
//                             message
//                         );
//                     }
//                 };

//                 const onUnmute = () => {
//                     const message = `${isVideo
//                         ? "Camera"
//                         : "Microphone"
//                         } turned back on at ${makeTimestamp()}`;

//                     if (
//                         listenerCleanupRef.current
//                     ) {
//                         if (isVideo) {
//                             listenerCleanupRef.current.cameraOn?.({
//                                 message,
//                             });
//                         } else {
//                             listenerCleanupRef.current.micOn?.({
//                                 message,
//                             });
//                         }
//                     } else {
//                         toast.info(
//                             `${isVideo
//                                 ? "Camera"
//                                 : "Microphone"
//                             } turned back on.`
//                         );

//                         addViolationRef.current(
//                             isVideo
//                                 ? "camera_on"
//                                 : "mic_on",
//                             message
//                         );
//                     }
//                 };

//                 track.addEventListener(
//                     "mute",
//                     onMute
//                 );

//                 track.addEventListener(
//                     "unmute",
//                     onUnmute
//                 );

//                 mediaTrackListeners.current.push({
//                     track,
//                     onMute,
//                     onUnmute,
//                 });
//             });
//     }

//     // ==================================================
//     // CAMERA ACQUISITION (proctored-aware)
//     //
//     // For a PROCTORED exam, the native Python Skolariq
//     // Proctor application owns the physical webcam via
//     // OpenCV + YuNet. This component must NOT call
//     // navigator.mediaDevices.getUserMedia() or otherwise
//     // acquire the browser camera/mic in that case.
//     //
//     // For a NON-PROCTORED exam, the existing browser
//     // camera/mic behavior is preserved exactly as before.
//     //
//     // Proctoring status is derived from the existing
//     // `proctor_session_id` prop (already used elsewhere in
//     // this component, e.g. in finalizeExam(), to gate
//     // proctor-specific behavior) rather than introducing a
//     // new source of truth. isProctorSessionActive() also
//     // treats the literal string "NULL" as "no session".
//     // ==================================================
//     useEffect(() => {
//         let localStream = null;
//         let disposed = false;

//         if (
//             proctor_session_id === null ||
//             proctor_session_id === undefined ||
//             (
//                 typeof proctor_session_id === "string" &&
//                 proctor_session_id.trim() === ""
//             )
//         ) {
//             console.log(
//                 "[PROCTOR] Proctor session status is not resolved yet. Browser camera initialization skipped."
//             );

//             return () => {
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             };
//         }

//         const isProctoredExam =
//             isProctorSessionActive(
//                 proctor_session_id
//             );

//         if (isProctoredExam === null) {
//             console.log(
//                 "[PROCTOR] Proctor session status is unresolved. Browser camera initialization skipped."
//             );

//             return () => {
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             };
//         }

//         if (isProctoredExam === true) {
//             console.log(
//                 "[PROCTOR] Proctored exam detected. Browser camera initialization skipped."
//             );

//             return () => {
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             };
//         }

//         console.log(
//             "[PROCTOR] Confirmed non-proctored exam. Existing browser camera initialization enabled."
//         );

//         (async () => {
//             try {
//                 const stream =
//                     await navigator.mediaDevices.getUserMedia({
//                         video: true,
//                         audio: true,
//                     });

//                 if (disposed || finalAnswerSavedRef.current) {
//                     stream.getTracks().forEach(track => track.stop());
//                     return;
//                 }
//                 localStream = stream;

//                 setCameraStream(stream);

//                 cameraStreamRef.current = stream;

//                 if (videoRef.current) {
//                     videoRef.current.srcObject = stream;
//                 }

//                 attachMediaTrackListeners(stream);
//             } catch (_) {
//                 if (disposed || finalAnswerSavedRef.current) return;
//                 Swal.fire(
//                     "Camera access is required to continue the test."
//                 );
//             }
//         })();

//         return () => {
//             disposed = true;
//             detachMediaTrackListeners();

//             if (localStream?.getTracks) {
//                 localStream
//                     .getTracks()
//                     .forEach((track) => {
//                         try {
//                             track.stop();
//                         } catch (_) { }
//                     });
//             }

//             turnOffCamera();
//         };
//     }, [proctor_session_id]);

//     useEffect(() => {
//         const handleExit = () =>
//             turnOffCamera();

//         window.addEventListener(
//             "popstate",
//             handleExit
//         );

//         window.addEventListener(
//             "beforeunload",
//             handleExit
//         );

//         return () => {
//             window.removeEventListener(
//                 "popstate",
//                 handleExit
//             );

//             window.removeEventListener(
//                 "beforeunload",
//                 handleExit
//             );
//         };
//     }, []);

//     const [
//         statusWiseQuestions,
//         setStatusWiseQuestions,
//     ] = useState([]);

//     const [
//         markLoading,
//         setMarkLoading,
//     ] = useState(false);

//     const [
//         prevLoading,
//         setPrevLoading,
//     ] = useState(false);

//     const [
//         nextLoading,
//         setNextLoading,
//     ] = useState(false);

//     const [
//         saveNextLoading,
//         setSaveNextLoading,
//     ] = useState(false);

//     const [
//         showQuestions,
//         setShowQuestions,
//     ] = useState(false);

//     const [
//         showReportError,
//         setShowReportError,
//     ] = useState(false);

//     const [
//         codeQuestionFalseLoading,
//         setCodeQuestionFalseLoading,
//     ] = useState(false);

//     const [
//         traversingIndexLoading,
//         setTraversingIndexLoading,
//     ] = useState(false);

//     const [
//         sectionTimings,
//         setSectionTimings,
//     ] = useState(
//         sections.map(() => ({
//             start_time: null,
//             end_time: null,
//         }))
//     );

//     const [
//         examStartTime,
//         setExamStartTime,
//     ] = useState(null);

//     const sectionTimingsRef =
//         useRef(sectionTimings);

//     useEffect(() => {
//         sectionTimingsRef.current =
//             sectionTimings;
//     }, [sectionTimings]);

//     useEffect(() => {
//         if (!examStartTime) {
//             setExamStartTime(
//                 new Date().toISOString()
//             );
//         }
//     }, [examStartTime]);

//     useEffect(() => {
//         window.scrollTo({
//             top: 0,
//             behavior: "smooth",
//         });
//     }, [currentQuestionIndex]);

//     useEffect(() => {
//         if (
//             sections.length === 0 ||
//             currentSectionIndex >=
//             sections.length
//         ) {
//             return;
//         }

//         setSectionTimings((prev) => {
//             const updated = [...prev];

//             if (
//                 !updated[
//                     currentSectionIndex
//                 ]?.start_time
//             ) {
//                 updated[
//                     currentSectionIndex
//                 ] = {
//                     ...updated[
//                     currentSectionIndex
//                     ],
//                     start_time:
//                         new Date().toISOString(),
//                 };
//             }

//             return updated;
//         });

//         sectionStartTimeRef.current =
//             Date.now();

//         const map =
//             remainingTimeMapRef.current;

//         if (
//             map[currentSectionIndex] !==
//             undefined
//         ) {
//             setTime(
//                 map[currentSectionIndex]
//             );
//         } else {
//             setTime(
//                 (
//                     sections[
//                         currentSectionIndex
//                     ]?.duration ?? 0
//                 ) * 60
//             );
//         }
//     }, [
//         currentSectionIndex,
//         sections,
//     ]);

//     const currentQuestionRef =
//         useRef(null);

//     const buildAnswerEventPayload =
//         useCallback(
//             (
//                 snapshot,
//                 extraFields = {}
//             ) => {
//                 const sectionType =
//                     snapshot.section_type ??
//                     "non-coding";

//                 return {
//                     test_id: testId,
//                     schedule_id,
//                     question_id:
//                         snapshot.question_id,
//                     section_name:
//                         snapshot.section_name,
//                     section_type:
//                         sectionType,
//                     exam_type:
//                         EXAM_TYPE_MAP[
//                         sectionType
//                         ] ?? "aptitude",
//                     language:
//                         snapshot.language ??
//                         undefined,
//                     answer:
//                         snapshot.answer ??
//                         null,
//                     type:
//                         snapshot.type,
//                     ...extraFields,
//                 };
//             },
//             [testId, schedule_id]
//         );

//     const fireAnswerEvent =
//         useCallback(async (payload) => {
//             try {
//                 const result = await createAnswerEvent(payload);
//                 if (payload.exam_completed === true && (result === false || result?.success === false || result?.data?.success === false)) {
//                     throw new Error(result?.message || result?.data?.message || "Final answer submission failed.");
//                 }
//                 return result;
//             } catch (err) {
//                 console.error(
//                     "[AnswerEvent] failed",
//                     err
//                 );
//                 if (payload.exam_completed === true) throw err;
//             }
//         }, []);

//     const handleTrackingEvent =
//         useCallback(
//             (event) => {
//                 const sectionType =
//                     event.section_type ??
//                     "coding";

//                 fireAnswerEvent({
//                     test_id: testId,
//                     schedule_id,
//                     question_id:
//                         event.question_id,
//                     section_name:
//                         event.section_name,
//                     section_type:
//                         sectionType,
//                     exam_type:
//                         EXAM_TYPE_MAP[
//                         sectionType
//                         ] ?? "coding",
//                     language:
//                         event.language ??
//                         undefined,
//                     answer:
//                         event.answer ??
//                         null,
//                     type:
//                         event.type,
//                 });
//             },
//             [
//                 testId,
//                 schedule_id,
//                 fireAnswerEvent,
//             ]
//         );

//     const fireMarkedEvent =
//         useCallback(
//             (
//                 questionId,
//                 sectionMeta,
//                 isMarked
//             ) => {
//                 if (
//                     questionId === undefined ||
//                     questionId === null
//                 ) {
//                     return;
//                 }

//                 const sectionType =
//                     sectionMeta?.section_type ??
//                     "non-coding";

//                 fireAnswerEvent({
//                     test_id: testId,
//                     schedule_id,
//                     question_id:
//                         questionId,
//                     section_name:
//                         sectionMeta?.section_name ??
//                         null,
//                     section_type:
//                         sectionType,
//                     exam_type:
//                         EXAM_TYPE_MAP[
//                         sectionType
//                         ] ?? "aptitude",
//                     answer: null,
//                     type:
//                         MARKED_EVENT_TYPE,
//                     marked:
//                         isMarked,
//                 });
//             },
//             [
//                 testId,
//                 schedule_id,
//                 fireAnswerEvent,
//             ]
//         );

//     const fireNavigationTracking =
//         useCallback(
//             async (
//                 examCompleted = false
//             ) => {
//                 const questionRef =
//                     currentQuestionRef.current;

//                 if (
//                     !questionRef ||
//                     typeof questionRef.getTrackingSnapshot !==
//                     "function"
//                 ) {
//                     if (examCompleted) throw new Error("Final question is not ready for submission. Please retry.");
//                     return;
//                 }

//                 if (
//                     typeof questionRef.flushAnswer ===
//                     "function"
//                 ) {
//                     await questionRef.flushAnswer();
//                 }

//                 const snapshot =
//                     questionRef.getTrackingSnapshot();

//                 if (examCompleted && !snapshot) throw new Error("Final answer snapshot is unavailable.");
//                 await fireAnswerEvent(
//                     buildAnswerEventPayload(
//                         snapshot,
//                         examCompleted
//                             ? {
//                                 exam_completed:
//                                     true,
//                             }
//                             : {}
//                     )
//                 );
//             },
//             [
//                 buildAnswerEventPayload,
//                 fireAnswerEvent,
//             ]
//         );

//     const fireViolations =
//         useCallback(
//             async (violationList) => {
//                 if (
//                     !violationList?.length
//                 ) {
//                     return;
//                 }

//                 try {
//                     await storeViolations({
//                         student_id:
//                             userId,
//                         test_id:
//                             testId,
//                         schedule_id,
//                         violations:
//                             violationList,
//                     });
//                 } catch (err) {
//                     console.error(
//                         "[Violations] failed to store",
//                         err
//                     );
//                 }
//             },
//             [
//                 userId,
//                 testId,
//                 schedule_id,
//             ]
//         );

//     function getSectionStats(
//         sectionIdx
//     ) {
//         const section =
//             sections[sectionIdx];

//         const totalQuestions =
//             section?.questions?.length || 0;

//         const sectionAnswers =
//             answerStateRef.current.find(
//                 (item) =>
//                     item.section_name ===
//                     section?.section_name
//             )?.answers || [];

//         const attemptedQuestions =
//             sectionAnswers.length;

//         const skippedQuestions =
//             totalQuestions -
//             attemptedQuestions;

//         const elapsedSeconds =
//             Math.floor(
//                 (
//                     Date.now() -
//                     sectionStartTimeRef.current
//                 ) / 1000
//             );

//         const totalSeconds =
//             (
//                 sectionElapsedRef.current[
//                 sectionIdx
//                 ] || 0
//             ) + elapsedSeconds;

//         const hrs = Math.floor(
//             totalSeconds / 3600
//         );

//         const mins = Math.floor(
//             (totalSeconds % 3600) / 60
//         );

//         const secs =
//             totalSeconds % 60;

//         const timeTakenLabel =
//             hrs > 0
//                 ? `${hrs}h ${mins}m ${secs}s`
//                 : mins > 0
//                     ? `${mins}m ${secs}s`
//                     : `${secs}s`;

//         return {
//             totalQuestions,
//             attemptedQuestions,
//             skippedQuestions,
//             timeTakenLabel,
//         };
//     }

//     function advanceSection() {
//         setAnswersState([]);

//         setCurrentSectionIndex(
//             (prev) => prev + 1
//         );

//         setCurrentQuestionIndex(0);
//     }

//     async function confirmProctorCompletion() {
//         if (completionInFlightRef.current || examCompletedRef.current) return;
//         completionInFlightRef.current = true;
//         setCompletionStatus("confirming");
//         const detail = {
//             proctor_session_id: proctorSessionIdRef.current,
//             test_id: testId,
//             schedule_id,
//         };
//         try {
//             if (typeof onProctorExamCompleted === "function") {
//                 const accepted = await onProctorExamCompleted(detail);
//                 if (accepted !== true && accepted?.success !== true) {
//                     throw new Error("Secure completion was not confirmed.");
//                 }
//                 examCompletedRef.current = true;
//                 setCompletionStatus("closing");
//                 detachMediaTrackListeners();
//                 turnOffCamera();
//             } else {
//                 // Legacy parents handle this DOM event; dispatch does not acknowledge delivery.
//                 window.dispatchEvent(new CustomEvent("proctor-exam-completed", { detail }));
//                 setCompletionStatus("legacy");
//             }
//         } catch (error) {
//             console.error("[Proctor] Completion confirmation failed", error);
//             setCompletionStatus("retry");
//         } finally {
//             completionInFlightRef.current = false;
//         }
//     }

//     async function finalizeExam() {
//         let timingSaved = true;
//         try {
//             const result = await upsertExamTime({
//                 exam_id: testId,
//                 schedule_id,
//                 start_time: examStartTime,
//                 end_time: new Date().toISOString(),
//                 studentId: userId,
//             });
//             if (result === false || result?.success === false || result?.data?.success === false) throw new Error("Timing save failed");
//         } catch (err) {
//             timingSaved = false;
//             toast.error("Failed to save exam start/end time.");
//         }
//         if (isProctorSessionActive(proctorSessionIdRef.current) === true) {
//             setActiveViolation(null);
//             setShowBackBlockedOverlay(false);
//             setShowQuestions(false);
//             setShowReportError(false);
//             setProctorCompletionLocked(true);
//             await confirmProctorCompletion();
//             return;
//         }
//         examCompletedRef.current = true;
//         toast.success(timingSaved ? "Your answers and exam timing have been saved successfully." : "Your final answers have been submitted.");
//         detachMediaTrackListeners();
//         turnOffCamera();
//         if (document.fullscreenElement) {
//             try { await document.exitFullscreen(); } catch (err) { console.warn(err); }
//         }
//         navigate("/student/assessments-center/?exam-completed=true");
//     }

//     async function handleNavigation(
//         direction,
//         mode = null
//     ) {
//         // Proctored exam already completed: ignore any further
//         // navigation / submit attempts.
//         if (examCompletedRef.current || finalAnswerSavedRef.current || navigationInFlightRef.current) {
//             return;
//         }

//         const latestSectionTimings =
//             sectionTimingsRef.current;

//         const latestSectionIndex =
//             currentSectionIndexRef.current;

//         const latestViolations =
//             violationsRef.current;

//         let setLoader =
//             direction === "prev"
//                 ? setPrevLoading
//                 : direction === "next"
//                     ? setNextLoading
//                     : !Number.isNaN(
//                         Number(direction)
//                     )
//                         ? setTraversingIndexLoading
//                         : setSaveNextLoading;

//         const currentIsLastQuestion =
//             isLastQuestion;

//         const currentIsFirstQuestion =
//             isFirstQuestion;

//         if (
//             direction === "section" &&
//             !mode
//         ) {
//             const isLastSection =
//                 latestSectionIndex ===
//                 sections.length - 1;

//             const {
//                 totalQuestions,
//                 attemptedQuestions,
//                 skippedQuestions,
//                 timeTakenLabel,
//             } = getSectionStats(
//                 latestSectionIndex
//             );

//             const result =
//                 await Swal.fire({
//                     title: isLastSection
//                         ? "Are you sure you want to submit the assessment?"
//                         : "Are you sure you want to submit this section?",
//                     html: `<p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p><table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;"><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td><td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td><td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr></table>`,
//                     icon: undefined,
//                     showCancelButton: true,
//                     confirmButtonColor:
//                         "#203B72",
//                     cancelButtonColor:
//                         "#B80003",
//                     confirmButtonText:
//                         "Submit",
//                     cancelButtonText:
//                         "Cancel",
//                     customClass: {
//                         title:
//                             "swal2-custom-title",
//                     },
//                 });

//             if (!result.isConfirmed) {
//                 return;
//             }

//             await doNavigate(
//                 "section",
//                 "confirmed",
//                 latestSectionIndex,
//                 latestSectionTimings,
//                 latestViolations,
//                 currentIsLastQuestion,
//                 currentIsFirstQuestion,
//                 setLoader
//             );

//             return;
//         }

//         await doNavigate(
//             direction,
//             mode,
//             latestSectionIndex,
//             latestSectionTimings,
//             latestViolations,
//             currentIsLastQuestion,
//             currentIsFirstQuestion,
//             setLoader
//         );
//     }

//     async function doNavigate(
//         direction,
//         mode,
//         latestSectionIndex,
//         latestSectionTimings,
//         latestViolations,
//         currentIsLastQuestion,
//         currentIsFirstQuestion,
//         setLoader
//     ) {
//         // Proctored exam already completed (component stays mounted
//         // while the kiosk closes): never run a second submission,
//         // e.g. from the timer's onFinish firing late.
//         if (examCompletedRef.current || finalAnswerSavedRef.current) return;
//         if (navigationInFlightRef.current) {
//             if (mode === "auto") pendingAutoSubmitRef.current = latestSectionIndex;
//             return;
//         }
//         if (latestSectionIndex !== currentSectionIndexRef.current) return;
//         navigationInFlightRef.current = true;

//         let shouldClearViolations =
//             false;

//         try {
//             if (
//                 sections[
//                     latestSectionIndex
//                 ].section_type ===
//                 "coding" &&
//                 direction !== "section"
//             ) {
//                 setCodeQuestionFalseLoading(
//                     true
//                 );
//             }

//             setLoader(true);

//             const isLastSection =
//                 latestSectionIndex ===
//                 sections.length - 1;

//             const shouldEndSectionTiming =
//                 direction === "section" ||
//                 (
//                     direction ===
//                     "next" &&
//                     currentIsLastQuestion
//                 ) ||
//                 (
//                     direction ===
//                     "prev" &&
//                     currentIsFirstQuestion
//                 );

//             if (
//                 shouldEndSectionTiming
//             ) {
//                 setSectionTimings(
//                     (prev) => {
//                         const updated = [
//                             ...prev,
//                         ];

//                         updated[
//                             latestSectionIndex
//                         ] = {
//                             ...updated[
//                             latestSectionIndex
//                             ],
//                             end_time:
//                                 new Date().toISOString(),
//                         };

//                         return updated;
//                     }
//                 );
//             }

//             const isFinalSubmit =
//                 direction === "section" &&
//                 isLastSection;

//             if (isFinalSubmit) {
//                 await fireViolations(latestViolations);
//                 await fireNavigationTracking(true);
//                 finalAnswerSavedRef.current = true;
//             } else {
//                 await Promise.all([
//                     fireNavigationTracking(false),
//                     fireViolations(latestViolations),
//                 ]);
//             }

//             shouldClearViolations = true;

//             if (
//                 direction === "next"
//             ) {
//                 setCurrentQuestionIndex(
//                     (prev) => prev + 1
//                 );
//                 return;
//             }

//             if (
//                 direction === "prev"
//             ) {
//                 setCurrentQuestionIndex(
//                     (prev) => prev - 1
//                 );
//                 return;
//             }

//             if (
//                 !Number.isNaN(
//                     Number(direction)
//                 )
//             ) {
//                 setCurrentQuestionIndex(
//                     Number(direction)
//                 );
//                 return;
//             }

//             if (
//                 direction === "section"
//             ) {
//                 if (isLastSection) {
//                     await finalizeExam();
//                 } else {
//                     toast.success(
//                         "Section submitted. Moving to next section."
//                     );

//                     pendingAutoSubmitRef.current = null;
//                     advanceSection();
//                 }
//             }
//         } catch (err) {
//             console.log(err);

//             toast.error(
//                 err?.message ||
//                 "Failed to save before navigation."
//             );
//         } finally {
//             navigationInFlightRef.current = false;
//             setLoader(false);

//             setCodeQuestionFalseLoading(
//                 false
//             );

//             if (
//                 shouldClearViolations
//             ) {
//                 setViolations(
//                     (prev) =>
//                         prev.slice(
//                             latestViolations.length
//                         )
//                 );
//             }
//             const pendingSection = pendingAutoSubmitRef.current;
//             pendingAutoSubmitRef.current = null;
//             if (pendingSection === latestSectionIndex && !finalAnswerSavedRef.current && !examCompletedRef.current) {
//                 setTimeout(() => {
//                     if (currentSectionIndexRef.current === pendingSection) autoSubmitActionRef.current?.();
//                 }, 0);
//             }
//         }
//     }

//     autoSubmitActionRef.current = () => {
//         if (examCompletedRef.current || finalAnswerSavedRef.current) return;
//         const index = currentSectionIndexRef.current;
//         if (navigationInFlightRef.current) {
//             pendingAutoSubmitRef.current = index;
//             return;
//         }
//         Swal.close();
//         void doNavigate("section", "auto", index, sectionTimingsRef.current,
//             violationsRef.current, isLastQuestion, isFirstQuestion, setSaveNextLoading);
//     };
//     const handleAutoSubmit = useCallback(() => autoSubmitActionRef.current?.(), []);

//     function handleSetAnswer({
//         question_id,
//         question_name = null,
//         answer_given,
//         language = null,
//         parent_id = null,
//         order = 0,
//     }) {
//         if (
//             question_id === undefined ||
//             answer_given === undefined
//         ) {
//             return;
//         }

//         const sectionName =
//             sections[
//                 currentSectionIndexRef.current
//             ].section_name;

//         const sectionType =
//             sections[
//                 currentSectionIndexRef.current
//             ].section_type;

//         const uuid =
//             sections[
//                 currentSectionIndexRef.current
//             ].uuid;

//         setAnswersState((prev) => {
//             const updated = [...prev];

//             const sectionIndex =
//                 updated.findIndex(
//                     (section) =>
//                         section.section_name ===
//                         sectionName
//                 );

//             const newAnswer = {
//                 question_id,
//                 question_name,
//                 answer_given,
//                 language,
//                 parent_id,
//                 order,
//             };

//             if (sectionIndex === -1) {
//                 updated.push({
//                     section_name:
//                         sectionName,
//                     section_type:
//                         sectionType,
//                     uuid,
//                     answers: [
//                         newAnswer,
//                     ],
//                 });
//             } else {
//                 const answerIndex =
//                     updated[
//                         sectionIndex
//                     ].answers.findIndex(
//                         (answer) =>
//                             answer.question_id ===
//                             question_id
//                     );

//                 if (answerIndex === -1) {
//                     updated[
//                         sectionIndex
//                     ].answers.push(
//                         newAnswer
//                     );
//                 } else {
//                     updated[
//                         sectionIndex
//                     ].answers[
//                         answerIndex
//                     ] = newAnswer;
//                 }
//             }

//             return updated;
//         });
//     }

//     useEffect(() => {
//         const updatedStatus =
//             sections.map(
//                 (
//                     section,
//                     sectionIndex
//                 ) => ({
//                     uuid:
//                         section.uuid,
//                     sectionIndex,
//                     questions:
//                         section.questions?.map(
//                             (
//                                 question,
//                                 questionIndex
//                             ) => {
//                                 const questionId =
//                                     resolveQuestionId(
//                                         section.section_type,
//                                         question
//                                     );

//                                 const isCurrent =
//                                     sectionIndex ===
//                                     currentSectionIndex &&
//                                     questionIndex ===
//                                     currentQuestionIndex;

//                                 let attempted =
//                                     false;

//                                 if (
//                                     section.section_type ===
//                                     "coding"
//                                 ) {
//                                     if (isCurrent) {
//                                         attempted =
//                                             true;
//                                     }
//                                 } else {
//                                     const sectionAnswers =
//                                         answerState.find(
//                                             (item) =>
//                                                 item.section_name ===
//                                                 section.section_name
//                                         )?.answers;

//                                     if (
//                                         sectionAnswers?.some(
//                                             (answer) =>
//                                                 answer.question_id ===
//                                                 questionId
//                                         )
//                                     ) {
//                                         attempted =
//                                             true;
//                                     }
//                                 }

//                                 return {
//                                     question_id:
//                                         questionId,
//                                     visited:
//                                         isCurrent,
//                                     attempted,
//                                     marked:
//                                         markedQuestionIdsRef.current.has(
//                                             questionId
//                                         ),
//                                 };
//                             }
//                         ),
//                 })
//             );

//         setStatusWiseQuestions(
//             (prev) =>
//                 updatedStatus.map(
//                     (
//                         statusSection,
//                         sectionIndex
//                     ) => ({
//                         ...statusSection,
//                         questions:
//                             statusSection.questions.map(
//                                 (
//                                     questionStatus,
//                                     questionIndex
//                                 ) => {
//                                     const previousQuestion =
//                                         prev?.[
//                                             sectionIndex
//                                         ]?.questions?.[
//                                         questionIndex
//                                         ];

//                                     return {
//                                         ...questionStatus,
//                                         visited:
//                                             questionStatus.visited ||
//                                             (
//                                                 previousQuestion?.visited ??
//                                                 false
//                                             ),
//                                     };
//                                 }
//                             ),
//                     })
//                 )
//         );
//     }, [
//         answerState,
//         currentQuestionIndex,
//         currentSectionIndex,
//         sections,
//         markedQuestionIds,
//     ]);

//     const currentSection =
//         sections[currentSectionIndex];

//     const currentSectionType =
//         currentSection?.section_type;

//     const currentQuestion =
//         currentSection?.questions?.[
//         currentQuestionIndex
//         ] ?? null;

//     const isLastQuestion =
//         currentQuestionIndex >=
//         (
//             currentSection?.questions
//                 ?.length ?? 1
//         ) -
//         1;

//     const isFirstQuestion =
//         currentQuestionIndex === 0;

//     const currentQuestionId =
//         resolveQuestionId(
//             currentSectionType,
//             currentQuestion
//         );

//     function toggleMarkedStatus(
//         questionId
//     ) {
//         if (
//             questionId === undefined ||
//             questionId === null
//         ) {
//             return;
//         }

//         setMarkLoading(true);

//         const wasMarked =
//             markedQuestionIdsRef.current.has(
//                 questionId
//             );

//         const nextMarked =
//             !wasMarked;

//         setMarkedQuestionIds(
//             (prev) => {
//                 const updated =
//                     new Set(prev);

//                 if (nextMarked) {
//                     updated.add(
//                         questionId
//                     );
//                 } else {
//                     updated.delete(
//                         questionId
//                     );
//                 }

//                 return updated;
//             }
//         );

//         fireMarkedEvent(
//             questionId,
//             {
//                 section_name:
//                     currentSection?.section_name,
//                 section_type:
//                     currentSection?.section_type,
//             },
//             nextMarked
//         );

//         setMarkLoading(false);
//     }

//     const currentMarkedStatus =
//         statusWiseQuestions?.[
//             currentSectionIndex
//         ]?.questions?.find(
//             (question) =>
//                 question.question_id ===
//                 currentQuestionId
//         )?.marked || false;

//     const anyButtonLoading =
//         markLoading ||
//         prevLoading ||
//         nextLoading ||
//         saveNextLoading;

//     const commonQuestionProps = {
//         sectionName:
//             currentSection?.section_name,
//         sectionType:
//             currentSection?.section_type,
//         sectionAnswerState:
//             answerState,
//         answerState,
//         onTrackingEvent:
//             handleTrackingEvent,
//     };

//     return (
//         <div className="w-screen h-screen flex overflow-hidden">
//             <Watermark />

//             {proctorCompletionLocked && (
//                 <ProctorSessionClosingOverlay status={completionStatus} onRetry={confirmProctorCompletion} />
//             )}

//             {showBackBlockedOverlay &&
//                 !proctorCompletionLocked && (
//                     <BackNavigationBlockedOverlay
//                         onResume={
//                             handleResumeFromBackBlock
//                         }
//                     />
//                 )}

//             {activeViolation &&
//                 !proctorCompletionLocked && (
//                     <ViolationOverlay
//                         violation={
//                             activeViolation
//                         }
//                         violationCount={
//                             penalizingCount
//                         }
//                         onDismiss={
//                             handleDismissViolation
//                         }
//                     />
//                 )}

//             <ModalComponent
//                 isOpen={
//                     showReportError
//                 }
//                 onClose={() =>
//                     setShowReportError(
//                         false
//                     )
//                 }
//                 title="Report an Error"
//             >
//                 <ReportModal
//                     serial={
//                         currentQuestionIndex +
//                         1
//                     }
//                     questionId={
//                         currentQuestion?.question_id
//                     }
//                     onClose={() =>
//                         setShowReportError(
//                             false
//                         )
//                     }
//                 />
//             </ModalComponent>

//             <QuestionsModal
//                 isOpen={
//                     showQuestions
//                 }
//                 handleClose={() =>
//                     setShowQuestions(
//                         false
//                     )
//                 }
//                 questions={
//                     currentSection?.questions ||
//                     []
//                 }
//                 sectionType={
//                     currentSection?.section_type
//                 }
//             />

//             <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
//                 <div className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden">
//                     <div
//                         className="flex gap-2 overflow-x-auto flex-1 min-w-0"
//                         style={{
//                             scrollbarWidth:
//                                 "none",
//                             msOverflowStyle:
//                                 "none",
//                         }}
//                     >
//                         {sections.map(
//                             (
//                                 section,
//                                 index
//                             ) => (
//                                 <div
//                                     key={
//                                         index
//                                     }
//                                     title={
//                                         section.section_name
//                                     }
//                                     className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200"
//                                     style={{
//                                         cursor:
//                                             "default",
//                                         background:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "#203B72"
//                                                 : "#ffffff",
//                                         color:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "#ffffff"
//                                                 : "#374151",
//                                         border:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "none"
//                                                 : "1px solid #D1D5DB",
//                                         boxShadow:
//                                             index ===
//                                                 currentSectionIndex
//                                                 ? "0 2px 6px rgba(32,59,114,0.25)"
//                                                 : "none",
//                                     }}
//                                 >
//                                     {
//                                         section.section_name
//                                     }
//                                 </div>
//                             )
//                         )}
//                     </div>

//                     {!isFullscreen && (
//                         <button
//                             onClick={
//                                 goFullscreen
//                             }
//                             title="Enter Fullscreen"
//                             className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
//                             style={{
//                                 background:
//                                     "#203B72",
//                                 boxShadow:
//                                     "0 2px 8px rgba(32,59,114,0.25)",
//                             }}
//                             onMouseEnter={(
//                                 event
//                             ) => {
//                                 event.currentTarget.style.background =
//                                     "#162c58";
//                             }}
//                             onMouseLeave={(
//                                 event
//                             ) => {
//                                 event.currentTarget.style.background =
//                                     "#203B72";
//                             }}
//                         >
//                             <MdFullscreen
//                                 size={16}
//                             />{" "}
//                             Fullscreen
//                         </button>
//                     )}
//                 </div>

//                 <div className="flex-1 overflow-y-auto p-7">
//                     {!resumeReady ? (
//                         <div className="flex justify-center items-center h-full">
//                             <ClipLoader
//                                 size={50}
//                                 color="#203B72"
//                             />
//                         </div>
//                     ) : currentSectionType ===
//                         "coding" ? (
//                         codeQuestionFalseLoading ? (
//                             <div className="flex justify-center items-center h-full">
//                                 <ClipLoader
//                                     size={
//                                         50
//                                     }
//                                     color="#203B72"
//                                 />
//                             </div>
//                         ) : (
//                             <CodingQuestionV4
//                                 key={`coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                                 {...commonQuestionProps}
//                                 ref={
//                                     currentQuestionRef
//                                 }
//                                 section={
//                                     currentSection?.section_name
//                                 }
//                                 questionDetails={
//                                     currentQuestion
//                                 }
//                                 setAnswer={
//                                     handleSetAnswer
//                                 }
//                                 index={
//                                     currentQuestionIndex +
//                                     1
//                                 }
//                                 addViolation={
//                                     addViolation
//                                 }
//                             />
//                         )
//                     ) : currentSectionType ===
//                         "psycometric" ? (
//                         <PsycometricQuestionV4
//                             key={`psy-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                             {...commonQuestionProps}
//                             ref={
//                                 currentQuestionRef
//                             }
//                             questionDetails={
//                                 currentQuestion
//                             }
//                             setAnswer={
//                                 handleSetAnswer
//                             }
//                             index={
//                                 currentQuestionIndex +
//                                 1
//                             }
//                         />
//                     ) : (
//                         <NonCodingQuestionV4
//                             key={`non-coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                             {...commonQuestionProps}
//                             ref={
//                                 currentQuestionRef
//                             }
//                             questionDetails={
//                                 currentQuestion
//                             }
//                             parentQuestionText={
//                                 currentQuestion?.parent_question_text
//                             }
//                             setAnswer={
//                                 handleSetAnswer
//                             }
//                             index={
//                                 currentQuestionIndex
//                             }
//                         />
//                     )}
//                 </div>

//                 {currentSectionType !==
//                     "coding" && (
//                         <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//                             <button
//                                 style={{
//                                     width: 200,
//                                 }}
//                                 className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                                     ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                                     : "bg-[#B80003] hover:bg-red-900 text-white"
//                                     }`}
//                                 onClick={() =>
//                                     toggleMarkedStatus(
//                                         currentQuestionId
//                                     )
//                                 }
//                                 disabled={
//                                     anyButtonLoading
//                                 }
//                             >
//                                 {markLoading ? (
//                                     <ClipLoader
//                                         size={
//                                             20
//                                         }
//                                         color={
//                                             currentMarkedStatus
//                                                 ? "#000"
//                                                 : "#fff"
//                                         }
//                                     />
//                                 ) : currentMarkedStatus ? (
//                                     "Unmark Review"
//                                 ) : (
//                                     "Mark for Review"
//                                 )}
//                             </button>

//                             <div className="flex gap-2">
//                                 <button
//                                     style={{
//                                         width: 120,
//                                     }}
//                                     className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isFirstQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "prev"
//                                         )
//                                     }
//                                 >
//                                     {prevLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Previous"
//                                     )}
//                                 </button>

//                                 <button
//                                     style={{
//                                         width: 120,
//                                     }}
//                                     className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isLastQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "next"
//                                         )
//                                     }
//                                 >
//                                     {nextLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Next"
//                                     )}
//                                 </button>
//                             </div>

//                             <button
//                                 className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-5 min-w-[140px] cursor-pointer hover:bg-blue-950 transition-all duration-300"
//                                 onClick={() =>
//                                     handleNavigation(
//                                         "section"
//                                     )
//                                 }
//                                 disabled={
//                                     anyButtonLoading
//                                 }
//                             >
//                                 {saveNextLoading ? (
//                                     <ClipLoader size={20} color="#fff" />
//                                 ) : currentSectionIndex < sections.length - 1 ? (
//                                     "Submit Section"
//                                 ) : (
//                                     "Submit Test"
//                                 )}
//                             </button>
//                         </div>
//                     )}
//             </div>

//             <div
//                 className="w-[22vw] h-screen overflow-y-auto"
//                 style={{
//                     boxShadow:
//                         "4px 0 15px rgba(0,0,0,0.5)",
//                 }}
//             >
//                 <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
//                     <p className="font-semibold text-md">
//                         Time Left
//                     </p>
//                 </div>

//                 <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
//                     <span className="text-[#203B72] text-md">
//                         Remaining Time
//                     </span>

//                     {!finalAnswerSavedRef.current && <Timer
//                         time={time}
//                         onFinish={
//                             handleAutoSubmit
//                         }
//                         currentSectionIndex={
//                             currentSectionIndex
//                         }
//                     />}
//                 </div>

//                 <div className="w-full flex px-4 justify-between items-center my-10">
//                     <div
//                         className="flex justify-between items-center cursor-pointer gap-1 text-md"
//                         onClick={() =>
//                             setShowReportError(
//                                 true
//                             )
//                         }
//                     >
//                         <BiSolidError className="text-[#203B72]" />

//                         <span className="text-[#203B72] font-semibold text-sm">
//                             Report an error
//                         </span>
//                     </div>

//                     <div
//                         className="flex justify-between items-center cursor-pointer gap-1 text-md"
//                         onClick={() =>
//                             setShowQuestions(
//                                 true
//                             )
//                         }
//                     >
//                         <BsQuestionSquare className="text-[#203B72]" />

//                         <span className="text-[#203B72] font-semibold text-sm">
//                             Question Paper
//                         </span>
//                     </div>
//                 </div>

//                 {currentSectionType ===
//                     "coding" && (
//                         <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//                             <p className="text-[#203B72] font-semibold text-sm self-start">
//                                 Question{" "}
//                                 {currentQuestionIndex +
//                                     1}{" "}
//                                 /{" "}
//                                 {
//                                     currentSection
//                                         ?.questions
//                                         ?.length
//                                 }
//                             </p>

//                             <div className="flex gap-2 w-full">
//                                 <button
//                                     className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isFirstQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "prev"
//                                         )
//                                     }
//                                 >
//                                     {prevLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Previous"
//                                     )}
//                                 </button>

//                                 <button
//                                     className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                                         ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                                         : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                                         }`}
//                                     disabled={
//                                         isLastQuestion ||
//                                         anyButtonLoading
//                                     }
//                                     onClick={() =>
//                                         handleNavigation(
//                                             "next"
//                                         )
//                                     }
//                                 >
//                                     {nextLoading ? (
//                                         <ClipLoader
//                                             size={
//                                                 20
//                                             }
//                                             color="#fff"
//                                         />
//                                     ) : (
//                                         "Next"
//                                     )}
//                                 </button>
//                             </div>

//                             <button
//                                 className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300 min-w-[140px]"
//                                 onClick={() =>
//                                     handleNavigation(
//                                         "section"
//                                     )
//                                 }
//                                 disabled={
//                                     anyButtonLoading
//                                 }
//                             >
//                                 {saveNextLoading ? (
//                                     <ClipLoader
//                                         size={20}
//                                         color="#fff"
//                                     />
//                                 ) : currentSectionIndex < sections.length - 1 ? (
//                                     "Submit Section"
//                                 ) : (
//                                     "Submit Test"
//                                 )}
//                             </button>
//                         </div>
//                     )}

//                 {currentSectionType !==
//                     "coding" && (
//                         <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//                             <QuestionIndex
//                                 data={
//                                     statusWiseQuestions[
//                                     currentSectionIndex
//                                     ]
//                                 }
//                                 questionNumber={
//                                     currentSection
//                                         ?.questions
//                                         ?.length
//                                 }
//                                 navigateQuestion={(
//                                     index
//                                 ) =>
//                                     handleNavigation(
//                                         index
//                                     )
//                                 }
//                                 traversingIndexLoading={
//                                     traversingIndexLoading
//                                 }
//                                 prevLoading={
//                                     prevLoading
//                                 }
//                                 nextLoading={
//                                     nextLoading
//                                 }
//                             />
//                         </div>
//                     )}
//             </div>
//         </div>
//     );
// }

import {
    useState,
    useEffect,
    useRef,
    useMemo,
    useCallback,
} from "react";
import CodingQuestionV4 from "./CodingQuestionV4";
import NonCodingQuestionV4 from "./NonCodingQuestionV4";
import PsycometricQuestionV4 from "./PsychometricQuestionV4";
import ExamToastViewport, {
    useExamToasts,
    getProctorToastTitle,
    mapProctorSeverityToToastType,
    PROCTOR_VIOLATION_NOTICE_EVENT,
} from "./ExamToastV4";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
    upsertExamTime,
    createAnswerEvent,
    storeViolations,
    sendExamHeartbeat,
} from "../../../api/exam/examApi";
import ClipLoader from "react-spinners/ClipLoader";
import QuestionIndex from "./QuestionIndexV4";
import Timer from "./TimerV4";
import Swal from "sweetalert2";
import { BiSolidError } from "react-icons/bi";
import { BsQuestionSquare } from "react-icons/bs";
import QuestionsModal from "../assessments-new/QuestionsModal";
import ModalComponent from "../../../components/Modal";
import ReportModal from "../assessments-new/ReportModal";
import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
import {
    MdOutlineScreenShare,
    MdVideocamOff,
    MdMicOff,
    MdContentCopy,
    MdContentCut,
    MdContentPaste,
    MdFullscreen,
    MdFullscreenExit,
    MdWarning,
    MdBlock,
    MdCheckCircle,
} from "react-icons/md";
import { TbWindowMinimize } from "react-icons/tb";

const VIOLATION_META = {
    window_blur: {
        icon: TbWindowMinimize,
        label: "Window Focus Lost",
        color: "#E65100",
        bgColor: "#FFF3E0",
        borderColor: "#FF6D00",
        description:
            "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment.",
    },
    window_focus: null,
    tab_switch: {
        icon: MdOutlineScreenShare,
        label: "Tab Switch Detected",
        color: "#B71C1C",
        bgColor: "#FFEBEE",
        borderColor: "#D32F2F",
        description:
            "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited.",
    },
    tab_visible: null,
    fullscreen_exit: {
        icon: MdFullscreenExit,
        label: "Fullscreen Exited",
        color: "#4A148C",
        bgColor: "#F3E5F5",
        borderColor: "#7B1FA2",
        description:
            "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar.",
    },
    fullscreen_enter: null,
    copy: {
        icon: MdContentCopy,
        label: "Copy Attempt Detected",
        color: "#B71C1C",
        bgColor: "#FFEBEE",
        borderColor: "#D32F2F",
        description:
            "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies.",
    },
    cut: {
        icon: MdContentCut,
        label: "Cut Attempt Detected",
        color: "#B71C1C",
        bgColor: "#FFEBEE",
        borderColor: "#D32F2F",
        description:
            "You attempted to cut content from the exam. This action is not permitted during the assessment.",
    },
    paste: {
        icon: MdContentPaste,
        label: "Paste Attempt Detected",
        color: "#E65100",
        bgColor: "#FFF3E0",
        borderColor: "#FF6D00",
        description:
            "You attempted to paste content into the exam. Pasting external content is strictly prohibited.",
    },
    camera_off: {
        icon: MdVideocamOff,
        label: "Camera Turned Off",
        color: "#1A237E",
        bgColor: "#E8EAF6",
        borderColor: "#3949AB",
        description:
            "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment.",
    },
    camera_on: null,
    mic_off: {
        icon: MdMicOff,
        label: "Microphone Turned Off",
        color: "#1A237E",
        bgColor: "#E8EAF6",
        borderColor: "#3949AB",
        description:
            "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment.",
    },
    mic_on: null,
};

const PENALIZING_TYPES = new Set([
    "window_blur",
    "tab_switch",
    "fullscreen_exit",
    "copy",
    "cut",
    "paste",
    "camera_off",
    "mic_off",
]);

const AUTO_SUBMIT_THRESHOLD = 5;

const EXAM_TYPE_MAP = {
    "non-coding": "aptitude",
    psycometric: "psychometric",
    coding: "coding",
};

const HEARTBEAT_INTERVAL_MS = 5000;
const MARKED_EVENT_TYPE = "marked";

// ==================================================
// PROCTOR SESSION ID VALIDITY CHECK
//
// Some upstream callers pass the literal string "NULL"
// (instead of a real null/undefined) when there is no
// active proctor session. This helper treats that case
// the same as null/undefined/empty so proctored-exam
// checks behave correctly regardless of which "empty"
// representation was passed in.
// ==================================================
function isProctorSessionActive(proctorSessionId) {
    if (
        proctorSessionId === null ||
        proctorSessionId === undefined ||
        (
            typeof proctorSessionId === "string" &&
            proctorSessionId.trim() === ""
        )
    ) {
        return null;
    }

    if (
        typeof proctorSessionId === "string" &&
        proctorSessionId.trim().toUpperCase() === "NULL"
    ) {
        return false;
    }

    return true;
}

function normalizeStudentAnswers(studentAnswers) {
    if (!studentAnswers) return [];

    if (Array.isArray(studentAnswers)) {
        return studentAnswers;
    }

    if (Array.isArray(studentAnswers.answers)) {
        return studentAnswers.answers;
    }

    if (Array.isArray(studentAnswers.data)) {
        return studentAnswers.data;
    }

    if (Array.isArray(studentAnswers.data?.answers)) {
        return studentAnswers.data.answers;
    }

    return [];
}

function extractMarkedQuestionIds(studentAnswers) {
    const markedIds = new Set();

    if (!studentAnswers) {
        return markedIds;
    }

    const collectFromArray = (arr) => {
        if (!Array.isArray(arr)) {
            return;
        }

        arr.forEach((entry) => {
            if (entry === null || entry === undefined) {
                return;
            }

            if (
                typeof entry === "number" ||
                typeof entry === "string"
            ) {
                markedIds.add(entry);
                return;
            }

            if (typeof entry === "object") {
                const id =
                    entry.question_id ??
                    entry.questionId ??
                    entry.id;

                if (id !== undefined && id !== null) {
                    markedIds.add(id);
                }
            }
        });
    };

    collectFromArray(studentAnswers.marked_questions);
    collectFromArray(studentAnswers.markedQuestions);
    collectFromArray(studentAnswers.data?.marked_questions);
    collectFromArray(studentAnswers.data?.markedQuestions);

    const sections = normalizeStudentAnswers(studentAnswers);

    sections.forEach((section) => {
        if (!section) {
            return;
        }

        collectFromArray(section.marked_questions);
        collectFromArray(section.markedQuestions);

        if (Array.isArray(section.answers)) {
            section.answers.forEach((answer) => {
                if (
                    answer &&
                    (
                        answer.marked === true ||
                        answer.is_marked === true
                    )
                ) {
                    const id =
                        answer.question_id ??
                        answer.questionId;

                    if (id !== undefined && id !== null) {
                        markedIds.add(id);
                    }
                }
            });
        }
    });

    return markedIds;
}

function hasUsefulAnswer(answer) {
    const value = answer?.answer_given;

    if (Array.isArray(value)) {
        return value.length > 0;
    }

    if (typeof value === "string") {
        return value.trim() !== "";
    }

    return value !== null && value !== undefined;
}

function getSectionKey(section) {
    return `${section?.section_name ?? ""}__${section?.section_type ?? ""}`;
}

function getSavedTimeSpentSeconds(savedTimeSpent) {
    if (
        savedTimeSpent === null ||
        savedTimeSpent === undefined
    ) {
        return null;
    }

    if (
        typeof savedTimeSpent === "number" ||
        typeof savedTimeSpent === "string"
    ) {
        const numericValue = Number(savedTimeSpent);

        return Number.isFinite(numericValue) && numericValue >= 0
            ? numericValue
            : null;
    }

    if (typeof savedTimeSpent !== "object") {
        return null;
    }

    const secondCandidates = [
        savedTimeSpent.seconds,
        savedTimeSpent.totalSeconds,
        savedTimeSpent.total_seconds,
        savedTimeSpent.timeSpent,
        savedTimeSpent.time_spent,
        savedTimeSpent.timeSpentSeconds,
        savedTimeSpent.time_spent_seconds,
    ];

    for (const value of secondCandidates) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            continue;
        }

        const numericValue = Number(value);

        if (
            Number.isFinite(numericValue) &&
            numericValue >= 0
        ) {
            return numericValue;
        }
    }

    const minuteCandidates = [
        savedTimeSpent.minutes,
        savedTimeSpent.totalMinutes,
        savedTimeSpent.total_minutes,
    ];

    for (const value of minuteCandidates) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            continue;
        }

        const numericValue = Number(value);

        if (
            Number.isFinite(numericValue) &&
            numericValue >= 0
        ) {
            return numericValue * 60;
        }
    }

    return null;
}

function getSavedSectionTimeSpentSeconds(savedSection) {
    if (
        !savedSection ||
        typeof savedSection !== "object"
    ) {
        return null;
    }

    const secondCandidates = [
        savedSection.timeSpent,
        savedSection.time_spent,
        savedSection.timeSpentSeconds,
        savedSection.time_spent_seconds,
    ];

    for (const value of secondCandidates) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            continue;
        }

        const numericValue = Number(value);

        if (
            Number.isFinite(numericValue) &&
            numericValue >= 0
        ) {
            return numericValue;
        }
    }

    const minuteCandidates = [
        savedSection.timeSpentMinutes,
        savedSection.time_spent_minutes,
    ];

    for (const value of minuteCandidates) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            continue;
        }

        const numericValue = Number(value);

        if (
            Number.isFinite(numericValue) &&
            numericValue >= 0
        ) {
            return numericValue * 60;
        }
    }

    return null;
}

function deriveResumePositionFromTotalTime(
    totalElapsedSeconds,
    sections
) {
    if (
        !Array.isArray(sections) ||
        sections.length === 0
    ) {
        return {
            sectionIndex: 0,
            elapsedInSection: 0,
        };
    }

    const safeTotalElapsed = Math.max(
        0,
        Number(totalElapsedSeconds) || 0
    );

    let remainingElapsed = safeTotalElapsed;

    for (let i = 0; i < sections.length; i++) {
        const fullSecs = Math.max(
            0,
            Number(sections[i]?.duration ?? 0) * 60
        );

        if (i === sections.length - 1) {
            return {
                sectionIndex: i,
                elapsedInSection: Math.min(
                    fullSecs,
                    remainingElapsed
                ),
            };
        }

        if (remainingElapsed < fullSecs) {
            return {
                sectionIndex: i,
                elapsedInSection: remainingElapsed,
            };
        }

        remainingElapsed -= fullSecs;
    }

    return {
        sectionIndex: sections.length - 1,
        elapsedInSection: Math.max(
            0,
            Number(
                sections[sections.length - 1]?.duration ?? 0
            ) * 60
        ),
    };
}

function computeResumeState(
    studentAnswers,
    sections,
    savedTimeSpent = null,
    additionalResumeTimeSpentSeconds = 0
) {
    const savedSections =
        normalizeStudentAnswers(studentAnswers);

    if (
        !Array.isArray(sections) ||
        sections.length === 0
    ) {
        return {
            initialAnswerState: [],
            resumeSectionIndex: 0,
            remainingTimePerSection: {},
        };
    }

    const savedSectionMap = {};
    const savedSectionNameMap = {};

    for (const saved of savedSections) {
        if (!saved) {
            continue;
        }

        savedSectionMap[getSectionKey(saved)] = saved;

        if (saved.section_name) {
            savedSectionNameMap[saved.section_name] = saved;
        }
    }

    const getSavedForSection = (section) => {
        return (
            savedSectionMap[getSectionKey(section)] ||
            savedSectionNameMap[section?.section_name] ||
            null
        );
    };

    const initialAnswerState = [];

    for (const section of sections) {
        const saved = getSavedForSection(section);

        if (
            !saved ||
            !Array.isArray(saved.answers) ||
            saved.answers.length === 0
        ) {
            continue;
        }

        const answers = saved.answers
            .filter(hasUsefulAnswer)
            .map((answer) => ({
                question_id: answer.question_id,
                question_name:
                    answer.question_name ?? null,
                answer_given:
                    answer.answer_given,
                language:
                    answer.language ?? null,
                parent_id:
                    answer.parent_id ?? null,
                order:
                    answer.order ?? 0,
            }));

        if (answers.length === 0) {
            continue;
        }

        initialAnswerState.push({
            section_name:
                section.section_name,
            section_type:
                section.section_type,
            uuid:
                section.uuid ??
                saved.uuid ??
                null,
            answers,
        });
    }

    let latestSavedSectionIndex = -1;

    for (let i = 0; i < sections.length; i++) {
        if (getSavedForSection(sections[i])) {
            latestSavedSectionIndex = i;
        }
    }

    const totalElapsedSeconds =
        getSavedTimeSpentSeconds(savedTimeSpent);

    const additionalElapsedSeconds =
        Math.max(
            0,
            Number(additionalResumeTimeSpentSeconds) || 0
        );

    const effectiveTotalElapsedSeconds =
        totalElapsedSeconds !== null
            ? Math.max(
                0,
                totalElapsedSeconds +
                additionalElapsedSeconds
            )
            : null;

    const hasTotalElapsedTime =
        effectiveTotalElapsedSeconds !== null &&
        effectiveTotalElapsedSeconds > 0;

    let resumeSectionIndex =
        latestSavedSectionIndex >= 0
            ? latestSavedSectionIndex
            : 0;

    let derivedElapsedInSection = null;

    if (
        latestSavedSectionIndex < 0 &&
        hasTotalElapsedTime
    ) {
        const derivedPosition =
            deriveResumePositionFromTotalTime(
                effectiveTotalElapsedSeconds,
                sections
            );

        resumeSectionIndex =
            derivedPosition.sectionIndex;

        derivedElapsedInSection =
            derivedPosition.elapsedInSection;
    }

    const remainingTimePerSection = {};

    for (let i = 0; i < sections.length; i++) {
        const fullSecs = Math.max(
            0,
            Number(sections[i]?.duration ?? 0) * 60
        );

        if (i < resumeSectionIndex) {
            remainingTimePerSection[i] = 0;
            continue;
        }

        if (i > resumeSectionIndex) {
            remainingTimePerSection[i] = fullSecs;
            continue;
        }

        const saved =
            getSavedForSection(sections[i]);

        const savedSectionElapsed =
            getSavedSectionTimeSpentSeconds(saved);

        if (savedSectionElapsed !== null) {
            const effectiveSavedSectionElapsed =
                Math.max(
                    0,
                    savedSectionElapsed +
                    additionalElapsedSeconds
                );

            remainingTimePerSection[i] =
                Math.max(
                    0,
                    fullSecs -
                    effectiveSavedSectionElapsed
                );

            continue;
        }

        if (derivedElapsedInSection !== null) {
            remainingTimePerSection[i] =
                Math.max(
                    0,
                    fullSecs -
                    derivedElapsedInSection
                );

            continue;
        }

        if (hasTotalElapsedTime) {
            const fullSecondsBeforeCurrentSection =
                sections
                    .slice(0, i)
                    .reduce(
                        (sum, section) =>
                            sum +
                            Math.max(
                                0,
                                Number(
                                    section?.duration ?? 0
                                ) * 60
                            ),
                        0
                    );

            if (
                effectiveTotalElapsedSeconds >=
                fullSecondsBeforeCurrentSection
            ) {
                const fallbackElapsedInCurrentSection =
                    Math.min(
                        fullSecs,
                        Math.max(
                            0,
                            effectiveTotalElapsedSeconds -
                            fullSecondsBeforeCurrentSection
                        )
                    );

                remainingTimePerSection[i] =
                    Math.max(
                        0,
                        fullSecs -
                        fallbackElapsedInCurrentSection
                    );

                continue;
            }
        }

        remainingTimePerSection[i] = fullSecs;
    }

    return {
        initialAnswerState,
        resumeSectionIndex,
        remainingTimePerSection,
    };
}

function resolveQuestionId(sectionType, question) {
    if (!question) {
        return null;
    }

    return (
        sectionType === "coding" ||
        sectionType === "psycometric"
    )
        ? question.id ?? null
        : question.question_id ?? null;
}

function flattenNonCodingQuestions(sections) {
    return sections.map((section) => {
        if (
            !section.questions ||
            section.section_type !== "non-coding"
        ) {
            return section;
        }

        const flat = [];

        for (const question of section.questions) {
            if (
                (
                    question.type === "grouped" ||
                    Array.isArray(question.sub_questions)
                ) &&
                Array.isArray(question.sub_questions)
            ) {
                question.sub_questions.forEach(
                    (child) =>
                        flat.push({
                            question_text:
                                child.question_text,
                            question_id:
                                child.question_id,
                            type:
                                child.type || "MCQ",
                            answers:
                                child.answers,
                            order:
                                child.order,
                            parent_question_text:
                                question.question_text,
                            parent_id:
                                question.question_id,
                        })
                );
            } else {
                flat.push({
                    ...question,
                    parent_question_text: null,
                    parent_id: 0,
                });
            }
        }

        return {
            ...section,
            questions: flat,
        };
    });
}

function makeTimestamp() {
    return new Date().toLocaleString("en-IN", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    });
}

function goFullscreen() {
    const element = document.documentElement;

    if (element.requestFullscreen) {
        element.requestFullscreen();
    } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen();
    }
}

function exitFullscreen() {
    try {
        if (!document.fullscreenElement) {
            return;
        }

        const promise =
            document.exitFullscreen?.() ||
            document.webkitExitFullscreen?.() ||
            document.msExitFullscreen?.();

        if (
            promise &&
            typeof promise.catch === "function"
        ) {
            promise.catch((err) =>
                console.warn("[exitFullscreen]", err)
            );
        }
    } catch (err) {
        console.warn(
            "[exitFullscreen] error:",
            err
        );
    }
}

function Watermark() {
    const userData = (() => {
        try {
            return (
                JSON.parse(
                    localStorage.getItem("userData")
                ) || {}
            );
        } catch {
            return {};
        }
    })();

    const name =
        [
            userData.first_name,
            userData.last_name,
        ]
            .filter(Boolean)
            .join(" ") || "Student";

    const email = userData.email || "";

    const text = email
        ? `${name} · ${email}`
        : name;

    return (
        <div
            aria-hidden="true"
            style={{
                position: "fixed",
                inset: 0,
                pointerEvents: "none",
                zIndex: 9998,
                overflow: "hidden",
            }}
        >
            {Array.from({ length: 8 }).map((_, row) =>
                Array.from({ length: 5 }).map((_, col) => (
                    <div
                        key={`${row}-${col}`}
                        style={{
                            position: "absolute",
                            top: `${row * 14 +
                                (col % 2 === 0 ? 0 : 7)
                                }%`,
                            left: `${col * 22}%`,
                            transform: "rotate(-25deg)",
                            fontSize: "15px",
                            fontWeight: 500,
                            color: "rgba(0,0,0,0.07)",
                            whiteSpace: "nowrap",
                            userSelect: "none",
                            lineHeight: 1.4,
                            letterSpacing: "0.02em",
                        }}
                    >
                        {text}
                    </div>
                ))
            )}
        </div>
    );
}

function BackNavigationBlockedOverlay({
    onResume,
}) {
    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 99998,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor:
                    "rgba(0,0,0,0.72)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
                fontFamily:
                    "'Segoe UI',system-ui,sans-serif",
            }}
        >
            <div
                style={{
                    position: "relative",
                    background: "#FFF",
                    borderRadius: 18,
                    width: "min(92vw,440px)",
                    boxShadow:
                        "0 28px 70px rgba(0,0,0,0.45), 0 0 0 1px #20334040",
                    overflow: "hidden",
                    animation:
                        "backBlockSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                }}
            >
                <div
                    style={{
                        height: 6,
                        background:
                            "linear-gradient(90deg,#203B72,#10A4DE)",
                    }}
                />

                <div
                    style={{
                        padding: "26px 26px 20px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                    }}
                >
                    <div
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: "50%",
                            background: "#EAF1FB",
                            border:
                                "2px solid #203B72",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 14,
                        }}
                    >
                        <MdBlock
                            size={28}
                            color="#203B72"
                        />
                    </div>

                    <h2
                        style={{
                            margin: 0,
                            fontSize: 18,
                            fontWeight: 700,
                            color: "#203B72",
                            lineHeight: 1.35,
                        }}
                    >
                        Navigation Disabled During Exam
                    </h2>

                    <p
                        style={{
                            margin: "10px 0 0",
                            fontSize: 13.5,
                            color: "#4B5563",
                            lineHeight: 1.6,
                        }}
                    >
                        You cannot go back to a previous page while the
                        assessment is in progress, whether by using the
                        browser's back button, a mouse back button, or a
                        trackpad back gesture. Please continue with your
                        exam.
                    </p>
                </div>

                <div
                    style={{
                        padding: "0 26px 26px",
                        display: "flex",
                        justifyContent: "center",
                    }}
                >
                    <button
                        onClick={onResume}
                        autoFocus
                        style={{
                            background:
                                "linear-gradient(135deg,#203B72,#10A4DE)",
                            color: "#fff",
                            border: "none",
                            borderRadius: 10,
                            padding: "12px 40px",
                            fontSize: 14,
                            fontWeight: 700,
                            cursor: "pointer",
                            letterSpacing: "0.3px",
                            boxShadow:
                                "0 4px 14px rgba(32,59,114,0.4)",
                            transition:
                                "opacity 0.2s,transform 0.15s",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.opacity =
                                "0.9";
                            e.currentTarget.style.transform =
                                "translateY(-1px)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.opacity =
                                "1";
                            e.currentTarget.style.transform =
                                "translateY(0)";
                        }}
                    >
                        Resume Exam
                    </button>
                </div>
            </div>

            <style>
                {`@keyframes backBlockSlideUp{from{opacity:0;transform:translateY(24px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}`}
            </style>
        </div>
    );
}

function ViolationOverlay({
    violation,
    violationCount,
    onDismiss,
}) {
    const meta = violation
        ? VIOLATION_META[violation.violation_type]
        : null;

    if (!meta) {
        return null;
    }

    const Icon = meta.icon;

    const isNearLimit =
        violationCount >=
        AUTO_SUBMIT_THRESHOLD - 1;

    const isAtLimit =
        violationCount >=
        AUTO_SUBMIT_THRESHOLD;

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 99999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor:
                    "rgba(0,0,0,0.82)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                fontFamily:
                    "'Segoe UI',system-ui,sans-serif",
            }}
        >
            {[520, 420].map((size, i) => (
                <div
                    key={size}
                    style={{
                        position: "absolute",
                        width: size,
                        height: size,
                        borderRadius: "50%",
                        border: `2px solid ${meta.borderColor}`,
                        opacity:
                            i === 0 ? 0.18 : 0.12,
                        animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"
                            }`,
                    }}
                />
            ))}

            <div
                style={{
                    position: "relative",
                    background: "#FFF",
                    borderRadius: 20,
                    width: "min(92vw,500px)",
                    boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`,
                    overflow: "hidden",
                    animation:
                        "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                }}
            >
                <div
                    style={{
                        height: 6,
                        background: `linear-gradient(90deg,${meta.borderColor},${meta.color})`,
                    }}
                />

                <div
                    style={{
                        background: meta.bgColor,
                        padding: "28px 28px 20px",
                        borderBottom: `1px solid ${meta.borderColor}25`,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 16,
                    }}
                >
                    <div
                        style={{
                            width: 56,
                            height: 56,
                            borderRadius: 14,
                            background: "#fff",
                            border: `2px solid ${meta.borderColor}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            boxShadow: `0 4px 12px ${meta.borderColor}30`,
                        }}
                    >
                        <Icon
                            size={28}
                            color={meta.color}
                        />
                    </div>

                    <div style={{ flex: 1 }}>
                        <div
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                background: meta.color,
                                color: "#fff",
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: "1.5px",
                                textTransform: "uppercase",
                                padding: "3px 10px",
                                borderRadius: 20,
                                marginBottom: 8,
                            }}
                        >
                            <MdWarning size={11} />{" "}
                            Violation Detected
                        </div>

                        <h2
                            style={{
                                margin: 0,
                                fontSize: 19,
                                fontWeight: 700,
                                color: meta.color,
                                lineHeight: 1.3,
                            }}
                        >
                            {meta.label}
                        </h2>
                    </div>
                </div>

                <div
                    style={{
                        padding: "20px 28px 0",
                    }}
                >
                    <p
                        style={{
                            margin: "0 0 16px",
                            fontSize: 14,
                            color: "#374151",
                            lineHeight: 1.65,
                        }}
                    >
                        {meta.description}
                    </p>

                    <div
                        style={{
                            background: isAtLimit
                                ? "#FFF0F0"
                                : isNearLimit
                                    ? "#FFF8E1"
                                    : "#F8F9FA",
                            border: `1px solid ${isAtLimit
                                ? "#FFCDD2"
                                : isNearLimit
                                    ? "#FFE082"
                                    : "#E5E7EB"
                                }`,
                            borderRadius: 10,
                            padding: "12px 16px",
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            marginBottom: 8,
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                gap: 5,
                                flexWrap: "wrap",
                                flex: 1,
                            }}
                        >
                            {Array.from({
                                length: Math.max(
                                    AUTO_SUBMIT_THRESHOLD,
                                    violationCount
                                ),
                            }).map((_, i) => (
                                <div
                                    key={i}
                                    style={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: "50%",
                                        flexShrink: 0,
                                        transition:
                                            "background 0.3s",
                                        background:
                                            i < violationCount
                                                ? isAtLimit
                                                    ? "#D32F2F"
                                                    : isNearLimit
                                                        ? "#F57C00"
                                                        : "#203B72"
                                                : "#E5E7EB",
                                    }}
                                />
                            ))}
                        </div>

                        <span
                            style={{
                                fontSize: 12,
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                                color: isAtLimit
                                    ? "#B71C1C"
                                    : isNearLimit
                                        ? "#E65100"
                                        : "#6B7280",
                            }}
                        >
                            {violationCount} /{" "}
                            {AUTO_SUBMIT_THRESHOLD}
                        </span>
                    </div>

                    <div
                        style={{
                            background: isAtLimit
                                ? "#FFEBEE"
                                : isNearLimit
                                    ? "#FFF3E0"
                                    : "#EFF6FF",
                            borderLeft: `3px solid ${isAtLimit
                                ? "#D32F2F"
                                : isNearLimit
                                    ? "#FF6D00"
                                    : "#203B72"
                                }`,
                            borderRadius:
                                "0 8px 8px 0",
                            padding: "10px 14px",
                            marginBottom: 20,
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 8,
                        }}
                    >
                        <MdWarning
                            size={16}
                            color={
                                isAtLimit
                                    ? "#D32F2F"
                                    : isNearLimit
                                        ? "#FF6D00"
                                        : "#203B72"
                            }
                            style={{
                                flexShrink: 0,
                                marginTop: 1,
                            }}
                        />

                        <p
                            style={{
                                margin: 0,
                                fontSize: 12.5,
                                lineHeight: 1.55,
                                color: isAtLimit
                                    ? "#B71C1C"
                                    : isNearLimit
                                        ? "#BF360C"
                                        : "#1E3A6E",
                                fontWeight:
                                    isNearLimit ||
                                        isAtLimit
                                        ? 600
                                        : 400,
                            }}
                        >
                            {isAtLimit
                                ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
                                : isNearLimit
                                    ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
                                    : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
                        </p>
                    </div>
                </div>

                <div
                    style={{
                        padding: "0 28px 24px",
                        display: "flex",
                        justifyContent: "flex-end",
                    }}
                >
                    <button
                        onClick={onDismiss}
                        style={{
                            background:
                                "linear-gradient(135deg,#203B72,#10A4DE)",
                            color: "#fff",
                            border: "none",
                            borderRadius: 10,
                            padding: "12px 32px",
                            fontSize: 14,
                            fontWeight: 700,
                            cursor: "pointer",
                            letterSpacing: "0.3px",
                            boxShadow:
                                "0 4px 14px rgba(32,59,114,0.4)",
                            transition:
                                "opacity 0.2s,transform 0.15s",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.opacity =
                                "0.9";
                            e.currentTarget.style.transform =
                                "translateY(-1px)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.opacity =
                                "1";
                            e.currentTarget.style.transform =
                                "translateY(0)";
                        }}
                    >
                        OK, Resume Assessment
                    </button>
                </div>
            </div>

            <style>
                {`@keyframes pulseRing{0%{transform:scale(0.85);opacity:0.2}70%{transform:scale(1.05);opacity:0.05}100%{transform:scale(1.1);opacity:0}}@keyframes slideUp{from{opacity:0;transform:translateY(30px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}
            </style>
        </div>
    );
}

// ==================================================
// PROCTORED EXAM COMPLETION OVERLAY
//
// Shown only for proctored exams, immediately after the
// existing `proctor-exam-completed` event has been
// dispatched. It is intentionally NON-DISMISSIBLE: it has
// no buttons, ignores clicks, and swallows keyboard input
// (including ESC / Tab / Enter) and the context menu.
//
// The overlay stays mounted until the native kiosk/proctor
// application closes the kiosk session externally. This
// component never navigates anywhere.
// ==================================================
function ProctorSessionClosingOverlay({ status = "closing", onRetry }) {
    const confirmed = status === "closing";
    const legacy = status === "legacy";
    const failed = status === "retry";
    const containerRef = useRef(null);

    useEffect(() => {
        const blockEvent = (event) => {
            if (failed && (event.key === "Tab" || event.key === "Enter" || event.key === " ")) return;
            event.preventDefault();
            event.stopPropagation();

            if (
                typeof event.stopImmediatePropagation ===
                "function"
            ) {
                event.stopImmediatePropagation();
            }

            return false;
        };

        document.addEventListener(
            "keydown",
            blockEvent,
            true
        );

        document.addEventListener(
            "keypress",
            blockEvent,
            true
        );

        document.addEventListener(
            "keyup",
            blockEvent,
            true
        );

        document.addEventListener(
            "contextmenu",
            blockEvent,
            true
        );

        try {
            if (
                document.activeElement &&
                typeof document.activeElement.blur ===
                "function"
            ) {
                document.activeElement.blur();
            }

            containerRef.current?.focus();
        } catch (_) { }

        return () => {
            document.removeEventListener(
                "keydown",
                blockEvent,
                true
            );

            document.removeEventListener(
                "keypress",
                blockEvent,
                true
            );

            document.removeEventListener(
                "keyup",
                blockEvent,
                true
            );

            document.removeEventListener(
                "contextmenu",
                blockEvent,
                true
            );
        };
    }, [failed]);

    return (
        <div
            ref={containerRef}
            role="alertdialog"
            aria-modal="true"
            aria-live="assertive"
            aria-labelledby="proctor-closing-title"
            aria-describedby="proctor-closing-desc"
            tabIndex={-1}
            onClick={(event) => {
                if (failed && event.target.closest?.("button")) return;
                event.preventDefault();
                event.stopPropagation();
            }}
            onMouseDown={(event) => {
                if (failed && event.target.closest?.("button")) return;
                event.preventDefault();
                event.stopPropagation();
            }}
            onContextMenu={(event) => {
                if (failed && event.target.closest?.("button")) return;
                event.preventDefault();
                event.stopPropagation();
            }}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 100000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background:
                    "linear-gradient(135deg,#0F1F44 0%,#203B72 55%,#10A4DE 130%)",
                fontFamily:
                    "'Segoe UI',system-ui,sans-serif",
                pointerEvents: "all",
                cursor: "default",
                userSelect: "none",
                outline: "none",
            }}
        >
            <div
                style={{
                    position: "relative",
                    background: "#FFFFFF",
                    borderRadius: 22,
                    width: "min(92vw,540px)",
                    boxShadow:
                        "0 36px 90px rgba(0,0,0,0.5)",
                    overflow: "hidden",
                    animation:
                        "proctorClosingSlideUp 0.4s cubic-bezier(0.34,1.56,0.64,1)",
                }}
            >
                <div
                    style={{
                        height: 6,
                        background:
                            "linear-gradient(90deg,#22863a,#10A4DE)",
                    }}
                />

                <div
                    style={{
                        padding: "36px 36px 30px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                    }}
                >
                    <div
                        style={{
                            width: 76,
                            height: 76,
                            borderRadius: "50%",
                            background: "#E8F5E9",
                            border: "2px solid #22863a",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 20,
                        }}
                    >
                        {confirmed ? <MdCheckCircle size={44} color="#22863a" /> : <ClipLoader size={36} color="#203B72" />}
                    </div>

                    <h2
                        id="proctor-closing-title"
                        style={{
                            margin: 0,
                            fontSize: 22,
                            fontWeight: 700,
                            color: "#203B72",
                            lineHeight: 1.35,
                        }}
                    >
                        {confirmed ? "Assessment Completed Successfully" : failed ? "Completion confirmation pending" : legacy ? "Waiting for secure session closure" : "Confirming assessment completion"}
                    </h2>

                    <p
                        id="proctor-closing-desc"
                        style={{
                            margin: "12px 0 0",
                            fontSize: 14.5,
                            color: "#4B5563",
                            lineHeight: 1.65,
                        }}
                    >
                        {confirmed ? "Your final submission has been accepted. The secure proctoring session is now closing. Please do not close this window manually." : failed ? "Your final submission was sent, but secure session completion could not be confirmed. Retry the confirmation without resubmitting your answers." : "Confirming your submission with the secure proctoring server. Please keep this window open."}
                    </p>

                    <div
                        style={{
                            marginTop: 24,
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            background: "#EFF6FF",
                            border: "1px solid #D6E4FF",
                            borderRadius: 999,
                            padding: "9px 18px",
                            color: "#203B72",
                            fontSize: 13,
                            fontWeight: 600,
                        }}
                    >
                        <ClipLoader
                            size={16}
                            color="#203B72"
                        />
                        {confirmed ? "Closing secure proctoring session…" : failed ? "Waiting for confirmation" : "Confirming secure session…"}
                    </div>
                    {failed && <button type="button" onClick={onRetry} style={{ marginTop: 20, background: "#203B72", color: "white", border: 0, borderRadius: 10, padding: "12px 24px", cursor: "pointer" }}>Retry confirmation</button>}
                </div>
            </div>

            <style>
                {`@keyframes proctorClosingSlideUp{from{opacity:0;transform:translateY(28px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}
            </style>
        </div>
    );
}

export default function ExamScreenV4({
    sections: originalSections,
    testId,
    schedule_id,
    startDate,
    endDate,
    slotStartTime,
    slotEndTime,
    studentAnswers = null,
    savedTimeSpent = null,
    additionalResumeTimeSpentSeconds = 0,
    proctor_session_id = null,
    onProctorExamCompleted,
}) {
    const navigate = useNavigate();

    const sections = useMemo(
        () =>
            flattenNonCodingQuestions(
                originalSections
            ),
        [originalSections]
    );

    const resumeAppliedRef = useRef(false);

    const [resumeReady, setResumeReady] =
        useState(() => {
            const hasSavedSections =
                normalizeStudentAnswers(
                    studentAnswers
                ).length > 0;

            const totalSavedSeconds =
                getSavedTimeSpentSeconds(
                    savedTimeSpent
                );

            const hasSavedTime =
                totalSavedSeconds !== null &&
                totalSavedSeconds > 0;

            const hasAdditionalResumeTime =
                Number(
                    additionalResumeTimeSpentSeconds
                ) > 0;

            return (
                !hasSavedSections &&
                !hasSavedTime &&
                !hasAdditionalResumeTime
            );
        });

    const proctorSessionIdRef = useRef(
        proctor_session_id
    );

    useEffect(() => {
        proctorSessionIdRef.current =
            proctor_session_id;
    }, [proctor_session_id]);

    // ==================================================
    // PROCTORED COMPLETION LOCK
    //
    // `examCompletedRef` is set (only for proctored exams)
    // once the final completion has been dispatched. It
    // guards against duplicate submits (e.g. timer onFinish
    // firing after completion), further violations and
    // heartbeats, because the component is NOT unmounted
    // via navigation in this case.
    //
    // `proctorCompletionLocked` drives the non-dismissible
    // overlay.
    // ==================================================
    const examCompletedRef = useRef(false);
    const navigationInFlightRef = useRef(false);
    const finalAnswerSavedRef = useRef(false);
    const completionInFlightRef = useRef(false);
    const pendingAutoSubmitRef = useRef(null);
    const autoSubmitActionRef = useRef(null);
    const [completionStatus, setCompletionStatus] = useState("confirming");

    const [
        proctorCompletionLocked,
        setProctorCompletionLocked,
    ] = useState(false);

    // ==================================================
    // NATIVE TOASTS (exam-screen only)
    //
    // The proctor socket config announces each
    // `proctor-violation` through a cancelable window event
    // (`proctor-violation-notice`) BEFORE it shows its own
    // react-toastify toast. Cancelling that event suppresses
    // the socket toast, and we render a native, exam-themed
    // toast here instead. Screens that do not listen keep the
    // original socket toast.
    // ==================================================
    const {
        toasts: examToasts,
        showToast: showExamToast,
        dismissToast: dismissExamToast,
    } = useExamToasts({ maxVisible: 4 });

    useEffect(() => {
        const handleProctorViolationNotice = (event) => {
            // Claim the event so the socket layer does not
            // show its own toast.
            event.preventDefault();

            if (
                examCompletedRef.current ||
                finalAnswerSavedRef.current
            ) {
                return;
            }

            const detail = event.detail || {};

            const eventType =
                typeof detail.eventType === "string" &&
                    detail.eventType
                    ? detail.eventType
                    : "UNKNOWN";

            const message =
                typeof detail.message === "string"
                    ? detail.message
                    : "";

            showExamToast({
                id: `proctor-${eventType}`,
                type: mapProctorSeverityToToastType(
                    detail.severity
                ),
                title: getProctorToastTitle(eventType),
                message,
            });
        };

        window.addEventListener(
            PROCTOR_VIOLATION_NOTICE_EVENT,
            handleProctorViolationNotice
        );

        return () => {
            window.removeEventListener(
                PROCTOR_VIOLATION_NOTICE_EVENT,
                handleProctorViolationNotice
            );
        };
    }, [showExamToast]);

    const [
        questionRenderVersion,
        setQuestionRenderVersion,
    ] = useState(0);

    const remainingTimeMapRef = useRef({});

    const [
        currentSectionIndex,
        setCurrentSectionIndex,
    ] = useState(0);

    const [
        currentQuestionIndex,
        setCurrentQuestionIndex,
    ] = useState(0);

    const [
        answerState,
        setAnswersState,
    ] = useState([]);

    const answerStateRef = useRef([]);

    useEffect(() => {
        answerStateRef.current =
            answerState;
    }, [answerState]);

    const [
        markedQuestionIds,
        setMarkedQuestionIds,
    ] = useState(() =>
        extractMarkedQuestionIds(
            studentAnswers
        )
    );

    const markedQuestionIdsRef =
        useRef(markedQuestionIds);

    useEffect(() => {
        markedQuestionIdsRef.current =
            markedQuestionIds;
    }, [markedQuestionIds]);

    const [time, setTime] = useState(
        (sections?.[0]?.duration ?? 0) * 60
    );

    useEffect(() => {
        if (resumeAppliedRef.current) {
            return;
        }

        const savedSections =
            normalizeStudentAnswers(
                studentAnswers
            );

        const totalSavedSeconds =
            getSavedTimeSpentSeconds(
                savedTimeSpent
            );

        const hasSavedSections =
            savedSections.length > 0;

        const hasSavedTime =
            totalSavedSeconds !== null &&
            totalSavedSeconds > 0;

        const hasAdditionalResumeTime =
            Number(
                additionalResumeTimeSpentSeconds
            ) > 0;

        const restoredMarkedIds =
            extractMarkedQuestionIds(
                studentAnswers
            );

        if (restoredMarkedIds.size > 0) {
            setMarkedQuestionIds((prev) => {
                const merged =
                    new Set(prev);

                restoredMarkedIds.forEach(
                    (id) =>
                        merged.add(id)
                );

                return merged;
            });
        }

        if (
            !hasSavedSections &&
            !hasSavedTime &&
            !hasAdditionalResumeTime
        ) {
            setResumeReady(true);
            return;
        }

        if (
            !Array.isArray(sections) ||
            sections.length === 0
        ) {
            return;
        }

        setResumeReady(false);

        resumeAppliedRef.current = true;

        const {
            initialAnswerState,
            resumeSectionIndex,
            remainingTimePerSection,
        } = computeResumeState(
            savedSections,
            sections,
            savedTimeSpent,
            additionalResumeTimeSpentSeconds
        );

        remainingTimeMapRef.current =
            remainingTimePerSection;

        if (
            initialAnswerState.length > 0
        ) {
            setAnswersState(
                initialAnswerState
            );

            answerStateRef.current =
                initialAnswerState;
        }

        setCurrentSectionIndex(
            resumeSectionIndex
        );

        setCurrentQuestionIndex(0);

        const remainingSecs =
            remainingTimePerSection[
            resumeSectionIndex
            ] ??
            (
                sections[
                    resumeSectionIndex
                ]?.duration ?? 0
            ) *
            60;

        setTime(remainingSecs);

        setQuestionRenderVersion(
            (prev) => prev + 1
        );

        setResumeReady(true);
    }, [
        studentAnswers,
        savedTimeSpent,
        additionalResumeTimeSpentSeconds,
        sections,
    ]);

    const sectionStartTimeRef =
        useRef(Date.now());

    const sectionElapsedRef =
        useRef(
            sections.map(() => 0)
        );

    const userData = (() => {
        try {
            return (
                JSON.parse(
                    localStorage.getItem(
                        "userData"
                    )
                ) || {}
            );
        } catch {
            return {};
        }
    })();

    const userId =
        userData.user_id;

    const scheduleIdRef =
        useRef(schedule_id);

    useEffect(() => {
        scheduleIdRef.current =
            schedule_id;
    }, [schedule_id]);

    useEffect(() => {
        const sendHeartbeat = () => {
            // After a proctored completion the component stays
            // mounted (no navigation), so stop heartbeats just
            // like the previous unmount-on-navigate did.
            if (examCompletedRef.current || finalAnswerSavedRef.current) {
                return;
            }

            const sid =
                scheduleIdRef.current;

            if (!sid) {
                return;
            }

            sendExamHeartbeat(sid).catch(
                (err) => {
                    console.error(
                        "[Heartbeat] failed",
                        err
                    );
                }
            );
        };

        sendHeartbeat();

        const heartbeatIntervalId =
            setInterval(
                sendHeartbeat,
                HEARTBEAT_INTERVAL_MS
            );

        return () => {
            clearInterval(
                heartbeatIntervalId
            );
        };
    }, []);

    const [
        showBackBlockedOverlay,
        setShowBackBlockedOverlay,
    ] = useState(false);

    useEffect(() => {
        const previousHtmlOverscrollX =
            document.documentElement.style
                .overscrollBehaviorX;

        const previousBodyOverscrollX =
            document.body.style
                .overscrollBehaviorX;

        document.documentElement.style.overscrollBehaviorX =
            "none";

        document.body.style.overscrollBehaviorX =
            "none";

        window.history.pushState(
            null,
            "",
            window.location.href
        );

        const handlePopState = () => {
            if (examCompletedRef.current) return;
            window.history.pushState(
                null,
                "",
                window.location.href
            );

            setShowBackBlockedOverlay(
                true
            );
        };

        window.addEventListener(
            "popstate",
            handlePopState
        );

        return () => {
            window.removeEventListener(
                "popstate",
                handlePopState
            );

            document.documentElement.style.overscrollBehaviorX =
                previousHtmlOverscrollX;

            document.body.style.overscrollBehaviorX =
                previousBodyOverscrollX;
        };
    }, []);

    const handleResumeFromBackBlock =
        () => {
            setShowBackBlockedOverlay(
                false
            );
        };

    useEffect(() => {
        const handleBeforeUnload = (
            event
        ) => {
            if (examCompletedRef.current) return;
            event.preventDefault();
            event.returnValue = "";
            return "";
        };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () =>
            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
    }, []);

    const [
        isFullscreen,
        setIsFullscreen,
    ] = useState(
        !!document.fullscreenElement
    );

    useEffect(() => {
        const handleFullscreen = () =>
            setIsFullscreen(
                !!document.fullscreenElement
            );

        document.addEventListener(
            "fullscreenchange",
            handleFullscreen
        );

        document.addEventListener(
            "webkitfullscreenchange",
            handleFullscreen
        );

        document.addEventListener(
            "msfullscreenchange",
            handleFullscreen
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreen
            );

            document.removeEventListener(
                "webkitfullscreenchange",
                handleFullscreen
            );

            document.removeEventListener(
                "msfullscreenchange",
                handleFullscreen
            );
        };
    }, []);

    const [
        activeViolation,
        setActiveViolation,
    ] = useState(null);

    const [
        penalizingCount,
        setPenalizingCount,
    ] = useState(0);

    const penalizingCountRef =
        useRef(0);

    useEffect(() => {
        goFullscreen();

        return () =>
            exitFullscreen();
    }, []);

    const [
        violations,
        setViolations,
    ] = useState([]);

    const violationsRef =
        useRef([]);

    useEffect(() => {
        violationsRef.current =
            violations;
    }, [violations]);

    const currentSectionIndexRef =
        useRef(0);

    const currentQuestionIndexRef =
        useRef(0);

    const sectionsForViolation =
        useRef(sections);

    useEffect(() => {
        sectionsForViolation.current =
            sections;
    }, [sections]);

    useEffect(() => {
        currentSectionIndexRef.current =
            currentSectionIndex;
    }, [currentSectionIndex]);

    useEffect(() => {
        currentQuestionIndexRef.current =
            currentQuestionIndex;
    }, [currentQuestionIndex]);

    const addViolationRef =
        useRef(null);

    function addViolation(
        violation_type,
        content = null
    ) {
        // Once a proctored exam has been completed, the session
        // is closing: ignore any late events (blur, fullscreen
        // changes, camera/mic teardown, etc.) so no violation
        // overlay or record appears on top of the closing screen.
        if (examCompletedRef.current || finalAnswerSavedRef.current) {
            return;
        }

        const sectionIdx =
            currentSectionIndexRef.current;

        const questionIdx =
            currentQuestionIndexRef.current;

        const currentSec =
            sectionsForViolation.current?.[
            sectionIdx
            ];

        const currentQ =
            currentSec?.questions?.[
            questionIdx
            ];

        const question_id =
            resolveQuestionId(
                currentSec?.section_type,
                currentQ
            );

        const entry = {
            student_id:
                userId ?? null,
            exam_id:
                testId ?? null,
            schedule_id:
                schedule_id ?? null,
            question_id,
            section_name:
                currentSec?.section_name ??
                null,
            section_type:
                currentSec?.section_type ??
                null,
            violation_type,
            content,
            timestamp:
                new Date().toISOString(),
        };

        setViolations((prev) => [
            ...prev,
            entry,
        ]);

        if (
            PENALIZING_TYPES.has(
                violation_type
            ) &&
            VIOLATION_META[
            violation_type
            ]
        ) {
            penalizingCountRef.current += 1;

            setPenalizingCount(
                penalizingCountRef.current
            );

            setActiveViolation(entry);
        }
    }

    useEffect(() => {
        addViolationRef.current =
            addViolation;
    });

    const handleDismissViolation =
        () => {
            setActiveViolation(null);
        };

    const listenerCleanupRef =
        useRef(null);

    useEffect(() => {
        const cleanup =
            setupWindowAndFullscreenListeners({
                onWindowBlur: () =>
                    addViolationRef.current(
                        "window_blur"
                    ),

                onWindowFocus: () =>
                    addViolationRef.current(
                        "window_focus"
                    ),

                onVisibilityChange: (
                    visibility
                ) =>
                    addViolationRef.current(
                        visibility === "hidden"
                            ? "tab_switch"
                            : "tab_visible"
                    ),

                onFullscreenChange: (
                    fullscreen
                ) =>
                    addViolationRef.current(
                        fullscreen
                            ? "fullscreen_enter"
                            : "fullscreen_exit"
                    ),

                onCopy: (text) =>
                    addViolationRef.current(
                        "copy",
                        text || null
                    ),

                onCut: (text) =>
                    addViolationRef.current(
                        "cut",
                        text || null
                    ),

                onPaste: (text) =>
                    addViolationRef.current(
                        "paste",
                        text || null
                    ),

                onCameraOff: (info) => {
                    // Suppress the toast too once the proctored
                    // exam is complete and the session is closing.
                    if (examCompletedRef.current) {
                        return;
                    }

                    toast.error(
                        "Violation detected: Camera turned off."
                    );

                    addViolationRef.current(
                        "camera_off",
                        info?.message ||
                        `Camera turned off at ${makeTimestamp()}`
                    );
                },

                onCameraOn: (info) => {
                    if (examCompletedRef.current) {
                        return;
                    }

                    toast.info(
                        "Camera turned back on."
                    );

                    addViolationRef.current(
                        "camera_on",
                        info?.message ||
                        `Camera turned back on at ${makeTimestamp()}`
                    );
                },

                onMicOff: (info) => {
                    if (examCompletedRef.current) {
                        return;
                    }

                    toast.error(
                        "Violation detected: Microphone turned off."
                    );

                    addViolationRef.current(
                        "mic_off",
                        info?.message ||
                        `Microphone turned off at ${makeTimestamp()}`
                    );
                },

                onMicOn: (info) => {
                    if (examCompletedRef.current) {
                        return;
                    }

                    toast.info(
                        "Microphone turned back on."
                    );

                    addViolationRef.current(
                        "mic_on",
                        info?.message ||
                        `Microphone turned back on at ${makeTimestamp()}`
                    );
                },
            });

        listenerCleanupRef.current =
            cleanup;

        return () => {
            if (
                typeof cleanup ===
                "function"
            ) {
                cleanup();
            }

            listenerCleanupRef.current =
                null;
        };
    }, []);

    const videoRef = useRef(null);

    const [
        cameraStream,
        setCameraStream,
    ] = useState(null);

    const cameraStreamRef =
        useRef(null);

    const mediaTrackListeners =
        useRef([]);

    useEffect(() => {
        cameraStreamRef.current =
            cameraStream;
    }, [cameraStream]);

    function detachMediaTrackListeners() {
        mediaTrackListeners.current.forEach(
            ({
                track,
                onMute,
                onUnmute,
            }) => {
                try {
                    track.removeEventListener(
                        "mute",
                        onMute
                    );
                } catch (_) { }

                try {
                    track.removeEventListener(
                        "unmute",
                        onUnmute
                    );
                } catch (_) { }
            }
        );

        mediaTrackListeners.current = [];
    }

    function turnOffCamera() {
        try {
            const video =
                videoRef.current;

            if (video) {
                if (
                    video.srcObject?.getTracks
                ) {
                    video.srcObject
                        .getTracks()
                        .forEach((track) => {
                            try {
                                track.stop();
                            } catch (_) { }
                        });
                }

                video.srcObject = null;
            }

            const stream =
                cameraStreamRef.current;

            if (stream?.getTracks) {
                stream
                    .getTracks()
                    .forEach((track) => {
                        try {
                            track.stop();
                        } catch (_) { }
                    });
            }

            setCameraStream(null);
        } catch (err) {
            console.error(
                "turnOffCamera",
                err
            );
        }
    }

    function attachMediaTrackListeners(
        stream
    ) {
        detachMediaTrackListeners();

        stream
            .getTracks()
            .forEach((track) => {
                const isVideo =
                    track.kind === "video";

                const onMute = () => {
                    const message = `${isVideo
                        ? "Camera"
                        : "Microphone"
                        } turned off at ${makeTimestamp()}`;

                    if (
                        listenerCleanupRef.current
                    ) {
                        if (isVideo) {
                            listenerCleanupRef.current.cameraOff?.({
                                message,
                            });
                        } else {
                            listenerCleanupRef.current.micOff?.({
                                message,
                            });
                        }
                    } else {
                        toast.error(
                            `Violation detected: ${isVideo
                                ? "Camera"
                                : "Microphone"
                            } turned off.`
                        );

                        addViolationRef.current(
                            isVideo
                                ? "camera_off"
                                : "mic_off",
                            message
                        );
                    }
                };

                const onUnmute = () => {
                    const message = `${isVideo
                        ? "Camera"
                        : "Microphone"
                        } turned back on at ${makeTimestamp()}`;

                    if (
                        listenerCleanupRef.current
                    ) {
                        if (isVideo) {
                            listenerCleanupRef.current.cameraOn?.({
                                message,
                            });
                        } else {
                            listenerCleanupRef.current.micOn?.({
                                message,
                            });
                        }
                    } else {
                        toast.info(
                            `${isVideo
                                ? "Camera"
                                : "Microphone"
                            } turned back on.`
                        );

                        addViolationRef.current(
                            isVideo
                                ? "camera_on"
                                : "mic_on",
                            message
                        );
                    }
                };

                track.addEventListener(
                    "mute",
                    onMute
                );

                track.addEventListener(
                    "unmute",
                    onUnmute
                );

                mediaTrackListeners.current.push({
                    track,
                    onMute,
                    onUnmute,
                });
            });
    }

    // ==================================================
    // CAMERA ACQUISITION (proctored-aware)
    //
    // For a PROCTORED exam, the native Python Skolariq
    // Proctor application owns the physical webcam via
    // OpenCV + YuNet. This component must NOT call
    // navigator.mediaDevices.getUserMedia() or otherwise
    // acquire the browser camera/mic in that case.
    //
    // For a NON-PROCTORED exam, the existing browser
    // camera/mic behavior is preserved exactly as before.
    //
    // Proctoring status is derived from the existing
    // `proctor_session_id` prop (already used elsewhere in
    // this component, e.g. in finalizeExam(), to gate
    // proctor-specific behavior) rather than introducing a
    // new source of truth. isProctorSessionActive() also
    // treats the literal string "NULL" as "no session".
    // ==================================================
    useEffect(() => {
        let localStream = null;
        let disposed = false;

        if (
            proctor_session_id === null ||
            proctor_session_id === undefined ||
            (
                typeof proctor_session_id === "string" &&
                proctor_session_id.trim() === ""
            )
        ) {
            console.log(
                "[PROCTOR] Proctor session status is not resolved yet. Browser camera initialization skipped."
            );

            return () => {
                detachMediaTrackListeners();
                turnOffCamera();
            };
        }

        const isProctoredExam =
            isProctorSessionActive(
                proctor_session_id
            );

        if (isProctoredExam === null) {
            console.log(
                "[PROCTOR] Proctor session status is unresolved. Browser camera initialization skipped."
            );

            return () => {
                detachMediaTrackListeners();
                turnOffCamera();
            };
        }

        if (isProctoredExam === true) {
            console.log(
                "[PROCTOR] Proctored exam detected. Browser camera initialization skipped."
            );

            return () => {
                detachMediaTrackListeners();
                turnOffCamera();
            };
        }

        console.log(
            "[PROCTOR] Confirmed non-proctored exam. Existing browser camera initialization enabled."
        );

        (async () => {
            try {
                const stream =
                    await navigator.mediaDevices.getUserMedia({
                        video: true,
                        audio: true,
                    });

                if (disposed || finalAnswerSavedRef.current) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }
                localStream = stream;

                setCameraStream(stream);

                cameraStreamRef.current = stream;

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }

                attachMediaTrackListeners(stream);
            } catch (_) {
                if (disposed || finalAnswerSavedRef.current) return;
                Swal.fire(
                    "Camera access is required to continue the test."
                );
            }
        })();

        return () => {
            disposed = true;
            detachMediaTrackListeners();

            if (localStream?.getTracks) {
                localStream
                    .getTracks()
                    .forEach((track) => {
                        try {
                            track.stop();
                        } catch (_) { }
                    });
            }

            turnOffCamera();
        };
    }, [proctor_session_id]);

    useEffect(() => {
        const handleExit = () =>
            turnOffCamera();

        window.addEventListener(
            "popstate",
            handleExit
        );

        window.addEventListener(
            "beforeunload",
            handleExit
        );

        return () => {
            window.removeEventListener(
                "popstate",
                handleExit
            );

            window.removeEventListener(
                "beforeunload",
                handleExit
            );
        };
    }, []);

    const [
        statusWiseQuestions,
        setStatusWiseQuestions,
    ] = useState([]);

    const [
        markLoading,
        setMarkLoading,
    ] = useState(false);

    const [
        prevLoading,
        setPrevLoading,
    ] = useState(false);

    const [
        nextLoading,
        setNextLoading,
    ] = useState(false);

    const [
        saveNextLoading,
        setSaveNextLoading,
    ] = useState(false);

    const [
        showQuestions,
        setShowQuestions,
    ] = useState(false);

    const [
        showReportError,
        setShowReportError,
    ] = useState(false);

    const [
        codeQuestionFalseLoading,
        setCodeQuestionFalseLoading,
    ] = useState(false);

    const [
        traversingIndexLoading,
        setTraversingIndexLoading,
    ] = useState(false);

    const [
        sectionTimings,
        setSectionTimings,
    ] = useState(
        sections.map(() => ({
            start_time: null,
            end_time: null,
        }))
    );

    const [
        examStartTime,
        setExamStartTime,
    ] = useState(null);

    const sectionTimingsRef =
        useRef(sectionTimings);

    useEffect(() => {
        sectionTimingsRef.current =
            sectionTimings;
    }, [sectionTimings]);

    useEffect(() => {
        if (!examStartTime) {
            setExamStartTime(
                new Date().toISOString()
            );
        }
    }, [examStartTime]);

    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }, [currentQuestionIndex]);

    useEffect(() => {
        if (
            sections.length === 0 ||
            currentSectionIndex >=
            sections.length
        ) {
            return;
        }

        setSectionTimings((prev) => {
            const updated = [...prev];

            if (
                !updated[
                    currentSectionIndex
                ]?.start_time
            ) {
                updated[
                    currentSectionIndex
                ] = {
                    ...updated[
                    currentSectionIndex
                    ],
                    start_time:
                        new Date().toISOString(),
                };
            }

            return updated;
        });

        sectionStartTimeRef.current =
            Date.now();

        const map =
            remainingTimeMapRef.current;

        if (
            map[currentSectionIndex] !==
            undefined
        ) {
            setTime(
                map[currentSectionIndex]
            );
        } else {
            setTime(
                (
                    sections[
                        currentSectionIndex
                    ]?.duration ?? 0
                ) * 60
            );
        }
    }, [
        currentSectionIndex,
        sections,
    ]);

    const currentQuestionRef =
        useRef(null);

    const buildAnswerEventPayload =
        useCallback(
            (
                snapshot,
                extraFields = {}
            ) => {
                const sectionType =
                    snapshot.section_type ??
                    "non-coding";

                return {
                    test_id: testId,
                    schedule_id,
                    question_id:
                        snapshot.question_id,
                    section_name:
                        snapshot.section_name,
                    section_type:
                        sectionType,
                    exam_type:
                        EXAM_TYPE_MAP[
                        sectionType
                        ] ?? "aptitude",
                    language:
                        snapshot.language ??
                        undefined,
                    answer:
                        snapshot.answer ??
                        null,
                    type:
                        snapshot.type,
                    ...extraFields,
                };
            },
            [testId, schedule_id]
        );

    const fireAnswerEvent =
        useCallback(async (payload) => {
            try {
                const result = await createAnswerEvent(payload);
                if (payload.exam_completed === true && (result === false || result?.success === false || result?.data?.success === false)) {
                    throw new Error(result?.message || result?.data?.message || "Final answer submission failed.");
                }
                return result;
            } catch (err) {
                console.error(
                    "[AnswerEvent] failed",
                    err
                );
                if (payload.exam_completed === true) throw err;
            }
        }, []);

    const handleTrackingEvent =
        useCallback(
            (event) => {
                const sectionType =
                    event.section_type ??
                    "coding";

                fireAnswerEvent({
                    test_id: testId,
                    schedule_id,
                    question_id:
                        event.question_id,
                    section_name:
                        event.section_name,
                    section_type:
                        sectionType,
                    exam_type:
                        EXAM_TYPE_MAP[
                        sectionType
                        ] ?? "coding",
                    language:
                        event.language ??
                        undefined,
                    answer:
                        event.answer ??
                        null,
                    type:
                        event.type,
                });
            },
            [
                testId,
                schedule_id,
                fireAnswerEvent,
            ]
        );

    const fireMarkedEvent =
        useCallback(
            (
                questionId,
                sectionMeta,
                isMarked
            ) => {
                if (
                    questionId === undefined ||
                    questionId === null
                ) {
                    return;
                }

                const sectionType =
                    sectionMeta?.section_type ??
                    "non-coding";

                fireAnswerEvent({
                    test_id: testId,
                    schedule_id,
                    question_id:
                        questionId,
                    section_name:
                        sectionMeta?.section_name ??
                        null,
                    section_type:
                        sectionType,
                    exam_type:
                        EXAM_TYPE_MAP[
                        sectionType
                        ] ?? "aptitude",
                    answer: null,
                    type:
                        MARKED_EVENT_TYPE,
                    marked:
                        isMarked,
                });
            },
            [
                testId,
                schedule_id,
                fireAnswerEvent,
            ]
        );

    const fireNavigationTracking =
        useCallback(
            async (
                examCompleted = false
            ) => {
                const questionRef =
                    currentQuestionRef.current;

                if (
                    !questionRef ||
                    typeof questionRef.getTrackingSnapshot !==
                    "function"
                ) {
                    if (examCompleted) throw new Error("Final question is not ready for submission. Please retry.");
                    return;
                }

                if (
                    typeof questionRef.flushAnswer ===
                    "function"
                ) {
                    await questionRef.flushAnswer();
                }

                const snapshot =
                    questionRef.getTrackingSnapshot();

                if (examCompleted && !snapshot) throw new Error("Final answer snapshot is unavailable.");
                await fireAnswerEvent(
                    buildAnswerEventPayload(
                        snapshot,
                        examCompleted
                            ? {
                                exam_completed:
                                    true,
                            }
                            : {}
                    )
                );
            },
            [
                buildAnswerEventPayload,
                fireAnswerEvent,
            ]
        );

    const fireViolations =
        useCallback(
            async (violationList) => {
                if (
                    !violationList?.length
                ) {
                    return;
                }

                try {
                    await storeViolations({
                        student_id:
                            userId,
                        test_id:
                            testId,
                        schedule_id,
                        violations:
                            violationList,
                    });
                } catch (err) {
                    console.error(
                        "[Violations] failed to store",
                        err
                    );
                }
            },
            [
                userId,
                testId,
                schedule_id,
            ]
        );

    function getSectionStats(
        sectionIdx
    ) {
        const section =
            sections[sectionIdx];

        const totalQuestions =
            section?.questions?.length || 0;

        const sectionAnswers =
            answerStateRef.current.find(
                (item) =>
                    item.section_name ===
                    section?.section_name
            )?.answers || [];

        const attemptedQuestions =
            sectionAnswers.length;

        const skippedQuestions =
            totalQuestions -
            attemptedQuestions;

        const elapsedSeconds =
            Math.floor(
                (
                    Date.now() -
                    sectionStartTimeRef.current
                ) / 1000
            );

        const totalSeconds =
            (
                sectionElapsedRef.current[
                sectionIdx
                ] || 0
            ) + elapsedSeconds;

        const hrs = Math.floor(
            totalSeconds / 3600
        );

        const mins = Math.floor(
            (totalSeconds % 3600) / 60
        );

        const secs =
            totalSeconds % 60;

        const timeTakenLabel =
            hrs > 0
                ? `${hrs}h ${mins}m ${secs}s`
                : mins > 0
                    ? `${mins}m ${secs}s`
                    : `${secs}s`;

        return {
            totalQuestions,
            attemptedQuestions,
            skippedQuestions,
            timeTakenLabel,
        };
    }

    function advanceSection() {
        setAnswersState([]);

        setCurrentSectionIndex(
            (prev) => prev + 1
        );

        setCurrentQuestionIndex(0);
    }

    async function confirmProctorCompletion() {
        if (completionInFlightRef.current || examCompletedRef.current) return;
        completionInFlightRef.current = true;
        setCompletionStatus("confirming");
        const detail = {
            proctor_session_id: proctorSessionIdRef.current,
            test_id: testId,
            schedule_id,
        };
        try {
            if (typeof onProctorExamCompleted === "function") {
                const accepted = await onProctorExamCompleted(detail);
                if (accepted !== true && accepted?.success !== true) {
                    throw new Error("Secure completion was not confirmed.");
                }
                examCompletedRef.current = true;
                setCompletionStatus("closing");
                detachMediaTrackListeners();
                turnOffCamera();
            } else {
                // Legacy parents handle this DOM event; dispatch does not acknowledge delivery.
                window.dispatchEvent(new CustomEvent("proctor-exam-completed", { detail }));
                setCompletionStatus("legacy");
            }
        } catch (error) {
            console.error("[Proctor] Completion confirmation failed", error);
            setCompletionStatus("retry");
        } finally {
            completionInFlightRef.current = false;
        }
    }

    async function finalizeExam() {
        let timingSaved = true;
        try {
            const result = await upsertExamTime({
                exam_id: testId,
                schedule_id,
                start_time: examStartTime,
                end_time: new Date().toISOString(),
                studentId: userId,
            });
            if (result === false || result?.success === false || result?.data?.success === false) throw new Error("Timing save failed");
        } catch (err) {
            timingSaved = false;
            toast.error("Failed to save exam start/end time.");
        }
        if (isProctorSessionActive(proctorSessionIdRef.current) === true) {
            setActiveViolation(null);
            setShowBackBlockedOverlay(false);
            setShowQuestions(false);
            setShowReportError(false);
            setProctorCompletionLocked(true);
            await confirmProctorCompletion();
            return;
        }
        examCompletedRef.current = true;
        toast.success(timingSaved ? "Your answers and exam timing have been saved successfully." : "Your final answers have been submitted.");
        detachMediaTrackListeners();
        turnOffCamera();
        if (document.fullscreenElement) {
            try { await document.exitFullscreen(); } catch (err) { console.warn(err); }
        }
        navigate("/student/assessments-center/?exam-completed=true");
    }

    async function handleNavigation(
        direction,
        mode = null
    ) {
        // Proctored exam already completed: ignore any further
        // navigation / submit attempts.
        if (examCompletedRef.current || finalAnswerSavedRef.current || navigationInFlightRef.current) {
            return;
        }

        const latestSectionTimings =
            sectionTimingsRef.current;

        const latestSectionIndex =
            currentSectionIndexRef.current;

        const latestViolations =
            violationsRef.current;

        let setLoader =
            direction === "prev"
                ? setPrevLoading
                : direction === "next"
                    ? setNextLoading
                    : !Number.isNaN(
                        Number(direction)
                    )
                        ? setTraversingIndexLoading
                        : setSaveNextLoading;

        const currentIsLastQuestion =
            isLastQuestion;

        const currentIsFirstQuestion =
            isFirstQuestion;

        if (
            direction === "section" &&
            !mode
        ) {
            const isLastSection =
                latestSectionIndex ===
                sections.length - 1;

            const {
                totalQuestions,
                attemptedQuestions,
                skippedQuestions,
                timeTakenLabel,
            } = getSectionStats(
                latestSectionIndex
            );

            const result =
                await Swal.fire({
                    title: isLastSection
                        ? "Are you sure you want to submit the assessment?"
                        : "Are you sure you want to submit this section?",
                    html: `<p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p><table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;"><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td><td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td><td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr></table>`,
                    icon: undefined,
                    showCancelButton: true,
                    confirmButtonColor:
                        "#203B72",
                    cancelButtonColor:
                        "#B80003",
                    confirmButtonText:
                        "Submit",
                    cancelButtonText:
                        "Cancel",
                    customClass: {
                        title:
                            "swal2-custom-title",
                    },
                });

            if (!result.isConfirmed) {
                return;
            }

            await doNavigate(
                "section",
                "confirmed",
                latestSectionIndex,
                latestSectionTimings,
                latestViolations,
                currentIsLastQuestion,
                currentIsFirstQuestion,
                setLoader
            );

            return;
        }

        await doNavigate(
            direction,
            mode,
            latestSectionIndex,
            latestSectionTimings,
            latestViolations,
            currentIsLastQuestion,
            currentIsFirstQuestion,
            setLoader
        );
    }

    async function doNavigate(
        direction,
        mode,
        latestSectionIndex,
        latestSectionTimings,
        latestViolations,
        currentIsLastQuestion,
        currentIsFirstQuestion,
        setLoader
    ) {
        // Proctored exam already completed (component stays mounted
        // while the kiosk closes): never run a second submission,
        // e.g. from the timer's onFinish firing late.
        if (examCompletedRef.current || finalAnswerSavedRef.current) return;
        if (navigationInFlightRef.current) {
            if (mode === "auto") pendingAutoSubmitRef.current = latestSectionIndex;
            return;
        }
        if (latestSectionIndex !== currentSectionIndexRef.current) return;
        navigationInFlightRef.current = true;

        let shouldClearViolations =
            false;

        try {
            if (
                sections[
                    latestSectionIndex
                ].section_type ===
                "coding" &&
                direction !== "section"
            ) {
                setCodeQuestionFalseLoading(
                    true
                );
            }

            setLoader(true);

            const isLastSection =
                latestSectionIndex ===
                sections.length - 1;

            const shouldEndSectionTiming =
                direction === "section" ||
                (
                    direction ===
                    "next" &&
                    currentIsLastQuestion
                ) ||
                (
                    direction ===
                    "prev" &&
                    currentIsFirstQuestion
                );

            if (
                shouldEndSectionTiming
            ) {
                setSectionTimings(
                    (prev) => {
                        const updated = [
                            ...prev,
                        ];

                        updated[
                            latestSectionIndex
                        ] = {
                            ...updated[
                            latestSectionIndex
                            ],
                            end_time:
                                new Date().toISOString(),
                        };

                        return updated;
                    }
                );
            }

            const isFinalSubmit =
                direction === "section" &&
                isLastSection;

            if (isFinalSubmit) {
                await fireViolations(latestViolations);
                await fireNavigationTracking(true);
                finalAnswerSavedRef.current = true;
            } else {
                await Promise.all([
                    fireNavigationTracking(false),
                    fireViolations(latestViolations),
                ]);
            }

            shouldClearViolations = true;

            if (
                direction === "next"
            ) {
                setCurrentQuestionIndex(
                    (prev) => prev + 1
                );
                return;
            }

            if (
                direction === "prev"
            ) {
                setCurrentQuestionIndex(
                    (prev) => prev - 1
                );
                return;
            }

            if (
                !Number.isNaN(
                    Number(direction)
                )
            ) {
                setCurrentQuestionIndex(
                    Number(direction)
                );
                return;
            }

            if (
                direction === "section"
            ) {
                if (isLastSection) {
                    await finalizeExam();
                } else {
                    toast.success(
                        "Section submitted. Moving to next section."
                    );

                    pendingAutoSubmitRef.current = null;
                    advanceSection();
                }
            }
        } catch (err) {
            console.log(err);

            toast.error(
                err?.message ||
                "Failed to save before navigation."
            );
        } finally {
            navigationInFlightRef.current = false;
            setLoader(false);

            setCodeQuestionFalseLoading(
                false
            );

            if (
                shouldClearViolations
            ) {
                setViolations(
                    (prev) =>
                        prev.slice(
                            latestViolations.length
                        )
                );
            }
            const pendingSection = pendingAutoSubmitRef.current;
            pendingAutoSubmitRef.current = null;
            if (pendingSection === latestSectionIndex && !finalAnswerSavedRef.current && !examCompletedRef.current) {
                setTimeout(() => {
                    if (currentSectionIndexRef.current === pendingSection) autoSubmitActionRef.current?.();
                }, 0);
            }
        }
    }

    autoSubmitActionRef.current = () => {
        if (examCompletedRef.current || finalAnswerSavedRef.current) return;
        const index = currentSectionIndexRef.current;
        if (navigationInFlightRef.current) {
            pendingAutoSubmitRef.current = index;
            return;
        }
        Swal.close();
        void doNavigate("section", "auto", index, sectionTimingsRef.current,
            violationsRef.current, isLastQuestion, isFirstQuestion, setSaveNextLoading);
    };
    const handleAutoSubmit = useCallback(() => autoSubmitActionRef.current?.(), []);

    function handleSetAnswer({
        question_id,
        question_name = null,
        answer_given,
        language = null,
        parent_id = null,
        order = 0,
    }) {
        if (
            question_id === undefined ||
            answer_given === undefined
        ) {
            return;
        }

        const sectionName =
            sections[
                currentSectionIndexRef.current
            ].section_name;

        const sectionType =
            sections[
                currentSectionIndexRef.current
            ].section_type;

        const uuid =
            sections[
                currentSectionIndexRef.current
            ].uuid;

        setAnswersState((prev) => {
            const updated = [...prev];

            const sectionIndex =
                updated.findIndex(
                    (section) =>
                        section.section_name ===
                        sectionName
                );

            const newAnswer = {
                question_id,
                question_name,
                answer_given,
                language,
                parent_id,
                order,
            };

            if (sectionIndex === -1) {
                updated.push({
                    section_name:
                        sectionName,
                    section_type:
                        sectionType,
                    uuid,
                    answers: [
                        newAnswer,
                    ],
                });
            } else {
                const answerIndex =
                    updated[
                        sectionIndex
                    ].answers.findIndex(
                        (answer) =>
                            answer.question_id ===
                            question_id
                    );

                if (answerIndex === -1) {
                    updated[
                        sectionIndex
                    ].answers.push(
                        newAnswer
                    );
                } else {
                    updated[
                        sectionIndex
                    ].answers[
                        answerIndex
                    ] = newAnswer;
                }
            }

            return updated;
        });
    }

    useEffect(() => {
        const updatedStatus =
            sections.map(
                (
                    section,
                    sectionIndex
                ) => ({
                    uuid:
                        section.uuid,
                    sectionIndex,
                    questions:
                        section.questions?.map(
                            (
                                question,
                                questionIndex
                            ) => {
                                const questionId =
                                    resolveQuestionId(
                                        section.section_type,
                                        question
                                    );

                                const isCurrent =
                                    sectionIndex ===
                                    currentSectionIndex &&
                                    questionIndex ===
                                    currentQuestionIndex;

                                let attempted =
                                    false;

                                if (
                                    section.section_type ===
                                    "coding"
                                ) {
                                    if (isCurrent) {
                                        attempted =
                                            true;
                                    }
                                } else {
                                    const sectionAnswers =
                                        answerState.find(
                                            (item) =>
                                                item.section_name ===
                                                section.section_name
                                        )?.answers;

                                    if (
                                        sectionAnswers?.some(
                                            (answer) =>
                                                answer.question_id ===
                                                questionId
                                        )
                                    ) {
                                        attempted =
                                            true;
                                    }
                                }

                                return {
                                    question_id:
                                        questionId,
                                    visited:
                                        isCurrent,
                                    attempted,
                                    marked:
                                        markedQuestionIdsRef.current.has(
                                            questionId
                                        ),
                                };
                            }
                        ),
                })
            );

        setStatusWiseQuestions(
            (prev) =>
                updatedStatus.map(
                    (
                        statusSection,
                        sectionIndex
                    ) => ({
                        ...statusSection,
                        questions:
                            statusSection.questions.map(
                                (
                                    questionStatus,
                                    questionIndex
                                ) => {
                                    const previousQuestion =
                                        prev?.[
                                            sectionIndex
                                        ]?.questions?.[
                                        questionIndex
                                        ];

                                    return {
                                        ...questionStatus,
                                        visited:
                                            questionStatus.visited ||
                                            (
                                                previousQuestion?.visited ??
                                                false
                                            ),
                                    };
                                }
                            ),
                    })
                )
        );
    }, [
        answerState,
        currentQuestionIndex,
        currentSectionIndex,
        sections,
        markedQuestionIds,
    ]);

    const currentSection =
        sections[currentSectionIndex];

    const currentSectionType =
        currentSection?.section_type;

    const currentQuestion =
        currentSection?.questions?.[
        currentQuestionIndex
        ] ?? null;

    const isLastQuestion =
        currentQuestionIndex >=
        (
            currentSection?.questions
                ?.length ?? 1
        ) -
        1;

    const isFirstQuestion =
        currentQuestionIndex === 0;

    const currentQuestionId =
        resolveQuestionId(
            currentSectionType,
            currentQuestion
        );

    function toggleMarkedStatus(
        questionId
    ) {
        if (
            questionId === undefined ||
            questionId === null
        ) {
            return;
        }

        setMarkLoading(true);

        const wasMarked =
            markedQuestionIdsRef.current.has(
                questionId
            );

        const nextMarked =
            !wasMarked;

        setMarkedQuestionIds(
            (prev) => {
                const updated =
                    new Set(prev);

                if (nextMarked) {
                    updated.add(
                        questionId
                    );
                } else {
                    updated.delete(
                        questionId
                    );
                }

                return updated;
            }
        );

        fireMarkedEvent(
            questionId,
            {
                section_name:
                    currentSection?.section_name,
                section_type:
                    currentSection?.section_type,
            },
            nextMarked
        );

        setMarkLoading(false);
    }

    const currentMarkedStatus =
        statusWiseQuestions?.[
            currentSectionIndex
        ]?.questions?.find(
            (question) =>
                question.question_id ===
                currentQuestionId
        )?.marked || false;

    const anyButtonLoading =
        markLoading ||
        prevLoading ||
        nextLoading ||
        saveNextLoading;

    const commonQuestionProps = {
        sectionName:
            currentSection?.section_name,
        sectionType:
            currentSection?.section_type,
        sectionAnswerState:
            answerState,
        answerState,
        onTrackingEvent:
            handleTrackingEvent,
    };

    return (
        <div className="w-screen h-screen flex overflow-hidden">
            <Watermark />

            {proctorCompletionLocked && (
                <ProctorSessionClosingOverlay status={completionStatus} onRetry={confirmProctorCompletion} />
            )}

            {showBackBlockedOverlay &&
                !proctorCompletionLocked && (
                    <BackNavigationBlockedOverlay
                        onResume={
                            handleResumeFromBackBlock
                        }
                    />
                )}

            {activeViolation &&
                !proctorCompletionLocked && (
                    <ViolationOverlay
                        violation={
                            activeViolation
                        }
                        violationCount={
                            penalizingCount
                        }
                        onDismiss={
                            handleDismissViolation
                        }
                    />
                )}

            {/* Native toast stack. Same z-index as the violation
                overlay but later in the DOM, so toasts remain visible
                above it; the completion overlay (100000) still wins. */}
            {!proctorCompletionLocked && (
                <ExamToastViewport
                    toasts={examToasts}
                    onDismiss={dismissExamToast}
                />
            )}

            <ModalComponent
                isOpen={
                    showReportError
                }
                onClose={() =>
                    setShowReportError(
                        false
                    )
                }
                title="Report an Error"
            >
                <ReportModal
                    serial={
                        currentQuestionIndex +
                        1
                    }
                    questionId={
                        currentQuestion?.question_id
                    }
                    onClose={() =>
                        setShowReportError(
                            false
                        )
                    }
                />
            </ModalComponent>

            <QuestionsModal
                isOpen={
                    showQuestions
                }
                handleClose={() =>
                    setShowQuestions(
                        false
                    )
                }
                questions={
                    currentSection?.questions ||
                    []
                }
                sectionType={
                    currentSection?.section_type
                }
            />

            <div className="w-[78vw] h-screen flex flex-col overflow-hidden">
                <div className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden">
                    <div
                        className="flex gap-2 overflow-x-auto flex-1 min-w-0"
                        style={{
                            scrollbarWidth:
                                "none",
                            msOverflowStyle:
                                "none",
                        }}
                    >
                        {sections.map(
                            (
                                section,
                                index
                            ) => (
                                <div
                                    key={
                                        index
                                    }
                                    title={
                                        section.section_name
                                    }
                                    className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200"
                                    style={{
                                        cursor:
                                            "default",
                                        background:
                                            index ===
                                                currentSectionIndex
                                                ? "#203B72"
                                                : "#ffffff",
                                        color:
                                            index ===
                                                currentSectionIndex
                                                ? "#ffffff"
                                                : "#374151",
                                        border:
                                            index ===
                                                currentSectionIndex
                                                ? "none"
                                                : "1px solid #D1D5DB",
                                        boxShadow:
                                            index ===
                                                currentSectionIndex
                                                ? "0 2px 6px rgba(32,59,114,0.25)"
                                                : "none",
                                    }}
                                >
                                    {
                                        section.section_name
                                    }
                                </div>
                            )
                        )}
                    </div>

                    {!isFullscreen && (
                        <button
                            onClick={
                                goFullscreen
                            }
                            title="Enter Fullscreen"
                            className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
                            style={{
                                background:
                                    "#203B72",
                                boxShadow:
                                    "0 2px 8px rgba(32,59,114,0.25)",
                            }}
                            onMouseEnter={(
                                event
                            ) => {
                                event.currentTarget.style.background =
                                    "#162c58";
                            }}
                            onMouseLeave={(
                                event
                            ) => {
                                event.currentTarget.style.background =
                                    "#203B72";
                            }}
                        >
                            <MdFullscreen
                                size={16}
                            />{" "}
                            Fullscreen
                        </button>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-7">
                    {!resumeReady ? (
                        <div className="flex justify-center items-center h-full">
                            <ClipLoader
                                size={50}
                                color="#203B72"
                            />
                        </div>
                    ) : currentSectionType ===
                        "coding" ? (
                        codeQuestionFalseLoading ? (
                            <div className="flex justify-center items-center h-full">
                                <ClipLoader
                                    size={
                                        50
                                    }
                                    color="#203B72"
                                />
                            </div>
                        ) : (
                            <CodingQuestionV4
                                key={`coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
                                {...commonQuestionProps}
                                ref={
                                    currentQuestionRef
                                }
                                section={
                                    currentSection?.section_name
                                }
                                questionDetails={
                                    currentQuestion
                                }
                                setAnswer={
                                    handleSetAnswer
                                }
                                index={
                                    currentQuestionIndex +
                                    1
                                }
                                addViolation={
                                    addViolation
                                }
                            />
                        )
                    ) : currentSectionType ===
                        "psycometric" ? (
                        <PsycometricQuestionV4
                            key={`psy-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
                            {...commonQuestionProps}
                            ref={
                                currentQuestionRef
                            }
                            questionDetails={
                                currentQuestion
                            }
                            setAnswer={
                                handleSetAnswer
                            }
                            index={
                                currentQuestionIndex +
                                1
                            }
                        />
                    ) : (
                        <NonCodingQuestionV4
                            key={`non-coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
                            {...commonQuestionProps}
                            ref={
                                currentQuestionRef
                            }
                            questionDetails={
                                currentQuestion
                            }
                            parentQuestionText={
                                currentQuestion?.parent_question_text
                            }
                            setAnswer={
                                handleSetAnswer
                            }
                            index={
                                currentQuestionIndex
                            }
                        />
                    )}
                </div>

                {currentSectionType !==
                    "coding" && (
                        <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
                            <button
                                style={{
                                    width: 200,
                                }}
                                className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
                                    ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                                    : "bg-[#B80003] hover:bg-red-900 text-white"
                                    }`}
                                onClick={() =>
                                    toggleMarkedStatus(
                                        currentQuestionId
                                    )
                                }
                                disabled={
                                    anyButtonLoading
                                }
                            >
                                {markLoading ? (
                                    <ClipLoader
                                        size={
                                            20
                                        }
                                        color={
                                            currentMarkedStatus
                                                ? "#000"
                                                : "#fff"
                                        }
                                    />
                                ) : currentMarkedStatus ? (
                                    "Unmark Review"
                                ) : (
                                    "Mark for Review"
                                )}
                            </button>

                            <div className="flex gap-2">
                                <button
                                    style={{
                                        width: 120,
                                    }}
                                    className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
                                        ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                                        : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                                        }`}
                                    disabled={
                                        isFirstQuestion ||
                                        anyButtonLoading
                                    }
                                    onClick={() =>
                                        handleNavigation(
                                            "prev"
                                        )
                                    }
                                >
                                    {prevLoading ? (
                                        <ClipLoader
                                            size={
                                                20
                                            }
                                            color="#fff"
                                        />
                                    ) : (
                                        "Previous"
                                    )}
                                </button>

                                <button
                                    style={{
                                        width: 120,
                                    }}
                                    className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
                                        ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                                        : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                                        }`}
                                    disabled={
                                        isLastQuestion ||
                                        anyButtonLoading
                                    }
                                    onClick={() =>
                                        handleNavigation(
                                            "next"
                                        )
                                    }
                                >
                                    {nextLoading ? (
                                        <ClipLoader
                                            size={
                                                20
                                            }
                                            color="#fff"
                                        />
                                    ) : (
                                        "Next"
                                    )}
                                </button>
                            </div>

                            <button
                                className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-5 min-w-[140px] cursor-pointer hover:bg-blue-950 transition-all duration-300"
                                onClick={() =>
                                    handleNavigation(
                                        "section"
                                    )
                                }
                                disabled={
                                    anyButtonLoading
                                }
                            >
                                {saveNextLoading ? (
                                    <ClipLoader size={20} color="#fff" />
                                ) : currentSectionIndex < sections.length - 1 ? (
                                    "Submit Section"
                                ) : (
                                    "Submit Test"
                                )}
                            </button>
                        </div>
                    )}
            </div>

            <div
                className="w-[22vw] h-screen overflow-y-auto"
                style={{
                    boxShadow:
                        "4px 0 15px rgba(0,0,0,0.5)",
                }}
            >
                <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
                    <p className="font-semibold text-md">
                        Time Left
                    </p>
                </div>

                <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
                    <span className="text-[#203B72] text-md">
                        Remaining Time
                    </span>

                    {!finalAnswerSavedRef.current && <Timer
                        time={time}
                        onFinish={
                            handleAutoSubmit
                        }
                        currentSectionIndex={
                            currentSectionIndex
                        }
                    />}
                </div>

                <div className="w-full flex px-4 justify-between items-center my-10">
                    <div
                        className="flex justify-between items-center cursor-pointer gap-1 text-md"
                        onClick={() =>
                            setShowReportError(
                                true
                            )
                        }
                    >
                        <BiSolidError className="text-[#203B72]" />

                        <span className="text-[#203B72] font-semibold text-sm">
                            Report an error
                        </span>
                    </div>

                    <div
                        className="flex justify-between items-center cursor-pointer gap-1 text-md"
                        onClick={() =>
                            setShowQuestions(
                                true
                            )
                        }
                    >
                        <BsQuestionSquare className="text-[#203B72]" />

                        <span className="text-[#203B72] font-semibold text-sm">
                            Question Paper
                        </span>
                    </div>
                </div>

                {currentSectionType ===
                    "coding" && (
                        <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
                            <p className="text-[#203B72] font-semibold text-sm self-start">
                                Question{" "}
                                {currentQuestionIndex +
                                    1}{" "}
                                /{" "}
                                {
                                    currentSection
                                        ?.questions
                                        ?.length
                                }
                            </p>

                            <div className="flex gap-2 w-full">
                                <button
                                    className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
                                        ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                                        : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                                        }`}
                                    disabled={
                                        isFirstQuestion ||
                                        anyButtonLoading
                                    }
                                    onClick={() =>
                                        handleNavigation(
                                            "prev"
                                        )
                                    }
                                >
                                    {prevLoading ? (
                                        <ClipLoader
                                            size={
                                                20
                                            }
                                            color="#fff"
                                        />
                                    ) : (
                                        "Previous"
                                    )}
                                </button>

                                <button
                                    className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
                                        ? "bg-[#A0DFF2] text-white cursor-not-allowed"
                                        : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
                                        }`}
                                    disabled={
                                        isLastQuestion ||
                                        anyButtonLoading
                                    }
                                    onClick={() =>
                                        handleNavigation(
                                            "next"
                                        )
                                    }
                                >
                                    {nextLoading ? (
                                        <ClipLoader
                                            size={
                                                20
                                            }
                                            color="#fff"
                                        />
                                    ) : (
                                        "Next"
                                    )}
                                </button>
                            </div>

                            <button
                                className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300 min-w-[140px]"
                                onClick={() =>
                                    handleNavigation(
                                        "section"
                                    )
                                }
                                disabled={
                                    anyButtonLoading
                                }
                            >
                                {saveNextLoading ? (
                                    <ClipLoader
                                        size={20}
                                        color="#fff"
                                    />
                                ) : currentSectionIndex < sections.length - 1 ? (
                                    "Submit Section"
                                ) : (
                                    "Submit Test"
                                )}
                            </button>
                        </div>
                    )}

                {currentSectionType !==
                    "coding" && (
                        <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
                            <QuestionIndex
                                data={
                                    statusWiseQuestions[
                                    currentSectionIndex
                                    ]
                                }
                                questionNumber={
                                    currentSection
                                        ?.questions
                                        ?.length
                                }
                                navigateQuestion={(
                                    index
                                ) =>
                                    handleNavigation(
                                        index
                                    )
                                }
                                traversingIndexLoading={
                                    traversingIndexLoading
                                }
                                prevLoading={
                                    prevLoading
                                }
                                nextLoading={
                                    nextLoading
                                }
                            />
                        </div>
                    )}
            </div>
        </div>
    );
}