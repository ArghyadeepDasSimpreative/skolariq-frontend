// import { format } from "date-fns";
// import {
//     useState,
//     useEffect,
//     useRef,
//     useCallback,
// } from "react";
// import {
//     useNavigate,
//     useParams,
// } from "react-router-dom";

// import {
//     getStudentQuestionsPerExam,
//     startStudentExam,
//     getParticipationStatus,
//     getSlotsPerSchedule,
//     getStudentSlot,
//     getCurrentServerTime,
//     getTemporaryTestAnswersByScheduleForStudent,
// } from "../../../api/exam/examApi";

// import { toast } from "react-toastify";
// import Spinner from "../../../components/Spinner";
// import ExamScreen from "../assessment-v4/ExamScreenV4.jsx";
// import Button from "../../../components/Button";
// import HtmlRenderer from "../../../components/HtmlRenderer";
// import Swal from "sweetalert2";
// import ModalComponent from "../../../components/Modal";
// import SlotsModal from "./SlotsModal";
// import ErrorComponent from "../../../components/ErrorComponent";
// import examButtonsImage from "../../../assets/exam-buttons.png";
// import examNavigationImage from "../../../assets/exam-navigation-four.png";
// import { capitalizeFirstLetter } from "../../../utils/string.js";

// import {
//     createProctorSessionToken,
// } from "../../../api/proctoring/proctoringApi";

// import {
//     initializeProctorSocket,
//     joinProctorSession,
//     onProctorProcessTerminated,
//     onProctorProcessMonitorEvent,
//     disconnectProctorSocket,
// } from "../../../socket/proctorSocket.js";


// function detectBrowser() {
//     if (typeof navigator === "undefined") {
//         return {
//             name: "Unknown",
//             isChromeOrEdge: false,
//         };
//     }

//     if (
//         navigator.userAgentData &&
//         Array.isArray(
//             navigator.userAgentData.brands
//         )
//     ) {
//         const brands =
//             navigator.userAgentData.brands.map(
//                 (b) =>
//                     b.brand.toLowerCase()
//             );

//         const hasGoogleChrome =
//             brands.some(
//                 (b) =>
//                     b.includes(
//                         "google chrome"
//                     ) ||
//                     b === "chrome"
//             );

//         const hasMicrosoftEdge =
//             brands.some(
//                 (b) =>
//                     b.includes(
//                         "microsoft edge"
//                     ) ||
//                     b === "edge"
//             );

//         if (hasMicrosoftEdge) {
//             return {
//                 name: "Edge",
//                 isChromeOrEdge: true,
//             };
//         }

//         if (hasGoogleChrome) {
//             return {
//                 name: "Chrome",
//                 isChromeOrEdge: true,
//             };
//         }

//         return {
//             name:
//                 "Chromium-based (non Chrome/Edge)",
//             isChromeOrEdge: false,
//         };
//     }

//     const ua =
//         navigator.userAgent.toLowerCase();

//     if (
//         ua.includes("edg/") ||
//         ua.includes(" edge/") ||
//         ua.includes("microsoft edge")
//     ) {
//         return {
//             name: "Edge",
//             isChromeOrEdge: true,
//         };
//     }

//     if (
//         ua.includes("chrome") &&
//         ua.includes("safari") &&
//         !ua.includes("edg/") &&
//         !ua.includes(" edge/") &&
//         !ua.includes("opr/") &&
//         !ua.includes("opera")
//     ) {
//         return {
//             name: "Chrome",
//             isChromeOrEdge: true,
//         };
//     }

//     if (ua.includes("firefox")) {
//         return {
//             name: "Firefox",
//             isChromeOrEdge: false,
//         };
//     }

//     if (
//         ua.includes("safari") &&
//         !ua.includes("chrome")
//     ) {
//         return {
//             name: "Safari",
//             isChromeOrEdge: false,
//         };
//     }

//     if (
//         ua.includes("opr/") ||
//         ua.includes("opera")
//     ) {
//         return {
//             name: "Opera",
//             isChromeOrEdge: false,
//         };
//     }

//     if (
//         ua.includes("trident") ||
//         ua.includes("msie")
//     ) {
//         return {
//             name: "Internet Explorer",
//             isChromeOrEdge: false,
//         };
//     }

//     return {
//         name: "Unknown",
//         isChromeOrEdge: false,
//     };
// }


// /*
//  * Returns the first usable (not undefined / null / "") value found for
//  * any of the given keys, looking through each source object in order.
//  */
// function pickFirstDefined(sources, keys) {
//     for (const source of sources) {
//         if (!source || typeof source !== "object") continue;

//         for (const key of keys) {
//             const value = source[key];

//             if (
//                 value !== undefined &&
//                 value !== null &&
//                 value !== ""
//             ) {
//                 return value;
//             }
//         }
//     }

//     return undefined;
// }


// /*
//  * True when any of the given keys exists (even with a null value)
//  * on any of the source objects.
//  */
// function hasAnyKey(sources, keys) {
//     return sources.some(
//         (source) =>
//             source &&
//             typeof source === "object" &&
//             keys.some(
//                 (key) =>
//                     source[key] !== undefined
//             )
//     );
// }


// const PROCTOR_STARTUP_STEPS = [
//     { label: "Application verification", start: "Checking required application files...", done: "Required application files are ready." },
//     { label: "Previous session check", start: "Checking for an earlier Skolariq Proctor session...", done: "Previous session check completed." },
//     { label: "Application safety checks", start: "Checking for applications that may interfere with the assessment...", done: "Application safety checks completed." },
//     { label: "Camera and microphone", start: "Checking your camera and microphone...", done: "Camera and microphone are ready." },
//     { label: "Secure connection", start: "Connecting to the secure assessment session...", done: "Secure assessment connection established." },
//     { label: "Secure assessment environment", start: "Opening the secure assessment environment...", done: "Secure assessment environment is ready." },
// ];

// function ProctorStartupPanel({ messages, phase, error, notices, onBack, examName, applicationMissing = false }) {
//     const completed = PROCTOR_STARTUP_STEPS.filter(step => messages.includes(step.done)).length;
//     const ready = messages.includes(PROCTOR_STARTUP_STEPS[5].done);
//     const latest = messages[messages.length - 1];
//     const [longWait, setLongWait] = useState(false);

//     useEffect(() => {
//         if (ready || error || applicationMissing) return undefined;
//         const timer = setTimeout(() => setLongWait(true), 120000);
//         return () => clearTimeout(timer);
//     }, [ready, error, applicationMissing]);

//     if (applicationMissing) {
//         return (
//             <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-red-50 to-amber-50 px-4 py-8">
//                 <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-red-200 bg-white shadow-xl">
//                     <div className="px-6 py-8 text-center md:px-8 md:py-10">
//                         <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl font-extrabold text-red-700">
//                             !
//                         </div>

//                         <p className="mt-5 text-xs font-bold uppercase tracking-wider text-red-600">
//                             Skolariq Proctor
//                         </p>

//                         <h1 className="mt-2 text-2xl font-extrabold text-slate-900 md:text-3xl">
//                             Skolariq Proctor could not be opened
//                         </h1>

//                         <p className="mt-2 break-words text-sm text-slate-500">
//                             {examName}
//                         </p>

//                         <div
//                             role="alert"
//                             aria-live="assertive"
//                             className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-left"
//                         >
//                             <p className="text-sm font-semibold leading-6 text-red-800">
//                                 {error || "The Skolariq Proctor application did not respond."}
//                             </p>

//                             <p className="mt-2 text-sm leading-6 text-slate-700">
//                                 If Skolariq Proctor is not installed on this computer, please download and install the application before starting the assessment.
//                             </p>

//                             <p className="mt-2 text-xs leading-5 text-slate-500">
//                                 If the application is already installed, close this page, reopen the assessment, and try again.
//                             </p>
//                         </div>
//                     </div>

//                     <div className="border-t border-slate-100 bg-slate-50 px-6 py-5 text-center">
//                         <Button
//                             label="Go Back"
//                             onClick={onBack}
//                             variant="secondary"
//                         />
//                     </div>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 px-4 py-8">
//             <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
//                 <div className="border-b border-slate-100 px-6 py-6 md:px-8">
//                     <div className="flex items-center gap-4">
//                         <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${error ? "bg-red-50 text-red-700" : ready ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50"}`}>
//                             {error ? <span className="text-2xl font-bold">!</span> : ready ? <span className="text-2xl font-bold">✓</span> : <Spinner />}
//                         </div>
//                         <div className="min-w-0">
//                             <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Skolariq Proctor</p>
//                             <h1 className="mt-1 text-xl font-extrabold text-slate-900 md:text-2xl">{error ? "Secure setup could not be completed" : ready ? "Secure environment is ready" : "Preparing your secure assessment"}</h1>
//                             <p className="mt-1 break-words text-sm text-slate-500">{examName}</p>
//                         </div>
//                     </div>

//                     <div className="mt-6 flex justify-between text-xs font-semibold text-slate-600">
//                         <span>Confirmed setup steps</span>
//                         <span>{completed} of {PROCTOR_STARTUP_STEPS.length}</span>
//                     </div>

//                     <div
//                         role="progressbar"
//                         aria-label="Confirmed setup steps"
//                         aria-valuemin={0}
//                         aria-valuemax={6}
//                         aria-valuenow={completed}
//                         className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
//                     >
//                         <div
//                             className="h-full rounded-full bg-indigo-600 transition-all duration-500"
//                             style={{ width: `${completed / 6 * 100}%` }}
//                         />
//                     </div>
//                 </div>

//                 <div className="space-y-2 px-6 py-5 md:px-8">
//                     {PROCTOR_STARTUP_STEPS.map((step, index) => {
//                         const done = messages.includes(step.done);
//                         const running = !done && messages.includes(step.start);

//                         return (
//                             <div
//                                 key={step.label}
//                                 className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${done ? "border-emerald-100 bg-emerald-50/50" : running && !error ? "border-indigo-200 bg-indigo-50" : "border-slate-100 bg-slate-50/50"}`}
//                             >
//                                 <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-100 text-emerald-700" : running && !error ? "bg-white text-indigo-600" : "bg-slate-100 text-slate-400"}`}>
//                                     {done ? "✓" : running && !error ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" /> : index + 1}
//                                 </div>

//                                 <div className="min-w-0 flex-1">
//                                     <p className="text-sm font-semibold text-slate-800">{step.label}</p>
//                                     {running && !error && <p className="mt-1 text-xs text-indigo-700">{step.start}</p>}
//                                 </div>

//                                 <span className={`text-xs font-semibold ${done ? "text-emerald-700" : running && !error ? "text-indigo-700" : "text-slate-400"}`}>
//                                     {done ? "Completed" : running && !error ? "In progress" : "Pending"}
//                                 </span>
//                             </div>
//                         );
//                     })}

//                     <div
//                         role={error ? "alert" : "status"}
//                         aria-live="polite"
//                         className={`mt-4 rounded-xl border p-4 ${error ? "border-red-200 bg-red-50 text-red-800" : "border-indigo-100 bg-indigo-50 text-indigo-900"}`}
//                     >
//                         <p className="text-sm font-semibold">
//                             {error || (ready ? "Continue in the secure assessment window." : latest || phase)}
//                         </p>

//                         {!error && !ready && (
//                             <p className="mt-1 text-xs leading-relaxed">
//                                 Keep this page open. Updates appear when the native application reports its status. Setup may take longer on slower devices.
//                             </p>
//                         )}
//                     </div>

//                     {notices && (
//                         <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
//                             {notices}
//                         </div>
//                     )}

//                     {longWait && !ready && !error && (
//                         <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
//                             <p>
//                                 Setup is taking longer than expected. Check whether Skolariq Proctor is open. If it is not running, return to the assessments page and try again. Do not launch a second instance while setup is active.
//                             </p>
//                             <button
//                                 type="button"
//                                 className="mt-3 font-semibold underline"
//                                 onClick={onBack}
//                             >
//                                 Return to assessments
//                             </button>
//                         </div>
//                     )}

//                     {messages.length > 0 && (
//                         <details className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600">
//                             <summary className="cursor-pointer font-semibold">
//                                 Setup activity ({messages.length})
//                             </summary>
//                             <ol className="mt-3 max-h-44 space-y-2 overflow-y-auto text-xs">
//                                 {messages.map((message, index) => (
//                                     <li key={`${index}-${message}`} className="border-b border-slate-100 pb-2">
//                                         {message}
//                                     </li>
//                                 ))}
//                             </ol>
//                         </details>
//                     )}
//                 </div>

//                 <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-center text-xs text-slate-500">
//                     {error ? (
//                         <Button label="Go Back" onClick={onBack} variant="secondary" />
//                     ) : ready ? (
//                         "Do not start another assessment from this window."
//                     ) : (
//                         "The assessment will open automatically after setup."
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// }

// const AssessmentsNewPage = ({
//     proctorMode = false,
// }) => {

//     const {
//         id,
//         scheduleId,
//     } = useParams();

//     const schedule_id =
//         scheduleId;

//     const navigate =
//         useNavigate();

//     const activeProctorSocketRef =
//         useRef(null);
//     const [startupMessages, setStartupMessages] = useState([]);
//     const [startupPhase, setStartupPhase] = useState("");
//     const [startupError, setStartupError] = useState("");
//     const [startupVisible, setStartupVisible] = useState(false);
//     const startupSignalRef = useRef(false);
//     const startupErrorRef = useRef("");
//     const startupAttemptRef = useRef(false);
//     const [proctorApplicationMissing, setProctorApplicationMissing] = useState(false);
//     const proctorApplicationMissingRef = useRef(false);
//     const [secureCompletionPhase, setSecureCompletionPhase] = useState(null);
//     const secureCompletionConfirmedRef = useRef(false);
//     const completionRequestRef = useRef(null);


//     const [
//         examDetails,
//         setExamDetails,
//     ] = useState(null);

//     const [
//         startedExamSections,
//         setStartedExamSections,
//     ] = useState(null);

//     const [
//         loading,
//         setLoading,
//     ] = useState(true);

//     const [
//         examStartLoading,
//         setExamStartLoading,
//     ] = useState(false);

//     const [
//         participationChecking,
//         setParticipationChecking,
//     ] = useState(false);

//     const [
//         examError,
//         setExamError,
//     ] = useState("");

//     const [
//         isExamStarted,
//         setIsExamStarted,
//     ] = useState(false);

//     const [
//         participationStatus,
//         setParticipationStatus,
//     ] = useState(null);

//     const [
//         slotsModalOpen,
//         setSlotsModalOpen,
//     ] = useState(false);

//     const [
//         allSlots,
//         setAllSlots,
//     ] = useState([]);

//     const [
//         selecetdSlotDetails,
//         setSelectedSlotDetails,
//     ] = useState(null);

//     /*
//      * isMockTest is the "mock-like" flag. It is true for real mock tests
//      * AND for company papers, so every existing mock-test behaviour
//      * (no slot, multiple attempts, attempt counting, demo-institute
//      * bypass, no resume tracking) automatically applies to company
//      * papers as well.
//      */
//     const [
//         isMockTest,
//         setIsMockTest,
//     ] = useState(false);

//     /*
//      * isCompanyPaper is only used to pick the right wording/badge in
//      * the UI. It never changes the logic by itself.
//      */
//     const [
//         isCompanyPaper,
//         setIsCompanyPaper,
//     ] = useState(false);

//     const [
//         participationVerificationFailed,
//         setParticipationVerificationFailed,
//     ] = useState(false);

//     const [
//         savedAnswers,
//         setSavedAnswers,
//     ] = useState(null);

//     const [
//         savedTimeSpent,
//         setSavedTimeSpent,
//     ] = useState(null);

//     const [
//         completedExam,
//         setCompletedExam,
//     ] = useState(false);

//     const [
//         terminatedExam,
//         setTerminatedExam,
//     ] = useState(false);

//     const [
//         adminResumeAvailable,
//         setAdminResumeAvailable,
//     ] = useState(false);

//     const [
//         proctoringLaunchActive,
//         setProctoringLaunchActive,
//     ] = useState(false);

//     const [
//         proctoringSessionId,
//         setProctoringSessionId,
//     ] = useState(null);

//     const [
//         proctorProcessTerminated,
//         setProctorProcessTerminated,
//     ] = useState(false);

//     const [
//         proctorProcessMonitorMessage,
//         setProctorProcessMonitorMessage,
//     ] = useState(null);

//     const [
//         selfResumeState,
//         setSelfResumeState,
//     ] = useState({
//         active: false,
//         remainingSeconds: null,
//         testParticipation: null,
//     });

//     const [
//         timeLeft,
//         setTimeLeft,
//     ] = useState({
//         totalSeconds: 0,
//         days: 0,
//         hours: 0,
//         minutes: 0,
//         seconds: 0,
//     });

//     const [
//         slotStatus,
//         setSlotStatus,
//     ] = useState(
//         "upcoming"
//     );

//     const [
//         browserName,
//         setBrowserName,
//     ] = useState(
//         "Unknown"
//     );

//     const [
//         isSupportedBrowser,
//         setIsSupportedBrowser,
//     ] = useState(true);

//     const [
//         serverOffsetMs,
//         setServerOffsetMs,
//     ] = useState(null);

//     const [
//         serverTimeError,
//         setServerTimeError,
//     ] = useState(null);

//     const [
//         additionalResumeTimeSpentSeconds,
//         setAdditionalResumeTimeSpentSeconds,
//     ] = useState(0);

//     const [
//         proctorSocketReady,
//         setProctorSocketReady,
//     ] = useState(
//         !proctorMode
//     );

//     const [
//         proctorSocketConnecting,
//         setProctorSocketConnecting,
//     ] = useState(false);

//     const [
//         proctorTrackingReady,
//         setProctorTrackingReady,
//     ] = useState(
//         !proctorMode
//     );

//     const [
//         proctorTrackingStarting,
//         setProctorTrackingStarting,
//     ] = useState(false);


//     const mountedRef =
//         useRef(true);

//     const resumeSnapshotStartedAtRef =
//         useRef(null);

//     const proctorAutoStartAttemptedRef =
//         useRef(false);

//     const proctorTerminationHandledRef =
//         useRef(false);

//     const proctorExamCompletionEmittedRef =
//         useRef(false);

//     const proctorSocketSetupAttemptedRef =
//         useRef(false);

//     const activeProctorSessionIdRef =
//         useRef(null);

//     const browserProctorSocketCleanupRef =
//         useRef(null);

//     const proctorProcessMonitorQueueRef =
//         useRef([]);

//     const proctorProcessMonitorTimerRef =
//         useRef(null);

//     const proctorProcessMonitorActiveRef =
//         useRef(false);


//     const clearProctorProcessMonitorMessages =
//         useCallback(
//             () => {

//                 if (
//                     proctorProcessMonitorTimerRef.current
//                 ) {

//                     clearTimeout(
//                         proctorProcessMonitorTimerRef.current
//                     );

//                     proctorProcessMonitorTimerRef.current =
//                         null;
//                 }


//                 proctorProcessMonitorQueueRef.current =
//                     [];

//                 proctorProcessMonitorActiveRef.current =
//                     false;

//                 setProctorProcessMonitorMessage(
//                     null
//                 );
//             },
//             []
//         );


//     const showNextProctorProcessMonitorMessage =
//         useCallback(
//             () => {

//                 if (
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 if (
//                     proctorProcessMonitorActiveRef.current
//                 ) {

//                     return;
//                 }


//                 const nextMessage =
//                     proctorProcessMonitorQueueRef.current.shift();


//                 if (
//                     !nextMessage
//                 ) {

//                     setProctorProcessMonitorMessage(
//                         null
//                     );

//                     return;
//                 }


//                 proctorProcessMonitorActiveRef.current =
//                     true;

//                 setProctorProcessMonitorMessage(
//                     nextMessage
//                 );


//                 proctorProcessMonitorTimerRef.current =
//                     setTimeout(
//                         () => {

//                             if (
//                                 !mountedRef.current
//                             ) {

//                                 return;
//                             }


//                             setProctorProcessMonitorMessage(
//                                 null
//                             );

//                             proctorProcessMonitorActiveRef.current =
//                                 false;

//                             proctorProcessMonitorTimerRef.current =
//                                 null;


//                             setTimeout(
//                                 () => {

//                                     if (
//                                         mountedRef.current
//                                     ) {

//                                         showNextProctorProcessMonitorMessage();
//                                     }

//                                 },
//                                 200
//                             );

//                         },
//                         4500
//                     );
//             },
//             []
//         );


//     const enqueueProctorProcessMonitorMessage =
//         useCallback(
//             (payload) => {

//                 const message =
//                     typeof payload?.message ===
//                         "string"
//                         ? payload.message.trim()
//                         : "";


//                 if (
//                     !message
//                 ) {

//                     return;
//                 }


//                 console.log(
//                     "[PROCTOR][PROCESS MONITOR] Message received:",
//                     message
//                 );


//                 proctorProcessMonitorQueueRef.current.push(
//                     message
//                 );


//                 if (
//                     !proctorProcessMonitorActiveRef.current
//                 ) {

//                     showNextProctorProcessMonitorMessage();
//                 }
//             },
//             [
//                 showNextProctorProcessMonitorMessage,
//             ]
//         );


//     const cleanupBrowserProctorSocket =
//         useCallback(
//             () => {

//                 try {

//                     if (
//                         browserProctorSocketCleanupRef.current
//                     ) {

//                         browserProctorSocketCleanupRef.current();

//                         browserProctorSocketCleanupRef.current =
//                             null;
//                     }

//                 } catch (err) {

//                     console.error(
//                         "[PROCTOR] Failed to cleanup browser proctor socket listeners:",
//                         err
//                     );
//                 }


//                 try {

//                     disconnectProctorSocket();

//                 } catch (err) {

//                     console.error(
//                         "[PROCTOR] Failed to disconnect browser proctor socket:",
//                         err
//                     );
//                 }


//                 activeProctorSessionIdRef.current =
//                     null;

//                 activeProctorSocketRef.current =
//                     null;

//                 clearProctorProcessMonitorMessages();
//             },
//             [
//                 clearProctorProcessMonitorMessages,
//             ]
//         );


//     useEffect(() => {

//         mountedRef.current =
//             true;

//         return () => {

//             mountedRef.current =
//                 false;

//             cleanupBrowserProctorSocket();
//         };

//     }, [
//         cleanupBrowserProctorSocket,
//     ]);


//     const isTrue =
//         useCallback(
//             (value) => {

//                 return (
//                     value === true ||
//                     value === 1 ||
//                     value === "1" ||
//                     value === "true"
//                 );
//             },
//             []
//         );


//     const isProctoringExam =
//         isTrue(
//             examDetails
//                 ?.is_proctoring_enabled
//         );


//     const setupBrowserProctorSocket =
//         useCallback(
//             ({
//                 token,
//                 proctorSessionId,
//                 onJoined = null,
//                 onError = null,
//                 startTrackingOnJoin = false,
//                 onTrackingStartAccepted = null,
//                 onTrackingStartError = null,
//             }) => {

//                 if (
//                     !token ||
//                     !proctorSessionId
//                 ) {
//                     throw new Error(
//                         "Secure proctor socket information is missing."
//                     );
//                 }

//                 const normalizedSessionId =
//                     String(
//                         proctorSessionId
//                     );

//                 const normalizedTestId =
//                     Number(
//                         id
//                     );

//                 const normalizedScheduleId =
//                     Number(
//                         schedule_id
//                     );

//                 cleanupBrowserProctorSocket();

//                 proctorTerminationHandledRef.current =
//                     false;

//                 proctorExamCompletionEmittedRef.current =
//                     false;

//                 secureCompletionConfirmedRef.current = false;
//                 completionRequestRef.current = null;
//                 setSecureCompletionPhase(null);

//                 activeProctorSessionIdRef.current =
//                     normalizedSessionId;

//                 const socketInstance =
//                     initializeProctorSocket({
//                         token,
//                     });

//                 activeProctorSocketRef.current =
//                     socketInstance;

//                 const joinCurrentProctorRoom =
//                     () => {

//                         if (
//                             !mountedRef.current
//                         ) {
//                             return;
//                         }

//                         try {

//                             joinProctorSession({
//                                 proctor_session_id:
//                                     normalizedSessionId,

//                                 test_id:
//                                     normalizedTestId,

//                                 schedule_id:
//                                     normalizedScheduleId,
//                             });

//                             console.log(
//                                 "[PROCTOR] Browser requested proctor room join:",
//                                 normalizedSessionId
//                             );

//                         } catch (err) {

//                             console.error(
//                                 "[PROCTOR] Browser failed to join proctor session room:",
//                                 err
//                             );

//                             if (
//                                 typeof onError ===
//                                 "function"
//                             ) {
//                                 onError(
//                                     err instanceof Error
//                                         ? err
//                                         : new Error(
//                                             "Unable to join the secure proctoring room."
//                                         )
//                                 );
//                             }
//                         }
//                     };

//                 const matchesCompletionSession = (payload) => {
//                     if (!mountedRef.current ||
//                         activeProctorSocketRef.current !== socketInstance ||
//                         activeProctorSessionIdRef.current !== normalizedSessionId) return false;
//                     return (payload?.proctor_session_id == null || String(payload.proctor_session_id) === normalizedSessionId) &&
//                         (payload?.test_id == null || Number(payload.test_id) === normalizedTestId) &&
//                         (payload?.schedule_id == null || Number(payload.schedule_id) === normalizedScheduleId);
//                 };

//                 const handleServerExamCompleted = (payload) => {
//                     if (!matchesCompletionSession(payload) || payload?.success !== true ||
//                         (payload.status != null && String(payload.status).toUpperCase() !== "COMPLETED")) return;
//                     secureCompletionConfirmedRef.current = true;
//                     proctorExamCompletionEmittedRef.current = true;
//                     setSecureCompletionPhase(previous => previous === "closed" ? previous : "closing");
//                 };

//                 const handleProctorProcessTerminated = (payload) => {
//                     if (!matchesCompletionSession(payload) || payload?.success === false ||
//                         proctorTerminationHandledRef.current) return;
//                     const reason = String(payload?.reason || "").trim().toUpperCase();
//                     const status = String(payload?.status || "").trim().toUpperCase();
//                     const successful = reason === "EXAM_COMPLETE" ||
//                         (payload?.exam_completed === true && status === "COMPLETED") ||
//                         (!reason && !status && secureCompletionConfirmedRef.current);
//                     proctorTerminationHandledRef.current = true;
//                     setProctoringLaunchActive(false);
//                     setStartupVisible(false);
//                     setStartupMessages([]);
//                     setStartupError("");
//                     setStartupPhase("");
//                     startupAttemptRef.current = false;
//                     startupSignalRef.current = false;
//                     startupErrorRef.current = "";
//                     setIsExamStarted(false);
//                     setProctoringSessionId(null);
//                     setProctorSocketConnecting(false);
//                     setProctorTrackingStarting(false);
//                     setProctorSocketReady(false);
//                     setProctorTrackingReady(false);
//                     if (successful) {
//                         secureCompletionConfirmedRef.current = true;
//                         setSecureCompletionPhase("closed");
//                         setProctorProcessTerminated(false);
//                         setTerminatedExam(false);
//                         setExamError("");
//                         setSelfResumeState({ active: false, remainingSeconds: null, testParticipation: null });
//                         setCompletedExam(true);
//                     } else {
//                         setSecureCompletionPhase(null);
//                         setProctorProcessTerminated(true);
//                     }
//                     cleanupBrowserProctorSocket();
//                 };

//                 const handleProctorProcessMonitorEvent =
//                     (payload) => {

//                         if (
//                             !mountedRef.current
//                         ) {
//                             return;
//                         }

//                         enqueueProctorProcessMonitorMessage(
//                             payload
//                         );
//                     };

//                 const matchesStartupSession = (payload) =>
//                     mountedRef.current &&
//                     activeProctorSocketRef.current === socketInstance &&
//                     activeProctorSessionIdRef.current === normalizedSessionId &&
//                     String(payload?.proctor_session_id) === normalizedSessionId &&
//                     Number(payload?.test_id) === normalizedTestId &&
//                     Number(payload?.schedule_id) === normalizedScheduleId;

//                 const handleStartupStatus = (payload) => {
//                     if (!matchesStartupSession(payload) || startupErrorRef.current) return;
//                     const message = typeof payload?.message === "string" ? payload.message.trim() : "";
//                     if (!message) return;
//                     startupSignalRef.current = true;
//                     proctorApplicationMissingRef.current = false;
//                     setProctorApplicationMissing(false);
//                     setStartupMessages(previous => previous.includes(message) ? previous : [...previous, message].slice(-100));
//                 };

//                 const handleIntegrityError = (payload) => {
//                     if (!matchesStartupSession(payload)) return;
//                     const message = typeof payload?.message === "string" && payload.message.trim() ? payload.message.trim() : "Skolariq Proctor could not verify the required application files. Please reinstall the application or contact support.";
//                     startupErrorRef.current = message;
//                     setStartupError(message);
//                     if (proctorMode) setExamError(message);
//                 };

//                 const emitProctorTrackingStart =
//                     () => {

//                         if (
//                             !startTrackingOnJoin
//                         ) {
//                             return;
//                         }

//                         const trackingPayload = {
//                             proctor_session_id:
//                                 normalizedSessionId,

//                             test_id:
//                                 normalizedTestId,

//                             schedule_id:
//                                 normalizedScheduleId,
//                         };

//                         console.log(
//                             "[PROCTOR][KIOSK] Requesting native violation tracking start.",
//                             trackingPayload
//                         );

//                         socketInstance.emit(
//                             "proctor-tracking-start",
//                             trackingPayload
//                         );
//                     };

//                 const handleSessionJoined =
//                     (payload) => {

//                         console.log(
//                             "[PROCTOR] Browser joined proctor room successfully:",
//                             payload
//                         );

//                         emitProctorTrackingStart();

//                         if (
//                             typeof onJoined ===
//                             "function"
//                         ) {
//                             onJoined(
//                                 payload
//                             );
//                         }
//                     };

//                 const handleSessionError =
//                     (payload) => {

//                         console.error(
//                             "[PROCTOR] Browser proctor room error:",
//                             payload
//                         );

//                         if (
//                             typeof onError ===
//                             "function"
//                         ) {
//                             onError(
//                                 new Error(
//                                     payload?.message ||
//                                     "The secure proctoring session could not be joined."
//                                 ),
//                                 payload
//                             );
//                         }
//                     };

//                 const handleConnectError =
//                     (error) => {

//                         console.error(
//                             "[PROCTOR] Browser proctor socket connection error:",
//                             error
//                         );
//                     };

//                 const handleTrackingStartAccepted =
//                     (payload) => {

//                         console.log(
//                             "[PROCTOR][KIOSK] Native tracking start request accepted by server:",
//                             payload
//                         );

//                         if (
//                             typeof onTrackingStartAccepted ===
//                             "function"
//                         ) {
//                             onTrackingStartAccepted(
//                                 payload
//                             );
//                         }
//                     };

//                 const handleTrackingStartError =
//                     (payload) => {

//                         console.error(
//                             "[PROCTOR][KIOSK] Native tracking start request rejected:",
//                             payload
//                         );

//                         const trackingError =
//                             new Error(
//                                 payload?.message ||
//                                 "The secure proctor tracking start request was rejected."
//                             );

//                         if (
//                             typeof onTrackingStartError ===
//                             "function"
//                         ) {
//                             onTrackingStartError(
//                                 trackingError,
//                                 payload
//                             );

//                             return;
//                         }

//                         if (
//                             typeof onError ===
//                             "function"
//                         ) {
//                             onError(
//                                 trackingError,
//                                 payload
//                             );
//                         }
//                     };

//                 socketInstance.on(
//                     "connect",
//                     joinCurrentProctorRoom
//                 );

//                 socketInstance.on(
//                     "proctor-session-joined",
//                     handleSessionJoined
//                 );

//                 socketInstance.on(
//                     "proctor-session-error",
//                     handleSessionError
//                 );

//                 socketInstance.on(
//                     "connect_error",
//                     handleConnectError
//                 );

//                 socketInstance.on(
//                     "proctor-tracking-start-accepted",
//                     handleTrackingStartAccepted
//                 );

//                 socketInstance.on(
//                     "proctor-tracking-start-error",
//                     handleTrackingStartError
//                 );

//                 socketInstance.on("exam-completed", handleServerExamCompleted);
//                 socketInstance.on("exam-completed-accepted", handleServerExamCompleted);
//                 socketInstance.on("proctor-startup-status", handleStartupStatus);
//                 socketInstance.on("proctor-application-integrity-error", handleIntegrityError);

//                 const terminationCleanup =
//                     onProctorProcessTerminated(
//                         handleProctorProcessTerminated
//                     );

//                 const processMonitorCleanup =
//                     onProctorProcessMonitorEvent(
//                         handleProctorProcessMonitorEvent
//                     );

//                 if (
//                     socketInstance.connected
//                 ) {
//                     joinCurrentProctorRoom();
//                 }

//                 browserProctorSocketCleanupRef.current =
//                     () => {

//                         socketInstance.off(
//                             "connect",
//                             joinCurrentProctorRoom
//                         );

//                         socketInstance.off(
//                             "proctor-session-joined",
//                             handleSessionJoined
//                         );

//                         socketInstance.off(
//                             "proctor-session-error",
//                             handleSessionError
//                         );

//                         socketInstance.off(
//                             "connect_error",
//                             handleConnectError
//                         );

//                         socketInstance.off(
//                             "proctor-tracking-start-accepted",
//                             handleTrackingStartAccepted
//                         );

//                         socketInstance.off(
//                             "proctor-tracking-start-error",
//                             handleTrackingStartError
//                         );

//                         socketInstance.off("exam-completed", handleServerExamCompleted);
//                         socketInstance.off("exam-completed-accepted", handleServerExamCompleted);
//                         socketInstance.off("proctor-startup-status", handleStartupStatus);
//                         socketInstance.off("proctor-application-integrity-error", handleIntegrityError);

//                         if (
//                             typeof terminationCleanup ===
//                             "function"
//                         ) {
//                             terminationCleanup();
//                         }

//                         if (
//                             typeof processMonitorCleanup ===
//                             "function"
//                         ) {
//                             processMonitorCleanup();
//                         }
//                     };

//                 return socketInstance;
//             },
//             [
//                 id,
//                 schedule_id,
//                 cleanupBrowserProctorSocket,
//                 enqueueProctorProcessMonitorMessage,
//                 navigate,
//                 proctorMode,
//             ]
//         );


//     const handleProctorExamCompleted = useCallback(async ({
//         proctor_session_id, test_id, schedule_id: completedScheduleId,
//     } = {}) => {
//         const socketInstance = activeProctorSocketRef.current;
//         if (!proctor_session_id || !test_id || !completedScheduleId ||
//             String(proctor_session_id) !== activeProctorSessionIdRef.current ||
//             Number(test_id) !== Number(id) || Number(completedScheduleId) !== Number(schedule_id)) {
//             throw new Error("Invalid secure exam completion information.");
//         }
//         if (secureCompletionConfirmedRef.current) return true;
//         if (completionRequestRef.current) return completionRequestRef.current;
//         if (!socketInstance?.connected) throw new Error("The secure proctor socket is disconnected.");
//         const payload = { proctor_session_id: String(proctor_session_id), test_id: Number(test_id), schedule_id: Number(completedScheduleId) };
//         const request = new Promise((resolve, reject) => {
//             let settled = false;
//             let timer;
//             const matches = data => (data?.proctor_session_id == null || String(data.proctor_session_id) === payload.proctor_session_id) &&
//                 (data?.test_id == null || Number(data.test_id) === payload.test_id) &&
//                 (data?.schedule_id == null || Number(data.schedule_id) === payload.schedule_id);
//             const finish = (error) => {
//                 if (settled) return;
//                 settled = true;
//                 clearTimeout(timer);
//                 socketInstance.off("exam-completed", onAccepted);
//                 socketInstance.off("exam-completed-accepted", onAccepted);
//                 socketInstance.off("exam-completed-error", onRejected);
//                 socketInstance.off("disconnect", onDisconnected);
//                 if (error) reject(error);
//                 else resolve(true);
//             };
//             const onAccepted = data => {
//                 if (!matches(data) || data?.success !== true || (data.status != null && String(data.status).toUpperCase() !== "COMPLETED")) return;
//                 finish();
//             };
//             const onRejected = data => { if (matches(data)) finish(new Error(data?.message || "The server rejected secure exam completion.")); };
//             const onDisconnected = () => finish(new Error("The secure connection closed before completion was confirmed."));
//             socketInstance.on("exam-completed", onAccepted);
//             socketInstance.on("exam-completed-accepted", onAccepted);
//             socketInstance.on("exam-completed-error", onRejected);
//             socketInstance.on("disconnect", onDisconnected);
//             timer = setTimeout(() => finish(new Error("The server did not confirm secure exam completion.")), 12000);
//             try {
//                 socketInstance.emit("exam-completed", payload, data => {
//                     if (data?.success === false) onRejected(data);
//                     else onAccepted(data);
//                 });
//             } catch (error) { finish(error); }
//         });
//         completionRequestRef.current = request;
//         try {
//             await request;
//             return true;
//         } finally {
//             if (completionRequestRef.current === request) completionRequestRef.current = null;
//         }
//     }, [id, schedule_id]);

//     useEffect(() => {

//         const handleWindowProctorExamCompleted =
//             (event) => {

//                 const completionDetail =
//                     event?.detail &&
//                         typeof event.detail ===
//                         "object"
//                         ? event.detail
//                         : {};


//                 handleProctorExamCompleted(
//                     completionDetail
//                 ).catch(
//                     (error) => {

//                         console.error(
//                             "[PROCTOR][EXAM COMPLETED] Failed to forward exam completion to the secure proctor socket:",
//                             error
//                         );
//                     }
//                 );
//             };


//         window.addEventListener(
//             "proctor-exam-completed",
//             handleWindowProctorExamCompleted
//         );


//         return () => {

//             window.removeEventListener(
//                 "proctor-exam-completed",
//                 handleWindowProctorExamCompleted
//             );
//         };

//     }, [
//         handleProctorExamCompleted,
//     ]);


//     useEffect(() => {

//         if (
//             !proctorMode ||
//             !isProctoringExam ||
//             loading
//         ) {

//             return undefined;
//         }


//         if (
//             proctorSocketSetupAttemptedRef.current
//         ) {

//             return undefined;
//         }


//         proctorSocketSetupAttemptedRef.current =
//             true;


//         let proctorToken =
//             null;

//         let storedProctorSessionId =
//             null;

//         let storedExamId =
//             null;

//         let storedScheduleId =
//             null;


//         try {

//             proctorToken =
//                 sessionStorage.getItem(
//                     "proctor_token"
//                 );

//             storedProctorSessionId =
//                 sessionStorage.getItem(
//                     "proctor_session_id"
//                 ) ||
//                 localStorage.getItem(
//                     "proctor_session_id"
//                 );

//             storedExamId =
//                 sessionStorage.getItem(
//                     "proctor_exam_id"
//                 ) ||
//                 localStorage.getItem(
//                     "proctor_exam_id"
//                 );

//             storedScheduleId =
//                 sessionStorage.getItem(
//                     "proctor_schedule_id"
//                 ) ||
//                 localStorage.getItem(
//                     "proctor_schedule_id"
//                 );

//         } catch (storageError) {

//             console.error(
//                 "[PROCTOR][KIOSK] Unable to read secure proctor session data:",
//                 storageError
//             );
//         }


//         const normalizedRouteExamId =
//             String(
//                 id
//             );

//         const normalizedRouteScheduleId =
//             String(
//                 schedule_id
//             );

//         const normalizedStoredExamId =
//             storedExamId !=
//                 null
//                 ? String(
//                     storedExamId
//                 )
//                 : null;

//         const normalizedStoredScheduleId =
//             storedScheduleId !=
//                 null
//                 ? String(
//                     storedScheduleId
//                 )
//                 : null;

//         const normalizedProctorSessionId =
//             storedProctorSessionId !=
//                 null
//                 ? String(
//                     storedProctorSessionId
//                 )
//                 : null;


//         if (
//             !proctorToken
//         ) {

//             setExamError(
//                 "The secure proctoring token is missing. Please close this window and start the exam again from Skolariq."
//             );

//             return undefined;
//         }


//         if (
//             !normalizedProctorSessionId
//         ) {

//             setExamError(
//                 "The secure proctoring session ID is missing. Please close this window and start the exam again from Skolariq."
//             );

//             return undefined;
//         }


//         if (
//             normalizedStoredExamId &&
//             normalizedStoredExamId !==
//             normalizedRouteExamId
//         ) {

//             setExamError(
//                 "The secure proctoring exam does not match this assessment. Please restart the exam from Skolariq."
//             );

//             return undefined;
//         }


//         if (
//             normalizedStoredScheduleId &&
//             normalizedStoredScheduleId !==
//             normalizedRouteScheduleId
//         ) {

//             setExamError(
//                 "The secure proctoring schedule does not match this assessment. Please restart the exam from Skolariq."
//             );

//             return undefined;
//         }


//         setProctorSocketReady(
//             false
//         );

//         setProctorSocketConnecting(
//             true
//         );

//         setProctorTrackingReady(
//             false
//         );

//         setProctorTrackingStarting(
//             false
//         );

//         setProctoringSessionId(
//             normalizedProctorSessionId
//         );

//         activeProctorSessionIdRef.current =
//             normalizedProctorSessionId;

//         proctorTerminationHandledRef.current =
//             false;


//         let socketFinished =
//             false;

//         let trackingTimeoutId =
//             null;


//         const finishWithError =
//             (
//                 socketError
//             ) => {

//                 if (
//                     socketFinished ||
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 socketFinished =
//                     true;


//                 clearTimeout(
//                     joinTimeoutId
//                 );


//                 if (
//                     trackingTimeoutId
//                 ) {

//                     clearTimeout(
//                         trackingTimeoutId
//                     );
//                 }


//                 setProctorSocketConnecting(
//                     false
//                 );

//                 setProctorSocketReady(
//                     false
//                 );

//                 setProctorTrackingStarting(
//                     false
//                 );

//                 setProctorTrackingReady(
//                     false
//                 );


//                 console.error(
//                     "[PROCTOR][KIOSK] Secure proctor socket setup failed:",
//                     socketError
//                 );


//                 setExamError(
//                     socketError?.message ||
//                     "Unable to establish the secure real-time proctoring connection. Please restart the exam."
//                 );
//             };


//         const joinTimeoutId =
//             setTimeout(
//                 () => {

//                     finishWithError(
//                         new Error(
//                             "The secure proctoring connection timed out before the session room could be joined."
//                         )
//                     );

//                 },
//                 10000
//             );


//         try {

//             setupBrowserProctorSocket({
//                 token:
//                     proctorToken,

//                 proctorSessionId:
//                     normalizedProctorSessionId,

//                 startTrackingOnJoin:
//                     true,

//                 onJoined:
//                     (
//                         payload
//                     ) => {

//                         if (
//                             socketFinished ||
//                             !mountedRef.current
//                         ) {

//                             return;
//                         }


//                         const joinedSessionId =
//                             payload
//                                 ?.proctor_session_id !=
//                                 null
//                                 ? String(
//                                     payload
//                                         .proctor_session_id
//                                 )
//                                 : null;


//                         if (
//                             joinedSessionId &&
//                             joinedSessionId !==
//                             normalizedProctorSessionId
//                         ) {

//                             finishWithError(
//                                 new Error(
//                                     "The secure proctoring server joined an unexpected session."
//                                 )
//                             );

//                             return;
//                         }


//                         clearTimeout(
//                             joinTimeoutId
//                         );


//                         setProctoringSessionId(
//                             normalizedProctorSessionId
//                         );

//                         activeProctorSessionIdRef.current =
//                             normalizedProctorSessionId;


//                         setProctorSocketConnecting(
//                             false
//                         );

//                         setProctorSocketReady(
//                             true
//                         );

//                         setProctorTrackingStarting(
//                             true
//                         );


//                         if (
//                             trackingTimeoutId
//                         ) {

//                             clearTimeout(
//                                 trackingTimeoutId
//                             );
//                         }


//                         trackingTimeoutId =
//                             setTimeout(
//                                 () => {

//                                     finishWithError(
//                                         new Error(
//                                             "The secure proctoring connection was established, but violation tracking could not be started."
//                                         )
//                                     );

//                                 },
//                                 10000
//                             );


//                         console.log(
//                             "[PROCTOR][KIOSK] Secure proctor socket is connected and room join is confirmed. Waiting for tracking start acceptance.",
//                             {
//                                 proctor_session_id:
//                                     normalizedProctorSessionId,

//                                 test_id:
//                                     Number(
//                                         id
//                                     ),

//                                 schedule_id:
//                                     Number(
//                                         schedule_id
//                                     ),
//                             }
//                         );
//                     },

//                 onTrackingStartAccepted:
//                     (
//                         payload
//                     ) => {

//                         if (
//                             socketFinished ||
//                             !mountedRef.current
//                         ) {

//                             return;
//                         }


//                         socketFinished =
//                             true;


//                         clearTimeout(
//                             joinTimeoutId
//                         );


//                         if (
//                             trackingTimeoutId
//                         ) {

//                             clearTimeout(
//                                 trackingTimeoutId
//                             );

//                             trackingTimeoutId =
//                                 null;
//                         }


//                         setProctorSocketConnecting(
//                             false
//                         );

//                         setProctorSocketReady(
//                             true
//                         );

//                         setProctorTrackingStarting(
//                             false
//                         );

//                         setProctorTrackingReady(
//                             true
//                         );


//                         console.log(
//                             "[PROCTOR][KIOSK] Violation tracking start was accepted by Node. Secure assessment may now continue.",
//                             payload
//                         );
//                     },

//                 onTrackingStartError:
//                     (
//                         trackingError
//                     ) => {

//                         finishWithError(
//                             trackingError
//                         );
//                     },

//                 onError:
//                     (
//                         socketError
//                     ) => {

//                         finishWithError(
//                             socketError
//                         );
//                     },
//             });

//         } catch (
//         socketSetupError
//         ) {

//             finishWithError(
//                 socketSetupError
//             );
//         }


//         return () => {

//             clearTimeout(
//                 joinTimeoutId
//             );


//             if (
//                 trackingTimeoutId
//             ) {

//                 clearTimeout(
//                     trackingTimeoutId
//                 );
//             }
//         };

//     }, [
//         proctorMode,
//         isProctoringExam,
//         loading,
//         id,
//         schedule_id,
//         setupBrowserProctorSocket,
//     ]);


//     const startResumeElapsedTracking =
//         useCallback(
//             () => {

//                 resumeSnapshotStartedAtRef.current =
//                     Date.now();

//                 setAdditionalResumeTimeSpentSeconds(
//                     0
//                 );
//             },
//             []
//         );


//     const resetResumeElapsedTracking =
//         useCallback(
//             () => {

//                 resumeSnapshotStartedAtRef.current =
//                     null;

//                 setAdditionalResumeTimeSpentSeconds(
//                     0
//                 );
//             },
//             []
//         );


//     const captureAdditionalResumeTimeSpent =
//         useCallback(
//             () => {

//                 const startedAt =
//                     resumeSnapshotStartedAtRef.current;


//                 if (
//                     !startedAt
//                 ) {

//                     setAdditionalResumeTimeSpentSeconds(
//                         0
//                     );

//                     return 0;
//                 }


//                 const elapsedSeconds =
//                     Math.max(
//                         0,
//                         Math.floor(
//                             (
//                                 Date.now() -
//                                 startedAt
//                             ) /
//                             1000
//                         )
//                     );


//                 setAdditionalResumeTimeSpentSeconds(
//                     elapsedSeconds
//                 );


//                 return elapsedSeconds;
//             },
//             []
//         );


//     const getResumeFlag =
//         useCallback(
//             (
//                 participationRes
//             ) => {

//                 return (
//                     isTrue(
//                         participationRes
//                             ?.is_resuming
//                     ) ||
//                     isTrue(
//                         participationRes
//                             ?.reassignment
//                             ?.is_resuming
//                     )
//                 );
//             },
//             [
//                 isTrue,
//             ]
//         );


//     const formatResumeCountdown =
//         useCallback(
//             (
//                 totalSeconds
//             ) => {

//                 const safeSeconds =
//                     Math.max(
//                         0,
//                         Number(
//                             totalSeconds ||
//                             0
//                         )
//                     );


//                 const minutes =
//                     Math.floor(
//                         safeSeconds /
//                         60
//                     );


//                 const seconds =
//                     safeSeconds %
//                     60;


//                 return `${String(
//                     minutes
//                 ).padStart(
//                     2,
//                     "0"
//                 )}:${String(
//                     seconds
//                 ).padStart(
//                     2,
//                     "0"
//                 )}`;
//             },
//             []
//         );


//     const parseLiteralSlotDate =
//         useCallback(
//             (
//                 isoString
//             ) => {

//                 if (
//                     !isoString ||
//                     typeof isoString !==
//                     "string"
//                 ) {

//                     return null;
//                 }


//                 const cleanIso =
//                     isoString.replace(
//                         "Z",
//                         ""
//                     );


//                 const [
//                     datePart,
//                     timePart = "00:00:00",
//                 ] =
//                     cleanIso.split(
//                         "T"
//                     );


//                 if (
//                     !datePart
//                 ) {

//                     return null;
//                 }


//                 const [
//                     year,
//                     month,
//                     day,
//                 ] =
//                     datePart
//                         .split("-")
//                         .map(Number);


//                 const [
//                     hh = "0",
//                     mm = "0",
//                     ss = "0",
//                 ] =
//                     timePart.split(
//                         ":"
//                     );


//                 const second =
//                     String(
//                         ss
//                     ).split(
//                         "."
//                     )[0];


//                 const parsedDate =
//                     new Date(
//                         year,
//                         month - 1,
//                         day,
//                         Number(hh),
//                         Number(mm),
//                         Number(
//                             second ||
//                             0
//                         )
//                     );


//                 return Number.isNaN(
//                     parsedDate.getTime()
//                 )
//                     ? null
//                     : parsedDate;
//             },
//             []
//         );


//     const getServerNowAsIstLiteralDate =
//         useCallback(
//             (
//                 dateObj
//             ) => {

//                 if (
//                     !dateObj
//                 ) {

//                     return null;
//                 }


//                 const parts =
//                     new Intl.DateTimeFormat(
//                         "en-CA",
//                         {
//                             timeZone:
//                                 "Asia/Kolkata",

//                             year:
//                                 "numeric",

//                             month:
//                                 "2-digit",

//                             day:
//                                 "2-digit",

//                             hour:
//                                 "2-digit",

//                             minute:
//                                 "2-digit",

//                             second:
//                                 "2-digit",

//                             hour12:
//                                 false,
//                         }
//                     ).formatToParts(
//                         dateObj
//                     );


//                 const getPart =
//                     (
//                         type
//                     ) =>
//                         Number(
//                             parts.find(
//                                 (
//                                     part
//                                 ) =>
//                                     part.type ===
//                                     type
//                             )?.value
//                         );


//                 const parsedDate =
//                     new Date(
//                         getPart(
//                             "year"
//                         ),

//                         getPart(
//                             "month"
//                         ) - 1,

//                         getPart(
//                             "day"
//                         ),

//                         getPart(
//                             "hour"
//                         ),

//                         getPart(
//                             "minute"
//                         ),

//                         getPart(
//                             "second"
//                         )
//                     );


//                 return Number.isNaN(
//                     parsedDate.getTime()
//                 )
//                     ? null
//                     : parsedDate;
//             },
//             []
//         );


//     const getSlotStatus =
//         useCallback(
//             (
//                 slotDetails,
//                 nowComparableMs
//             ) => {

//                 if (
//                     !slotDetails ||
//                     nowComparableMs ==
//                     null
//                 ) {

//                     return "upcoming";
//                 }


//                 const startDate =
//                     parseLiteralSlotDate(
//                         slotDetails
//                             .slot_start_time
//                     );


//                 const endDate =
//                     parseLiteralSlotDate(
//                         slotDetails
//                             .slot_end_time
//                     );


//                 if (
//                     !startDate ||
//                     !endDate
//                 ) {

//                     return "upcoming";
//                 }


//                 const startMs =
//                     startDate.getTime();


//                 const endMs =
//                     endDate.getTime();


//                 if (
//                     nowComparableMs >=
//                     endMs
//                 ) {

//                     return "expired";
//                 }


//                 if (
//                     nowComparableMs >=
//                     startMs
//                 ) {

//                     return "ongoing";
//                 }


//                 return "upcoming";
//             },
//             [
//                 parseLiteralSlotDate,
//             ]
//         );


//     const getSlotCountdown =
//         useCallback(
//             (
//                 slotDetails,
//                 nowComparableMs
//             ) => {

//                 const startDate =
//                     parseLiteralSlotDate(
//                         slotDetails
//                             ?.slot_start_time
//                     );


//                 if (
//                     !startDate ||
//                     nowComparableMs ==
//                     null
//                 ) {

//                     return {
//                         totalSeconds:
//                             0,

//                         days:
//                             0,

//                         hours:
//                             0,

//                         minutes:
//                             0,

//                         seconds:
//                             0,
//                     };
//                 }


//                 let diffSec =
//                     Math.max(
//                         0,

//                         Math.floor(
//                             (
//                                 startDate.getTime() -
//                                 nowComparableMs
//                             ) /
//                             1000
//                         )
//                     );


//                 const totalSeconds =
//                     diffSec;


//                 const days =
//                     Math.floor(
//                         diffSec /
//                         (
//                             24 *
//                             3600
//                         )
//                     );


//                 diffSec -=
//                     days *
//                     24 *
//                     3600;


//                 const hours =
//                     Math.floor(
//                         diffSec /
//                         3600
//                     );


//                 diffSec -=
//                     hours *
//                     3600;


//                 const minutes =
//                     Math.floor(
//                         diffSec /
//                         60
//                     );


//                 const seconds =
//                     diffSec -
//                     minutes *
//                     60;


//                 return {
//                     totalSeconds,
//                     days,
//                     hours,
//                     minutes,
//                     seconds,
//                 };
//             },
//             [
//                 parseLiteralSlotDate,
//             ]
//         );


//     const getGraceCountdown =
//         useCallback(
//             (
//                 slotDetails,
//                 nowComparableMs
//             ) => {

//                 const startDate =
//                     parseLiteralSlotDate(
//                         slotDetails
//                             ?.slot_start_time
//                     );


//                 if (
//                     !startDate ||
//                     nowComparableMs ==
//                     null
//                 ) {

//                     return {
//                         totalSeconds:
//                             0,

//                         days:
//                             0,

//                         hours:
//                             0,

//                         minutes:
//                             0,

//                         seconds:
//                             0,
//                     };
//                 }


//                 const graceEndMs =
//                     startDate.getTime() +
//                     15 *
//                     60 *
//                     1000;


//                 const graceSec =
//                     Math.max(
//                         0,

//                         Math.floor(
//                             (
//                                 graceEndMs -
//                                 nowComparableMs
//                             ) /
//                             1000
//                         )
//                     );


//                 return {
//                     totalSeconds:
//                         graceSec,

//                     days:
//                         0,

//                     hours:
//                         0,

//                     minutes:
//                         Math.floor(
//                             graceSec /
//                             60
//                         ),

//                     seconds:
//                         graceSec %
//                         60,
//                 };
//             },
//             [
//                 parseLiteralSlotDate,
//             ]
//         );


//     const formatUtcSlotTime =
//         (
//             isoString
//         ) => {

//             const d =
//                 parseLiteralSlotDate(
//                     isoString
//                 );


//             if (
//                 !d
//             ) {

//                 return "N/A";
//             }


//             return format(
//                 d,
//                 "dd MMM yyyy, HH:mm"
//             );
//         };


//     useEffect(() => {

//         const syncServerTime =
//             async () => {

//                 try {

//                     setServerTimeError(
//                         null
//                     );


//                     const res =
//                         await getCurrentServerTime();


//                     const serverNowMs =
//                         new Date(
//                             res?.now
//                         ).getTime();


//                     if (
//                         Number.isNaN(
//                             serverNowMs
//                         )
//                     ) {

//                         throw new Error(
//                             "Invalid server time received"
//                         );
//                     }


//                     const clientNowMs =
//                         Date.now();


//                     const offset =
//                         serverNowMs -
//                         clientNowMs;


//                     if (
//                         mountedRef.current
//                     ) {

//                         setServerOffsetMs(
//                             offset
//                         );
//                     }

//                 } catch (err) {

//                     console.error(
//                         "Failed to sync server time:",
//                         err
//                     );


//                     if (
//                         mountedRef.current
//                     ) {

//                         setServerTimeError(
//                             "Could not sync server time; using device time."
//                         );


//                         setServerOffsetMs(
//                             0
//                         );
//                     }
//                 }
//             };


//         syncServerTime();

//     }, []);


//     useEffect(() => {

//         const {
//             name,
//             isChromeOrEdge,
//         } =
//             detectBrowser();


//         setBrowserName(
//             name
//         );


//         setIsSupportedBrowser(
//             isChromeOrEdge
//         );


//         if (
//             !isChromeOrEdge
//         ) {

//             toast.error(
//                 `You are using ${name}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
//             );
//         }

//     }, []);


//     useEffect(() => {

//         if (
//             !selfResumeState.active ||
//             isExamStarted ||
//             isMockTest
//         ) {

//             return undefined;
//         }


//         if (
//             selfResumeState
//                 .remainingSeconds ===
//             null
//         ) {

//             return undefined;
//         }


//         if (
//             Number(
//                 selfResumeState
//                     .remainingSeconds
//             ) <= 0
//         ) {

//             setSelfResumeState(
//                 (
//                     prev
//                 ) => ({
//                     ...prev,

//                     active:
//                         false,

//                     remainingSeconds:
//                         0,
//                 })
//             );


//             setTerminatedExam(
//                 true
//             );


//             return undefined;
//         }


//         const intervalId =
//             setInterval(
//                 () => {

//                     setSelfResumeState(
//                         (
//                             prev
//                         ) => {

//                             if (
//                                 !prev.active ||
//                                 prev.remainingSeconds ===
//                                 null
//                             ) {

//                                 return prev;
//                             }


//                             const nextSeconds =
//                                 Math.max(
//                                     0,

//                                     Number(
//                                         prev.remainingSeconds ||
//                                         0
//                                     ) - 1
//                                 );


//                             if (
//                                 nextSeconds <=
//                                 0
//                             ) {

//                                 setTerminatedExam(
//                                     true
//                                 );


//                                 return {
//                                     ...prev,

//                                     active:
//                                         false,

//                                     remainingSeconds:
//                                         0,
//                                 };
//                             }


//                             return {
//                                 ...prev,

//                                 remainingSeconds:
//                                     nextSeconds,
//                             };
//                         }
//                     );
//                 },
//                 1000
//             );


//         return () =>
//             clearInterval(
//                 intervalId
//             );

//     }, [
//         selfResumeState.active,
//         selfResumeState
//             .remainingSeconds,
//         isExamStarted,
//         isMockTest,
//     ]);


//     const getVerifiedParticipationStatus =
//         useCallback(
//             async () => {

//                 const freshParticipationRes =
//                     await getParticipationStatus(
//                         {
//                             test_id:
//                                 id,

//                             schedule_id,

//                             examJustStarted:
//                                 true,
//                         }
//                     );


//                 return {
//                     raw:
//                         freshParticipationRes,

//                     isVerified:
//                         freshParticipationRes
//                             ?.success ===
//                         true &&

//                         freshParticipationRes
//                             ?.participated ===
//                         true &&

//                         !!freshParticipationRes
//                             ?.participation_id &&

//                         Number(
//                             freshParticipationRes
//                                 ?.participation_status
//                         ) ===
//                         1,
//                 };
//             },
//             [
//                 id,
//                 schedule_id,
//             ]
//         );


//     useEffect(() => {

//         if (
//             serverOffsetMs ===
//             null
//         ) {

//             return;
//         }


//         if (
//             !selecetdSlotDetails ||
//             isMockTest
//         ) {

//             setSlotStatus(
//                 "ongoing"
//             );


//             setTimeLeft({
//                 totalSeconds:
//                     0,

//                 days:
//                     0,

//                 hours:
//                     0,

//                 minutes:
//                     0,

//                 seconds:
//                     0,
//             });


//             return;
//         }


//         const tick =
//             () => {

//                 if (
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 const serverNowDate =
//                     new Date(
//                         Date.now() +
//                         serverOffsetMs
//                     );


//                 const nowComparableDate =
//                     getServerNowAsIstLiteralDate(
//                         serverNowDate
//                     );


//                 const nowComparableMs =
//                     nowComparableDate
//                         ? nowComparableDate.getTime()
//                         : null;


//                 const currentStatus =
//                     getSlotStatus(
//                         selecetdSlotDetails,
//                         nowComparableMs
//                     );


//                 setSlotStatus(
//                     currentStatus
//                 );


//                 if (
//                     currentStatus ===
//                     "expired"
//                 ) {

//                     setTimeLeft({
//                         totalSeconds:
//                             0,

//                         days:
//                             0,

//                         hours:
//                             0,

//                         minutes:
//                             0,

//                         seconds:
//                             0,
//                     });


//                     return;
//                 }


//                 if (
//                     currentStatus ===
//                     "ongoing"
//                 ) {

//                     setTimeLeft(
//                         getGraceCountdown(
//                             selecetdSlotDetails,
//                             nowComparableMs
//                         )
//                     );


//                     return;
//                 }


//                 setTimeLeft(
//                     getSlotCountdown(
//                         selecetdSlotDetails,
//                         nowComparableMs
//                     )
//                 );
//             };


//         if (
//             !isExamStarted
//         ) {

//             tick();
//         }


//         const intervalId =
//             setInterval(
//                 tick,
//                 1000
//             );


//         return () =>
//             clearInterval(
//                 intervalId
//             );

//     }, [
//         selecetdSlotDetails,
//         isMockTest,
//         isExamStarted,
//         serverOffsetMs,
//         getServerNowAsIstLiteralDate,
//         getSlotStatus,
//         getGraceCountdown,
//         getSlotCountdown,
//     ]);


//     const fetchExamDetails =
//         async () => {

//             if (
//                 mountedRef.current
//             ) {

//                 setLoading(
//                     true
//                 );

//                 setExamError(
//                     ""
//                 );

//                 setExamDetails(
//                     null
//                 );

//                 setStartedExamSections(
//                     null
//                 );

//                 setParticipationStatus(
//                     null
//                 );

//                 setParticipationVerificationFailed(
//                     false
//                 );

//                 setCompletedExam(
//                     false
//                 );

//                 setTerminatedExam(
//                     false
//                 );

//                 setAdminResumeAvailable(
//                     false
//                 );

//                 setSelfResumeState({
//                     active:
//                         false,

//                     remainingSeconds:
//                         null,

//                     testParticipation:
//                         null,
//                 });

//                 setSavedAnswers(
//                     null
//                 );

//                 setSavedTimeSpent(
//                     null
//                 );

//                 resetResumeElapsedTracking();

//                 setIsExamStarted(
//                     false
//                 );

//                 setProctorProcessTerminated(
//                     false
//                 );

//                 setProctoringLaunchActive(
//                     false
//                 );
//                 setStartupVisible(false);
//                 setStartupMessages([]);
//                 setStartupError("");
//                 setStartupPhase("");
//                 startupAttemptRef.current = false;
//                 startupSignalRef.current = false;
//                 startupErrorRef.current = "";
//                 proctorApplicationMissingRef.current = false;
//                 setProctorApplicationMissing(false);
//                 secureCompletionConfirmedRef.current = false;
//                 completionRequestRef.current = null;
//                 setSecureCompletionPhase(null);

//                 setProctoringSessionId(
//                     null
//                 );

//                 activeProctorSessionIdRef.current =
//                     null;

//                 proctorTerminationHandledRef.current =
//                     false;


//                 if (
//                     !proctorMode
//                 ) {

//                     cleanupBrowserProctorSocket();
//                 }
//             }


//             try {

//                 const [
//                     participationRes,
//                     examRes,
//                 ] =
//                     await Promise.all([
//                         getParticipationStatus(
//                             {
//                                 test_id:
//                                     id,

//                                 schedule_id,
//                             }
//                         ),

//                         getStudentQuestionsPerExam(
//                             id
//                         ),
//                     ]);


//                 if (
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 setParticipationStatus(
//                     participationRes
//                 );


//                 const exam =
//                     Array.isArray(
//                         examRes?.data
//                     )
//                         ? examRes.data[0]
//                         : Array.isArray(
//                             examRes?.data?.data
//                         )
//                             ? examRes.data.data[0]
//                             : Array.isArray(
//                                 examRes
//                             )
//                                 ? examRes[0]
//                                 : examRes?.data?.exam ||
//                                 examRes?.exam ||
//                                 (
//                                     examRes?.data &&
//                                         typeof examRes.data ===
//                                         "object" &&
//                                         !Array.isArray(
//                                             examRes.data
//                                         )
//                                         ? examRes.data
//                                         : null
//                                 );


//                 if (
//                     !exam
//                 ) {

//                     throw new Error(
//                         "Exam not found or invalid response."
//                     );
//                 }


//                 setExamDetails(
//                     exam
//                 );


//                 /*
//                  * Company papers behave exactly like mock tests:
//                  * no slot needed, multiple attempts, attempt counting,
//                  * demo-institute bypass. The flag can arrive on either
//                  * the participation response or the exam object.
//                  */
//                 const isCompany =
//                     isTrue(
//                         participationRes
//                             ?.is_company_papers
//                     ) ||
//                     isTrue(
//                         participationRes
//                             ?.is_company_paper
//                     ) ||
//                     isTrue(
//                         exam
//                             ?.is_company_papers
//                     ) ||
//                     isTrue(
//                         exam
//                             ?.is_company_paper
//                     );


//                 const isMock =
//                     isTrue(
//                         participationRes
//                             ?.is_mock_test
//                     ) ||
//                     isTrue(
//                         exam
//                             ?.is_mock_test
//                     ) ||
//                     isCompany;


//                 setIsCompanyPaper(
//                     isCompany
//                 );


//                 setIsMockTest(
//                     isMock
//                 );


//                 console.log(
//                     "[EXAM TYPE] Detection result:",
//                     {
//                         is_company_papers_exam:
//                             exam?.is_company_papers,

//                         is_company_papers_participation:
//                             participationRes
//                                 ?.is_company_papers,

//                         is_mock_test_exam:
//                             exam?.is_mock_test,

//                         is_demo_institute:
//                             exam?.is_demo_institute,

//                         attemptFieldsInExam:
//                             Object.keys(
//                                 exam ||
//                                 {}
//                             ).filter(
//                                 (
//                                     key
//                                 ) =>
//                                     /attempt/i.test(
//                                         key
//                                     )
//                             ),

//                         attemptFieldsInParticipation:
//                             Object.keys(
//                                 participationRes ||
//                                 {}
//                             ).filter(
//                                 (
//                                     key
//                                 ) =>
//                                     /attempt/i.test(
//                                         key
//                                     )
//                             ),

//                         resolvedCompanyPaper:
//                             isCompany,

//                         resolvedMockLike:
//                             isMock,
//                     }
//                 );


//                 if (
//                     isMock
//                 ) {

//                     setSavedAnswers(
//                         null
//                     );

//                     setSavedTimeSpent(
//                         null
//                     );

//                     setSelectedSlotDetails(
//                         null
//                     );

//                     setAllSlots(
//                         []
//                     );

//                     setCompletedExam(
//                         false
//                     );

//                     setTerminatedExam(
//                         false
//                     );

//                     setAdminResumeAvailable(
//                         false
//                     );

//                     setSelfResumeState({
//                         active:
//                             false,

//                         remainingSeconds:
//                             null,

//                         testParticipation:
//                             null,
//                     });

//                     setSlotStatus(
//                         "ongoing"
//                     );

//                     return;
//                 }


//                 const currentParticipationStatus =
//                     Number(
//                         participationRes
//                             ?.participation_status
//                     );


//                 const hasResumeFlag =
//                     getResumeFlag(
//                         participationRes
//                     );


//                 if (
//                     currentParticipationStatus ===
//                     2
//                 ) {

//                     setCompletedExam(
//                         true
//                     );

//                     return;
//                 }


//                 if (
//                     schedule_id
//                 ) {

//                     const [
//                         allSlotsRes,
//                         studentSlotRes,
//                     ] =
//                         await Promise.all([
//                             getSlotsPerSchedule(
//                                 schedule_id
//                             ),

//                             getStudentSlot(
//                                 id,
//                                 schedule_id
//                             ),
//                         ]);


//                     if (
//                         !mountedRef.current
//                     ) {

//                         return;
//                     }


//                     const slots =
//                         Array.isArray(
//                             allSlotsRes
//                         )
//                             ? allSlotsRes
//                             : allSlotsRes
//                                 ?.data ||
//                             [];


//                     setAllSlots(
//                         slots
//                     );


//                     if (
//                         studentSlotRes
//                             ?.hasSlot &&
//                         studentSlotRes
//                             ?.slot
//                     ) {

//                         setSelectedSlotDetails(
//                             studentSlotRes
//                                 .slot
//                         );

//                     } else {

//                         setSelectedSlotDetails(
//                             null
//                         );
//                     }

//                 } else {

//                     setSelectedSlotDetails(
//                         null
//                     );

//                     setAllSlots(
//                         []
//                     );
//                 }


//                 if (
//                     currentParticipationStatus ===
//                     1
//                 ) {

//                     let tempAnswersRes =
//                         null;


//                     try {

//                         tempAnswersRes =
//                             await getTemporaryTestAnswersByScheduleForStudent(
//                                 schedule_id
//                             );

//                     } catch (
//                     resumeErr
//                     ) {

//                         console.error(
//                             "Failed to fetch saved answers for interrupted participation:",
//                             resumeErr
//                         );
//                     }


//                     if (
//                         mountedRef.current &&
//                         tempAnswersRes
//                             ?.success &&
//                         tempAnswersRes
//                             ?.data
//                     ) {

//                         const tempData =
//                             tempAnswersRes
//                                 .data;


//                         const testParticipationValue =
//                             tempData
//                                 .test_participation ??
//                             null;


//                         const remainingResumeSeconds =
//                             tempData
//                                 .remaining_resume_seconds ??
//                             null;


//                         setSavedAnswers(
//                             tempData
//                                 .answers ??
//                             null
//                         );


//                         setSavedTimeSpent(
//                             tempData
//                                 .time_spent ??
//                             null
//                         );


//                         startResumeElapsedTracking();


//                         if (
//                             testParticipationValue ===
//                             1
//                         ) {

//                             const remainingSecondsNumber =
//                                 Number(
//                                     remainingResumeSeconds ??
//                                     0
//                                 );


//                             if (
//                                 remainingSecondsNumber <=
//                                 0
//                             ) {

//                                 setTerminatedExam(
//                                     true
//                                 );


//                                 setSelfResumeState({
//                                     active:
//                                         false,

//                                     remainingSeconds:
//                                         0,

//                                     testParticipation:
//                                         1,
//                                 });

//                             } else {

//                                 setSelfResumeState({
//                                     active:
//                                         true,

//                                     remainingSeconds:
//                                         remainingSecondsNumber,

//                                     testParticipation:
//                                         1,
//                                 });
//                             }


//                             return;
//                         }


//                         if (
//                             testParticipationValue ===
//                             null &&
//                             hasResumeFlag
//                         ) {

//                             setAdminResumeAvailable(
//                                 true
//                             );
//                         }

//                     } else if (
//                         hasResumeFlag
//                     ) {

//                         setAdminResumeAvailable(
//                             true
//                         );

//                     } else {

//                         setTerminatedExam(
//                             true
//                         );

//                         return;
//                     }
//                 }


//                 if (
//                     currentParticipationStatus !==
//                     1 &&
//                     hasResumeFlag
//                 ) {

//                     try {

//                         const tempAnswersRes =
//                             await getTemporaryTestAnswersByScheduleForStudent(
//                                 schedule_id
//                             );


//                         if (
//                             mountedRef.current
//                         ) {

//                             if (
//                                 tempAnswersRes
//                                     ?.success &&
//                                 tempAnswersRes
//                                     ?.data
//                             ) {

//                                 setSavedAnswers(
//                                     tempAnswersRes
//                                         .data
//                                         .answers ??
//                                     null
//                                 );

//                                 setSavedTimeSpent(
//                                     tempAnswersRes
//                                         .data
//                                         .time_spent ??
//                                     null
//                                 );

//                                 startResumeElapsedTracking();

//                                 setAdminResumeAvailable(
//                                     true
//                                 );

//                             } else {

//                                 setSavedAnswers(
//                                     null
//                                 );

//                                 setSavedTimeSpent(
//                                     null
//                                 );
//                             }
//                         }

//                     } catch (
//                     resumeErr
//                     ) {

//                         console.error(
//                             "Failed to fetch saved answers for resume:",
//                             resumeErr
//                         );


//                         if (
//                             mountedRef.current
//                         ) {

//                             setSavedAnswers(
//                                 null
//                             );

//                             setSavedTimeSpent(
//                                 null
//                             );
//                         }
//                     }
//                 }

//             } catch (
//             err
//             ) {

//                 console.error(
//                     err
//                 );


//                 if (
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 toast.error(
//                     "Some error happened while fetching exam details."
//                 );


//                 setExamError(
//                     err.message
//                 );

//             } finally {

//                 if (
//                     mountedRef.current
//                 ) {

//                     setLoading(
//                         false
//                     );
//                 }
//             }
//         };


//     useEffect(() => {

//         window.scrollTo({
//             top:
//                 0,

//             behavior:
//                 "instant",
//         });


//         fetchExamDetails();

//     }, []);


//     const requestCameraAndMicPermission =
//         async () => {

//             const result =
//                 await Swal.fire({
//                     title:
//                         "Camera and Microphone",

//                     text:
//                         isProctoringExam
//                             ? "This is a proctored exam. The Skolariq Proctor application will handle your camera and microphone. Your browser will not access the camera."
//                             : "Do you want to start the exam and enable your camera and microphone?",

//                     icon:
//                         undefined,

//                     showCancelButton:
//                         true,

//                     confirmButtonText:
//                         isProctoringExam
//                             ? "Yes, continue"
//                             : "Yes, start exam",

//                     cancelButtonText:
//                         "No, cancel",

//                     customClass: {
//                         title:
//                             "swal2-custom-title",
//                     },
//                 });


//             if (
//                 !result.isConfirmed
//             ) {

//                 return false;
//             }


//             if (
//                 isProctoringExam
//             ) {

//                 console.log(
//                     "[PROCTOR] Browser camera access skipped. Native Proctor application will own the camera."
//                 );

//                 return true;
//             }


//             if (
//                 !navigator
//                     .mediaDevices
//             ) {

//                 toast.error(
//                     "Camera and microphone access is not supported in this browser."
//                 );

//                 return false;
//             }


//             const devices =
//                 await navigator
//                     .mediaDevices
//                     .enumerateDevices();


//             const hasCamera =
//                 devices.some(
//                     (
//                         d
//                     ) =>
//                         d.kind ===
//                         "videoinput"
//                 );


//             const hasMic =
//                 devices.some(
//                     (
//                         d
//                     ) =>
//                         d.kind ===
//                         "audioinput"
//                 );


//             if (
//                 !hasCamera &&
//                 !hasMic
//             ) {

//                 toast.error(
//                     "No camera and microphone devices found. Cannot start exam."
//                 );

//                 return false;
//             }


//             if (
//                 !hasCamera
//             ) {

//                 toast.error(
//                     "No camera device found. Cannot start exam."
//                 );

//                 return false;
//             }


//             if (
//                 !hasMic
//             ) {

//                 toast.error(
//                     "No microphone device found. Cannot start exam."
//                 );

//                 return false;
//             }


//             const stream =
//                 await navigator
//                     .mediaDevices
//                     .getUserMedia({
//                         video:
//                             true,

//                         audio:
//                             true,
//                     });


//             if (
//                 stream
//             ) {

//                 stream
//                     .getTracks()
//                     .forEach(
//                         (
//                             track
//                         ) =>
//                             track.stop()
//                     );
//             }


//             return true;
//         };


//     const getMediaPermissionMessage =
//         (
//             err
//         ) => {

//             const errName =
//                 err?.name;


//             if (
//                 errName ===
//                 "NotAllowedError" ||
//                 errName ===
//                 "PermissionDeniedError"
//             ) {

//                 return "Camera or microphone permission was denied. Please allow access in your browser and try again.";
//             }


//             if (
//                 errName ===
//                 "NotFoundError" ||
//                 errName ===
//                 "DevicesNotFoundError"
//             ) {

//                 return "No usable camera or microphone was found. Please connect a working device and try again.";
//             }


//             if (
//                 errName ===
//                 "NotReadableError" ||
//                 errName ===
//                 "TrackStartError"
//             ) {

//                 return "Your camera or microphone is already in use by another application. Close other apps that use camera/mic and try again.";
//             }


//             if (
//                 errName ===
//                 "OverconstrainedError"
//             ) {

//                 return "Your camera or microphone does not meet the required constraints. Try a different device or reset your browser settings.";
//             }


//             if (
//                 errName ===
//                 "AbortError"
//             ) {

//                 return "The request to access camera or microphone was aborted. Please try again.";
//             }


//             if (
//                 err
//                     ?.message
//                     ?.toLowerCase()
//                     .includes(
//                         "denied"
//                     )
//             ) {

//                 return "You need to allow camera and microphone access from your browser to start the exam.";
//             }


//             return (
//                 err?.message ||
//                 "You need to allow camera and microphone access to start the exam."
//             );
//         };


//     const launchProctoringApplication =
//         async () => {

//             const launchStartedAt =
//                 Date.now();


//             const getElapsedMs =
//                 () =>
//                     Date.now() -
//                     launchStartedAt;


//             const maskToken =
//                 (token) => {

//                     if (
//                         !token
//                     ) {
//                         return null;
//                     }


//                     const tokenString =
//                         String(
//                             token
//                         );


//                     if (
//                         tokenString.length <=
//                         30
//                     ) {

//                         return tokenString;
//                     }


//                     return `${tokenString.slice(
//                         0,
//                         18
//                     )}...${tokenString.slice(
//                         -12
//                     )}`;
//                 };


//             console.log(
//                 "============================================================"
//             );

//             console.log(
//                 "[PROCTOR DEBUG] launchProctoringApplication() ENTERED"
//             );

//             console.log(
//                 "[PROCTOR DEBUG] Timestamp:",
//                 new Date().toISOString()
//             );

//             console.log(
//                 "[PROCTOR DEBUG] Current browser URL:",
//                 window.location.href
//             );

//             console.log(
//                 "[PROCTOR DEBUG] document.visibilityState:",
//                 document.visibilityState
//             );

//             console.log(
//                 "[PROCTOR DEBUG] document.hidden:",
//                 document.hidden
//             );

//             console.log(
//                 "[PROCTOR DEBUG] document.hasFocus():",
//                 document.hasFocus()
//             );

//             console.log(
//                 "[PROCTOR DEBUG] isProctoringExam:",
//                 isProctoringExam
//             );


//             if (
//                 !isProctoringExam
//             ) {

//                 console.warn(
//                     "[PROCTOR DEBUG] ABORTING: This is not a proctoring exam."
//                 );

//                 return false;
//             }


//             let localUserData =
//                 {};


//             try {

//                 const rawUserData =
//                     localStorage.getItem(
//                         "userData"
//                     );


//                 console.log(
//                     "[PROCTOR DEBUG] userData exists:",
//                     !!rawUserData
//                 );


//                 localUserData =
//                     JSON.parse(
//                         rawUserData ||
//                         "{}"
//                     );

//             } catch (
//             userDataError
//             ) {

//                 console.error(
//                     "[PROCTOR DEBUG] Failed to parse userData:",
//                     userDataError
//                 );


//                 localUserData =
//                     {};
//             }


//             const studentId =
//                 Number(
//                     localUserData
//                         ?.user_id
//                 );


//             const examId =
//                 Number(
//                     id
//                 );


//             const scheduleIdNumber =
//                 Number(
//                     schedule_id
//                 );


//             const slotId =
//                 Number(
//                     selecetdSlotDetails
//                         ?.id
//                 );


//             console.log(
//                 "[PROCTOR DEBUG] Resolved launch parameters:",
//                 {
//                     studentId,
//                     examId,
//                     scheduleId:
//                         scheduleIdNumber,
//                     slotId,
//                 }
//             );


//             console.log(
//                 "[PROCTOR DEBUG] Selected slot:",
//                 selecetdSlotDetails
//             );


//             if (
//                 !studentId
//             ) {

//                 console.error(
//                     "[PROCTOR DEBUG] Student ID is missing/invalid:",
//                     studentId
//                 );


//                 throw new Error(
//                     "Student information missing. Please login again."
//                 );
//             }


//             if (
//                 !slotId
//             ) {

//                 console.error(
//                     "[PROCTOR DEBUG] Slot ID is missing/invalid:",
//                     slotId
//                 );


//                 throw new Error(
//                     "Your exam slot information is missing."
//                 );
//             }


//             console.log(
//                 `[PROCTOR DEBUG +${getElapsedMs()}ms] Calling createProctorSessionToken()`
//             );


//             let sessionResponse;


//             try {

//                 sessionResponse =
//                     await createProctorSessionToken(
//                         {
//                             exam_id:
//                                 examId,

//                             schedule_id:
//                                 scheduleIdNumber,

//                             slot_id:
//                                 slotId,
//                         }
//                     );


//                 console.log(
//                     `[PROCTOR DEBUG +${getElapsedMs()}ms] createProctorSessionToken() completed`
//                 );

//             } catch (
//             sessionError
//             ) {

//                 console.error(
//                     `[PROCTOR DEBUG +${getElapsedMs()}ms] createProctorSessionToken() FAILED:`,
//                     sessionError
//                 );


//                 throw sessionError;
//             }


//             console.log(
//                 "[PROCTOR DEBUG] Session response summary:",
//                 {
//                     hasResponse:
//                         !!sessionResponse,

//                     hasToken:
//                         !!sessionResponse
//                             ?.token,

//                     tokenType:
//                         typeof sessionResponse
//                             ?.token,

//                     tokenLength:
//                         sessionResponse
//                             ?.token
//                             ? String(
//                                 sessionResponse
//                                     .token
//                             ).length
//                             : 0,

//                     maskedToken:
//                         maskToken(
//                             sessionResponse
//                                 ?.token
//                         ),

//                     proctor_session_id:
//                         sessionResponse
//                             ?.proctor_session_id,

//                     success:
//                         sessionResponse
//                             ?.success,

//                     message:
//                         sessionResponse
//                             ?.message,
//                 }
//             );


//             if (
//                 !sessionResponse
//                     ?.token
//             ) {

//                 console.error(
//                     "[PROCTOR DEBUG] Token missing from session response."
//                 );


//                 throw new Error(
//                     sessionResponse
//                         ?.message ||
//                     "Unable to create secure proctoring session."
//                 );
//             }


//             if (
//                 !sessionResponse
//                     ?.proctor_session_id
//             ) {

//                 console.error(
//                     "[PROCTOR DEBUG] proctor_session_id missing from session response."
//                 );


//                 throw new Error(
//                     "Secure proctor session id was not returned by the server."
//                 );
//             }


//             const rawToken =
//                 String(
//                     sessionResponse
//                         .token
//                 );


//             console.log(
//                 "[PROCTOR DEBUG] Token integrity checks:",
//                 {
//                     length:
//                         rawToken.length,

//                     startsWithWhitespace:
//                         /^\s/.test(
//                             rawToken
//                         ),

//                     endsWithWhitespace:
//                         /\s$/.test(
//                             rawToken
//                         ),

//                     containsSpace:
//                         rawToken.includes(
//                             " "
//                         ),

//                     containsNewLine:
//                         rawToken.includes(
//                             "\n"
//                         ) ||
//                         rawToken.includes(
//                             "\r"
//                         ),

//                     trimmedLength:
//                         rawToken.trim()
//                             .length,

//                     rawEqualsTrimmed:
//                         rawToken ===
//                         rawToken.trim(),

//                     dotCount:
//                         (
//                             rawToken.match(
//                                 /\./g
//                             ) ||
//                             []
//                         ).length,

//                     maskedToken:
//                         maskToken(
//                             rawToken
//                         ),
//                 }
//             );


//             const tokenParts =
//                 rawToken.split(
//                     "."
//                 );


//             console.log(
//                 "[PROCTOR DEBUG] JWT structure:",
//                 {
//                     parts:
//                         tokenParts.length,

//                     headerLength:
//                         tokenParts[0]
//                             ?.length,

//                     payloadLength:
//                         tokenParts[1]
//                             ?.length,

//                     signatureLength:
//                         tokenParts[2]
//                             ?.length,
//                 }
//             );


//             const createdProctorSessionId =
//                 String(
//                     sessionResponse
//                         .proctor_session_id
//                 );


//             console.log(
//                 "[PROCTOR DEBUG] Created proctor session ID:",
//                 createdProctorSessionId
//             );


//             console.log(
//                 `[PROCTOR DEBUG +${getElapsedMs()}ms] Calling setupBrowserProctorSocket()`
//             );


//             try {

//                 setStartupPhase("Connecting to the secure assessment service...");
//                 await new Promise((resolve, reject) => {
//                     const timeoutId = setTimeout(() => reject(new Error("Unable to join the secure assessment session. Please try again.")), 10000);
//                     try {
//                         setupBrowserProctorSocket({
//                             token: sessionResponse.token,
//                             proctorSessionId: createdProctorSessionId,
//                             onJoined: () => { clearTimeout(timeoutId); resolve(); },
//                             onError: (error) => { clearTimeout(timeoutId); reject(error); },
//                         });
//                     } catch (error) {
//                         clearTimeout(timeoutId);
//                         reject(error);
//                     }
//                 });
//                 if (!mountedRef.current) return false;
//                 setStartupPhase("Opening Skolariq Proctor. Allow the browser to open the application if prompted.");


//                 console.log(
//                     `[PROCTOR DEBUG +${getElapsedMs()}ms] setupBrowserProctorSocket() returned successfully`
//                 );

//             } catch (
//             socketSetupError
//             ) {

//                 console.error(
//                     "[PROCTOR DEBUG] setupBrowserProctorSocket() threw an error:",
//                     socketSetupError
//                 );


//                 throw socketSetupError;
//             }


//             setProctoringSessionId(
//                 createdProctorSessionId
//             );


//             console.log(
//                 "[PROCTOR DEBUG] React proctoringSessionId state requested:",
//                 createdProctorSessionId
//             );


//             const encodedToken =
//                 encodeURIComponent(
//                     rawToken
//                 );


//             const protocolUrl =
//                 `skolariq-dev-proctor://launch?token=${encodedToken}`;


//             console.log(
//                 "[PROCTOR DEBUG] Protocol construction:",
//                 {
//                     rawTokenLength:
//                         rawToken.length,

//                     encodedTokenLength:
//                         encodedToken.length,

//                     encodedEqualsRaw:
//                         encodedToken ===
//                         rawToken,

//                     protocolUrlLength:
//                         protocolUrl.length,

//                     protocolPrefixCorrect:
//                         protocolUrl.startsWith(
//                             "skolariq-dev-proctor://launch?token="
//                         ),

//                     containsPercentEncoding:
//                         encodedToken.includes(
//                             "%"
//                         ),
//                 }
//             );


//             console.log(
//                 "[PROCTOR DEBUG] Masked protocol URL:",
//                 `skolariq-dev-proctor://launch?token=${maskToken(
//                     encodedToken
//                 )}`
//             );


//             console.log(
//                 "[PROCTOR DEBUG] Protocol URL first 80 chars:",
//                 protocolUrl.slice(
//                     0,
//                     80
//                 )
//             );


//             console.log(
//                 "[PROCTOR DEBUG] Protocol URL last 40 chars:",
//                 protocolUrl.slice(
//                     -40
//                 )
//             );


//             console.log(
//                 "[PROCTOR DEBUG] IMPORTANT URL CHARACTER CHECK:",
//                 {
//                     containsSpace:
//                         protocolUrl.includes(
//                             " "
//                         ),

//                     containsNewline:
//                         protocolUrl.includes(
//                             "\n"
//                         ) ||
//                         protocolUrl.includes(
//                             "\r"
//                         ),

//                     containsTab:
//                         protocolUrl.includes(
//                             "\t"
//                         ),

//                     endsWithWhitespace:
//                         /\s$/.test(
//                             protocolUrl
//                         ),
//                 }
//             );


//             setProctoringLaunchActive(
//                 false
//             );


//             console.log(
//                 `[PROCTOR DEBUG +${getElapsedMs()}ms] Preparing browser external-protocol launch`
//             );


//             return new Promise(
//                 (
//                     resolve,
//                     reject
//                 ) => {

//                     let launchDetected =
//                         false;


//                     let blurDetected =
//                         false;


//                     let pageHideDetected =
//                         false;


//                     let visibilityHiddenDetected =
//                         false;


//                     const markLaunchDetected =
//                         (
//                             source
//                         ) => {

//                             launchDetected =
//                                 true;


//                             console.log(
//                                 `[PROCTOR DEBUG +${getElapsedMs()}ms] Launch signal detected:`,
//                                 source
//                             );


//                             console.log(
//                                 "[PROCTOR DEBUG] Browser state at launch signal:",
//                                 {
//                                     visibilityState:
//                                         document.visibilityState,

//                                     hidden:
//                                         document.hidden,

//                                     hasFocus:
//                                         document.hasFocus(),
//                                 }
//                             );
//                         };


//                     const handleBlur =
//                         () => {

//                             blurDetected =
//                                 true;


//                             markLaunchDetected(
//                                 "window.blur"
//                             );
//                         };


//                     const handlePageHide =
//                         (
//                             event
//                         ) => {

//                             pageHideDetected =
//                                 true;


//                             console.log(
//                                 "[PROCTOR DEBUG] pagehide event:",
//                                 {
//                                     persisted:
//                                         event
//                                             ?.persisted,
//                                 }
//                             );


//                             markLaunchDetected(
//                                 "window.pagehide"
//                             );
//                         };


//                     const handleVisibilityChange =
//                         () => {

//                             console.log(
//                                 `[PROCTOR DEBUG +${getElapsedMs()}ms] visibilitychange event:`,
//                                 {
//                                     visibilityState:
//                                         document.visibilityState,

//                                     hidden:
//                                         document.hidden,

//                                     hasFocus:
//                                         document.hasFocus(),
//                                 }
//                             );


//                             if (
//                                 document.hidden
//                             ) {

//                                 visibilityHiddenDetected =
//                                     true;


//                                 markLaunchDetected(
//                                     "document.visibilitychange -> hidden"
//                                 );
//                             }
//                         };


//                     const cleanup =
//                         () => {

//                             console.log(
//                                 `[PROCTOR DEBUG +${getElapsedMs()}ms] Cleaning launch detection listeners`
//                             );


//                             window.removeEventListener(
//                                 "blur",
//                                 handleBlur
//                             );


//                             window.removeEventListener(
//                                 "pagehide",
//                                 handlePageHide
//                             );


//                             document.removeEventListener(
//                                 "visibilitychange",
//                                 handleVisibilityChange
//                             );
//                         };


//                     window.addEventListener(
//                         "blur",
//                         handleBlur
//                     );


//                     window.addEventListener(
//                         "pagehide",
//                         handlePageHide
//                     );


//                     document.addEventListener(
//                         "visibilitychange",
//                         handleVisibilityChange
//                     );


//                     console.log(
//                         `[PROCTOR DEBUG +${getElapsedMs()}ms] Launch detection listeners attached`
//                     );


//                     console.log(
//                         "[PROCTOR DEBUG] Browser state BEFORE protocol navigation:",
//                         {
//                             visibilityState:
//                                 document.visibilityState,

//                             hidden:
//                                 document.hidden,

//                             hasFocus:
//                                 document.hasFocus(),
//                         }
//                     );


//                     try {

//                         console.log(
//                             `[PROCTOR DEBUG +${getElapsedMs()}ms] About to execute window.location.href = protocolUrl`
//                         );


//                         console.log(
//                             "[PROCTOR DEBUG] protocolUrl type:",
//                             typeof protocolUrl
//                         );


//                         console.log(
//                             "[PROCTOR DEBUG] protocolUrl length:",
//                             protocolUrl.length
//                         );


//                         window.location.href =
//                             protocolUrl;


//                         console.log(
//                             `[PROCTOR DEBUG +${getElapsedMs()}ms] window.location.href assignment DID NOT THROW`
//                         );


//                         setTimeout(
//                             () => {

//                                 console.log(
//                                     `[PROCTOR DEBUG +${getElapsedMs()}ms] Browser state 500ms after protocol assignment:`,
//                                     {
//                                         browserHref:
//                                             window.location.href,

//                                         visibilityState:
//                                             document.visibilityState,

//                                         hidden:
//                                             document.hidden,

//                                         hasFocus:
//                                             document.hasFocus(),

//                                         launchDetected,
//                                     }
//                                 );

//                             },
//                             500
//                         );


//                         setTimeout(
//                             () => {

//                                 console.log(
//                                     `[PROCTOR DEBUG +${getElapsedMs()}ms] Browser state 2000ms after protocol assignment:`,
//                                     {
//                                         browserHref:
//                                             window.location.href,

//                                         visibilityState:
//                                             document.visibilityState,

//                                         hidden:
//                                             document.hidden,

//                                         hasFocus:
//                                             document.hasFocus(),

//                                         launchDetected,
//                                     }
//                                 );

//                             },
//                             2000
//                         );


//                     } catch (
//                     error
//                     ) {

//                         console.error(
//                             `[PROCTOR DEBUG +${getElapsedMs()}ms] window.location.href assignment THREW:`,
//                             error
//                         );


//                         cleanup();


//                         reject(
//                             error
//                         );


//                         return;
//                     }


//                     setTimeout(
//                         () => {

//                             console.log(
//                                 "============================================================"
//                             );

//                             console.log(
//                                 `[PROCTOR DEBUG +${getElapsedMs()}ms] 10-SECOND NATIVE APPLICATION RESPONSE CHECK`
//                             );

//                             console.log(
//                                 "[PROCTOR DEBUG] Launch detection summary:",
//                                 {
//                                     launchDetected,
//                                     blurDetected,
//                                     pageHideDetected,
//                                     visibilityHiddenDetected,
//                                     nativeStartupSignalReceived:
//                                         startupSignalRef.current,

//                                     currentBrowserHref:
//                                         window.location.href,

//                                     visibilityState:
//                                         document.visibilityState,

//                                     hidden:
//                                         document.hidden,

//                                     hasFocus:
//                                         document.hasFocus(),
//                                 }
//                             );

//                             cleanup();

//                             if (
//                                 proctorTerminationHandledRef.current ||
//                                 secureCompletionConfirmedRef.current
//                             ) {
//                                 resolve(false);
//                                 return;
//                             }

//                             if (
//                                 startupErrorRef.current
//                             ) {
//                                 reject(
//                                     new Error(
//                                         startupErrorRef.current
//                                     )
//                                 );
//                                 return;
//                             }

//                             if (
//                                 startupSignalRef.current
//                             ) {

//                                 console.log(
//                                     "[PROCTOR DEBUG] RESULT: Native Skolariq Proctor startup status received."
//                                 );

//                                 proctorApplicationMissingRef.current =
//                                     false;

//                                 if (
//                                     mountedRef.current
//                                 ) {

//                                     setProctorApplicationMissing(
//                                         false
//                                     );

//                                     setProctoringLaunchActive(
//                                         true
//                                     );
//                                 }

//                                 resolve(
//                                     true
//                                 );

//                                 return;
//                             }

//                             const missingApplicationMessage =
//                                 "Skolariq Proctor could not be opened. If the application is not installed on this computer, please download and install Skolariq Proctor before starting the assessment.";

//                             console.error(
//                                 "[PROCTOR DEBUG] RESULT: No native startup status was received within 10 seconds."
//                             );

//                             console.error(
//                                 "[PROCTOR DEBUG] Browser focus/blur is not treated as proof that the native application started."
//                             );

//                             startupErrorRef.current =
//                                 missingApplicationMessage;

//                             proctorApplicationMissingRef.current =
//                                 true;

//                             if (
//                                 mountedRef.current
//                             ) {

//                                 setProctorApplicationMissing(
//                                     true
//                                 );

//                                 setStartupMessages(
//                                     []
//                                 );

//                                 setStartupPhase(
//                                     ""
//                                 );

//                                 setStartupError(
//                                     missingApplicationMessage
//                                 );

//                                 setProctoringLaunchActive(
//                                     false
//                                 );
//                             }

//                             reject(
//                                 new Error(
//                                     missingApplicationMessage
//                                 )
//                             );

//                         },
//                         10000
//                     );
//                 }
//             );
//         };


//     const handleProctoringLaunch =
//         async () => {
//             if (startupAttemptRef.current) return false;
//             startupAttemptRef.current = true;
//             startupSignalRef.current = false;
//             startupErrorRef.current = "";
//             proctorApplicationMissingRef.current = false;
//             setProctorApplicationMissing(false);
//             setStartupMessages([]);
//             setStartupError("");
//             setStartupPhase("Creating your secure assessment session...");
//             setStartupVisible(true);
//             try {

//                 const launched =
//                     await launchProctoringApplication();


//                 if (
//                     launched &&
//                     mountedRef.current
//                 ) {

//                     setProctoringLaunchActive(
//                         true
//                     );
//                 }


//                 return true;

//             } catch (
//             error
//             ) {

//                 console.error(
//                     "Unable to launch proctoring application:",
//                     error
//                 );


//                 if (
//                     mountedRef.current
//                 ) {

//                     setProctoringLaunchActive(
//                         false
//                     );

//                     setProctoringSessionId(
//                         null
//                     );

//                     activeProctorSessionIdRef.current =
//                         null;


//                     cleanupBrowserProctorSocket();
//                 }


//                 const message =
//                     startupErrorRef.current ||
//                     error?.message ||
//                     "Unable to open Skolariq Proctor. Please try again.";

//                 startupErrorRef.current =
//                     message;

//                 if (
//                     mountedRef.current
//                 ) {

//                     setStartupError(
//                         message
//                     );
//                 }

//                 if (
//                     !proctorApplicationMissingRef.current
//                 ) {

//                     await Swal.fire({
//                         icon:
//                             "error",

//                         title:
//                             "Unable to Open Proctoring Application",

//                         text:
//                             message,

//                         confirmButtonText:
//                             "OK",
//                     });
//                 }


//                 return false;
//             }
//         };


//     const extractStartedExamSections =
//         useCallback(
//             (response) => {

//                 const possibleRoots = [
//                     response,
//                     response?.data,
//                     Array.isArray(response?.data)
//                         ? response.data[0]
//                         : null,
//                     response?.exam,
//                     response?.data?.exam,
//                     response?.assessment,
//                     response?.data?.assessment,
//                 ].filter(Boolean);


//                 for (
//                     const root of possibleRoots
//                 ) {

//                     const sections =
//                         root
//                             ?.test_question_bank?.[0]
//                             ?.test_questions;


//                     if (
//                         Array.isArray(sections)
//                     ) {

//                         return sections;
//                     }
//                 }


//                 return null;
//             },
//             []
//         );


//     const performAssessmentStart =
//         useCallback(
//             async () => {

//                 if (
//                     !examDetails
//                 ) {

//                     return false;
//                 }


//                 if (
//                     isMockTest
//                 ) {

//                     const isDemoInstitute =
//                         isTrue(
//                             examDetails?.is_demo_institute
//                         );

//                     const attemptSources =
//                         [
//                             examDetails,
//                             participationStatus,
//                         ];

//                     const rawCanAttempt =
//                         pickFirstDefined(
//                             attemptSources,
//                             [
//                                 "can_attempt",
//                             ]
//                         );

//                     const hasCanAttemptFlag =
//                         rawCanAttempt !==
//                         undefined;

//                     const rawAttemptsRemaining =
//                         pickFirstDefined(
//                             attemptSources,
//                             [
//                                 "attempts_remaining",
//                             ]
//                         );

//                     const hasAttemptsRemaining =
//                         rawAttemptsRemaining !==
//                         undefined &&
//                         rawAttemptsRemaining !==
//                         null &&
//                         rawAttemptsRemaining !==
//                         "";

//                     const attemptsRemaining =
//                         hasAttemptsRemaining
//                             ? Number(
//                                 rawAttemptsRemaining
//                             )
//                             : null;

//                     const attemptBlocked =
//                         !isDemoInstitute &&
//                         (
//                             (
//                                 hasCanAttemptFlag &&
//                                 !isTrue(
//                                     rawCanAttempt
//                                 )
//                             ) ||
//                             (
//                                 hasAttemptsRemaining &&
//                                 Number.isFinite(
//                                     attemptsRemaining
//                                 ) &&
//                                 attemptsRemaining <= 0
//                             )
//                         );


//                     if (
//                         attemptBlocked
//                     ) {

//                         const message =
//                             isCompanyPaper
//                                 ? "You have used all available attempts for this company paper."
//                                 : "You have used all available attempts for this mock test.";


//                         if (
//                             proctorMode
//                         ) {

//                             setExamError(
//                                 message
//                             );

//                         } else {

//                             toast.error(
//                                 message
//                             );
//                         }


//                         return false;
//                     }
//                 }


//                 try {

//                     setExamStartLoading(
//                         true
//                     );


//                     let localUserData =
//                         {};


//                     try {

//                         localUserData =
//                             JSON.parse(
//                                 localStorage.getItem(
//                                     "userData"
//                                 ) ||
//                                 "{}"
//                             );

//                     } catch {

//                         localUserData =
//                             {};
//                     }


//                     const studentId =
//                         Number(
//                             localUserData
//                                 ?.user_id
//                         );


//                     if (
//                         !studentId
//                     ) {

//                         throw new Error(
//                             "Student information is missing. Please restart the secure exam session."
//                         );
//                     }


//                     const payload =
//                     {
//                         student_id:
//                             studentId,

//                         test_id:
//                             id,

//                         start_date:
//                             examDetails
//                                 .start_date,

//                         end_date:
//                             examDetails
//                                 .end_date,

//                         schedule_id,
//                     };


//                     const response =
//                         await startStudentExam(
//                             payload
//                         );


//                     if (
//                         !mountedRef.current
//                     ) {

//                         return false;
//                     }


//                     if (
//                         !response?.success
//                     ) {

//                         throw new Error(
//                             response
//                                 ?.message ||
//                             "Could not record participation."
//                         );
//                     }


//                     const startResponseSections =
//                         extractStartedExamSections(
//                             response
//                         );


//                     if (
//                         !Array.isArray(
//                             startResponseSections
//                         )
//                     ) {

//                         throw new Error(
//                             "The exam was started, but the question paper was not returned by the start-test API."
//                         );
//                     }


//                     setStartedExamSections(
//                         startResponseSections
//                     );


//                     if (
//                         response?.token
//                     ) {

//                         localStorage.setItem(
//                             "access_token",
//                             response.token
//                         );
//                     }


//                     if (
//                         isMockTest
//                     ) {

//                         setSavedAnswers(
//                             null
//                         );

//                         setSavedTimeSpent(
//                             null
//                         );

//                         setParticipationStatus(
//                             null
//                         );

//                         setParticipationVerificationFailed(
//                             false
//                         );

//                         setCompletedExam(
//                             false
//                         );

//                         setTerminatedExam(
//                             false
//                         );

//                         setAdminResumeAvailable(
//                             false
//                         );

//                         setSelfResumeState({
//                             active:
//                                 false,

//                             remainingSeconds:
//                                 null,

//                             testParticipation:
//                                 null,
//                         });

//                         resetResumeElapsedTracking();

//                         setIsExamStarted(
//                             true
//                         );


//                         return true;
//                     }


//                     setExamStartLoading(
//                         false
//                     );

//                     setParticipationChecking(
//                         true
//                     );


//                     const verification =
//                         await getVerifiedParticipationStatus();


//                     console.log(
//                         "Participation verification result:",
//                         verification
//                     );


//                     if (
//                         !mountedRef.current
//                     ) {

//                         return false;
//                     }


//                     if (
//                         verification
//                             .isVerified
//                     ) {

//                         setParticipationStatus(
//                             null
//                         );

//                         setParticipationVerificationFailed(
//                             false
//                         );

//                         captureAdditionalResumeTimeSpent();

//                         setIsExamStarted(
//                             true
//                         );


//                         return true;
//                     }


//                     setIsExamStarted(
//                         false
//                     );

//                     setParticipationStatus(
//                         verification
//                             .raw
//                     );

//                     setParticipationVerificationFailed(
//                         true
//                     );


//                     throw new Error(
//                         "Your participation was not recorded properly. Please reload the page or contact the administrator."
//                     );

//                 } catch (
//                 err
//                 ) {

//                     console.error(
//                         "Assessment start failed:",
//                         err
//                     );


//                     if (
//                         mountedRef.current
//                     ) {

//                         if (
//                             proctorMode
//                         ) {

//                             setExamError(
//                                 err
//                                     ?.message ||
//                                 "Unable to start the secure assessment."
//                             );

//                         } else {

//                             toast.error(
//                                 err
//                                     ?.message ||
//                                 "Unable to start the exam."
//                             );
//                         }
//                     }


//                     return false;

//                 } finally {

//                     if (
//                         mountedRef.current
//                     ) {

//                         setExamStartLoading(
//                             false
//                         );

//                         setParticipationChecking(
//                             false
//                         );
//                     }
//                 }
//             },
//             [
//                 examDetails,
//                 id,
//                 schedule_id,
//                 isMockTest,
//                 isCompanyPaper,
//                 participationStatus,
//                 getVerifiedParticipationStatus,
//                 captureAdditionalResumeTimeSpent,
//                 resetResumeElapsedTracking,
//                 proctorMode,
//                 extractStartedExamSections,
//                 isTrue,
//             ]
//         );


//     const handleSelfResumeStart =
//         async () => {

//             if (
//                 !isSupportedBrowser
//             ) {

//                 toast.error(
//                     `You are using ${browserName}. Please switch to Google Chrome or Microsoft Edge to resume the exam.`
//                 );

//                 return;
//             }


//             if (
//                 Number(
//                     selfResumeState
//                         .remainingSeconds ||
//                     0
//                 ) <= 0
//             ) {

//                 setSelfResumeState(
//                     (
//                         prev
//                     ) => ({
//                         ...prev,

//                         active:
//                             false,

//                         remainingSeconds:
//                             0,
//                     })
//                 );


//                 setTerminatedExam(
//                     true
//                 );


//                 return;
//             }


//             if (
//                 proctorMode
//             ) {

//                 await performAssessmentStart();

//                 return;
//             }


//             try {

//                 setExamStartLoading(
//                     true
//                 );


//                 const permissionGranted =
//                     await requestCameraAndMicPermission();


//                 if (
//                     !permissionGranted
//                 ) {

//                     return;
//                 }


//                 if (
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 if (
//                     isProctoringExam
//                 ) {

//                     await handleProctoringLaunch();

//                     return;
//                 }


//                 await performAssessmentStart();

//             } catch (
//             err
//             ) {

//                 if (
//                     !mountedRef.current
//                 ) {

//                     return;
//                 }


//                 toast.error(
//                     getMediaPermissionMessage(
//                         err
//                     )
//                 );

//             } finally {

//                 if (
//                     mountedRef.current
//                 ) {

//                     setExamStartLoading(
//                         false
//                     );
//                 }
//             }
//         };


//     const handleExamStart =
//         async () => {

//             if (
//                 !isSupportedBrowser
//             ) {

//                 toast.error(
//                     `You are using ${browserName}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
//                 );

//                 return;
//             }


//             if (
//                 proctorMode
//             ) {

//                 await performAssessmentStart();

//                 return;
//             }


//             try {

//                 const permissionGranted =
//                     await requestCameraAndMicPermission();


//                 if (
//                     !permissionGranted
//                 ) {

//                     return;
//                 }


//                 if (
//                     isProctoringExam
//                 ) {

//                     await handleProctoringLaunch();

//                     return;
//                 }


//                 await performAssessmentStart();

//             } catch (
//             err
//             ) {

//                 toast.error(
//                     getMediaPermissionMessage(
//                         err
//                     )
//                 );
//             }
//         };


//     useEffect(() => {

//         if (
//             !proctorMode
//         ) {

//             return;
//         }


//         if (
//             loading ||
//             !examDetails ||
//             isExamStarted ||
//             completedExam ||
//             terminatedExam ||
//             participationVerificationFailed
//         ) {

//             return;
//         }


//         if (
//             proctorAutoStartAttemptedRef.current
//         ) {

//             return;
//         }


//         if (
//             !isProctoringExam
//         ) {

//             proctorAutoStartAttemptedRef.current =
//                 true;

//             setExamError(
//                 "This assessment is not configured for secure proctoring."
//             );

//             return;
//         }


//         if (
//             !isSupportedBrowser
//         ) {

//             proctorAutoStartAttemptedRef.current =
//                 true;

//             setExamError(
//                 "The secure assessment requires Microsoft Edge or Google Chrome."
//             );

//             return;
//         }


//         if (
//             !proctorSocketReady ||
//             !proctorTrackingReady
//         ) {

//             return;
//         }


//         if (
//             isMockTest
//         ) {

//             proctorAutoStartAttemptedRef.current =
//                 true;

//             performAssessmentStart();

//             return;
//         }


//         if (
//             selfResumeState.active
//         ) {

//             const remainingSeconds =
//                 Number(
//                     selfResumeState
//                         .remainingSeconds ||
//                     0
//                 );


//             if (
//                 remainingSeconds <=
//                 0
//             ) {

//                 return;
//             }


//             proctorAutoStartAttemptedRef.current =
//                 true;

//             performAssessmentStart();

//             return;
//         }


//         if (
//             serverOffsetMs ===
//             null
//         ) {

//             return;
//         }


//         if (
//             !selecetdSlotDetails
//         ) {

//             proctorAutoStartAttemptedRef.current =
//                 true;

//             setExamError(
//                 "No valid exam slot was found for this secure assessment."
//             );

//             return;
//         }


//         if (
//             slotStatus ===
//             "expired"
//         ) {

//             proctorAutoStartAttemptedRef.current =
//                 true;

//             setExamError(
//                 "Your selected exam slot has already expired."
//             );

//             return;
//         }


//         if (
//             slotStatus ===
//             "upcoming"
//         ) {

//             proctorAutoStartAttemptedRef.current =
//                 true;

//             setExamError(
//                 "Your selected exam slot has not started yet."
//             );

//             return;
//         }


//         if (
//             slotStatus !==
//             "ongoing"
//         ) {

//             return;
//         }


//         proctorAutoStartAttemptedRef.current =
//             true;


//         performAssessmentStart();

//     }, [
//         proctorMode,
//         loading,
//         examDetails,
//         isExamStarted,
//         completedExam,
//         terminatedExam,
//         participationVerificationFailed,
//         isProctoringExam,
//         isSupportedBrowser,
//         proctorSocketReady,
//         proctorTrackingReady,
//         isMockTest,
//         selfResumeState.active,
//         selfResumeState
//             .remainingSeconds,
//         serverOffsetMs,
//         selecetdSlotDetails,
//         slotStatus,
//         performAssessmentStart,
//         captureAdditionalResumeTimeSpent,
//     ]);


//     const renderProctorProcessMonitorMessage =
//         () => {

//             if (
//                 !proctorProcessMonitorMessage
//             ) {

//                 return null;
//             }


//             return (
//                 <div className="fixed top-5 right-5 z-[10050] w-[calc(100%-2rem)] max-w-md pointer-events-none">
//                     <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-2xl">
//                         <div className="flex items-start gap-3 px-4 py-4 md:px-5">
//                             <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg font-extrabold text-amber-700">
//                                 !
//                             </div>

//                             <div className="min-w-0 flex-1">
//                                 <div className="flex items-center gap-2">
//                                     <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-700">
//                                         Proctoring Notice
//                                     </span>
//                                 </div>

//                                 <p className="mt-2 break-words text-sm font-semibold leading-6 text-slate-800 md:text-[15px]">
//                                     {proctorProcessMonitorMessage}
//                                 </p>
//                             </div>
//                         </div>

//                         <div className="h-1 w-full overflow-hidden bg-amber-50">
//                             <div
//                                 key={proctorProcessMonitorMessage}
//                                 className="h-full w-full origin-left bg-amber-400"
//                                 style={{
//                                     animation:
//                                         "proctorProcessMonitorCountdown 4.5s linear forwards",
//                                 }}
//                             />
//                         </div>
//                     </div>

//                     <style>
//                         {`
//                             @keyframes proctorProcessMonitorCountdown {
//                                 from {
//                                     transform: scaleX(1);
//                                 }
//                                 to {
//                                     transform: scaleX(0);
//                                 }
//                             }
//                         `}
//                     </style>
//                 </div>
//             );
//         };


//     if (secureCompletionPhase === "closed" || (secureCompletionPhase === "closing" && !proctorMode)) {
//         const closed = secureCompletionPhase === "closed";
//         return (
//             <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50 px-4 py-10">
//                 <div role="status" aria-live="polite" className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl md:p-10">
//                     <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl font-bold text-emerald-700">{closed ? "✓" : <Spinner />}</div>
//                     <h1 className="mt-6 text-2xl font-extrabold text-slate-900">{closed ? "Your exam is complete" : "Exam submitted successfully"}</h1>
//                     <p className="mt-3 text-sm leading-6 text-slate-600">{closed ? "The secure session has closed. Skolariq Proctor will open your assessments center in your normal browser." : "Skolariq Proctor is finalizing evidence and releasing the secure assessment environment. Please keep the application open."}</p>
//                     {closed && !proctorMode && <div className="mt-6"><Button label="Go to assessments" onClick={() => navigate("/student/assessments-center/?exam-completed=true", { replace: true })} /></div>}
//                 </div>
//             </div>
//         );
//     }

//     if (
//         loading
//     ) {

//         return (
//             <div className="flex min-h-screen w-full justify-center items-center bg-gray-50">
//                 <Spinner />
//             </div>
//         );
//     }


//     if (
//         examError
//     ) {

//         return (
//             <ErrorComponent
//                 message={
//                     examError
//                 }
//             />
//         );
//     }


//     if (
//         proctorProcessTerminated
//     ) {

//         return (
//             <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-amber-50 px-4 py-10">

//                 <div className="w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-red-200 overflow-hidden">

//                     <div className="px-8 md:px-10 pt-10 pb-8 text-center">

//                         <div className="mx-auto h-20 w-20 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">

//                             <div className="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center text-white text-xl font-bold">
//                                 !
//                             </div>

//                         </div>


//                         <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm font-semibold">

//                             Secure proctoring session closed

//                         </div>


//                         <h1 className="mt-5 text-2xl md:text-4xl font-extrabold text-slate-900">

//                             Your secure exam session is closed

//                         </h1>


//                         <p className="mt-4 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">

//                             The Skolariq Proctor kiosk session has been closed.
//                             This page received the closure event from the secure
//                             proctoring session in real time.

//                         </p>

//                     </div>


//                     <div className="mx-6 md:mx-10 mb-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-5">

//                         <div className="flex items-start gap-4">

//                             <div className="h-10 w-10 shrink-0 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold">

//                                 !

//                             </div>


//                             <div className="text-left">

//                                 <p className="font-semibold text-slate-800">

//                                     Please go back to continue again

//                                 </p>


//                                 <p className="mt-1 text-sm text-slate-600 leading-relaxed">

//                                     Go back to the Assessments page and start or
//                                     resume the secure exam again. Do not continue
//                                     from this old launcher page because its proctor
//                                     session is no longer active.

//                                 </p>

//                             </div>

//                         </div>

//                     </div>


//                     <div className="border-t border-slate-100 bg-slate-50 px-8 md:px-10 py-6 flex justify-center">

//                         <Button
//                             label="Go Back"
//                             onClick={() =>
//                                 navigate(
//                                     "/student/assessments-center"
//                                 )
//                             }
//                             className="px-12 py-3 text-base font-semibold"
//                         />

//                     </div>

//                 </div>

//             </div>
//         );
//     }


//     if (
//         !isSupportedBrowser
//     ) {

//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-4 items-center">

//                     <span className="text-xl md:text-2xl font-extrabold text-red-700 mb-2 text-center">

//                         Unsupported browser detected

//                     </span>


//                     <p className="text-sm md:text-base text-gray-700 text-center">

//                         You are currently using{" "}

//                         <span className="font-semibold">
//                             {
//                                 browserName
//                             }
//                         </span>

//                         . This exam can only be taken using{" "}

//                         <span className="font-semibold">
//                             Google Chrome
//                         </span>

//                         {" "}or{" "}

//                         <span className="font-semibold">
//                             Microsoft Edge
//                         </span>

//                         . Please switch your browser and try again.

//                     </p>


//                     {!proctorMode && (

//                         <Button
//                             label="Go Back"
//                             onClick={() =>
//                                 navigate(
//                                     -1
//                                 )
//                             }
//                             className="px-10 py-3 text-base font-semibold"
//                         />

//                     )}

//                 </div>

//             </div>
//         );
//     }


//     if (
//         !isMockTest &&
//         completedExam
//     ) {

//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center text-center border border-emerald-100">

//                     <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center text-3xl">

//                         ✓

//                     </div>


//                     <span className="text-2xl md:text-3xl font-extrabold text-emerald-700">

//                         You have completed this test.

//                     </span>


//                     <p className="text-sm md:text-base text-gray-700">

//                         Please wait for your results to be published.

//                     </p>


//                     <p className="text-sm text-gray-500">

//                         If you believe this is a mistake, please contact your administrator.

//                     </p>


//                     {!proctorMode && (

//                         <Button
//                             label="Go Back"
//                             onClick={() =>
//                                 navigate(
//                                     "/student/assessments-center"
//                                 )
//                             }
//                             className="px-12 py-3 text-base font-semibold"
//                         />

//                     )}

//                 </div>

//             </div>
//         );
//     }


//     if (
//         !isMockTest &&
//         terminatedExam
//     ) {

//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center text-center border border-red-100">

//                     <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center text-3xl">

//                         !

//                     </div>


//                     <span className="text-2xl md:text-3xl font-extrabold text-red-700">

//                         Your exam has been terminated.

//                     </span>


//                     <p className="text-sm md:text-base text-gray-700">

//                         Your resume window has expired, so this exam can no longer be resumed automatically.

//                     </p>


//                     <p className="text-sm text-gray-500">

//                         Please contact your administrator if you think this is a mistake.

//                     </p>


//                     {!proctorMode && (

//                         <Button
//                             label="Go Back"
//                             onClick={() =>
//                                 navigate(
//                                     "/student/assessments-center"
//                                 )
//                             }
//                             className="px-12 py-3 text-base font-semibold"
//                         />

//                     )}

//                 </div>

//             </div>
//         );
//     }


//     if (
//         proctorMode &&
//         !isExamStarted
//     ) {

//         return (
//             <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">

//                 {/* {renderProctorProcessMonitorMessage()} */}

//                 <div className="w-full max-w-xl rounded-[32px] bg-white shadow-2xl border border-indigo-100 p-8 md:p-10 text-center">

//                     <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">

//                         <Spinner />

//                     </div>


//                     <h1 className="mt-6 text-2xl md:text-3xl font-extrabold text-slate-900">

//                         Preparing Secure Exam

//                     </h1>


//                     <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed">

//                         {
//                             !proctorSocketReady
//                                 ? "Your secure proctoring connection and assessment details are being verified."
//                                 : !proctorTrackingReady
//                                     ? "The secure connection is ready. Starting violation tracking in the native proctor application."
//                                     : "Your student details, exam configuration, selected slot and participation status are being verified."
//                         }

//                     </p>


//                     <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-100 px-5 py-4 text-left">

//                         <p className="text-sm font-semibold text-emerald-900">

//                             {
//                                 !proctorSocketReady
//                                     ? "Connecting to Skolariq Proctor"
//                                     : !proctorTrackingReady
//                                         ? "Starting secure proctor tracking"
//                                         : "Skolariq Proctor is connected"
//                             }

//                         </p>


//                         <p className="mt-1 text-xs md:text-sm text-emerald-700">

//                             {
//                                 !proctorSocketReady
//                                     ? "Please wait while the secure real-time proctoring connection is established."
//                                     : !proctorTrackingReady
//                                         ? "The kiosk has joined the secure session. Starting native violation tracking now."
//                                         : "The secure real-time proctoring connection and native violation tracking are ready. The assessment will open automatically after the remaining checks are completed."
//                             }

//                         </p>

//                     </div>


//                     {(
//                         proctorSocketConnecting ||
//                         proctorTrackingStarting ||
//                         examStartLoading ||
//                         participationChecking
//                     ) && (

//                             <p className="mt-5 text-xs text-slate-400">

//                                 {
//                                     proctorSocketConnecting
//                                         ? "Establishing secure real-time proctoring connection..."
//                                         : proctorTrackingStarting
//                                             ? "Starting native violation tracking..."
//                                             : "Recording and verifying your exam participation..."
//                                 }

//                             </p>

//                         )}

//                 </div>

//             </div>
//         );
//     }


//     if (isProctoringExam && !proctorMode && !isExamStarted && (startupVisible || proctoringLaunchActive)) {
//         return (
//             <ProctorStartupPanel
//                 messages={startupMessages}
//                 phase={startupPhase || "Waiting for the native application to report its status..."}
//                 error={startupError}
//                 notices={proctorProcessMonitorMessage}
//                 applicationMissing={proctorApplicationMissing}
//                 examName={examDetails?.test_name || examDetails?.name || `Exam ${id}`}
//                 onBack={() => navigate("/student/assessments-center")}
//             />
//         );
//     }

//     if (
//         !isMockTest &&
//         selfResumeState.active &&
//         !isExamStarted &&
//         !proctorMode
//     ) {

//         const remainingSeconds =
//             Math.max(
//                 0,
//                 Number(
//                     selfResumeState
//                         .remainingSeconds ||
//                     0
//                 )
//             );


//         const percentage =
//             Math.max(
//                 0,

//                 Math.min(
//                     100,

//                     (
//                         remainingSeconds /
//                         600
//                     ) *
//                     100
//                 )
//             );


//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10">

//                 <div className="max-w-2xl w-full bg-white shadow-2xl rounded-[32px] p-8 md:p-10 flex flex-col gap-7 items-center text-center border border-indigo-100">

//                     <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-sm font-semibold">

//                         Resume window active

//                     </div>


//                     <div>

//                         <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">

//                             Resume your interrupted exam

//                         </h1>


//                         <p className="mt-3 text-sm md:text-base text-gray-600 max-w-xl">

//                             Your previous answers and progress have been loaded. Please resume before the timer expires.

//                         </p>

//                     </div>


//                     <div className="w-full max-w-sm rounded-3xl bg-[#0F172A] text-white px-6 py-7 shadow-xl">

//                         <p className="text-xs uppercase tracking-[0.25em] text-blue-200 font-semibold">

//                             Time left to resume

//                         </p>


//                         <div className="mt-3 text-5xl md:text-6xl font-black font-mono tracking-tight">

//                             {
//                                 formatResumeCountdown(
//                                     remainingSeconds
//                                 )
//                             }

//                         </div>


//                         <div className="mt-5 h-3 rounded-full bg-white/15 overflow-hidden">

//                             <div
//                                 className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
//                                 style={{
//                                     width:
//                                         `${percentage}%`,
//                                 }}
//                             />

//                         </div>

//                     </div>


//                     {
//                         savedTimeSpent
//                             ?.minutes !=
//                         null && (

//                             <p className="text-sm text-gray-500">

//                                 Time already spent in exam:{" "}

//                                 <span className="font-semibold text-gray-700">

//                                     ~

//                                     {
//                                         Math.round(
//                                             savedTimeSpent
//                                                 .minutes
//                                         )
//                                     }{" "}

//                                     min

//                                 </span>

//                             </p>

//                         )
//                     }


//                     <div className="w-full rounded-2xl bg-blue-50 border border-blue-100 p-4 text-left text-sm text-blue-900">

//                         <p className="font-semibold">

//                             Before resuming

//                         </p>


//                         <p className="mt-1">

//                             {
//                                 isProctoringExam
//                                     ? "The Skolariq Proctor application will handle your camera and microphone. Your browser will not access the camera."
//                                     : "Camera and microphone permission is required. The exam will open only after access is granted successfully."
//                             }

//                         </p>

//                     </div>


//                     <div className="flex flex-wrap justify-center gap-3">

//                         <Button
//                             label={
//                                 isProctoringExam
//                                     ? "Resume Secure Exam"
//                                     : "Resume Exam"
//                             }
//                             onClick={
//                                 handleSelfResumeStart
//                             }
//                             isLoading={
//                                 examStartLoading
//                             }
//                             disabled={
//                                 examStartLoading ||
//                                 remainingSeconds <=
//                                 0
//                             }
//                             className="px-12 py-3 text-base font-semibold"
//                         />


//                         <Button
//                             label="Go Back"
//                             onClick={() =>
//                                 navigate(
//                                     "/student/assessments-center"
//                                 )
//                             }
//                             variant="secondary"
//                         />

//                     </div>

//                 </div>

//             </div>
//         );
//     }


//     if (
//         participationVerificationFailed
//     ) {

//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center">

//                     <span className="text-2xl md:text-3xl font-extrabold text-red-700 mb-2 text-center">

//                         Your participation is not recorded properly

//                     </span>


//                     <p className="text-sm md:text-base text-gray-700 text-center">

//                         Please reload the page or contact the administrator.

//                     </p>


//                     {!proctorMode && (

//                         <div className="flex flex-wrap justify-center gap-3">

//                             <Button
//                                 label="Reload Page"
//                                 onClick={() =>
//                                     window.location.reload()
//                                 }
//                                 className="px-10 py-3 text-base font-semibold"
//                             />


//                             <Button
//                                 label="Go Back"
//                                 onClick={() =>
//                                     navigate(
//                                         "/student/assessments-center"
//                                     )
//                                 }
//                                 variant="secondary"
//                             />

//                         </div>

//                     )}

//                 </div>

//             </div>
//         );
//     }


//     if (
//         !isMockTest &&
//         participationStatus
//             ?.participated &&
//         !adminResumeAvailable &&
//         !isExamStarted &&
//         !participationChecking &&
//         !proctorMode
//     ) {

//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-8 items-center">

//                     <span className="text-2xl md:text-3xl font-extrabold text-green-700 mb-2 text-center">

//                         You have already participated in this exam.

//                     </span>


//                     <p className="text-sm md:text-base text-gray-700 mb-4 text-center">

//                         If you believe this is a mistake, please contact the administrator.

//                     </p>


//                     <Button
//                         label="Go Back"
//                         onClick={() =>
//                             navigate(
//                                 "/student/assessments-center"
//                             )
//                         }
//                         className="px-12 py-3 text-base font-semibold"
//                     />

//                 </div>

//             </div>
//         );
//     }


//     if (
//         isExamStarted
//     ) {

//         return (
//             <>
//                 {/* {renderProctorProcessMonitorMessage()} */}

//                 <ExamScreen
//                     sections={
//                         Array.isArray(
//                             startedExamSections
//                         )
//                             ? startedExamSections
//                             : []
//                     }

//                     testId={
//                         id
//                     }

//                     schedule_id={
//                         schedule_id
//                     }

//                     startDate={
//                         examDetails
//                             .start_date
//                     }

//                     endDate={
//                         examDetails
//                             .end_date
//                     }

//                     slotStartTime={
//                         isMockTest
//                             ? null
//                             : selecetdSlotDetails
//                                 ?.slot_start_time
//                     }

//                     slotEndTime={
//                         isMockTest
//                             ? null
//                             : selecetdSlotDetails
//                                 ?.slot_end_time
//                     }

//                     studentAnswers={
//                         isMockTest
//                             ? null
//                             : savedAnswers
//                     }

//                     savedTimeSpent={
//                         isMockTest
//                             ? null
//                             : savedTimeSpent
//                     }

//                     additionalResumeTimeSpentSeconds={
//                         isMockTest
//                             ? 0
//                             : additionalResumeTimeSpentSeconds
//                     }

//                     is_proctored={
//                         isProctoringExam
//                     }

//                     proctor_session_id={
//                         isProctoringExam
//                             ? proctoringSessionId
//                             : "NULL"
//                     }

//                     onProctorExamCompleted={
//                         handleProctorExamCompleted
//                     }
//                 />
//             </>
//         );
//     }


//     const sectionsArray =
//         Array.isArray(
//             examDetails
//                 ?.test_question_bank?.[0]
//                 ?.test_questions
//         )
//             ? examDetails
//                 .test_question_bank[0]
//                 .test_questions
//             : [];


//     const totalQuestions =
//         sectionsArray.reduce(
//             (
//                 acc,
//                 section
//             ) => {

//                 let count = 0;


//                 if (
//                     section?.section_type ===
//                     "non-coding"
//                 ) {

//                     count =
//                         section?.questions?.reduce(
//                             (
//                                 innerCount,
//                                 question
//                             ) => {

//                                 if (
//                                     question?.type ===
//                                     "grouped" &&
//                                     Array.isArray(
//                                         question?.sub_questions
//                                     )
//                                 ) {

//                                     return (
//                                         innerCount +
//                                         question
//                                             .sub_questions
//                                             .length
//                                     );
//                                 }


//                                 return (
//                                     innerCount +
//                                     1
//                                 );
//                             },
//                             0
//                         ) ??
//                         section?.question_no ??
//                         0;

//                 } else {

//                     count =
//                         section?.questions?.length ??
//                         section?.question_no ??
//                         0;
//                 }


//                 return (
//                     acc +
//                     (
//                         typeof count ===
//                             "number"
//                             ? count
//                             : 0
//                     )
//                 );
//             },
//             0
//         );


//     const examDuration =
//         examDetails?.duration ??
//         examDetails?.duration_minutes ??
//         examDetails?.test_duration ??
//         null;


//     const examTotalMarks =
//         examDetails?.total_marks ??
//         examDetails?.marks ??
//         null;


//     const assessmentInstructions =
//         examDetails?.assessment_information ??
//         examDetails?.assessmentInformation ??
//         examDetails?.instructions ??
//         examDetails?.instruction ??
//         null;


//     /*
//      * Wording helpers. Logic is shared between mock tests and company
//      * papers; only the visible text differs.
//      */
//     const testKindTitle =
//         isCompanyPaper
//             ? "Company Paper"
//             : "Mock Test";


//     const testKindLower =
//         isCompanyPaper
//             ? "company paper"
//             : "mock test";


//     const testKindPluralCapital =
//         isCompanyPaper
//             ? "Company papers"
//             : "Mock tests";


//     /*
//      * Attempt information is read from the exam object first and then
//      * from the participation-status response, so it works no matter
//      * which of the two APIs the backend attaches it to.
//      */
//     const attemptInfoSources =
//         [
//             examDetails,
//             participationStatus,
//         ];


//     /*
//      * Attempt cards are now always shown for mock tests and company
//      * papers. Values that the API did not return are displayed as "—"
//      * instead of hiding the whole section.
//      */
//     const hasMockAttemptMetadata =
//         isMockTest;


//     const mockAttemptLimitRaw =
//         pickFirstDefined(
//             attemptInfoSources,
//             [
//                 "attempt_limit_per_test",
//                 "attempt_limit",
//                 "max_attempts",
//                 "total_attempts_allowed",
//             ]
//         ) ??
//         null;


//     const mockAttemptsUsedRaw =
//         pickFirstDefined(
//             attemptInfoSources,
//             [
//                 "attempts_used",
//                 "attempts_done",
//                 "attempts_taken",
//                 "attempt_count",
//                 "attempts_count",
//             ]
//         ) ??
//         examDetails?.mock_attempt_counts?.total_count ??
//         examDetails?.company_paper_attempt_counts?.total_count ??
//         participationStatus?.mock_attempt_counts?.total_count ??
//         participationStatus?.company_paper_attempt_counts?.total_count ??
//         null;


//     const mockAttemptsUsedKnown =
//         mockAttemptsUsedRaw !== null &&
//         mockAttemptsUsedRaw !== "" &&
//         Number.isFinite(
//             Number(
//                 mockAttemptsUsedRaw
//             )
//         );


//     const mockAttemptsRemainingRaw =
//         pickFirstDefined(
//             attemptInfoSources,
//             [
//                 "attempts_remaining",
//                 "attempts_left",
//             ]
//         ) ??
//         null;


//     const mockCanAttemptRaw =
//         pickFirstDefined(
//             attemptInfoSources,
//             [
//                 "can_attempt",
//             ]
//         );


//     const mockAttemptLimit =
//         mockAttemptLimitRaw !== null &&
//             mockAttemptLimitRaw !== "" &&
//             Number.isFinite(
//                 Number(
//                     mockAttemptLimitRaw
//                 )
//             )
//             ? Math.max(
//                 0,
//                 Number(
//                     mockAttemptLimitRaw
//                 )
//             )
//             : null;


//     const mockAttemptsUsed =
//         Number.isFinite(
//             Number(
//                 mockAttemptsUsedRaw
//             )
//         )
//             ? Math.max(
//                 0,
//                 Number(
//                     mockAttemptsUsedRaw
//                 )
//             )
//             : 0;


//     const mockAttemptsRemaining =
//         mockAttemptsRemainingRaw !== null &&
//             mockAttemptsRemainingRaw !== "" &&
//             Number.isFinite(
//                 Number(
//                     mockAttemptsRemainingRaw
//                 )
//             )
//             ? Math.max(
//                 0,
//                 Number(
//                     mockAttemptsRemainingRaw
//                 )
//             )
//             : mockAttemptLimit !== null
//                 ? Math.max(
//                     0,
//                     mockAttemptLimit -
//                     mockAttemptsUsed
//                 )
//                 : null;


//     const isDemoInstitute =
//         isTrue(
//             examDetails?.is_demo_institute
//         );


//     const mockCanAttempt =
//         !isMockTest
//             ? true
//             : isDemoInstitute
//                 ? true
//                 : mockCanAttemptRaw !== undefined
//                     ? isTrue(
//                         mockCanAttemptRaw
//                     )
//                     : mockAttemptsRemaining !== null
//                         ? mockAttemptsRemaining > 0
//                         : true;


//     const summaryCardCount =
//         2 +
//         (
//             sectionsArray.length > 0
//                 ? 2
//                 : 0
//         ) +
//         (
//             hasMockAttemptMetadata
//                 ? 2
//                 : 0
//         );


//     const summaryGridClass =
//         summaryCardCount >= 6
//             ? "grid-cols-2 lg:grid-cols-3"
//             : summaryCardCount === 4
//                 ? "grid-cols-2 lg:grid-cols-4"
//                 : "grid-cols-2";


//     const attemptsUsedPercent =
//         mockAttemptLimit !== null &&
//             mockAttemptLimit > 0 &&
//             mockAttemptsUsedKnown
//             ? Math.min(
//                 100,
//                 Math.round(
//                     (
//                         mockAttemptsUsed /
//                         mockAttemptLimit
//                     ) *
//                     100
//                 )
//             )
//             : null;


//     const pad =
//         (n) =>
//             String(n).padStart(
//                 2,
//                 "0"
//             );


//     const canStartExam =
//         isMockTest
//             ? (
//                 mockCanAttempt &&
//                 !examStartLoading
//             )
//             : (
//                 !!selecetdSlotDetails &&
//                 slotStatus === "ongoing" &&
//                 !examStartLoading
//             );


//     const renderSlotInfo =
//         () => {

//             if (
//                 isMockTest
//             ) {

//                 const panelClass =
//                     mockCanAttempt
//                         ? "border-emerald-300 bg-emerald-50"
//                         : "border-red-300 bg-red-50";


//                 const badgeClass =
//                     mockCanAttempt
//                         ? "bg-emerald-100 text-emerald-800"
//                         : "bg-red-100 text-red-800";


//                 return (
//                     <div
//                         className={`mt-4 border rounded-2xl p-4 flex flex-col gap-3 text-sm md:text-base ${panelClass}`}
//                     >

//                         <div className="flex flex-wrap items-center justify-between gap-3">

//                             <p className="text-gray-700">

//                                 <span
//                                     className={`font-semibold ${mockCanAttempt
//                                         ? "text-emerald-800"
//                                         : "text-red-800"
//                                         }`}
//                                 >
//                                     {testKindTitle}
//                                 </span>

//                             </p>


//                             <span
//                                 className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass}`}
//                             >

//                                 {
//                                     mockCanAttempt
//                                         ? mockAttemptsUsed > 0
//                                             ? "Ready to retake"
//                                             : "Ready to start"
//                                         : "No attempts left"
//                                 }

//                             </span>

//                         </div>


//                         {
//                             hasMockAttemptMetadata && (

//                                 <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

//                                     <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3">

//                                         <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

//                                             Attempts used

//                                         </p>

//                                         <p className="mt-1 text-lg font-bold text-gray-900">

//                                             {
//                                                 mockAttemptsUsedKnown
//                                                     ? mockAttemptsUsed
//                                                     : "—"
//                                             }

//                                             {
//                                                 mockAttemptLimit !== null &&
//                                                     !isDemoInstitute
//                                                     ? ` / ${mockAttemptLimit}`
//                                                     : ""
//                                             }

//                                         </p>

//                                     </div>


//                                     <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3">

//                                         <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

//                                             Remaining

//                                         </p>

//                                         <p
//                                             className={`mt-1 text-lg font-bold ${mockCanAttempt
//                                                 ? "text-emerald-700"
//                                                 : "text-red-700"
//                                                 }`}
//                                         >

//                                             {
//                                                 isDemoInstitute
//                                                     ? "Unlimited"
//                                                     : mockAttemptsRemaining !== null
//                                                         ? mockAttemptsRemaining
//                                                         : "—"
//                                             }

//                                         </p>

//                                     </div>


//                                     <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3 col-span-2 md:col-span-1">

//                                         <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

//                                             Status

//                                         </p>

//                                         <p
//                                             className={`mt-1 text-sm font-bold ${mockCanAttempt
//                                                 ? "text-emerald-700"
//                                                 : "text-red-700"
//                                                 }`}
//                                         >

//                                             {
//                                                 mockCanAttempt
//                                                     ? "Attempt available"
//                                                     : "Attempt limit reached"
//                                             }

//                                         </p>

//                                     </div>

//                                 </div>

//                             )
//                         }


//                         <p
//                             className={`${mockCanAttempt
//                                 ? "text-emerald-700"
//                                 : "text-red-700"
//                                 } font-medium`}
//                         >

//                             {
//                                 mockCanAttempt
//                                     ? `${testKindPluralCapital} can be taken without slot selection while attempts are available.`
//                                     : `You have used all available attempts for this ${testKindLower}.`
//                             }

//                         </p>


//                         {
//                             isDemoInstitute && (

//                                 <p className="text-xs md:text-sm text-emerald-700">

//                                     Your institute is a demo institute, so attempt limits do not apply and you can retake this {testKindLower} any number of times.

//                                 </p>

//                             )
//                         }

//                     </div>
//                 );
//             }


//             if (
//                 !selecetdSlotDetails
//             ) {

//                 return (
//                     <p className="mt-4 text-sm md:text-base text-red-600">

//                         No slot selected. Please choose a slot to see timing and status.

//                     </p>
//                 );
//             }


//             const startStr =
//                 formatUtcSlotTime(
//                     selecetdSlotDetails
//                         .slot_start_time
//                 );


//             const endStr =
//                 formatUtcSlotTime(
//                     selecetdSlotDetails
//                         .slot_end_time
//                 );


//             const statusMap =
//             {
//                 ongoing: {
//                     label:
//                         "Ongoing",

//                     cls:
//                         "text-green-700 bg-green-50",
//                 },

//                 expired: {
//                     label:
//                         "Expired",

//                     cls:
//                         "text-red-700 bg-red-50",
//                 },

//                 upcoming: {
//                     label:
//                         "Upcoming",

//                     cls:
//                         "text-blue-700 bg-blue-50",
//                 },
//             };


//             const {
//                 label:
//                 statusLabel,

//                 cls:
//                 statusClass,
//             } =
//                 statusMap[
//                 slotStatus
//                 ] ||
//                 statusMap
//                     .upcoming;


//             return (
//                 <div className="mt-4 border border-gray-300 rounded-2xl p-4 bg-gray-50 flex flex-col gap-2 text-sm md:text-base">

//                     <div className="flex items-center justify-between">

//                         <p className="text-gray-700">

//                             <span className="font-semibold">

//                                 Selected slot

//                             </span>{" "}

//                             {
//                                 startStr
//                             }{" "}

//                             –{" "}

//                             {
//                                 endStr
//                             }

//                         </p>


//                         <span
//                             className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}
//                         >

//                             {
//                                 statusLabel
//                             }

//                         </span>

//                     </div>


//                     {
//                         serverTimeError && (

//                             <p className="text-xs text-amber-500">

//                                 {
//                                     serverTimeError
//                                 }

//                             </p>

//                         )
//                     }


//                     {
//                         slotStatus ===
//                         "upcoming" &&

//                         timeLeft
//                             .totalSeconds >
//                         0 && (

//                             <div className="mt-2 inline-flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 border border-blue-100">

//                                 <div className="flex flex-col">

//                                     <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">

//                                         Starts in

//                                     </span>


//                                     {
//                                         timeLeft
//                                             .days >=
//                                             1 ? (

//                                             <span className="text-lg font-bold text-blue-900">

//                                                 {
//                                                     timeLeft
//                                                         .days
//                                                 }{" "}

//                                                 day

//                                                 {
//                                                     timeLeft
//                                                         .days >
//                                                         1
//                                                         ? "s"
//                                                         : ""
//                                                 }{" "}

//                                                 {
//                                                     timeLeft
//                                                         .hours
//                                                 }{" "}

//                                                 hour

//                                                 {
//                                                     timeLeft
//                                                         .hours !==
//                                                         1
//                                                         ? "s"
//                                                         : ""
//                                                 }

//                                             </span>

//                                         ) : (

//                                             <span className="text-2xl font-mono font-extrabold text-blue-900">

//                                                 {
//                                                     pad(
//                                                         timeLeft
//                                                             .hours
//                                                     )
//                                                 }

//                                                 :

//                                                 {
//                                                     pad(
//                                                         timeLeft
//                                                             .minutes
//                                                     )
//                                                 }

//                                                 :

//                                                 {
//                                                     pad(
//                                                         timeLeft
//                                                             .seconds
//                                                     )
//                                                 }

//                                             </span>

//                                         )
//                                     }

//                                 </div>

//                             </div>

//                         )
//                     }


//                     {
//                         slotStatus ===
//                         "ongoing" && (

//                             <div className="mt-2 inline-flex flex-col gap-2 rounded-xl bg-emerald-50 px-4 py-3 border border-emerald-100">

//                                 <p className="text-sm md:text-base text-emerald-800 font-medium">

//                                     Your slot is currently active. You can start the exam now.

//                                 </p>


//                                 {
//                                     isProctoringExam && (

//                                         <p className="text-xs md:text-sm text-emerald-700">

//                                             This exam requires the Skolariq Proctor application.
//                                             Camera and microphone access will be handled by the native application.

//                                         </p>

//                                     )
//                                 }

//                             </div>

//                         )
//                     }


//                     {
//                         slotStatus ===
//                         "expired" && (

//                             <p className="mt-2 text-sm md:text-base text-red-600">

//                                 This slot has expired. Please contact your administrator.

//                             </p>

//                         )
//                     }

//                 </div>
//             );
//         };


//     const renderResumeBanner =
//         () => {

//             if (
//                 isMockTest
//             ) {

//                 return null;
//             }


//             if (
//                 !adminResumeAvailable &&
//                 !getResumeFlag(
//                     participationStatus
//                 )
//             ) {

//                 return null;
//             }


//             return (
//                 <div className="mb-2 flex items-start gap-3 p-4 bg-amber-50 border border-amber-300 rounded-2xl shadow-sm">

//                     <div className="text-amber-500 text-xl mt-0.5 flex-shrink-0">

//                         ⚠️

//                     </div>


//                     <div>

//                         <p className="text-sm font-bold text-amber-800">

//                             You are resuming a previous attempt

//                         </p>


//                         <p className="text-xs text-amber-700 mt-0.5">

//                             Your previous answers and progress have been loaded.
//                             You will continue from where you left off.

//                             {
//                                 savedTimeSpent
//                                     ?.minutes !=
//                                 null && (

//                                     <span className="ml-1 font-semibold">

//                                         Time already spent: ~

//                                         {
//                                             Math.round(
//                                                 savedTimeSpent
//                                                     .minutes
//                                             )
//                                         }{" "}

//                                         min.

//                                     </span>

//                                 )
//                             }

//                         </p>

//                     </div>

//                 </div>
//             );
//         };


//     return (
//         <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

//             {
//                 participationChecking && (

//                     <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center px-4">

//                         <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center gap-5 text-center border border-indigo-100">

//                             <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">

//                                 <Spinner />

//                             </div>


//                             <div>

//                                 <h2 className="text-xl font-bold text-gray-900">

//                                     Checking your participation

//                                 </h2>


//                                 <p className="mt-2 text-sm text-gray-600">

//                                     Please wait while we verify your exam participation before opening the exam screen.

//                                 </p>

//                             </div>

//                         </div>

//                     </div>

//                 )
//             }


//             <ModalComponent
//                 isOpen={
//                     slotsModalOpen
//                 }
//                 onClose={() =>
//                     setSlotsModalOpen(
//                         false
//                     )
//                 }
//             >

//                 <SlotsModal
//                     allSlots={
//                         allSlots
//                     }
//                     closeModal={() => {

//                         setSlotsModalOpen(
//                             false
//                         );

//                         fetchExamDetails();
//                     }}
//                 />

//             </ModalComponent>


//             <div className="max-w-4xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6">

//                 <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800">

//                     {
//                         examDetails
//                             ?.test_name ||
//                         examDetails
//                             ?.name ||
//                         "Exam overview"
//                     }


//                     {
//                         isMockTest && (

//                             <span
//                                 className={`ml-2 px-3 py-1 text-xs md:text-sm rounded-full font-semibold ${isCompanyPaper
//                                     ? "bg-teal-100 text-teal-800"
//                                     : "bg-yellow-100 text-yellow-800"
//                                     }`}
//                             >

//                                 {
//                                     isCompanyPaper
//                                         ? "Company paper"
//                                         : "Mock test"
//                                 }

//                             </span>

//                         )
//                     }


//                     {
//                         isProctoringExam && (

//                             <span className="ml-2 px-3 py-1 bg-indigo-100 text-indigo-800 text-xs md:text-sm rounded-full font-semibold">

//                                 Proctored

//                             </span>

//                         )
//                     }

//                 </h1>


//                 {
//                     renderResumeBanner()
//                 }


//                 {
//                     isProctoringExam && (

//                         <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4">

//                             <div className="flex items-start gap-3">

//                                 <div className="h-9 w-9 shrink-0 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">

//                                     ✓

//                                 </div>


//                                 <div>

//                                     <p className="font-semibold text-indigo-900">

//                                         Secure proctoring required

//                                     </p>


//                                     <p className="mt-1 text-sm text-indigo-700">

//                                         When you start this exam, the installed Skolariq Proctor application will be launched.
//                                         The native application will open and control the camera.
//                                         This browser will not request camera access.

//                                     </p>

//                                 </div>

//                             </div>

//                         </div>

//                     )
//                 }


//                 <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">

//                     <div
//                         className={`grid gap-4 ${summaryGridClass}`}
//                     >

//                         {/* Duration */}
//                         <div className="group rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

//                             <div className="flex items-start justify-between gap-3">

//                                 <div>

//                                     <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-blue-600 font-bold">
//                                         Duration
//                                     </p>

//                                     <div className="mt-2 flex items-baseline gap-1">

//                                         <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

//                                             {
//                                                 examDuration !== null &&
//                                                     examDuration !== undefined &&
//                                                     examDuration !== ""
//                                                     ? examDuration
//                                                     : "—"
//                                             }

//                                         </span>

//                                         {
//                                             examDuration !== null &&
//                                             examDuration !== undefined &&
//                                             examDuration !== "" && (

//                                                 <span className="text-sm font-semibold text-slate-500">
//                                                     min
//                                                 </span>

//                                             )
//                                         }

//                                     </div>

//                                 </div>


//                                 <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg shrink-0">
//                                     ⏱
//                                 </div>

//                             </div>

//                         </div>


//                         {/* Total Marks */}
//                         <div className="group rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

//                             <div className="flex items-start justify-between gap-3">

//                                 <div>

//                                     <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-violet-600 font-bold">
//                                         Total Marks
//                                     </p>

//                                     <div className="mt-2">

//                                         <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

//                                             {
//                                                 examTotalMarks !== null &&
//                                                     examTotalMarks !== undefined &&
//                                                     examTotalMarks !== ""
//                                                     ? examTotalMarks
//                                                     : "—"
//                                             }

//                                         </span>

//                                     </div>

//                                 </div>


//                                 <div className="h-10 w-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg shrink-0">
//                                     ★
//                                 </div>

//                             </div>

//                         </div>


//                         {/* Old API compatibility: Sections */}
//                         {
//                             sectionsArray.length > 0 && (

//                                 <div className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

//                                     <div className="flex items-start justify-between gap-3">

//                                         <div>

//                                             <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-slate-500 font-bold">
//                                                 Sections
//                                             </p>

//                                             <p className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
//                                                 {sectionsArray.length}
//                                             </p>

//                                         </div>


//                                         <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
//                                             §
//                                         </div>

//                                     </div>

//                                 </div>

//                             )
//                         }


//                         {/* Old API compatibility: Questions */}
//                         {
//                             sectionsArray.length > 0 && (

//                                 <div className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

//                                     <div className="flex items-start justify-between gap-3">

//                                         <div>

//                                             <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-slate-500 font-bold">
//                                                 Questions
//                                             </p>

//                                             <p className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
//                                                 {totalQuestions}
//                                             </p>

//                                         </div>


//                                         <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
//                                             ?
//                                         </div>

//                                     </div>

//                                 </div>

//                             )
//                         }


//                         {/* Mock / Company Paper Attempts Used */}
//                         {
//                             hasMockAttemptMetadata && (

//                                 <div className="group rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

//                                     <div className="flex items-start justify-between gap-3">

//                                         <div className="min-w-0 flex-1">

//                                             <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-amber-700 font-bold">
//                                                 Attempts Used
//                                             </p>

//                                             <div className="mt-2 flex items-baseline gap-1.5">

//                                                 <span className="text-2xl md:text-3xl font-extrabold text-slate-900">
//                                                     {
//                                                         mockAttemptsUsedKnown
//                                                             ? mockAttemptsUsed
//                                                             : "—"
//                                                     }
//                                                 </span>

//                                                 {
//                                                     mockAttemptLimit !== null &&
//                                                     !isDemoInstitute && (

//                                                         <span className="text-sm font-bold text-slate-400">
//                                                             / {mockAttemptLimit}
//                                                         </span>

//                                                     )
//                                                 }

//                                             </div>


//                                             {
//                                                 attemptsUsedPercent !== null &&
//                                                 !isDemoInstitute && (

//                                                     <div className="mt-3 h-1.5 w-full rounded-full bg-amber-100 overflow-hidden">

//                                                         <div
//                                                             className={`h-full rounded-full transition-all duration-500 ${attemptsUsedPercent >= 100
//                                                                 ? "bg-red-500"
//                                                                 : "bg-amber-500"
//                                                                 }`}
//                                                             style={{
//                                                                 width:
//                                                                     `${attemptsUsedPercent}%`,
//                                                             }}
//                                                         />

//                                                     </div>

//                                                 )
//                                             }


//                                             <p className="mt-2 text-[11px] text-slate-500">

//                                                 {
//                                                     isDemoInstitute
//                                                         ? "No attempt limit for your institute"
//                                                         : mockAttemptsUsedKnown
//                                                             ? mockAttemptsUsed === 1
//                                                                 ? "1 attempt completed"
//                                                                 : `${mockAttemptsUsed} attempts completed`
//                                                             : "Attempt data not available"
//                                                 }

//                                             </p>

//                                         </div>


//                                         <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold shrink-0">
//                                             ↻
//                                         </div>

//                                     </div>

//                                 </div>

//                             )
//                         }


//                         {/* Mock / Company Paper Attempts Remaining */}
//                         {
//                             hasMockAttemptMetadata && (

//                                 <div
//                                     className={`group rounded-2xl border p-4 md:p-5 transition-all duration-200 hover:shadow-md ${mockCanAttempt
//                                         ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white"
//                                         : "border-red-200 bg-gradient-to-br from-red-50 to-white"
//                                         }`}
//                                 >

//                                     <div className="flex items-start justify-between gap-3">

//                                         <div className="min-w-0 flex-1">

//                                             <p
//                                                 className={`text-[11px] md:text-xs uppercase tracking-[0.08em] font-bold ${mockCanAttempt
//                                                     ? "text-emerald-700"
//                                                     : "text-red-700"
//                                                     }`}
//                                             >
//                                                 Attempts Left
//                                             </p>


//                                             <div className="mt-2 flex items-baseline gap-1.5">

//                                                 <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

//                                                     {
//                                                         isDemoInstitute
//                                                             ? "∞"
//                                                             : mockAttemptsRemaining !== null
//                                                                 ? mockAttemptsRemaining
//                                                                 : "—"
//                                                     }

//                                                 </span>


//                                                 {
//                                                     !isDemoInstitute &&
//                                                     mockAttemptLimit !== null && (

//                                                         <span className="text-sm font-bold text-slate-400">
//                                                             of {mockAttemptLimit}
//                                                         </span>

//                                                     )
//                                                 }

//                                             </div>


//                                             <span
//                                                 className={`mt-2 inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${mockCanAttempt
//                                                     ? "bg-emerald-100 text-emerald-700"
//                                                     : "bg-red-100 text-red-700"
//                                                     }`}
//                                             >

//                                                 {
//                                                     mockCanAttempt
//                                                         ? isDemoInstitute
//                                                             ? "Unlimited"
//                                                             : "Available"
//                                                         : "Limit reached"
//                                                 }

//                                             </span>

//                                         </div>


//                                         <div
//                                             className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${mockCanAttempt
//                                                 ? "bg-emerald-100 text-emerald-700"
//                                                 : "bg-red-100 text-red-700"
//                                                 }`}
//                                         >
//                                             {
//                                                 mockCanAttempt
//                                                     ? "✓"
//                                                     : "!"
//                                             }
//                                         </div>

//                                     </div>

//                                 </div>

//                             )
//                         }


//                     </div>

//                 </div>


//                 {
//                     sectionsArray.length >
//                     0 && (

//                         <div className="w-full bg-white shadow-md rounded-2xl p-6">

//                             <h2 className="text-xl font-semibold mb-3 text-gray-800 text-left">

//                                 Sections overview

//                             </h2>


//                             <div className="grid grid-cols-5 font-semibold text-gray-600 border-b pb-2 mb-2 text-xs md:text-sm">

//                                 <span>
//                                     Section name
//                                 </span>

//                                 <span>
//                                     Type
//                                 </span>

//                                 <span>
//                                     Questions
//                                 </span>

//                                 <span>
//                                     Marks
//                                 </span>

//                                 <span>
//                                     Duration (mins)
//                                 </span>

//                             </div>


//                             {
//                                 sectionsArray.map(
//                                     (
//                                         section,
//                                         index
//                                     ) => {

//                                         const questionCount =
//                                             section
//                                                 ?.section_type ===
//                                                 "non-coding"

//                                                 ? section
//                                                     ?.questions
//                                                     ?.reduce(
//                                                         (
//                                                             count,
//                                                             question
//                                                         ) => {

//                                                             if (
//                                                                 question
//                                                                     .type ===
//                                                                 "grouped" &&
//                                                                 question
//                                                                     .sub_questions
//                                                             ) {

//                                                                 return (
//                                                                     count +
//                                                                     question
//                                                                         .sub_questions
//                                                                         .length
//                                                                 );
//                                                             }


//                                                             return (
//                                                                 count +
//                                                                 1
//                                                             );
//                                                         },
//                                                         0
//                                                     ) ??
//                                                 section
//                                                     ?.question_no ??
//                                                 0

//                                                 : section
//                                                     ?.questions
//                                                     ?.length ??
//                                                 section
//                                                     ?.question_no ??
//                                                 0;


//                                         return (
//                                             <div
//                                                 key={
//                                                     index
//                                                 }
//                                                 className={`grid grid-cols-5 py-2 rounded-xl items-center transition-all hover:bg-gray-50 text-xs md:text-sm ${index %
//                                                     2 ===
//                                                     0
//                                                     ? "bg-gray-100/50"
//                                                     : "bg-transparent"
//                                                     }`}
//                                             >

//                                                 <span className="text-gray-800 font-medium">

//                                                     {
//                                                         section
//                                                             .section_name ||
//                                                         "Untitled section"
//                                                     }

//                                                 </span>


//                                                 <span className="text-gray-700">

//                                                     {
//                                                         capitalizeFirstLetter(
//                                                             section
//                                                                 .section_type
//                                                         ) ||
//                                                         "N/A"
//                                                     }

//                                                 </span>


//                                                 <span className="text-gray-700">

//                                                     {
//                                                         questionCount
//                                                     }

//                                                 </span>


//                                                 <span className="text-gray-700">

//                                                     {
//                                                         section
//                                                             .marks ??
//                                                         "-"
//                                                     }

//                                                 </span>


//                                                 <span className="text-gray-700">

//                                                     {
//                                                         section
//                                                             .duration ??
//                                                         "-"
//                                                     }

//                                                 </span>

//                                             </div>
//                                         );
//                                     }
//                                 )
//                             }

//                         </div>

//                     )
//                 }


//                 <div className="mt-3 rounded-2xl text-gray-800 leading-relaxed">

//                     <div className="w-auto shadow-lg border border-gray-200 p-4 rounded-xl mb-4">

//                         <h2 className="text-xl font-semibold mb-2">

//                             Instructions

//                         </h2>


//                         {
//                             assessmentInstructions ? (

//                                 <HtmlRenderer
//                                     html={
//                                         assessmentInstructions
//                                     }
//                                 />

//                             ) : (

//                                 <p className="text-sm md:text-base text-gray-700">

//                                     No instructions available.

//                                 </p>

//                             )
//                         }

//                     </div>


//                     <div className="mt-4 space-y-4 text-sm md:text-base text-gray-700 border border-gray-200 rounded-xl shadow-xl p-5">

//                         <p className="text-lg font-semibold text-gray-800">

//                             Read the instructions carefully before you proceed to take the exam.
//                             The questions are of MCQ type. You will be given options, mark the correct option.
//                             Use the following buttons to navigate within the exam.

//                         </p>


//                         <div className="w-full flex justify-center">

//                             <img
//                                 src={
//                                     examButtonsImage
//                                 }
//                                 alt="Exam action buttons"
//                                 className="w-full max-w-3xl rounded-lg border border-gray-200"
//                             />

//                         </div>


//                         <div className="w-full flex justify-center">

//                             <img
//                                 src={
//                                     examNavigationImage
//                                 }
//                                 alt="Exam navigation panel"
//                                 className="w-full max-w-xs rounded-lg border border-gray-200"
//                             />

//                         </div>


//                         <ul className="list-disc list-inside space-y-1">

//                             <li>

//                                 <span className="font-semibold">

//                                     Mark for Review

//                                 </span>{" "}

//                                 In case you want to review the question later.

//                             </li>


//                             <li>

//                                 <span className="font-semibold">

//                                     Previous

//                                 </span>{" "}

//                                 Navigate to the previous question.

//                             </li>


//                             <li>

//                                 <span className="font-semibold">

//                                     Next

//                                 </span>{" "}

//                                 Navigate to the next question.

//                             </li>


//                             <li>

//                                 <span className="font-semibold">

//                                     Submit Test

//                                 </span>{" "}

//                                 The assessment will be submitted. Use it carefully.

//                             </li>


//                             <li>

//                                 <span className="font-semibold">

//                                     Submit Section

//                                 </span>{" "}

//                                 The section will be submitted and moved to next section.
//                                 You can't go back to the submitted section.
//                                 Use it carefully.

//                             </li>


//                             <li>

//                                 <span className="font-semibold">

//                                     Remaining Time

//                                 </span>{" "}

//                                 The clock reflects the amount of time left in the test.

//                             </li>


//                             <li>

//                                 <span className="font-semibold">

//                                     Report an Error

//                                 </span>{" "}

//                                 Click if you want to see the complete question paper.

//                             </li>

//                         </ul>

//                     </div>

//                 </div>


//                 {
//                     renderSlotInfo()
//                 }


//                 <div className="flex justify-center mt-6 gap-3">

//                     {
//                         !isMockTest &&
//                         !selecetdSlotDetails && (

//                             <Button
//                                 label="Choose Slot"
//                                 onClick={() =>
//                                     setSlotsModalOpen(
//                                         true
//                                     )
//                                 }
//                                 className="px-10 py-3 text-base font-semibold"
//                             />

//                         )
//                     }


//                     <Button
//                         label={
//                             participationChecking
//                                 ? "Checking Participation..."

//                                 : isMockTest

//                                     ? !mockCanAttempt
//                                         ? "No Attempts Left"
//                                         : mockAttemptsUsed > 0
//                                             ? `Retake ${testKindTitle}`
//                                             : `Start ${testKindTitle}`

//                                     : isProctoringExam

//                                         ? (
//                                             adminResumeAvailable ||
//                                             getResumeFlag(
//                                                 participationStatus
//                                             )
//                                         )
//                                             ? "Resume Secure Exam"
//                                             : "Start Secure Exam"

//                                         : (
//                                             adminResumeAvailable ||
//                                             getResumeFlag(
//                                                 participationStatus
//                                             )
//                                         )
//                                             ? "Resume Exam"
//                                             : "Start Exam"
//                         }

//                         onClick={
//                             handleExamStart
//                         }

//                         isLoading={
//                             examStartLoading ||
//                             participationChecking
//                         }

//                         disabled={
//                             !canStartExam ||
//                             participationChecking ||
//                             (
//                                 !isMockTest &&
//                                 slotStatus !==
//                                 "ongoing"
//                             )
//                         }

//                         className="px-10 py-3 text-base font-semibold"
//                     />


//                     <Button
//                         label="Go Back"
//                         onClick={() =>
//                             navigate(
//                                 -1
//                             )
//                         }
//                         variant="secondary"
//                     />

//                 </div>

//             </div>

//         </div>
//     );
// };


// export default AssessmentsNewPage;

import { format } from "date-fns";
import {
    useState,
    useEffect,
    useRef,
    useCallback,
} from "react";
import {
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    getStudentQuestionsPerExam,
    startStudentExam,
    getParticipationStatus,
    getSlotsPerSchedule,
    getStudentSlot,
    getCurrentServerTime,
    getTemporaryTestAnswersByScheduleForStudent,
} from "../../../api/exam/examApi";

import { toast } from "react-toastify";
import Spinner from "../../../components/Spinner";
import ExamScreen from "../assessment-v4/ExamScreenV4.jsx";
import Button from "../../../components/Button";
import HtmlRenderer from "../../../components/HtmlRenderer";
import Swal from "sweetalert2";
import ModalComponent from "../../../components/Modal";
import SlotsModal from "./SlotsModal";
import ErrorComponent from "../../../components/ErrorComponent";
import examButtonsImage from "../../../assets/exam-buttons.png";
import examNavigationImage from "../../../assets/exam-navigation-four.png";
import { capitalizeFirstLetter } from "../../../utils/string.js";

import {
    createProctorSessionToken,
} from "../../../api/proctoring/proctoringApi";

import {
    initializeProctorSocket,
    joinProctorSession,
    onProctorProcessTerminated,
    onProctorProcessMonitorEvent,
    disconnectProctorSocket,
} from "../../../socket/proctorSocket.js";


function ProctorSetupTrialCard({ disabled = false }) {
    const [launchRequested, setLaunchRequested] = useState(false);
    const lastLaunchRef = useRef(0);

    function launchTrial() {
        if (disabled || Date.now() - lastLaunchRef.current < 1500) return;
        lastLaunchRef.current = Date.now();
        try {
            // const trialProtocolUrl = "skolariq-proctor-test://launch";
            const trialProtocolUrl = "skolariq-dev-proctor-test://launch";
            window.location.href = trialProtocolUrl;
            setLaunchRequested(true);
        } catch {
            toast.error("Unable to request the setup trial. Check your Skolariq Proctor installation.");
        }
    }

    return (
        <section aria-label="Assessment setup trial" className="w-full overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm text-left">
            <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                <div className="flex items-start gap-4 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="13" rx="2" />
                            <path d="M8 21h8m-4-4v4m-3-10 2 2 4-4" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Before your assessment</p>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">Check your exam setup</h2>
                        <p className="mt-1 text-sm leading-6 text-slate-600">Test your camera, microphone, sitting position and surroundings with live guidance in Skolariq Proctor.</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                            {["Camera & microphone", "Face & posture", "Surroundings"].map(label => (
                                <span key={label} className="rounded-md bg-slate-100 px-2.5 py-1">{label}</span>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="shrink-0 md:w-48">
                    <button type="button" onClick={launchTrial}
                        disabled={disabled}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50">
                        {launchRequested ? "Open trial again" : "Launch setup trial"}
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>
                    </button>
                    <p className="mt-2 text-center text-xs text-slate-500">Optional practice · No exam attempt</p>
                </div>
            </div>
            <div className="border-t border-indigo-100 bg-indigo-50/60 px-5 py-3 text-xs leading-5 text-slate-600 md:px-6" role="status" aria-live="polite">
                {launchRequested
                    ? "Launch requested. Allow your browser to open Skolariq Proctor if prompted. If nothing opens, check that the updated application is installed. Close the trial with Esc, Q or Exit Trial before starting your exam."
                    : "The trial does not start your exam or save violation evidence. Close the trial before starting your assessment."}
            </div>
        </section>
    );
}


function detectBrowser() {
    if (typeof navigator === "undefined") {
        return {
            name: "Unknown",
            isChromeOrEdge: false,
        };
    }

    if (
        navigator.userAgentData &&
        Array.isArray(
            navigator.userAgentData.brands
        )
    ) {
        const brands =
            navigator.userAgentData.brands.map(
                (b) =>
                    b.brand.toLowerCase()
            );

        const hasGoogleChrome =
            brands.some(
                (b) =>
                    b.includes(
                        "google chrome"
                    ) ||
                    b === "chrome"
            );

        const hasMicrosoftEdge =
            brands.some(
                (b) =>
                    b.includes(
                        "microsoft edge"
                    ) ||
                    b === "edge"
            );

        if (hasMicrosoftEdge) {
            return {
                name: "Edge",
                isChromeOrEdge: true,
            };
        }

        if (hasGoogleChrome) {
            return {
                name: "Chrome",
                isChromeOrEdge: true,
            };
        }

        return {
            name:
                "Chromium-based (non Chrome/Edge)",
            isChromeOrEdge: false,
        };
    }

    const ua =
        navigator.userAgent.toLowerCase();

    if (
        ua.includes("edg/") ||
        ua.includes(" edge/") ||
        ua.includes("microsoft edge")
    ) {
        return {
            name: "Edge",
            isChromeOrEdge: true,
        };
    }

    if (
        ua.includes("chrome") &&
        ua.includes("safari") &&
        !ua.includes("edg/") &&
        !ua.includes(" edge/") &&
        !ua.includes("opr/") &&
        !ua.includes("opera")
    ) {
        return {
            name: "Chrome",
            isChromeOrEdge: true,
        };
    }

    if (ua.includes("firefox")) {
        return {
            name: "Firefox",
            isChromeOrEdge: false,
        };
    }

    if (
        ua.includes("safari") &&
        !ua.includes("chrome")
    ) {
        return {
            name: "Safari",
            isChromeOrEdge: false,
        };
    }

    if (
        ua.includes("opr/") ||
        ua.includes("opera")
    ) {
        return {
            name: "Opera",
            isChromeOrEdge: false,
        };
    }

    if (
        ua.includes("trident") ||
        ua.includes("msie")
    ) {
        return {
            name: "Internet Explorer",
            isChromeOrEdge: false,
        };
    }

    return {
        name: "Unknown",
        isChromeOrEdge: false,
    };
}


/*
 * Returns the first usable (not undefined / null / "") value found for
 * any of the given keys, looking through each source object in order.
 */
function pickFirstDefined(sources, keys) {
    for (const source of sources) {
        if (!source || typeof source !== "object") continue;

        for (const key of keys) {
            const value = source[key];

            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                return value;
            }
        }
    }

    return undefined;
}


/*
 * True when any of the given keys exists (even with a null value)
 * on any of the source objects.
 */
function hasAnyKey(sources, keys) {
    return sources.some(
        (source) =>
            source &&
            typeof source === "object" &&
            keys.some(
                (key) =>
                    source[key] !== undefined
            )
    );
}


const PROCTOR_STARTUP_STEPS = [
    { label: "Application verification", start: "Checking required application files...", done: "Required application files are ready." },
    { label: "Previous session check", start: "Checking for an earlier Skolariq Proctor session...", done: "Previous session check completed." },
    { label: "Application safety checks", start: "Checking for applications that may interfere with the assessment...", done: "Application safety checks completed." },
    { label: "Camera and microphone", start: "Checking your camera and microphone...", done: "Camera and microphone are ready." },
    { label: "Secure connection", start: "Connecting to the secure assessment session...", done: "Secure assessment connection established." },
    { label: "Secure assessment environment", start: "Opening the secure assessment environment...", done: "Secure assessment environment is ready." },
];

function ProctorStartupPanel({ messages, phase, error, notices, onBack, examName, applicationMissing = false }) {
    const completed = PROCTOR_STARTUP_STEPS.filter(step => messages.includes(step.done)).length;
    const ready = messages.includes(PROCTOR_STARTUP_STEPS[5].done);
    const latest = messages[messages.length - 1];
    const [longWait, setLongWait] = useState(false);

    useEffect(() => {
        if (ready || error || applicationMissing) return undefined;
        const timer = setTimeout(() => setLongWait(true), 120000);
        return () => clearTimeout(timer);
    }, [ready, error, applicationMissing]);

    if (applicationMissing) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-red-50 to-amber-50 px-4 py-8">
                <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-red-200 bg-white shadow-xl">
                    <div className="px-6 py-8 text-center md:px-8 md:py-10">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl font-extrabold text-red-700">
                            !
                        </div>

                        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-red-600">
                            Skolariq Proctor
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 md:text-3xl">
                            Skolariq Proctor could not be opened
                        </h1>

                        <p className="mt-2 break-words text-sm text-slate-500">
                            {examName}
                        </p>

                        <div
                            role="alert"
                            aria-live="assertive"
                            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-left"
                        >
                            <p className="text-sm font-semibold leading-6 text-red-800">
                                {error || "The Skolariq Proctor application did not respond."}
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-700">
                                If Skolariq Proctor is not installed on this computer, please download and install the application before starting the assessment.
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                If the application is already installed, close this page, reopen the assessment, and try again.
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50 px-6 py-5 text-center">
                        <Button
                            label="Go Back"
                            onClick={onBack}
                            variant="secondary"
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 px-4 py-8">
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 px-6 py-6 md:px-8">
                    <div className="flex items-center gap-4">
                        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${error ? "bg-red-50 text-red-700" : ready ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50"}`}>
                            {error ? <span className="text-2xl font-bold">!</span> : ready ? <span className="text-2xl font-bold">✓</span> : <Spinner />}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Skolariq Proctor</p>
                            <h1 className="mt-1 text-xl font-extrabold text-slate-900 md:text-2xl">{error ? "Secure setup could not be completed" : ready ? "Secure environment is ready" : "Preparing your secure assessment"}</h1>
                            <p className="mt-1 break-words text-sm text-slate-500">{examName}</p>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-between text-xs font-semibold text-slate-600">
                        <span>Confirmed setup steps</span>
                        <span>{completed} of {PROCTOR_STARTUP_STEPS.length}</span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Confirmed setup steps"
                        aria-valuemin={0}
                        aria-valuemax={6}
                        aria-valuenow={completed}
                        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                    >
                        <div
                            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                            style={{ width: `${completed / 6 * 100}%` }}
                        />
                    </div>
                </div>

                <div className="space-y-2 px-6 py-5 md:px-8">
                    {PROCTOR_STARTUP_STEPS.map((step, index) => {
                        const done = messages.includes(step.done);
                        const running = !done && messages.includes(step.start);

                        return (
                            <div
                                key={step.label}
                                className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${done ? "border-emerald-100 bg-emerald-50/50" : running && !error ? "border-indigo-200 bg-indigo-50" : "border-slate-100 bg-slate-50/50"}`}
                            >
                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-100 text-emerald-700" : running && !error ? "bg-white text-indigo-600" : "bg-slate-100 text-slate-400"}`}>
                                    {done ? "✓" : running && !error ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" /> : index + 1}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-800">{step.label}</p>
                                    {running && !error && <p className="mt-1 text-xs text-indigo-700">{step.start}</p>}
                                </div>

                                <span className={`text-xs font-semibold ${done ? "text-emerald-700" : running && !error ? "text-indigo-700" : "text-slate-400"}`}>
                                    {done ? "Completed" : running && !error ? "In progress" : "Pending"}
                                </span>
                            </div>
                        );
                    })}

                    <div
                        role={error ? "alert" : "status"}
                        aria-live="polite"
                        className={`mt-4 rounded-xl border p-4 ${error ? "border-red-200 bg-red-50 text-red-800" : "border-indigo-100 bg-indigo-50 text-indigo-900"}`}
                    >
                        <p className="text-sm font-semibold">
                            {error || (ready ? "Continue in the secure assessment window." : latest || phase)}
                        </p>

                        {!error && !ready && (
                            <p className="mt-1 text-xs leading-relaxed">
                                Keep this page open. Updates appear when the native application reports its status. Setup may take longer on slower devices.
                            </p>
                        )}
                    </div>

                    {notices && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                            {notices}
                        </div>
                    )}

                    {longWait && !ready && !error && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                            <p>
                                Setup is taking longer than expected. Check whether Skolariq Proctor is open. If it is not running, return to the assessments page and try again. Do not launch a second instance while setup is active.
                            </p>
                            <button
                                type="button"
                                className="mt-3 font-semibold underline"
                                onClick={onBack}
                            >
                                Return to assessments
                            </button>
                        </div>
                    )}

                    {messages.length > 0 && (
                        <details className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600">
                            <summary className="cursor-pointer font-semibold">
                                Setup activity ({messages.length})
                            </summary>
                            <ol className="mt-3 max-h-44 space-y-2 overflow-y-auto text-xs">
                                {messages.map((message, index) => (
                                    <li key={`${index}-${message}`} className="border-b border-slate-100 pb-2">
                                        {message}
                                    </li>
                                ))}
                            </ol>
                        </details>
                    )}
                </div>

                <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-center text-xs text-slate-500">
                    {error ? (
                        <Button label="Go Back" onClick={onBack} variant="secondary" />
                    ) : ready ? (
                        "Do not start another assessment from this window."
                    ) : (
                        "The assessment will open automatically after setup."
                    )}
                </div>
            </div>
        </div>
    );
}

const AssessmentsNewPage = ({
    proctorMode = false,
}) => {

    const {
        id,
        scheduleId,
    } = useParams();

    const schedule_id =
        scheduleId;

    const navigate =
        useNavigate();

    const activeProctorSocketRef =
        useRef(null);
    const [startupMessages, setStartupMessages] = useState([]);
    const [startupPhase, setStartupPhase] = useState("");
    const [startupError, setStartupError] = useState("");
    const [startupVisible, setStartupVisible] = useState(false);
    const startupSignalRef = useRef(false);
    const startupErrorRef = useRef("");
    const startupAttemptRef = useRef(false);
    const [proctorApplicationMissing, setProctorApplicationMissing] = useState(false);
    const proctorApplicationMissingRef = useRef(false);
    const [secureCompletionPhase, setSecureCompletionPhase] = useState(null);
    const secureCompletionConfirmedRef = useRef(false);
    const completionRequestRef = useRef(null);


    const [
        examDetails,
        setExamDetails,
    ] = useState(null);

    const [
        startedExamSections,
        setStartedExamSections,
    ] = useState(null);

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        examStartLoading,
        setExamStartLoading,
    ] = useState(false);

    const [
        participationChecking,
        setParticipationChecking,
    ] = useState(false);

    const [
        examError,
        setExamError,
    ] = useState("");

    const [
        isExamStarted,
        setIsExamStarted,
    ] = useState(false);

    const [
        participationStatus,
        setParticipationStatus,
    ] = useState(null);

    const [
        slotsModalOpen,
        setSlotsModalOpen,
    ] = useState(false);

    const [
        allSlots,
        setAllSlots,
    ] = useState([]);

    const [
        selecetdSlotDetails,
        setSelectedSlotDetails,
    ] = useState(null);

    /*
     * isMockTest is the "mock-like" flag. It is true for real mock tests
     * AND for company papers, so every existing mock-test behaviour
     * (no slot, multiple attempts, attempt counting, demo-institute
     * bypass, no resume tracking) automatically applies to company
     * papers as well.
     */
    const [
        isMockTest,
        setIsMockTest,
    ] = useState(false);

    /*
     * isCompanyPaper is only used to pick the right wording/badge in
     * the UI. It never changes the logic by itself.
     */
    const [
        isCompanyPaper,
        setIsCompanyPaper,
    ] = useState(false);

    const [
        participationVerificationFailed,
        setParticipationVerificationFailed,
    ] = useState(false);

    const [
        savedAnswers,
        setSavedAnswers,
    ] = useState(null);

    const [
        savedTimeSpent,
        setSavedTimeSpent,
    ] = useState(null);

    const [
        completedExam,
        setCompletedExam,
    ] = useState(false);

    const [
        terminatedExam,
        setTerminatedExam,
    ] = useState(false);

    const [
        adminResumeAvailable,
        setAdminResumeAvailable,
    ] = useState(false);

    const [
        proctoringLaunchActive,
        setProctoringLaunchActive,
    ] = useState(false);

    const [
        proctoringSessionId,
        setProctoringSessionId,
    ] = useState(null);

    const [
        proctorProcessTerminated,
        setProctorProcessTerminated,
    ] = useState(false);

    const [
        proctorProcessMonitorMessage,
        setProctorProcessMonitorMessage,
    ] = useState(null);

    const [
        selfResumeState,
        setSelfResumeState,
    ] = useState({
        active: false,
        remainingSeconds: null,
        testParticipation: null,
    });

    const [
        timeLeft,
        setTimeLeft,
    ] = useState({
        totalSeconds: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    });

    const [
        slotStatus,
        setSlotStatus,
    ] = useState(
        "upcoming"
    );

    const [
        browserName,
        setBrowserName,
    ] = useState(
        "Unknown"
    );

    const [
        isSupportedBrowser,
        setIsSupportedBrowser,
    ] = useState(true);

    const [
        serverOffsetMs,
        setServerOffsetMs,
    ] = useState(null);

    const [
        serverTimeError,
        setServerTimeError,
    ] = useState(null);

    const [
        additionalResumeTimeSpentSeconds,
        setAdditionalResumeTimeSpentSeconds,
    ] = useState(0);

    const [
        proctorSocketReady,
        setProctorSocketReady,
    ] = useState(
        !proctorMode
    );

    const [
        proctorSocketConnecting,
        setProctorSocketConnecting,
    ] = useState(false);

    const [
        proctorTrackingReady,
        setProctorTrackingReady,
    ] = useState(
        !proctorMode
    );

    const [
        proctorTrackingStarting,
        setProctorTrackingStarting,
    ] = useState(false);


    const mountedRef =
        useRef(true);

    const resumeSnapshotStartedAtRef =
        useRef(null);

    const proctorAutoStartAttemptedRef =
        useRef(false);

    const proctorTerminationHandledRef =
        useRef(false);

    const proctorExamCompletionEmittedRef =
        useRef(false);

    const proctorSocketSetupAttemptedRef =
        useRef(false);

    const activeProctorSessionIdRef =
        useRef(null);

    const browserProctorSocketCleanupRef =
        useRef(null);

    const proctorProcessMonitorQueueRef =
        useRef([]);

    const proctorProcessMonitorTimerRef =
        useRef(null);

    const proctorProcessMonitorActiveRef =
        useRef(false);


    const clearProctorProcessMonitorMessages =
        useCallback(
            () => {

                if (
                    proctorProcessMonitorTimerRef.current
                ) {

                    clearTimeout(
                        proctorProcessMonitorTimerRef.current
                    );

                    proctorProcessMonitorTimerRef.current =
                        null;
                }


                proctorProcessMonitorQueueRef.current =
                    [];

                proctorProcessMonitorActiveRef.current =
                    false;

                setProctorProcessMonitorMessage(
                    null
                );
            },
            []
        );


    const showNextProctorProcessMonitorMessage =
        useCallback(
            () => {

                if (
                    !mountedRef.current
                ) {

                    return;
                }


                if (
                    proctorProcessMonitorActiveRef.current
                ) {

                    return;
                }


                const nextMessage =
                    proctorProcessMonitorQueueRef.current.shift();


                if (
                    !nextMessage
                ) {

                    setProctorProcessMonitorMessage(
                        null
                    );

                    return;
                }


                proctorProcessMonitorActiveRef.current =
                    true;

                setProctorProcessMonitorMessage(
                    nextMessage
                );


                proctorProcessMonitorTimerRef.current =
                    setTimeout(
                        () => {

                            if (
                                !mountedRef.current
                            ) {

                                return;
                            }


                            setProctorProcessMonitorMessage(
                                null
                            );

                            proctorProcessMonitorActiveRef.current =
                                false;

                            proctorProcessMonitorTimerRef.current =
                                null;


                            setTimeout(
                                () => {

                                    if (
                                        mountedRef.current
                                    ) {

                                        showNextProctorProcessMonitorMessage();
                                    }

                                },
                                200
                            );

                        },
                        4500
                    );
            },
            []
        );


    const enqueueProctorProcessMonitorMessage =
        useCallback(
            (payload) => {

                const message =
                    typeof payload?.message ===
                        "string"
                        ? payload.message.trim()
                        : "";


                if (
                    !message
                ) {

                    return;
                }


                console.log(
                    "[PROCTOR][PROCESS MONITOR] Message received:",
                    message
                );


                proctorProcessMonitorQueueRef.current.push(
                    message
                );


                if (
                    !proctorProcessMonitorActiveRef.current
                ) {

                    showNextProctorProcessMonitorMessage();
                }
            },
            [
                showNextProctorProcessMonitorMessage,
            ]
        );


    const cleanupBrowserProctorSocket =
        useCallback(
            () => {

                try {

                    if (
                        browserProctorSocketCleanupRef.current
                    ) {

                        browserProctorSocketCleanupRef.current();

                        browserProctorSocketCleanupRef.current =
                            null;
                    }

                } catch (err) {

                    console.error(
                        "[PROCTOR] Failed to cleanup browser proctor socket listeners:",
                        err
                    );
                }


                try {

                    disconnectProctorSocket();

                } catch (err) {

                    console.error(
                        "[PROCTOR] Failed to disconnect browser proctor socket:",
                        err
                    );
                }


                activeProctorSessionIdRef.current =
                    null;

                activeProctorSocketRef.current =
                    null;

                clearProctorProcessMonitorMessages();
            },
            [
                clearProctorProcessMonitorMessages,
            ]
        );


    useEffect(() => {

        mountedRef.current =
            true;

        return () => {

            mountedRef.current =
                false;

            cleanupBrowserProctorSocket();
        };

    }, [
        cleanupBrowserProctorSocket,
    ]);


    const isTrue =
        useCallback(
            (value) => {

                return (
                    value === true ||
                    value === 1 ||
                    value === "1" ||
                    value === "true"
                );
            },
            []
        );


    const isProctoringExam =
        isTrue(
            examDetails
                ?.is_proctoring_enabled
        );


    const setupBrowserProctorSocket =
        useCallback(
            ({
                token,
                proctorSessionId,
                onJoined = null,
                onError = null,
                startTrackingOnJoin = false,
                onTrackingStartAccepted = null,
                onTrackingStartError = null,
            }) => {

                if (
                    !token ||
                    !proctorSessionId
                ) {
                    throw new Error(
                        "Secure proctor socket information is missing."
                    );
                }

                const normalizedSessionId =
                    String(
                        proctorSessionId
                    );

                const normalizedTestId =
                    Number(
                        id
                    );

                const normalizedScheduleId =
                    Number(
                        schedule_id
                    );

                cleanupBrowserProctorSocket();

                proctorTerminationHandledRef.current =
                    false;

                proctorExamCompletionEmittedRef.current =
                    false;

                secureCompletionConfirmedRef.current = false;
                completionRequestRef.current = null;
                setSecureCompletionPhase(null);

                activeProctorSessionIdRef.current =
                    normalizedSessionId;

                const socketInstance =
                    initializeProctorSocket({
                        token,
                    });

                activeProctorSocketRef.current =
                    socketInstance;

                const joinCurrentProctorRoom =
                    () => {

                        if (
                            !mountedRef.current
                        ) {
                            return;
                        }

                        try {

                            joinProctorSession({
                                proctor_session_id:
                                    normalizedSessionId,

                                test_id:
                                    normalizedTestId,

                                schedule_id:
                                    normalizedScheduleId,
                            });

                            console.log(
                                "[PROCTOR] Browser requested proctor room join:",
                                normalizedSessionId
                            );

                        } catch (err) {

                            console.error(
                                "[PROCTOR] Browser failed to join proctor session room:",
                                err
                            );

                            if (
                                typeof onError ===
                                "function"
                            ) {
                                onError(
                                    err instanceof Error
                                        ? err
                                        : new Error(
                                            "Unable to join the secure proctoring room."
                                        )
                                );
                            }
                        }
                    };

                const matchesCompletionSession = (payload) => {
                    if (!mountedRef.current ||
                        activeProctorSocketRef.current !== socketInstance ||
                        activeProctorSessionIdRef.current !== normalizedSessionId) return false;
                    return (payload?.proctor_session_id == null || String(payload.proctor_session_id) === normalizedSessionId) &&
                        (payload?.test_id == null || Number(payload.test_id) === normalizedTestId) &&
                        (payload?.schedule_id == null || Number(payload.schedule_id) === normalizedScheduleId);
                };

                const handleServerExamCompleted = (payload) => {
                    if (!matchesCompletionSession(payload) || payload?.success !== true ||
                        (payload.status != null && String(payload.status).toUpperCase() !== "COMPLETED")) return;
                    secureCompletionConfirmedRef.current = true;
                    proctorExamCompletionEmittedRef.current = true;
                    setSecureCompletionPhase(previous => previous === "closed" ? previous : "closing");
                };

                const handleProctorProcessTerminated = (payload) => {
                    if (!matchesCompletionSession(payload) || payload?.success === false ||
                        proctorTerminationHandledRef.current) return;
                    const reason = String(payload?.reason || "").trim().toUpperCase();
                    const status = String(payload?.status || "").trim().toUpperCase();
                    const successful = reason === "EXAM_COMPLETE" ||
                        (payload?.exam_completed === true && status === "COMPLETED") ||
                        (!reason && !status && secureCompletionConfirmedRef.current);
                    proctorTerminationHandledRef.current = true;
                    setProctoringLaunchActive(false);
                    setStartupVisible(false);
                    setStartupMessages([]);
                    setStartupError("");
                    setStartupPhase("");
                    startupAttemptRef.current = false;
                    startupSignalRef.current = false;
                    startupErrorRef.current = "";
                    setIsExamStarted(false);
                    setProctoringSessionId(null);
                    setProctorSocketConnecting(false);
                    setProctorTrackingStarting(false);
                    setProctorSocketReady(false);
                    setProctorTrackingReady(false);
                    if (successful) {
                        secureCompletionConfirmedRef.current = true;
                        setSecureCompletionPhase("closed");
                        setProctorProcessTerminated(false);
                        setTerminatedExam(false);
                        setExamError("");
                        setSelfResumeState({ active: false, remainingSeconds: null, testParticipation: null });
                        setCompletedExam(true);
                    } else {
                        setSecureCompletionPhase(null);
                        setProctorProcessTerminated(true);
                    }
                    cleanupBrowserProctorSocket();
                };

                const handleProctorProcessMonitorEvent =
                    (payload) => {

                        if (
                            !mountedRef.current
                        ) {
                            return;
                        }

                        enqueueProctorProcessMonitorMessage(
                            payload
                        );
                    };

                const matchesStartupSession = (payload) =>
                    mountedRef.current &&
                    activeProctorSocketRef.current === socketInstance &&
                    activeProctorSessionIdRef.current === normalizedSessionId &&
                    String(payload?.proctor_session_id) === normalizedSessionId &&
                    Number(payload?.test_id) === normalizedTestId &&
                    Number(payload?.schedule_id) === normalizedScheduleId;

                const handleStartupStatus = (payload) => {
                    if (!matchesStartupSession(payload) || startupErrorRef.current) return;
                    const message = typeof payload?.message === "string" ? payload.message.trim() : "";
                    if (!message) return;
                    startupSignalRef.current = true;
                    proctorApplicationMissingRef.current = false;
                    setProctorApplicationMissing(false);
                    setStartupMessages(previous => previous.includes(message) ? previous : [...previous, message].slice(-100));
                };

                const handleIntegrityError = (payload) => {
                    if (!matchesStartupSession(payload)) return;
                    const message = typeof payload?.message === "string" && payload.message.trim() ? payload.message.trim() : "Skolariq Proctor could not verify the required application files. Please reinstall the application or contact support.";
                    startupErrorRef.current = message;
                    setStartupError(message);
                    if (proctorMode) setExamError(message);
                };

                const emitProctorTrackingStart =
                    () => {

                        if (
                            !startTrackingOnJoin
                        ) {
                            return;
                        }

                        const trackingPayload = {
                            proctor_session_id:
                                normalizedSessionId,

                            test_id:
                                normalizedTestId,

                            schedule_id:
                                normalizedScheduleId,
                        };

                        console.log(
                            "[PROCTOR][KIOSK] Requesting native violation tracking start.",
                            trackingPayload
                        );

                        socketInstance.emit(
                            "proctor-tracking-start",
                            trackingPayload
                        );
                    };

                const handleSessionJoined =
                    (payload) => {

                        console.log(
                            "[PROCTOR] Browser joined proctor room successfully:",
                            payload
                        );

                        emitProctorTrackingStart();

                        if (
                            typeof onJoined ===
                            "function"
                        ) {
                            onJoined(
                                payload
                            );
                        }
                    };

                const handleSessionError =
                    (payload) => {

                        console.error(
                            "[PROCTOR] Browser proctor room error:",
                            payload
                        );

                        if (
                            typeof onError ===
                            "function"
                        ) {
                            onError(
                                new Error(
                                    payload?.message ||
                                    "The secure proctoring session could not be joined."
                                ),
                                payload
                            );
                        }
                    };

                const handleConnectError =
                    (error) => {

                        console.error(
                            "[PROCTOR] Browser proctor socket connection error:",
                            error
                        );
                    };

                const handleTrackingStartAccepted =
                    (payload) => {

                        console.log(
                            "[PROCTOR][KIOSK] Native tracking start request accepted by server:",
                            payload
                        );

                        if (
                            typeof onTrackingStartAccepted ===
                            "function"
                        ) {
                            onTrackingStartAccepted(
                                payload
                            );
                        }
                    };

                const handleTrackingStartError =
                    (payload) => {

                        console.error(
                            "[PROCTOR][KIOSK] Native tracking start request rejected:",
                            payload
                        );

                        const trackingError =
                            new Error(
                                payload?.message ||
                                "The secure proctor tracking start request was rejected."
                            );

                        if (
                            typeof onTrackingStartError ===
                            "function"
                        ) {
                            onTrackingStartError(
                                trackingError,
                                payload
                            );

                            return;
                        }

                        if (
                            typeof onError ===
                            "function"
                        ) {
                            onError(
                                trackingError,
                                payload
                            );
                        }
                    };

                socketInstance.on(
                    "connect",
                    joinCurrentProctorRoom
                );

                socketInstance.on(
                    "proctor-session-joined",
                    handleSessionJoined
                );

                socketInstance.on(
                    "proctor-session-error",
                    handleSessionError
                );

                socketInstance.on(
                    "connect_error",
                    handleConnectError
                );

                socketInstance.on(
                    "proctor-tracking-start-accepted",
                    handleTrackingStartAccepted
                );

                socketInstance.on(
                    "proctor-tracking-start-error",
                    handleTrackingStartError
                );

                socketInstance.on("exam-completed", handleServerExamCompleted);
                socketInstance.on("exam-completed-accepted", handleServerExamCompleted);
                socketInstance.on("proctor-startup-status", handleStartupStatus);
                socketInstance.on("proctor-application-integrity-error", handleIntegrityError);

                const terminationCleanup =
                    onProctorProcessTerminated(
                        handleProctorProcessTerminated
                    );

                const processMonitorCleanup =
                    onProctorProcessMonitorEvent(
                        handleProctorProcessMonitorEvent
                    );

                if (
                    socketInstance.connected
                ) {
                    joinCurrentProctorRoom();
                }

                browserProctorSocketCleanupRef.current =
                    () => {

                        socketInstance.off(
                            "connect",
                            joinCurrentProctorRoom
                        );

                        socketInstance.off(
                            "proctor-session-joined",
                            handleSessionJoined
                        );

                        socketInstance.off(
                            "proctor-session-error",
                            handleSessionError
                        );

                        socketInstance.off(
                            "connect_error",
                            handleConnectError
                        );

                        socketInstance.off(
                            "proctor-tracking-start-accepted",
                            handleTrackingStartAccepted
                        );

                        socketInstance.off(
                            "proctor-tracking-start-error",
                            handleTrackingStartError
                        );

                        socketInstance.off("exam-completed", handleServerExamCompleted);
                        socketInstance.off("exam-completed-accepted", handleServerExamCompleted);
                        socketInstance.off("proctor-startup-status", handleStartupStatus);
                        socketInstance.off("proctor-application-integrity-error", handleIntegrityError);

                        if (
                            typeof terminationCleanup ===
                            "function"
                        ) {
                            terminationCleanup();
                        }

                        if (
                            typeof processMonitorCleanup ===
                            "function"
                        ) {
                            processMonitorCleanup();
                        }
                    };

                return socketInstance;
            },
            [
                id,
                schedule_id,
                cleanupBrowserProctorSocket,
                enqueueProctorProcessMonitorMessage,
                navigate,
                proctorMode,
            ]
        );


    const handleProctorExamCompleted = useCallback(async ({
        proctor_session_id, test_id, schedule_id: completedScheduleId,
    } = {}) => {
        const socketInstance = activeProctorSocketRef.current;
        if (!proctor_session_id || !test_id || !completedScheduleId ||
            String(proctor_session_id) !== activeProctorSessionIdRef.current ||
            Number(test_id) !== Number(id) || Number(completedScheduleId) !== Number(schedule_id)) {
            throw new Error("Invalid secure exam completion information.");
        }
        if (secureCompletionConfirmedRef.current) return true;
        if (completionRequestRef.current) return completionRequestRef.current;
        if (!socketInstance?.connected) throw new Error("The secure proctor socket is disconnected.");
        const payload = { proctor_session_id: String(proctor_session_id), test_id: Number(test_id), schedule_id: Number(completedScheduleId) };
        const request = new Promise((resolve, reject) => {
            let settled = false;
            let timer;
            const matches = data => (data?.proctor_session_id == null || String(data.proctor_session_id) === payload.proctor_session_id) &&
                (data?.test_id == null || Number(data.test_id) === payload.test_id) &&
                (data?.schedule_id == null || Number(data.schedule_id) === payload.schedule_id);
            const finish = (error) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                socketInstance.off("exam-completed", onAccepted);
                socketInstance.off("exam-completed-accepted", onAccepted);
                socketInstance.off("exam-completed-error", onRejected);
                socketInstance.off("disconnect", onDisconnected);
                if (error) reject(error);
                else resolve(true);
            };
            const onAccepted = data => {
                if (!matches(data) || data?.success !== true || (data.status != null && String(data.status).toUpperCase() !== "COMPLETED")) return;
                finish();
            };
            const onRejected = data => { if (matches(data)) finish(new Error(data?.message || "The server rejected secure exam completion.")); };
            const onDisconnected = () => finish(new Error("The secure connection closed before completion was confirmed."));
            socketInstance.on("exam-completed", onAccepted);
            socketInstance.on("exam-completed-accepted", onAccepted);
            socketInstance.on("exam-completed-error", onRejected);
            socketInstance.on("disconnect", onDisconnected);
            timer = setTimeout(() => finish(new Error("The server did not confirm secure exam completion.")), 12000);
            try {
                socketInstance.emit("exam-completed", payload, data => {
                    if (data?.success === false) onRejected(data);
                    else onAccepted(data);
                });
            } catch (error) { finish(error); }
        });
        completionRequestRef.current = request;
        try {
            await request;
            return true;
        } finally {
            if (completionRequestRef.current === request) completionRequestRef.current = null;
        }
    }, [id, schedule_id]);

    useEffect(() => {

        const handleWindowProctorExamCompleted =
            (event) => {

                const completionDetail =
                    event?.detail &&
                        typeof event.detail ===
                        "object"
                        ? event.detail
                        : {};


                handleProctorExamCompleted(
                    completionDetail
                ).catch(
                    (error) => {

                        console.error(
                            "[PROCTOR][EXAM COMPLETED] Failed to forward exam completion to the secure proctor socket:",
                            error
                        );
                    }
                );
            };


        window.addEventListener(
            "proctor-exam-completed",
            handleWindowProctorExamCompleted
        );


        return () => {

            window.removeEventListener(
                "proctor-exam-completed",
                handleWindowProctorExamCompleted
            );
        };

    }, [
        handleProctorExamCompleted,
    ]);


    useEffect(() => {

        if (
            !proctorMode ||
            !isProctoringExam ||
            loading
        ) {

            return undefined;
        }


        if (
            proctorSocketSetupAttemptedRef.current
        ) {

            return undefined;
        }


        proctorSocketSetupAttemptedRef.current =
            true;


        let proctorToken =
            null;

        let storedProctorSessionId =
            null;

        let storedExamId =
            null;

        let storedScheduleId =
            null;


        try {

            proctorToken =
                sessionStorage.getItem(
                    "proctor_token"
                );

            storedProctorSessionId =
                sessionStorage.getItem(
                    "proctor_session_id"
                ) ||
                localStorage.getItem(
                    "proctor_session_id"
                );

            storedExamId =
                sessionStorage.getItem(
                    "proctor_exam_id"
                ) ||
                localStorage.getItem(
                    "proctor_exam_id"
                );

            storedScheduleId =
                sessionStorage.getItem(
                    "proctor_schedule_id"
                ) ||
                localStorage.getItem(
                    "proctor_schedule_id"
                );

        } catch (storageError) {

            console.error(
                "[PROCTOR][KIOSK] Unable to read secure proctor session data:",
                storageError
            );
        }


        const normalizedRouteExamId =
            String(
                id
            );

        const normalizedRouteScheduleId =
            String(
                schedule_id
            );

        const normalizedStoredExamId =
            storedExamId !=
                null
                ? String(
                    storedExamId
                )
                : null;

        const normalizedStoredScheduleId =
            storedScheduleId !=
                null
                ? String(
                    storedScheduleId
                )
                : null;

        const normalizedProctorSessionId =
            storedProctorSessionId !=
                null
                ? String(
                    storedProctorSessionId
                )
                : null;


        if (
            !proctorToken
        ) {

            setExamError(
                "The secure proctoring token is missing. Please close this window and start the exam again from Skolariq."
            );

            return undefined;
        }


        if (
            !normalizedProctorSessionId
        ) {

            setExamError(
                "The secure proctoring session ID is missing. Please close this window and start the exam again from Skolariq."
            );

            return undefined;
        }


        if (
            normalizedStoredExamId &&
            normalizedStoredExamId !==
            normalizedRouteExamId
        ) {

            setExamError(
                "The secure proctoring exam does not match this assessment. Please restart the exam from Skolariq."
            );

            return undefined;
        }


        if (
            normalizedStoredScheduleId &&
            normalizedStoredScheduleId !==
            normalizedRouteScheduleId
        ) {

            setExamError(
                "The secure proctoring schedule does not match this assessment. Please restart the exam from Skolariq."
            );

            return undefined;
        }


        setProctorSocketReady(
            false
        );

        setProctorSocketConnecting(
            true
        );

        setProctorTrackingReady(
            false
        );

        setProctorTrackingStarting(
            false
        );

        setProctoringSessionId(
            normalizedProctorSessionId
        );

        activeProctorSessionIdRef.current =
            normalizedProctorSessionId;

        proctorTerminationHandledRef.current =
            false;


        let socketFinished =
            false;

        let trackingTimeoutId =
            null;


        const finishWithError =
            (
                socketError
            ) => {

                if (
                    socketFinished ||
                    !mountedRef.current
                ) {

                    return;
                }


                socketFinished =
                    true;


                clearTimeout(
                    joinTimeoutId
                );


                if (
                    trackingTimeoutId
                ) {

                    clearTimeout(
                        trackingTimeoutId
                    );
                }


                setProctorSocketConnecting(
                    false
                );

                setProctorSocketReady(
                    false
                );

                setProctorTrackingStarting(
                    false
                );

                setProctorTrackingReady(
                    false
                );


                console.error(
                    "[PROCTOR][KIOSK] Secure proctor socket setup failed:",
                    socketError
                );


                setExamError(
                    socketError?.message ||
                    "Unable to establish the secure real-time proctoring connection. Please restart the exam."
                );
            };


        const joinTimeoutId =
            setTimeout(
                () => {

                    finishWithError(
                        new Error(
                            "The secure proctoring connection timed out before the session room could be joined."
                        )
                    );

                },
                10000
            );


        try {

            setupBrowserProctorSocket({
                token:
                    proctorToken,

                proctorSessionId:
                    normalizedProctorSessionId,

                startTrackingOnJoin:
                    true,

                onJoined:
                    (
                        payload
                    ) => {

                        if (
                            socketFinished ||
                            !mountedRef.current
                        ) {

                            return;
                        }


                        const joinedSessionId =
                            payload
                                ?.proctor_session_id !=
                                null
                                ? String(
                                    payload
                                        .proctor_session_id
                                )
                                : null;


                        if (
                            joinedSessionId &&
                            joinedSessionId !==
                            normalizedProctorSessionId
                        ) {

                            finishWithError(
                                new Error(
                                    "The secure proctoring server joined an unexpected session."
                                )
                            );

                            return;
                        }


                        clearTimeout(
                            joinTimeoutId
                        );


                        setProctoringSessionId(
                            normalizedProctorSessionId
                        );

                        activeProctorSessionIdRef.current =
                            normalizedProctorSessionId;


                        setProctorSocketConnecting(
                            false
                        );

                        setProctorSocketReady(
                            true
                        );

                        setProctorTrackingStarting(
                            true
                        );


                        if (
                            trackingTimeoutId
                        ) {

                            clearTimeout(
                                trackingTimeoutId
                            );
                        }


                        trackingTimeoutId =
                            setTimeout(
                                () => {

                                    finishWithError(
                                        new Error(
                                            "The secure proctoring connection was established, but violation tracking could not be started."
                                        )
                                    );

                                },
                                10000
                            );


                        console.log(
                            "[PROCTOR][KIOSK] Secure proctor socket is connected and room join is confirmed. Waiting for tracking start acceptance.",
                            {
                                proctor_session_id:
                                    normalizedProctorSessionId,

                                test_id:
                                    Number(
                                        id
                                    ),

                                schedule_id:
                                    Number(
                                        schedule_id
                                    ),
                            }
                        );
                    },

                onTrackingStartAccepted:
                    (
                        payload
                    ) => {

                        if (
                            socketFinished ||
                            !mountedRef.current
                        ) {

                            return;
                        }


                        socketFinished =
                            true;


                        clearTimeout(
                            joinTimeoutId
                        );


                        if (
                            trackingTimeoutId
                        ) {

                            clearTimeout(
                                trackingTimeoutId
                            );

                            trackingTimeoutId =
                                null;
                        }


                        setProctorSocketConnecting(
                            false
                        );

                        setProctorSocketReady(
                            true
                        );

                        setProctorTrackingStarting(
                            false
                        );

                        setProctorTrackingReady(
                            true
                        );


                        console.log(
                            "[PROCTOR][KIOSK] Violation tracking start was accepted by Node. Secure assessment may now continue.",
                            payload
                        );
                    },

                onTrackingStartError:
                    (
                        trackingError
                    ) => {

                        finishWithError(
                            trackingError
                        );
                    },

                onError:
                    (
                        socketError
                    ) => {

                        finishWithError(
                            socketError
                        );
                    },
            });

        } catch (
        socketSetupError
        ) {

            finishWithError(
                socketSetupError
            );
        }


        return () => {

            clearTimeout(
                joinTimeoutId
            );


            if (
                trackingTimeoutId
            ) {

                clearTimeout(
                    trackingTimeoutId
                );
            }
        };

    }, [
        proctorMode,
        isProctoringExam,
        loading,
        id,
        schedule_id,
        setupBrowserProctorSocket,
    ]);


    const startResumeElapsedTracking =
        useCallback(
            () => {

                resumeSnapshotStartedAtRef.current =
                    Date.now();

                setAdditionalResumeTimeSpentSeconds(
                    0
                );
            },
            []
        );


    const resetResumeElapsedTracking =
        useCallback(
            () => {

                resumeSnapshotStartedAtRef.current =
                    null;

                setAdditionalResumeTimeSpentSeconds(
                    0
                );
            },
            []
        );


    const captureAdditionalResumeTimeSpent =
        useCallback(
            () => {

                const startedAt =
                    resumeSnapshotStartedAtRef.current;


                if (
                    !startedAt
                ) {

                    setAdditionalResumeTimeSpentSeconds(
                        0
                    );

                    return 0;
                }


                const elapsedSeconds =
                    Math.max(
                        0,
                        Math.floor(
                            (
                                Date.now() -
                                startedAt
                            ) /
                            1000
                        )
                    );


                setAdditionalResumeTimeSpentSeconds(
                    elapsedSeconds
                );


                return elapsedSeconds;
            },
            []
        );


    const getResumeFlag =
        useCallback(
            (
                participationRes
            ) => {

                return (
                    isTrue(
                        participationRes
                            ?.is_resuming
                    ) ||
                    isTrue(
                        participationRes
                            ?.reassignment
                            ?.is_resuming
                    )
                );
            },
            [
                isTrue,
            ]
        );


    const formatResumeCountdown =
        useCallback(
            (
                totalSeconds
            ) => {

                const safeSeconds =
                    Math.max(
                        0,
                        Number(
                            totalSeconds ||
                            0
                        )
                    );


                const minutes =
                    Math.floor(
                        safeSeconds /
                        60
                    );


                const seconds =
                    safeSeconds %
                    60;


                return `${String(
                    minutes
                ).padStart(
                    2,
                    "0"
                )}:${String(
                    seconds
                ).padStart(
                    2,
                    "0"
                )}`;
            },
            []
        );


    const parseLiteralSlotDate =
        useCallback(
            (
                isoString
            ) => {

                if (
                    !isoString ||
                    typeof isoString !==
                    "string"
                ) {

                    return null;
                }


                const cleanIso =
                    isoString.replace(
                        "Z",
                        ""
                    );


                const [
                    datePart,
                    timePart = "00:00:00",
                ] =
                    cleanIso.split(
                        "T"
                    );


                if (
                    !datePart
                ) {

                    return null;
                }


                const [
                    year,
                    month,
                    day,
                ] =
                    datePart
                        .split("-")
                        .map(Number);


                const [
                    hh = "0",
                    mm = "0",
                    ss = "0",
                ] =
                    timePart.split(
                        ":"
                    );


                const second =
                    String(
                        ss
                    ).split(
                        "."
                    )[0];


                const parsedDate =
                    new Date(
                        year,
                        month - 1,
                        day,
                        Number(hh),
                        Number(mm),
                        Number(
                            second ||
                            0
                        )
                    );


                return Number.isNaN(
                    parsedDate.getTime()
                )
                    ? null
                    : parsedDate;
            },
            []
        );


    const getServerNowAsIstLiteralDate =
        useCallback(
            (
                dateObj
            ) => {

                if (
                    !dateObj
                ) {

                    return null;
                }


                const parts =
                    new Intl.DateTimeFormat(
                        "en-CA",
                        {
                            timeZone:
                                "Asia/Kolkata",

                            year:
                                "numeric",

                            month:
                                "2-digit",

                            day:
                                "2-digit",

                            hour:
                                "2-digit",

                            minute:
                                "2-digit",

                            second:
                                "2-digit",

                            hour12:
                                false,
                        }
                    ).formatToParts(
                        dateObj
                    );


                const getPart =
                    (
                        type
                    ) =>
                        Number(
                            parts.find(
                                (
                                    part
                                ) =>
                                    part.type ===
                                    type
                            )?.value
                        );


                const parsedDate =
                    new Date(
                        getPart(
                            "year"
                        ),

                        getPart(
                            "month"
                        ) - 1,

                        getPart(
                            "day"
                        ),

                        getPart(
                            "hour"
                        ),

                        getPart(
                            "minute"
                        ),

                        getPart(
                            "second"
                        )
                    );


                return Number.isNaN(
                    parsedDate.getTime()
                )
                    ? null
                    : parsedDate;
            },
            []
        );


    const getSlotStatus =
        useCallback(
            (
                slotDetails,
                nowComparableMs
            ) => {

                if (
                    !slotDetails ||
                    nowComparableMs ==
                    null
                ) {

                    return "upcoming";
                }


                const startDate =
                    parseLiteralSlotDate(
                        slotDetails
                            .slot_start_time
                    );


                const endDate =
                    parseLiteralSlotDate(
                        slotDetails
                            .slot_end_time
                    );


                if (
                    !startDate ||
                    !endDate
                ) {

                    return "upcoming";
                }


                const startMs =
                    startDate.getTime();


                const endMs =
                    endDate.getTime();


                if (
                    nowComparableMs >=
                    endMs
                ) {

                    return "expired";
                }


                if (
                    nowComparableMs >=
                    startMs
                ) {

                    return "ongoing";
                }


                return "upcoming";
            },
            [
                parseLiteralSlotDate,
            ]
        );


    const getSlotCountdown =
        useCallback(
            (
                slotDetails,
                nowComparableMs
            ) => {

                const startDate =
                    parseLiteralSlotDate(
                        slotDetails
                            ?.slot_start_time
                    );


                if (
                    !startDate ||
                    nowComparableMs ==
                    null
                ) {

                    return {
                        totalSeconds:
                            0,

                        days:
                            0,

                        hours:
                            0,

                        minutes:
                            0,

                        seconds:
                            0,
                    };
                }


                let diffSec =
                    Math.max(
                        0,

                        Math.floor(
                            (
                                startDate.getTime() -
                                nowComparableMs
                            ) /
                            1000
                        )
                    );


                const totalSeconds =
                    diffSec;


                const days =
                    Math.floor(
                        diffSec /
                        (
                            24 *
                            3600
                        )
                    );


                diffSec -=
                    days *
                    24 *
                    3600;


                const hours =
                    Math.floor(
                        diffSec /
                        3600
                    );


                diffSec -=
                    hours *
                    3600;


                const minutes =
                    Math.floor(
                        diffSec /
                        60
                    );


                const seconds =
                    diffSec -
                    minutes *
                    60;


                return {
                    totalSeconds,
                    days,
                    hours,
                    minutes,
                    seconds,
                };
            },
            [
                parseLiteralSlotDate,
            ]
        );


    const getGraceCountdown =
        useCallback(
            (
                slotDetails,
                nowComparableMs
            ) => {

                const startDate =
                    parseLiteralSlotDate(
                        slotDetails
                            ?.slot_start_time
                    );


                if (
                    !startDate ||
                    nowComparableMs ==
                    null
                ) {

                    return {
                        totalSeconds:
                            0,

                        days:
                            0,

                        hours:
                            0,

                        minutes:
                            0,

                        seconds:
                            0,
                    };
                }


                const graceEndMs =
                    startDate.getTime() +
                    15 *
                    60 *
                    1000;


                const graceSec =
                    Math.max(
                        0,

                        Math.floor(
                            (
                                graceEndMs -
                                nowComparableMs
                            ) /
                            1000
                        )
                    );


                return {
                    totalSeconds:
                        graceSec,

                    days:
                        0,

                    hours:
                        0,

                    minutes:
                        Math.floor(
                            graceSec /
                            60
                        ),

                    seconds:
                        graceSec %
                        60,
                };
            },
            [
                parseLiteralSlotDate,
            ]
        );


    const formatUtcSlotTime =
        (
            isoString
        ) => {

            const d =
                parseLiteralSlotDate(
                    isoString
                );


            if (
                !d
            ) {

                return "N/A";
            }


            return format(
                d,
                "dd MMM yyyy, HH:mm"
            );
        };


    useEffect(() => {

        const syncServerTime =
            async () => {

                try {

                    setServerTimeError(
                        null
                    );


                    const res =
                        await getCurrentServerTime();


                    const serverNowMs =
                        new Date(
                            res?.now
                        ).getTime();


                    if (
                        Number.isNaN(
                            serverNowMs
                        )
                    ) {

                        throw new Error(
                            "Invalid server time received"
                        );
                    }


                    const clientNowMs =
                        Date.now();


                    const offset =
                        serverNowMs -
                        clientNowMs;


                    if (
                        mountedRef.current
                    ) {

                        setServerOffsetMs(
                            offset
                        );
                    }

                } catch (err) {

                    console.error(
                        "Failed to sync server time:",
                        err
                    );


                    if (
                        mountedRef.current
                    ) {

                        setServerTimeError(
                            "Could not sync server time; using device time."
                        );


                        setServerOffsetMs(
                            0
                        );
                    }
                }
            };


        syncServerTime();

    }, []);


    useEffect(() => {

        const {
            name,
            isChromeOrEdge,
        } =
            detectBrowser();


        setBrowserName(
            name
        );


        setIsSupportedBrowser(
            isChromeOrEdge
        );


        if (
            !isChromeOrEdge
        ) {

            toast.error(
                `You are using ${name}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
            );
        }

    }, []);


    useEffect(() => {

        if (
            !selfResumeState.active ||
            isExamStarted ||
            isMockTest
        ) {

            return undefined;
        }


        if (
            selfResumeState
                .remainingSeconds ===
            null
        ) {

            return undefined;
        }


        if (
            Number(
                selfResumeState
                    .remainingSeconds
            ) <= 0
        ) {

            setSelfResumeState(
                (
                    prev
                ) => ({
                    ...prev,

                    active:
                        false,

                    remainingSeconds:
                        0,
                })
            );


            setTerminatedExam(
                true
            );


            return undefined;
        }


        const intervalId =
            setInterval(
                () => {

                    setSelfResumeState(
                        (
                            prev
                        ) => {

                            if (
                                !prev.active ||
                                prev.remainingSeconds ===
                                null
                            ) {

                                return prev;
                            }


                            const nextSeconds =
                                Math.max(
                                    0,

                                    Number(
                                        prev.remainingSeconds ||
                                        0
                                    ) - 1
                                );


                            if (
                                nextSeconds <=
                                0
                            ) {

                                setTerminatedExam(
                                    true
                                );


                                return {
                                    ...prev,

                                    active:
                                        false,

                                    remainingSeconds:
                                        0,
                                };
                            }


                            return {
                                ...prev,

                                remainingSeconds:
                                    nextSeconds,
                            };
                        }
                    );
                },
                1000
            );


        return () =>
            clearInterval(
                intervalId
            );

    }, [
        selfResumeState.active,
        selfResumeState
            .remainingSeconds,
        isExamStarted,
        isMockTest,
    ]);


    const getVerifiedParticipationStatus =
        useCallback(
            async () => {

                const freshParticipationRes =
                    await getParticipationStatus(
                        {
                            test_id:
                                id,

                            schedule_id,

                            examJustStarted:
                                true,
                        }
                    );


                return {
                    raw:
                        freshParticipationRes,

                    isVerified:
                        freshParticipationRes
                            ?.success ===
                        true &&

                        freshParticipationRes
                            ?.participated ===
                        true &&

                        !!freshParticipationRes
                            ?.participation_id &&

                        Number(
                            freshParticipationRes
                                ?.participation_status
                        ) ===
                        1,
                };
            },
            [
                id,
                schedule_id,
            ]
        );


    useEffect(() => {

        if (
            serverOffsetMs ===
            null
        ) {

            return;
        }


        if (
            !selecetdSlotDetails ||
            isMockTest
        ) {

            setSlotStatus(
                "ongoing"
            );


            setTimeLeft({
                totalSeconds:
                    0,

                days:
                    0,

                hours:
                    0,

                minutes:
                    0,

                seconds:
                    0,
            });


            return;
        }


        const tick =
            () => {

                if (
                    !mountedRef.current
                ) {

                    return;
                }


                const serverNowDate =
                    new Date(
                        Date.now() +
                        serverOffsetMs
                    );


                const nowComparableDate =
                    getServerNowAsIstLiteralDate(
                        serverNowDate
                    );


                const nowComparableMs =
                    nowComparableDate
                        ? nowComparableDate.getTime()
                        : null;


                const currentStatus =
                    getSlotStatus(
                        selecetdSlotDetails,
                        nowComparableMs
                    );


                setSlotStatus(
                    currentStatus
                );


                if (
                    currentStatus ===
                    "expired"
                ) {

                    setTimeLeft({
                        totalSeconds:
                            0,

                        days:
                            0,

                        hours:
                            0,

                        minutes:
                            0,

                        seconds:
                            0,
                    });


                    return;
                }


                if (
                    currentStatus ===
                    "ongoing"
                ) {

                    setTimeLeft(
                        getGraceCountdown(
                            selecetdSlotDetails,
                            nowComparableMs
                        )
                    );


                    return;
                }


                setTimeLeft(
                    getSlotCountdown(
                        selecetdSlotDetails,
                        nowComparableMs
                    )
                );
            };


        if (
            !isExamStarted
        ) {

            tick();
        }


        const intervalId =
            setInterval(
                tick,
                1000
            );


        return () =>
            clearInterval(
                intervalId
            );

    }, [
        selecetdSlotDetails,
        isMockTest,
        isExamStarted,
        serverOffsetMs,
        getServerNowAsIstLiteralDate,
        getSlotStatus,
        getGraceCountdown,
        getSlotCountdown,
    ]);


    const fetchExamDetails =
        async () => {

            if (
                mountedRef.current
            ) {

                setLoading(
                    true
                );

                setExamError(
                    ""
                );

                setExamDetails(
                    null
                );

                setStartedExamSections(
                    null
                );

                setParticipationStatus(
                    null
                );

                setParticipationVerificationFailed(
                    false
                );

                setCompletedExam(
                    false
                );

                setTerminatedExam(
                    false
                );

                setAdminResumeAvailable(
                    false
                );

                setSelfResumeState({
                    active:
                        false,

                    remainingSeconds:
                        null,

                    testParticipation:
                        null,
                });

                setSavedAnswers(
                    null
                );

                setSavedTimeSpent(
                    null
                );

                resetResumeElapsedTracking();

                setIsExamStarted(
                    false
                );

                setProctorProcessTerminated(
                    false
                );

                setProctoringLaunchActive(
                    false
                );
                setStartupVisible(false);
                setStartupMessages([]);
                setStartupError("");
                setStartupPhase("");
                startupAttemptRef.current = false;
                startupSignalRef.current = false;
                startupErrorRef.current = "";
                proctorApplicationMissingRef.current = false;
                setProctorApplicationMissing(false);
                secureCompletionConfirmedRef.current = false;
                completionRequestRef.current = null;
                setSecureCompletionPhase(null);

                setProctoringSessionId(
                    null
                );

                activeProctorSessionIdRef.current =
                    null;

                proctorTerminationHandledRef.current =
                    false;


                if (
                    !proctorMode
                ) {

                    cleanupBrowserProctorSocket();
                }
            }


            try {

                const [
                    participationRes,
                    examRes,
                ] =
                    await Promise.all([
                        getParticipationStatus(
                            {
                                test_id:
                                    id,

                                schedule_id,
                            }
                        ),

                        getStudentQuestionsPerExam(
                            id
                        ),
                    ]);


                if (
                    !mountedRef.current
                ) {

                    return;
                }


                setParticipationStatus(
                    participationRes
                );


                const exam =
                    Array.isArray(
                        examRes?.data
                    )
                        ? examRes.data[0]
                        : Array.isArray(
                            examRes?.data?.data
                        )
                            ? examRes.data.data[0]
                            : Array.isArray(
                                examRes
                            )
                                ? examRes[0]
                                : examRes?.data?.exam ||
                                examRes?.exam ||
                                (
                                    examRes?.data &&
                                        typeof examRes.data ===
                                        "object" &&
                                        !Array.isArray(
                                            examRes.data
                                        )
                                        ? examRes.data
                                        : null
                                );


                if (
                    !exam
                ) {

                    throw new Error(
                        "Exam not found or invalid response."
                    );
                }


                setExamDetails(
                    exam
                );


                /*
                 * Company papers behave exactly like mock tests:
                 * no slot needed, multiple attempts, attempt counting,
                 * demo-institute bypass. The flag can arrive on either
                 * the participation response or the exam object.
                 */
                const isCompany =
                    isTrue(
                        participationRes
                            ?.is_company_papers
                    ) ||
                    isTrue(
                        participationRes
                            ?.is_company_paper
                    ) ||
                    isTrue(
                        exam
                            ?.is_company_papers
                    ) ||
                    isTrue(
                        exam
                            ?.is_company_paper
                    );


                const isMock =
                    isTrue(
                        participationRes
                            ?.is_mock_test
                    ) ||
                    isTrue(
                        exam
                            ?.is_mock_test
                    ) ||
                    isCompany;


                setIsCompanyPaper(
                    isCompany
                );


                setIsMockTest(
                    isMock
                );


                console.log(
                    "[EXAM TYPE] Detection result:",
                    {
                        is_company_papers_exam:
                            exam?.is_company_papers,

                        is_company_papers_participation:
                            participationRes
                                ?.is_company_papers,

                        is_mock_test_exam:
                            exam?.is_mock_test,

                        is_demo_institute:
                            exam?.is_demo_institute,

                        attemptFieldsInExam:
                            Object.keys(
                                exam ||
                                {}
                            ).filter(
                                (
                                    key
                                ) =>
                                    /attempt/i.test(
                                        key
                                    )
                            ),

                        attemptFieldsInParticipation:
                            Object.keys(
                                participationRes ||
                                {}
                            ).filter(
                                (
                                    key
                                ) =>
                                    /attempt/i.test(
                                        key
                                    )
                            ),

                        resolvedCompanyPaper:
                            isCompany,

                        resolvedMockLike:
                            isMock,
                    }
                );


                if (
                    isMock
                ) {

                    setSavedAnswers(
                        null
                    );

                    setSavedTimeSpent(
                        null
                    );

                    setSelectedSlotDetails(
                        null
                    );

                    setAllSlots(
                        []
                    );

                    setCompletedExam(
                        false
                    );

                    setTerminatedExam(
                        false
                    );

                    setAdminResumeAvailable(
                        false
                    );

                    setSelfResumeState({
                        active:
                            false,

                        remainingSeconds:
                            null,

                        testParticipation:
                            null,
                    });

                    setSlotStatus(
                        "ongoing"
                    );

                    return;
                }


                const currentParticipationStatus =
                    Number(
                        participationRes
                            ?.participation_status
                    );


                const hasResumeFlag =
                    getResumeFlag(
                        participationRes
                    );


                if (
                    currentParticipationStatus ===
                    2
                ) {

                    setCompletedExam(
                        true
                    );

                    return;
                }


                if (
                    schedule_id
                ) {

                    const [
                        allSlotsRes,
                        studentSlotRes,
                    ] =
                        await Promise.all([
                            getSlotsPerSchedule(
                                schedule_id
                            ),

                            getStudentSlot(
                                id,
                                schedule_id
                            ),
                        ]);


                    if (
                        !mountedRef.current
                    ) {

                        return;
                    }


                    const slots =
                        Array.isArray(
                            allSlotsRes
                        )
                            ? allSlotsRes
                            : allSlotsRes
                                ?.data ||
                            [];


                    setAllSlots(
                        slots
                    );


                    if (
                        studentSlotRes
                            ?.hasSlot &&
                        studentSlotRes
                            ?.slot
                    ) {

                        setSelectedSlotDetails(
                            studentSlotRes
                                .slot
                        );

                    } else {

                        setSelectedSlotDetails(
                            null
                        );
                    }

                } else {

                    setSelectedSlotDetails(
                        null
                    );

                    setAllSlots(
                        []
                    );
                }


                if (
                    currentParticipationStatus ===
                    1
                ) {

                    let tempAnswersRes =
                        null;


                    try {

                        tempAnswersRes =
                            await getTemporaryTestAnswersByScheduleForStudent(
                                schedule_id
                            );

                    } catch (
                    resumeErr
                    ) {

                        console.error(
                            "Failed to fetch saved answers for interrupted participation:",
                            resumeErr
                        );
                    }


                    if (
                        mountedRef.current &&
                        tempAnswersRes
                            ?.success &&
                        tempAnswersRes
                            ?.data
                    ) {

                        const tempData =
                            tempAnswersRes
                                .data;


                        const testParticipationValue =
                            tempData
                                .test_participation ??
                            null;


                        const remainingResumeSeconds =
                            tempData
                                .remaining_resume_seconds ??
                            null;


                        setSavedAnswers(
                            tempData
                                .answers ??
                            null
                        );


                        setSavedTimeSpent(
                            tempData
                                .time_spent ??
                            null
                        );


                        startResumeElapsedTracking();


                        if (
                            testParticipationValue ===
                            1
                        ) {

                            const remainingSecondsNumber =
                                Number(
                                    remainingResumeSeconds ??
                                    0
                                );


                            if (
                                remainingSecondsNumber <=
                                0
                            ) {

                                setTerminatedExam(
                                    true
                                );


                                setSelfResumeState({
                                    active:
                                        false,

                                    remainingSeconds:
                                        0,

                                    testParticipation:
                                        1,
                                });

                            } else {

                                setSelfResumeState({
                                    active:
                                        true,

                                    remainingSeconds:
                                        remainingSecondsNumber,

                                    testParticipation:
                                        1,
                                });
                            }


                            return;
                        }


                        if (
                            testParticipationValue ===
                            null &&
                            hasResumeFlag
                        ) {

                            setAdminResumeAvailable(
                                true
                            );
                        }

                    } else if (
                        hasResumeFlag
                    ) {

                        setAdminResumeAvailable(
                            true
                        );

                    } else {

                        setTerminatedExam(
                            true
                        );

                        return;
                    }
                }


                if (
                    currentParticipationStatus !==
                    1 &&
                    hasResumeFlag
                ) {

                    try {

                        const tempAnswersRes =
                            await getTemporaryTestAnswersByScheduleForStudent(
                                schedule_id
                            );


                        if (
                            mountedRef.current
                        ) {

                            if (
                                tempAnswersRes
                                    ?.success &&
                                tempAnswersRes
                                    ?.data
                            ) {

                                setSavedAnswers(
                                    tempAnswersRes
                                        .data
                                        .answers ??
                                    null
                                );

                                setSavedTimeSpent(
                                    tempAnswersRes
                                        .data
                                        .time_spent ??
                                    null
                                );

                                startResumeElapsedTracking();

                                setAdminResumeAvailable(
                                    true
                                );

                            } else {

                                setSavedAnswers(
                                    null
                                );

                                setSavedTimeSpent(
                                    null
                                );
                            }
                        }

                    } catch (
                    resumeErr
                    ) {

                        console.error(
                            "Failed to fetch saved answers for resume:",
                            resumeErr
                        );


                        if (
                            mountedRef.current
                        ) {

                            setSavedAnswers(
                                null
                            );

                            setSavedTimeSpent(
                                null
                            );
                        }
                    }
                }

            } catch (
            err
            ) {

                console.error(
                    err
                );


                if (
                    !mountedRef.current
                ) {

                    return;
                }


                toast.error(
                    "Some error happened while fetching exam details."
                );


                setExamError(
                    err.message
                );

            } finally {

                if (
                    mountedRef.current
                ) {

                    setLoading(
                        false
                    );
                }
            }
        };


    useEffect(() => {

        window.scrollTo({
            top:
                0,

            behavior:
                "instant",
        });


        fetchExamDetails();

    }, []);


    const requestCameraAndMicPermission =
        async () => {

            const result =
                await Swal.fire({
                    title:
                        "Camera and Microphone",

                    text:
                        isProctoringExam
                            ? "This is a proctored exam. The Skolariq Proctor application will handle your camera and microphone. Your browser will not access the camera."
                            : "Do you want to start the exam and enable your camera and microphone?",

                    icon:
                        undefined,

                    showCancelButton:
                        true,

                    confirmButtonText:
                        isProctoringExam
                            ? "Yes, continue"
                            : "Yes, start exam",

                    cancelButtonText:
                        "No, cancel",

                    customClass: {
                        title:
                            "swal2-custom-title",
                    },
                });


            if (
                !result.isConfirmed
            ) {

                return false;
            }


            if (
                isProctoringExam
            ) {

                console.log(
                    "[PROCTOR] Browser camera access skipped. Native Proctor application will own the camera."
                );

                return true;
            }


            if (
                !navigator
                    .mediaDevices
            ) {

                toast.error(
                    "Camera and microphone access is not supported in this browser."
                );

                return false;
            }


            const devices =
                await navigator
                    .mediaDevices
                    .enumerateDevices();


            const hasCamera =
                devices.some(
                    (
                        d
                    ) =>
                        d.kind ===
                        "videoinput"
                );


            const hasMic =
                devices.some(
                    (
                        d
                    ) =>
                        d.kind ===
                        "audioinput"
                );


            if (
                !hasCamera &&
                !hasMic
            ) {

                toast.error(
                    "No camera and microphone devices found. Cannot start exam."
                );

                return false;
            }


            if (
                !hasCamera
            ) {

                toast.error(
                    "No camera device found. Cannot start exam."
                );

                return false;
            }


            if (
                !hasMic
            ) {

                toast.error(
                    "No microphone device found. Cannot start exam."
                );

                return false;
            }


            const stream =
                await navigator
                    .mediaDevices
                    .getUserMedia({
                        video:
                            true,

                        audio:
                            true,
                    });


            if (
                stream
            ) {

                stream
                    .getTracks()
                    .forEach(
                        (
                            track
                        ) =>
                            track.stop()
                    );
            }


            return true;
        };


    const getMediaPermissionMessage =
        (
            err
        ) => {

            const errName =
                err?.name;


            if (
                errName ===
                "NotAllowedError" ||
                errName ===
                "PermissionDeniedError"
            ) {

                return "Camera or microphone permission was denied. Please allow access in your browser and try again.";
            }


            if (
                errName ===
                "NotFoundError" ||
                errName ===
                "DevicesNotFoundError"
            ) {

                return "No usable camera or microphone was found. Please connect a working device and try again.";
            }


            if (
                errName ===
                "NotReadableError" ||
                errName ===
                "TrackStartError"
            ) {

                return "Your camera or microphone is already in use by another application. Close other apps that use camera/mic and try again.";
            }


            if (
                errName ===
                "OverconstrainedError"
            ) {

                return "Your camera or microphone does not meet the required constraints. Try a different device or reset your browser settings.";
            }


            if (
                errName ===
                "AbortError"
            ) {

                return "The request to access camera or microphone was aborted. Please try again.";
            }


            if (
                err
                    ?.message
                    ?.toLowerCase()
                    .includes(
                        "denied"
                    )
            ) {

                return "You need to allow camera and microphone access from your browser to start the exam.";
            }


            return (
                err?.message ||
                "You need to allow camera and microphone access to start the exam."
            );
        };


    const launchProctoringApplication =
        async () => {

            const launchStartedAt =
                Date.now();


            const getElapsedMs =
                () =>
                    Date.now() -
                    launchStartedAt;


            const maskToken =
                (token) => {

                    if (
                        !token
                    ) {
                        return null;
                    }


                    const tokenString =
                        String(
                            token
                        );


                    if (
                        tokenString.length <=
                        30
                    ) {

                        return tokenString;
                    }


                    return `${tokenString.slice(
                        0,
                        18
                    )}...${tokenString.slice(
                        -12
                    )}`;
                };


            console.log(
                "============================================================"
            );

            console.log(
                "[PROCTOR DEBUG] launchProctoringApplication() ENTERED"
            );

            console.log(
                "[PROCTOR DEBUG] Timestamp:",
                new Date().toISOString()
            );

            console.log(
                "[PROCTOR DEBUG] Current browser URL:",
                window.location.href
            );

            console.log(
                "[PROCTOR DEBUG] document.visibilityState:",
                document.visibilityState
            );

            console.log(
                "[PROCTOR DEBUG] document.hidden:",
                document.hidden
            );

            console.log(
                "[PROCTOR DEBUG] document.hasFocus():",
                document.hasFocus()
            );

            console.log(
                "[PROCTOR DEBUG] isProctoringExam:",
                isProctoringExam
            );


            if (
                !isProctoringExam
            ) {

                console.warn(
                    "[PROCTOR DEBUG] ABORTING: This is not a proctoring exam."
                );

                return false;
            }


            let localUserData =
                {};


            try {

                const rawUserData =
                    localStorage.getItem(
                        "userData"
                    );


                console.log(
                    "[PROCTOR DEBUG] userData exists:",
                    !!rawUserData
                );


                localUserData =
                    JSON.parse(
                        rawUserData ||
                        "{}"
                    );

            } catch (
            userDataError
            ) {

                console.error(
                    "[PROCTOR DEBUG] Failed to parse userData:",
                    userDataError
                );


                localUserData =
                    {};
            }


            const studentId =
                Number(
                    localUserData
                        ?.user_id
                );


            const examId =
                Number(
                    id
                );


            const scheduleIdNumber =
                Number(
                    schedule_id
                );


            const slotId =
                Number(
                    selecetdSlotDetails
                        ?.id
                );


            console.log(
                "[PROCTOR DEBUG] Resolved launch parameters:",
                {
                    studentId,
                    examId,
                    scheduleId:
                        scheduleIdNumber,
                    slotId,
                }
            );


            console.log(
                "[PROCTOR DEBUG] Selected slot:",
                selecetdSlotDetails
            );


            if (
                !studentId
            ) {

                console.error(
                    "[PROCTOR DEBUG] Student ID is missing/invalid:",
                    studentId
                );


                throw new Error(
                    "Student information missing. Please login again."
                );
            }


            if (
                !slotId
            ) {

                console.error(
                    "[PROCTOR DEBUG] Slot ID is missing/invalid:",
                    slotId
                );


                throw new Error(
                    "Your exam slot information is missing."
                );
            }


            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] Calling createProctorSessionToken()`
            );


            let sessionResponse;


            try {

                sessionResponse =
                    await createProctorSessionToken(
                        {
                            exam_id:
                                examId,

                            schedule_id:
                                scheduleIdNumber,

                            slot_id:
                                slotId,
                        }
                    );


                console.log(
                    `[PROCTOR DEBUG +${getElapsedMs()}ms] createProctorSessionToken() completed`
                );

            } catch (
            sessionError
            ) {

                console.error(
                    `[PROCTOR DEBUG +${getElapsedMs()}ms] createProctorSessionToken() FAILED:`,
                    sessionError
                );


                throw sessionError;
            }


            console.log(
                "[PROCTOR DEBUG] Session response summary:",
                {
                    hasResponse:
                        !!sessionResponse,

                    hasToken:
                        !!sessionResponse
                            ?.token,

                    tokenType:
                        typeof sessionResponse
                            ?.token,

                    tokenLength:
                        sessionResponse
                            ?.token
                            ? String(
                                sessionResponse
                                    .token
                            ).length
                            : 0,

                    maskedToken:
                        maskToken(
                            sessionResponse
                                ?.token
                        ),

                    proctor_session_id:
                        sessionResponse
                            ?.proctor_session_id,

                    success:
                        sessionResponse
                            ?.success,

                    message:
                        sessionResponse
                            ?.message,
                }
            );


            if (
                !sessionResponse
                    ?.token
            ) {

                console.error(
                    "[PROCTOR DEBUG] Token missing from session response."
                );


                throw new Error(
                    sessionResponse
                        ?.message ||
                    "Unable to create secure proctoring session."
                );
            }


            if (
                !sessionResponse
                    ?.proctor_session_id
            ) {

                console.error(
                    "[PROCTOR DEBUG] proctor_session_id missing from session response."
                );


                throw new Error(
                    "Secure proctor session id was not returned by the server."
                );
            }


            const rawToken =
                String(
                    sessionResponse
                        .token
                );


            console.log(
                "[PROCTOR DEBUG] Token integrity checks:",
                {
                    length:
                        rawToken.length,

                    startsWithWhitespace:
                        /^\s/.test(
                            rawToken
                        ),

                    endsWithWhitespace:
                        /\s$/.test(
                            rawToken
                        ),

                    containsSpace:
                        rawToken.includes(
                            " "
                        ),

                    containsNewLine:
                        rawToken.includes(
                            "\n"
                        ) ||
                        rawToken.includes(
                            "\r"
                        ),

                    trimmedLength:
                        rawToken.trim()
                            .length,

                    rawEqualsTrimmed:
                        rawToken ===
                        rawToken.trim(),

                    dotCount:
                        (
                            rawToken.match(
                                /\./g
                            ) ||
                            []
                        ).length,

                    maskedToken:
                        maskToken(
                            rawToken
                        ),
                }
            );


            const tokenParts =
                rawToken.split(
                    "."
                );


            console.log(
                "[PROCTOR DEBUG] JWT structure:",
                {
                    parts:
                        tokenParts.length,

                    headerLength:
                        tokenParts[0]
                            ?.length,

                    payloadLength:
                        tokenParts[1]
                            ?.length,

                    signatureLength:
                        tokenParts[2]
                            ?.length,
                }
            );


            const createdProctorSessionId =
                String(
                    sessionResponse
                        .proctor_session_id
                );


            console.log(
                "[PROCTOR DEBUG] Created proctor session ID:",
                createdProctorSessionId
            );


            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] Calling setupBrowserProctorSocket()`
            );


            try {

                setStartupPhase("Connecting to the secure assessment service...");
                await new Promise((resolve, reject) => {
                    const timeoutId = setTimeout(() => reject(new Error("Unable to join the secure assessment session. Please try again.")), 10000);
                    try {
                        setupBrowserProctorSocket({
                            token: sessionResponse.token,
                            proctorSessionId: createdProctorSessionId,
                            onJoined: () => { clearTimeout(timeoutId); resolve(); },
                            onError: (error) => { clearTimeout(timeoutId); reject(error); },
                        });
                    } catch (error) {
                        clearTimeout(timeoutId);
                        reject(error);
                    }
                });
                if (!mountedRef.current) return false;
                setStartupPhase("Opening Skolariq Proctor. Allow the browser to open the application if prompted.");


                console.log(
                    `[PROCTOR DEBUG +${getElapsedMs()}ms] setupBrowserProctorSocket() returned successfully`
                );

            } catch (
            socketSetupError
            ) {

                console.error(
                    "[PROCTOR DEBUG] setupBrowserProctorSocket() threw an error:",
                    socketSetupError
                );


                throw socketSetupError;
            }


            setProctoringSessionId(
                createdProctorSessionId
            );


            console.log(
                "[PROCTOR DEBUG] React proctoringSessionId state requested:",
                createdProctorSessionId
            );


            const encodedToken =
                encodeURIComponent(
                    rawToken
                );


            const protocolUrl =
                `skolariq-dev-proctor://launch?token=${encodedToken}`;


            console.log(
                "[PROCTOR DEBUG] Protocol construction:",
                {
                    rawTokenLength:
                        rawToken.length,

                    encodedTokenLength:
                        encodedToken.length,

                    encodedEqualsRaw:
                        encodedToken ===
                        rawToken,

                    protocolUrlLength:
                        protocolUrl.length,

                    protocolPrefixCorrect:
                        protocolUrl.startsWith(
                            "skolariq-dev-proctor://launch?token="
                        ),

                    containsPercentEncoding:
                        encodedToken.includes(
                            "%"
                        ),
                }
            );


            console.log(
                "[PROCTOR DEBUG] Masked protocol URL:",
                `skolariq-dev-proctor://launch?token=${maskToken(
                    encodedToken
                )}`
            );


            console.log(
                "[PROCTOR DEBUG] Protocol URL first 80 chars:",
                protocolUrl.slice(
                    0,
                    80
                )
            );


            console.log(
                "[PROCTOR DEBUG] Protocol URL last 40 chars:",
                protocolUrl.slice(
                    -40
                )
            );


            console.log(
                "[PROCTOR DEBUG] IMPORTANT URL CHARACTER CHECK:",
                {
                    containsSpace:
                        protocolUrl.includes(
                            " "
                        ),

                    containsNewline:
                        protocolUrl.includes(
                            "\n"
                        ) ||
                        protocolUrl.includes(
                            "\r"
                        ),

                    containsTab:
                        protocolUrl.includes(
                            "\t"
                        ),

                    endsWithWhitespace:
                        /\s$/.test(
                            protocolUrl
                        ),
                }
            );


            setProctoringLaunchActive(
                false
            );


            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] Preparing browser external-protocol launch`
            );


            return new Promise(
                (
                    resolve,
                    reject
                ) => {

                    let launchDetected =
                        false;


                    let blurDetected =
                        false;


                    let pageHideDetected =
                        false;


                    let visibilityHiddenDetected =
                        false;


                    const markLaunchDetected =
                        (
                            source
                        ) => {

                            launchDetected =
                                true;


                            console.log(
                                `[PROCTOR DEBUG +${getElapsedMs()}ms] Launch signal detected:`,
                                source
                            );


                            console.log(
                                "[PROCTOR DEBUG] Browser state at launch signal:",
                                {
                                    visibilityState:
                                        document.visibilityState,

                                    hidden:
                                        document.hidden,

                                    hasFocus:
                                        document.hasFocus(),
                                }
                            );
                        };


                    const handleBlur =
                        () => {

                            blurDetected =
                                true;


                            markLaunchDetected(
                                "window.blur"
                            );
                        };


                    const handlePageHide =
                        (
                            event
                        ) => {

                            pageHideDetected =
                                true;


                            console.log(
                                "[PROCTOR DEBUG] pagehide event:",
                                {
                                    persisted:
                                        event
                                            ?.persisted,
                                }
                            );


                            markLaunchDetected(
                                "window.pagehide"
                            );
                        };


                    const handleVisibilityChange =
                        () => {

                            console.log(
                                `[PROCTOR DEBUG +${getElapsedMs()}ms] visibilitychange event:`,
                                {
                                    visibilityState:
                                        document.visibilityState,

                                    hidden:
                                        document.hidden,

                                    hasFocus:
                                        document.hasFocus(),
                                }
                            );


                            if (
                                document.hidden
                            ) {

                                visibilityHiddenDetected =
                                    true;


                                markLaunchDetected(
                                    "document.visibilitychange -> hidden"
                                );
                            }
                        };


                    const cleanup =
                        () => {

                            console.log(
                                `[PROCTOR DEBUG +${getElapsedMs()}ms] Cleaning launch detection listeners`
                            );


                            window.removeEventListener(
                                "blur",
                                handleBlur
                            );


                            window.removeEventListener(
                                "pagehide",
                                handlePageHide
                            );


                            document.removeEventListener(
                                "visibilitychange",
                                handleVisibilityChange
                            );
                        };


                    window.addEventListener(
                        "blur",
                        handleBlur
                    );


                    window.addEventListener(
                        "pagehide",
                        handlePageHide
                    );


                    document.addEventListener(
                        "visibilitychange",
                        handleVisibilityChange
                    );


                    console.log(
                        `[PROCTOR DEBUG +${getElapsedMs()}ms] Launch detection listeners attached`
                    );


                    console.log(
                        "[PROCTOR DEBUG] Browser state BEFORE protocol navigation:",
                        {
                            visibilityState:
                                document.visibilityState,

                            hidden:
                                document.hidden,

                            hasFocus:
                                document.hasFocus(),
                        }
                    );


                    try {

                        console.log(
                            `[PROCTOR DEBUG +${getElapsedMs()}ms] About to execute window.location.href = protocolUrl`
                        );


                        console.log(
                            "[PROCTOR DEBUG] protocolUrl type:",
                            typeof protocolUrl
                        );


                        console.log(
                            "[PROCTOR DEBUG] protocolUrl length:",
                            protocolUrl.length
                        );


                        window.location.href =
                            protocolUrl;


                        console.log(
                            `[PROCTOR DEBUG +${getElapsedMs()}ms] window.location.href assignment DID NOT THROW`
                        );


                        setTimeout(
                            () => {

                                console.log(
                                    `[PROCTOR DEBUG +${getElapsedMs()}ms] Browser state 500ms after protocol assignment:`,
                                    {
                                        browserHref:
                                            window.location.href,

                                        visibilityState:
                                            document.visibilityState,

                                        hidden:
                                            document.hidden,

                                        hasFocus:
                                            document.hasFocus(),

                                        launchDetected,
                                    }
                                );

                            },
                            500
                        );


                        setTimeout(
                            () => {

                                console.log(
                                    `[PROCTOR DEBUG +${getElapsedMs()}ms] Browser state 2000ms after protocol assignment:`,
                                    {
                                        browserHref:
                                            window.location.href,

                                        visibilityState:
                                            document.visibilityState,

                                        hidden:
                                            document.hidden,

                                        hasFocus:
                                            document.hasFocus(),

                                        launchDetected,
                                    }
                                );

                            },
                            2000
                        );


                    } catch (
                    error
                    ) {

                        console.error(
                            `[PROCTOR DEBUG +${getElapsedMs()}ms] window.location.href assignment THREW:`,
                            error
                        );


                        cleanup();


                        reject(
                            error
                        );


                        return;
                    }


                    setTimeout(
                        () => {

                            console.log(
                                "============================================================"
                            );

                            console.log(
                                `[PROCTOR DEBUG +${getElapsedMs()}ms] 10-SECOND NATIVE APPLICATION RESPONSE CHECK`
                            );

                            console.log(
                                "[PROCTOR DEBUG] Launch detection summary:",
                                {
                                    launchDetected,
                                    blurDetected,
                                    pageHideDetected,
                                    visibilityHiddenDetected,
                                    nativeStartupSignalReceived:
                                        startupSignalRef.current,

                                    currentBrowserHref:
                                        window.location.href,

                                    visibilityState:
                                        document.visibilityState,

                                    hidden:
                                        document.hidden,

                                    hasFocus:
                                        document.hasFocus(),
                                }
                            );

                            cleanup();

                            if (
                                proctorTerminationHandledRef.current ||
                                secureCompletionConfirmedRef.current
                            ) {
                                resolve(false);
                                return;
                            }

                            if (
                                startupErrorRef.current
                            ) {
                                reject(
                                    new Error(
                                        startupErrorRef.current
                                    )
                                );
                                return;
                            }

                            if (
                                startupSignalRef.current
                            ) {

                                console.log(
                                    "[PROCTOR DEBUG] RESULT: Native Skolariq Proctor startup status received."
                                );

                                proctorApplicationMissingRef.current =
                                    false;

                                if (
                                    mountedRef.current
                                ) {

                                    setProctorApplicationMissing(
                                        false
                                    );

                                    setProctoringLaunchActive(
                                        true
                                    );
                                }

                                resolve(
                                    true
                                );

                                return;
                            }

                            const missingApplicationMessage =
                                "Skolariq Proctor could not be opened. If the application is not installed on this computer, please download and install Skolariq Proctor before starting the assessment.";

                            console.error(
                                "[PROCTOR DEBUG] RESULT: No native startup status was received within 10 seconds."
                            );

                            console.error(
                                "[PROCTOR DEBUG] Browser focus/blur is not treated as proof that the native application started."
                            );

                            startupErrorRef.current =
                                missingApplicationMessage;

                            proctorApplicationMissingRef.current =
                                true;

                            if (
                                mountedRef.current
                            ) {

                                setProctorApplicationMissing(
                                    true
                                );

                                setStartupMessages(
                                    []
                                );

                                setStartupPhase(
                                    ""
                                );

                                setStartupError(
                                    missingApplicationMessage
                                );

                                setProctoringLaunchActive(
                                    false
                                );
                            }

                            reject(
                                new Error(
                                    missingApplicationMessage
                                )
                            );

                        },
                        10000
                    );
                }
            );
        };


    const handleProctoringLaunch =
        async () => {
            if (startupAttemptRef.current) return false;
            startupAttemptRef.current = true;
            startupSignalRef.current = false;
            startupErrorRef.current = "";
            proctorApplicationMissingRef.current = false;
            setProctorApplicationMissing(false);
            setStartupMessages([]);
            setStartupError("");
            setStartupPhase("Creating your secure assessment session...");
            setStartupVisible(true);
            try {

                const launched =
                    await launchProctoringApplication();


                if (
                    launched &&
                    mountedRef.current
                ) {

                    setProctoringLaunchActive(
                        true
                    );
                }


                return true;

            } catch (
            error
            ) {

                console.error(
                    "Unable to launch proctoring application:",
                    error
                );


                if (
                    mountedRef.current
                ) {

                    setProctoringLaunchActive(
                        false
                    );

                    setProctoringSessionId(
                        null
                    );

                    activeProctorSessionIdRef.current =
                        null;


                    cleanupBrowserProctorSocket();
                }


                const message =
                    startupErrorRef.current ||
                    error?.message ||
                    "Unable to open Skolariq Proctor. Please try again.";

                startupErrorRef.current =
                    message;

                if (
                    mountedRef.current
                ) {

                    setStartupError(
                        message
                    );
                }

                if (
                    !proctorApplicationMissingRef.current
                ) {

                    await Swal.fire({
                        icon:
                            "error",

                        title:
                            "Unable to Open Proctoring Application",

                        text:
                            message,

                        confirmButtonText:
                            "OK",
                    });
                }


                return false;
            }
        };


    const extractStartedExamSections =
        useCallback(
            (response) => {

                const possibleRoots = [
                    response,
                    response?.data,
                    Array.isArray(response?.data)
                        ? response.data[0]
                        : null,
                    response?.exam,
                    response?.data?.exam,
                    response?.assessment,
                    response?.data?.assessment,
                ].filter(Boolean);


                for (
                    const root of possibleRoots
                ) {

                    const sections =
                        root
                            ?.test_question_bank?.[0]
                            ?.test_questions;


                    if (
                        Array.isArray(sections)
                    ) {

                        return sections;
                    }
                }


                return null;
            },
            []
        );


    const performAssessmentStart =
        useCallback(
            async () => {

                if (
                    !examDetails
                ) {

                    return false;
                }


                if (
                    isMockTest
                ) {

                    const isDemoInstitute =
                        isTrue(
                            examDetails?.is_demo_institute
                        );

                    const attemptSources =
                        [
                            examDetails,
                            participationStatus,
                        ];

                    const rawCanAttempt =
                        pickFirstDefined(
                            attemptSources,
                            [
                                "can_attempt",
                            ]
                        );

                    const hasCanAttemptFlag =
                        rawCanAttempt !==
                        undefined;

                    const rawAttemptsRemaining =
                        pickFirstDefined(
                            attemptSources,
                            [
                                "attempts_remaining",
                            ]
                        );

                    const hasAttemptsRemaining =
                        rawAttemptsRemaining !==
                        undefined &&
                        rawAttemptsRemaining !==
                        null &&
                        rawAttemptsRemaining !==
                        "";

                    const attemptsRemaining =
                        hasAttemptsRemaining
                            ? Number(
                                rawAttemptsRemaining
                            )
                            : null;

                    const attemptBlocked =
                        !isDemoInstitute &&
                        (
                            (
                                hasCanAttemptFlag &&
                                !isTrue(
                                    rawCanAttempt
                                )
                            ) ||
                            (
                                hasAttemptsRemaining &&
                                Number.isFinite(
                                    attemptsRemaining
                                ) &&
                                attemptsRemaining <= 0
                            )
                        );


                    if (
                        attemptBlocked
                    ) {

                        const message =
                            isCompanyPaper
                                ? "You have used all available attempts for this company paper."
                                : "You have used all available attempts for this mock test.";


                        if (
                            proctorMode
                        ) {

                            setExamError(
                                message
                            );

                        } else {

                            toast.error(
                                message
                            );
                        }


                        return false;
                    }
                }


                try {

                    setExamStartLoading(
                        true
                    );


                    let localUserData =
                        {};


                    try {

                        localUserData =
                            JSON.parse(
                                localStorage.getItem(
                                    "userData"
                                ) ||
                                "{}"
                            );

                    } catch {

                        localUserData =
                            {};
                    }


                    const studentId =
                        Number(
                            localUserData
                                ?.user_id
                        );


                    if (
                        !studentId
                    ) {

                        throw new Error(
                            "Student information is missing. Please restart the secure exam session."
                        );
                    }


                    const payload =
                    {
                        student_id:
                            studentId,

                        test_id:
                            id,

                        start_date:
                            examDetails
                                .start_date,

                        end_date:
                            examDetails
                                .end_date,

                        schedule_id,
                    };


                    const response =
                        await startStudentExam(
                            payload
                        );


                    if (
                        !mountedRef.current
                    ) {

                        return false;
                    }


                    if (
                        !response?.success
                    ) {

                        throw new Error(
                            response
                                ?.message ||
                            "Could not record participation."
                        );
                    }


                    const startResponseSections =
                        extractStartedExamSections(
                            response
                        );


                    if (
                        !Array.isArray(
                            startResponseSections
                        )
                    ) {

                        throw new Error(
                            "The exam was started, but the question paper was not returned by the start-test API."
                        );
                    }


                    setStartedExamSections(
                        startResponseSections
                    );


                    if (
                        response?.token
                    ) {

                        localStorage.setItem(
                            "access_token",
                            response.token
                        );
                    }


                    if (
                        isMockTest
                    ) {

                        setSavedAnswers(
                            null
                        );

                        setSavedTimeSpent(
                            null
                        );

                        setParticipationStatus(
                            null
                        );

                        setParticipationVerificationFailed(
                            false
                        );

                        setCompletedExam(
                            false
                        );

                        setTerminatedExam(
                            false
                        );

                        setAdminResumeAvailable(
                            false
                        );

                        setSelfResumeState({
                            active:
                                false,

                            remainingSeconds:
                                null,

                            testParticipation:
                                null,
                        });

                        resetResumeElapsedTracking();

                        setIsExamStarted(
                            true
                        );


                        return true;
                    }


                    setExamStartLoading(
                        false
                    );

                    setParticipationChecking(
                        true
                    );


                    const verification =
                        await getVerifiedParticipationStatus();


                    console.log(
                        "Participation verification result:",
                        verification
                    );


                    if (
                        !mountedRef.current
                    ) {

                        return false;
                    }


                    if (
                        verification
                            .isVerified
                    ) {

                        setParticipationStatus(
                            null
                        );

                        setParticipationVerificationFailed(
                            false
                        );

                        captureAdditionalResumeTimeSpent();

                        setIsExamStarted(
                            true
                        );


                        return true;
                    }


                    setIsExamStarted(
                        false
                    );

                    setParticipationStatus(
                        verification
                            .raw
                    );

                    setParticipationVerificationFailed(
                        true
                    );


                    throw new Error(
                        "Your participation was not recorded properly. Please reload the page or contact the administrator."
                    );

                } catch (
                err
                ) {

                    console.error(
                        "Assessment start failed:",
                        err
                    );


                    if (
                        mountedRef.current
                    ) {

                        if (
                            proctorMode
                        ) {

                            setExamError(
                                err
                                    ?.message ||
                                "Unable to start the secure assessment."
                            );

                        } else {

                            toast.error(
                                err
                                    ?.message ||
                                "Unable to start the exam."
                            );
                        }
                    }


                    return false;

                } finally {

                    if (
                        mountedRef.current
                    ) {

                        setExamStartLoading(
                            false
                        );

                        setParticipationChecking(
                            false
                        );
                    }
                }
            },
            [
                examDetails,
                id,
                schedule_id,
                isMockTest,
                isCompanyPaper,
                participationStatus,
                getVerifiedParticipationStatus,
                captureAdditionalResumeTimeSpent,
                resetResumeElapsedTracking,
                proctorMode,
                extractStartedExamSections,
                isTrue,
            ]
        );


    const handleSelfResumeStart =
        async () => {

            if (
                !isSupportedBrowser
            ) {

                toast.error(
                    `You are using ${browserName}. Please switch to Google Chrome or Microsoft Edge to resume the exam.`
                );

                return;
            }


            if (
                Number(
                    selfResumeState
                        .remainingSeconds ||
                    0
                ) <= 0
            ) {

                setSelfResumeState(
                    (
                        prev
                    ) => ({
                        ...prev,

                        active:
                            false,

                        remainingSeconds:
                            0,
                    })
                );


                setTerminatedExam(
                    true
                );


                return;
            }


            if (
                proctorMode
            ) {

                await performAssessmentStart();

                return;
            }


            try {

                setExamStartLoading(
                    true
                );


                const permissionGranted =
                    await requestCameraAndMicPermission();


                if (
                    !permissionGranted
                ) {

                    return;
                }


                if (
                    !mountedRef.current
                ) {

                    return;
                }


                if (
                    isProctoringExam
                ) {

                    await handleProctoringLaunch();

                    return;
                }


                await performAssessmentStart();

            } catch (
            err
            ) {

                if (
                    !mountedRef.current
                ) {

                    return;
                }


                toast.error(
                    getMediaPermissionMessage(
                        err
                    )
                );

            } finally {

                if (
                    mountedRef.current
                ) {

                    setExamStartLoading(
                        false
                    );
                }
            }
        };


    const handleExamStart =
        async () => {

            if (
                !isSupportedBrowser
            ) {

                toast.error(
                    `You are using ${browserName}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
                );

                return;
            }


            if (
                proctorMode
            ) {

                await performAssessmentStart();

                return;
            }


            try {

                const permissionGranted =
                    await requestCameraAndMicPermission();


                if (
                    !permissionGranted
                ) {

                    return;
                }


                if (
                    isProctoringExam
                ) {

                    await handleProctoringLaunch();

                    return;
                }


                await performAssessmentStart();

            } catch (
            err
            ) {

                toast.error(
                    getMediaPermissionMessage(
                        err
                    )
                );
            }
        };


    useEffect(() => {

        if (
            !proctorMode
        ) {

            return;
        }


        if (
            loading ||
            !examDetails ||
            isExamStarted ||
            completedExam ||
            terminatedExam ||
            participationVerificationFailed
        ) {

            return;
        }


        if (
            proctorAutoStartAttemptedRef.current
        ) {

            return;
        }


        if (
            !isProctoringExam
        ) {

            proctorAutoStartAttemptedRef.current =
                true;

            setExamError(
                "This assessment is not configured for secure proctoring."
            );

            return;
        }


        if (
            !isSupportedBrowser
        ) {

            proctorAutoStartAttemptedRef.current =
                true;

            setExamError(
                "The secure assessment requires Microsoft Edge or Google Chrome."
            );

            return;
        }


        if (
            !proctorSocketReady ||
            !proctorTrackingReady
        ) {

            return;
        }


        if (
            isMockTest
        ) {

            proctorAutoStartAttemptedRef.current =
                true;

            performAssessmentStart();

            return;
        }


        if (
            selfResumeState.active
        ) {

            const remainingSeconds =
                Number(
                    selfResumeState
                        .remainingSeconds ||
                    0
                );


            if (
                remainingSeconds <=
                0
            ) {

                return;
            }


            proctorAutoStartAttemptedRef.current =
                true;

            performAssessmentStart();

            return;
        }


        if (
            serverOffsetMs ===
            null
        ) {

            return;
        }


        if (
            !selecetdSlotDetails
        ) {

            proctorAutoStartAttemptedRef.current =
                true;

            setExamError(
                "No valid exam slot was found for this secure assessment."
            );

            return;
        }


        if (
            slotStatus ===
            "expired"
        ) {

            proctorAutoStartAttemptedRef.current =
                true;

            setExamError(
                "Your selected exam slot has already expired."
            );

            return;
        }


        if (
            slotStatus ===
            "upcoming"
        ) {

            proctorAutoStartAttemptedRef.current =
                true;

            setExamError(
                "Your selected exam slot has not started yet."
            );

            return;
        }


        if (
            slotStatus !==
            "ongoing"
        ) {

            return;
        }


        proctorAutoStartAttemptedRef.current =
            true;


        performAssessmentStart();

    }, [
        proctorMode,
        loading,
        examDetails,
        isExamStarted,
        completedExam,
        terminatedExam,
        participationVerificationFailed,
        isProctoringExam,
        isSupportedBrowser,
        proctorSocketReady,
        proctorTrackingReady,
        isMockTest,
        selfResumeState.active,
        selfResumeState
            .remainingSeconds,
        serverOffsetMs,
        selecetdSlotDetails,
        slotStatus,
        performAssessmentStart,
        captureAdditionalResumeTimeSpent,
    ]);


    const renderProctorProcessMonitorMessage =
        () => {

            if (
                !proctorProcessMonitorMessage
            ) {

                return null;
            }


            return (
                <div className="fixed top-5 right-5 z-[10050] w-[calc(100%-2rem)] max-w-md pointer-events-none">
                    <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-2xl">
                        <div className="flex items-start gap-3 px-4 py-4 md:px-5">
                            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg font-extrabold text-amber-700">
                                !
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-700">
                                        Proctoring Notice
                                    </span>
                                </div>

                                <p className="mt-2 break-words text-sm font-semibold leading-6 text-slate-800 md:text-[15px]">
                                    {proctorProcessMonitorMessage}
                                </p>
                            </div>
                        </div>

                        <div className="h-1 w-full overflow-hidden bg-amber-50">
                            <div
                                key={proctorProcessMonitorMessage}
                                className="h-full w-full origin-left bg-amber-400"
                                style={{
                                    animation:
                                        "proctorProcessMonitorCountdown 4.5s linear forwards",
                                }}
                            />
                        </div>
                    </div>

                    <style>
                        {`
                            @keyframes proctorProcessMonitorCountdown {
                                from {
                                    transform: scaleX(1);
                                }
                                to {
                                    transform: scaleX(0);
                                }
                            }
                        `}
                    </style>
                </div>
            );
        };


    if (secureCompletionPhase === "closed" || (secureCompletionPhase === "closing" && !proctorMode)) {
        const closed = secureCompletionPhase === "closed";
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50 px-4 py-10">
                <div role="status" aria-live="polite" className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl md:p-10">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl font-bold text-emerald-700">{closed ? "✓" : <Spinner />}</div>
                    <h1 className="mt-6 text-2xl font-extrabold text-slate-900">{closed ? "Your exam is complete" : "Exam submitted successfully"}</h1>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{closed ? "The secure session has closed. Skolariq Proctor will open your assessments center in your normal browser." : "Skolariq Proctor is finalizing evidence and releasing the secure assessment environment. Please keep the application open."}</p>
                    {closed && !proctorMode && <div className="mt-6"><Button label="Go to assessments" onClick={() => navigate("/student/assessments-center/?exam-completed=true", { replace: true })} /></div>}
                </div>
            </div>
        );
    }

    if (
        loading
    ) {

        return (
            <div className="flex min-h-screen w-full justify-center items-center bg-gray-50">
                <Spinner />
            </div>
        );
    }


    if (
        examError
    ) {

        return (
            <ErrorComponent
                message={
                    examError
                }
            />
        );
    }


    if (
        proctorProcessTerminated
    ) {

        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-amber-50 px-4 py-10">

                <div className="w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-red-200 overflow-hidden">

                    <div className="px-8 md:px-10 pt-10 pb-8 text-center">

                        <div className="mx-auto h-20 w-20 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">

                            <div className="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center text-white text-xl font-bold">
                                !
                            </div>

                        </div>


                        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm font-semibold">

                            Secure proctoring session closed

                        </div>


                        <h1 className="mt-5 text-2xl md:text-4xl font-extrabold text-slate-900">

                            Your secure exam session is closed

                        </h1>


                        <p className="mt-4 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">

                            The Skolariq Proctor kiosk session has been closed.
                            This page received the closure event from the secure
                            proctoring session in real time.

                        </p>

                    </div>


                    <div className="mx-6 md:mx-10 mb-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-5">

                        <div className="flex items-start gap-4">

                            <div className="h-10 w-10 shrink-0 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold">

                                !

                            </div>


                            <div className="text-left">

                                <p className="font-semibold text-slate-800">

                                    Please go back to continue again

                                </p>


                                <p className="mt-1 text-sm text-slate-600 leading-relaxed">

                                    Go back to the Assessments page and start or
                                    resume the secure exam again. Do not continue
                                    from this old launcher page because its proctor
                                    session is no longer active.

                                </p>

                            </div>

                        </div>

                    </div>


                    <div className="border-t border-slate-100 bg-slate-50 px-8 md:px-10 py-6 flex justify-center">

                        <Button
                            label="Go Back"
                            onClick={() =>
                                navigate(
                                    "/student/assessments-center"
                                )
                            }
                            className="px-12 py-3 text-base font-semibold"
                        />

                    </div>

                </div>

            </div>
        );
    }


    if (
        !isSupportedBrowser
    ) {

        return (
            <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

                <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-4 items-center">

                    <span className="text-xl md:text-2xl font-extrabold text-red-700 mb-2 text-center">

                        Unsupported browser detected

                    </span>


                    <p className="text-sm md:text-base text-gray-700 text-center">

                        You are currently using{" "}

                        <span className="font-semibold">
                            {
                                browserName
                            }
                        </span>

                        . This exam can only be taken using{" "}

                        <span className="font-semibold">
                            Google Chrome
                        </span>

                        {" "}or{" "}

                        <span className="font-semibold">
                            Microsoft Edge
                        </span>

                        . Please switch your browser and try again.

                    </p>


                    {!proctorMode && (

                        <Button
                            label="Go Back"
                            onClick={() =>
                                navigate(
                                    -1
                                )
                            }
                            className="px-10 py-3 text-base font-semibold"
                        />

                    )}

                </div>

            </div>
        );
    }


    if (
        !isMockTest &&
        completedExam
    ) {

        return (
            <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

                <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center text-center border border-emerald-100">

                    <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center text-3xl">

                        ✓

                    </div>


                    <span className="text-2xl md:text-3xl font-extrabold text-emerald-700">

                        You have completed this test.

                    </span>


                    <p className="text-sm md:text-base text-gray-700">

                        Please wait for your results to be published.

                    </p>


                    <p className="text-sm text-gray-500">

                        If you believe this is a mistake, please contact your administrator.

                    </p>


                    {!proctorMode && (

                        <Button
                            label="Go Back"
                            onClick={() =>
                                navigate(
                                    "/student/assessments-center"
                                )
                            }
                            className="px-12 py-3 text-base font-semibold"
                        />

                    )}

                </div>

            </div>
        );
    }


    if (
        !isMockTest &&
        terminatedExam
    ) {

        return (
            <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

                <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center text-center border border-red-100">

                    <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center text-3xl">

                        !

                    </div>


                    <span className="text-2xl md:text-3xl font-extrabold text-red-700">

                        Your exam has been terminated.

                    </span>


                    <p className="text-sm md:text-base text-gray-700">

                        Your resume window has expired, so this exam can no longer be resumed automatically.

                    </p>


                    <p className="text-sm text-gray-500">

                        Please contact your administrator if you think this is a mistake.

                    </p>


                    {!proctorMode && (

                        <Button
                            label="Go Back"
                            onClick={() =>
                                navigate(
                                    "/student/assessments-center"
                                )
                            }
                            className="px-12 py-3 text-base font-semibold"
                        />

                    )}

                </div>

            </div>
        );
    }


    if (
        proctorMode &&
        !isExamStarted
    ) {

        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">

                {/* {renderProctorProcessMonitorMessage()} */}

                <div className="w-full max-w-xl rounded-[32px] bg-white shadow-2xl border border-indigo-100 p-8 md:p-10 text-center">

                    <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">

                        <Spinner />

                    </div>


                    <h1 className="mt-6 text-2xl md:text-3xl font-extrabold text-slate-900">

                        Preparing Secure Exam

                    </h1>


                    <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed">

                        {
                            !proctorSocketReady
                                ? "Your secure proctoring connection and assessment details are being verified."
                                : !proctorTrackingReady
                                    ? "The secure connection is ready. Starting violation tracking in the native proctor application."
                                    : "Your student details, exam configuration, selected slot and participation status are being verified."
                        }

                    </p>


                    <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-100 px-5 py-4 text-left">

                        <p className="text-sm font-semibold text-emerald-900">

                            {
                                !proctorSocketReady
                                    ? "Connecting to Skolariq Proctor"
                                    : !proctorTrackingReady
                                        ? "Starting secure proctor tracking"
                                        : "Skolariq Proctor is connected"
                            }

                        </p>


                        <p className="mt-1 text-xs md:text-sm text-emerald-700">

                            {
                                !proctorSocketReady
                                    ? "Please wait while the secure real-time proctoring connection is established."
                                    : !proctorTrackingReady
                                        ? "The kiosk has joined the secure session. Starting native violation tracking now."
                                        : "The secure real-time proctoring connection and native violation tracking are ready. The assessment will open automatically after the remaining checks are completed."
                            }

                        </p>

                    </div>


                    {(
                        proctorSocketConnecting ||
                        proctorTrackingStarting ||
                        examStartLoading ||
                        participationChecking
                    ) && (

                            <p className="mt-5 text-xs text-slate-400">

                                {
                                    proctorSocketConnecting
                                        ? "Establishing secure real-time proctoring connection..."
                                        : proctorTrackingStarting
                                            ? "Starting native violation tracking..."
                                            : "Recording and verifying your exam participation..."
                                }

                            </p>

                        )}

                </div>

            </div>
        );
    }


    if (isProctoringExam && !proctorMode && !isExamStarted && (startupVisible || proctoringLaunchActive)) {
        return (
            <ProctorStartupPanel
                messages={startupMessages}
                phase={startupPhase || "Waiting for the native application to report its status..."}
                error={startupError}
                notices={proctorProcessMonitorMessage}
                applicationMissing={proctorApplicationMissing}
                examName={examDetails?.test_name || examDetails?.name || `Exam ${id}`}
                onBack={() => navigate("/student/assessments-center")}
            />
        );
    }

    if (
        !isMockTest &&
        selfResumeState.active &&
        !isExamStarted &&
        !proctorMode
    ) {

        const remainingSeconds =
            Math.max(
                0,
                Number(
                    selfResumeState
                        .remainingSeconds ||
                    0
                )
            );


        const percentage =
            Math.max(
                0,

                Math.min(
                    100,

                    (
                        remainingSeconds /
                        600
                    ) *
                    100
                )
            );


        return (
            <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10">

                <div className="max-w-2xl w-full bg-white shadow-2xl rounded-[32px] p-8 md:p-10 flex flex-col gap-7 items-center text-center border border-indigo-100">

                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-sm font-semibold">

                        Resume window active

                    </div>


                    <div>

                        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">

                            Resume your interrupted exam

                        </h1>


                        <p className="mt-3 text-sm md:text-base text-gray-600 max-w-xl">

                            Your previous answers and progress have been loaded. Please resume before the timer expires.

                        </p>

                    </div>


                    <div className="w-full max-w-sm rounded-3xl bg-[#0F172A] text-white px-6 py-7 shadow-xl">

                        <p className="text-xs uppercase tracking-[0.25em] text-blue-200 font-semibold">

                            Time left to resume

                        </p>


                        <div className="mt-3 text-5xl md:text-6xl font-black font-mono tracking-tight">

                            {
                                formatResumeCountdown(
                                    remainingSeconds
                                )
                            }

                        </div>


                        <div className="mt-5 h-3 rounded-full bg-white/15 overflow-hidden">

                            <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
                                style={{
                                    width:
                                        `${percentage}%`,
                                }}
                            />

                        </div>

                    </div>


                    {
                        savedTimeSpent
                            ?.minutes !=
                        null && (

                            <p className="text-sm text-gray-500">

                                Time already spent in exam:{" "}

                                <span className="font-semibold text-gray-700">

                                    ~

                                    {
                                        Math.round(
                                            savedTimeSpent
                                                .minutes
                                        )
                                    }{" "}

                                    min

                                </span>

                            </p>

                        )
                    }


                    <div className="w-full rounded-2xl bg-blue-50 border border-blue-100 p-4 text-left text-sm text-blue-900">

                        <p className="font-semibold">

                            Before resuming

                        </p>


                        <p className="mt-1">

                            {
                                isProctoringExam
                                    ? "The Skolariq Proctor application will handle your camera and microphone. Your browser will not access the camera."
                                    : "Camera and microphone permission is required. The exam will open only after access is granted successfully."
                            }

                        </p>

                    </div>


                    <div className="flex flex-wrap justify-center gap-3">

                        <Button
                            label={
                                isProctoringExam
                                    ? "Resume Secure Exam"
                                    : "Resume Exam"
                            }
                            onClick={
                                handleSelfResumeStart
                            }
                            isLoading={
                                examStartLoading
                            }
                            disabled={
                                examStartLoading ||
                                remainingSeconds <=
                                0
                            }
                            className="px-12 py-3 text-base font-semibold"
                        />


                        <Button
                            label="Go Back"
                            onClick={() =>
                                navigate(
                                    "/student/assessments-center"
                                )
                            }
                            variant="secondary"
                        />

                    </div>

                </div>

            </div>
        );
    }


    if (
        participationVerificationFailed
    ) {

        return (
            <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

                <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center">

                    <span className="text-2xl md:text-3xl font-extrabold text-red-700 mb-2 text-center">

                        Your participation is not recorded properly

                    </span>


                    <p className="text-sm md:text-base text-gray-700 text-center">

                        Please reload the page or contact the administrator.

                    </p>


                    {!proctorMode && (

                        <div className="flex flex-wrap justify-center gap-3">

                            <Button
                                label="Reload Page"
                                onClick={() =>
                                    window.location.reload()
                                }
                                className="px-10 py-3 text-base font-semibold"
                            />


                            <Button
                                label="Go Back"
                                onClick={() =>
                                    navigate(
                                        "/student/assessments-center"
                                    )
                                }
                                variant="secondary"
                            />

                        </div>

                    )}

                </div>

            </div>
        );
    }


    if (
        !isMockTest &&
        participationStatus
            ?.participated &&
        !adminResumeAvailable &&
        !isExamStarted &&
        !participationChecking &&
        !proctorMode
    ) {

        return (
            <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

                <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-8 items-center">

                    <span className="text-2xl md:text-3xl font-extrabold text-green-700 mb-2 text-center">

                        You have already participated in this exam.

                    </span>


                    <p className="text-sm md:text-base text-gray-700 mb-4 text-center">

                        If you believe this is a mistake, please contact the administrator.

                    </p>


                    <Button
                        label="Go Back"
                        onClick={() =>
                            navigate(
                                "/student/assessments-center"
                            )
                        }
                        className="px-12 py-3 text-base font-semibold"
                    />

                </div>

            </div>
        );
    }


    if (
        isExamStarted
    ) {

        return (
            <>
                {/* {renderProctorProcessMonitorMessage()} */}

                <ExamScreen
                    sections={
                        Array.isArray(
                            startedExamSections
                        )
                            ? startedExamSections
                            : []
                    }

                    testId={
                        id
                    }

                    schedule_id={
                        schedule_id
                    }

                    startDate={
                        examDetails
                            .start_date
                    }

                    endDate={
                        examDetails
                            .end_date
                    }

                    slotStartTime={
                        isMockTest
                            ? null
                            : selecetdSlotDetails
                                ?.slot_start_time
                    }

                    slotEndTime={
                        isMockTest
                            ? null
                            : selecetdSlotDetails
                                ?.slot_end_time
                    }

                    studentAnswers={
                        isMockTest
                            ? null
                            : savedAnswers
                    }

                    savedTimeSpent={
                        isMockTest
                            ? null
                            : savedTimeSpent
                    }

                    additionalResumeTimeSpentSeconds={
                        isMockTest
                            ? 0
                            : additionalResumeTimeSpentSeconds
                    }

                    is_proctored={
                        isProctoringExam
                    }

                    proctor_session_id={
                        isProctoringExam
                            ? proctoringSessionId
                            : "NULL"
                    }

                    onProctorExamCompleted={
                        handleProctorExamCompleted
                    }
                />
            </>
        );
    }


    const sectionsArray =
        Array.isArray(
            examDetails
                ?.test_question_bank?.[0]
                ?.test_questions
        )
            ? examDetails
                .test_question_bank[0]
                .test_questions
            : [];


    const totalQuestions =
        sectionsArray.reduce(
            (
                acc,
                section
            ) => {

                let count = 0;


                if (
                    section?.section_type ===
                    "non-coding"
                ) {

                    count =
                        section?.questions?.reduce(
                            (
                                innerCount,
                                question
                            ) => {

                                if (
                                    question?.type ===
                                    "grouped" &&
                                    Array.isArray(
                                        question?.sub_questions
                                    )
                                ) {

                                    return (
                                        innerCount +
                                        question
                                            .sub_questions
                                            .length
                                    );
                                }


                                return (
                                    innerCount +
                                    1
                                );
                            },
                            0
                        ) ??
                        section?.question_no ??
                        0;

                } else {

                    count =
                        section?.questions?.length ??
                        section?.question_no ??
                        0;
                }


                return (
                    acc +
                    (
                        typeof count ===
                            "number"
                            ? count
                            : 0
                    )
                );
            },
            0
        );


    const examDuration =
        examDetails?.duration ??
        examDetails?.duration_minutes ??
        examDetails?.test_duration ??
        null;


    const examTotalMarks =
        examDetails?.total_marks ??
        examDetails?.marks ??
        null;


    const assessmentInstructions =
        examDetails?.assessment_information ??
        examDetails?.assessmentInformation ??
        examDetails?.instructions ??
        examDetails?.instruction ??
        null;


    /*
     * Wording helpers. Logic is shared between mock tests and company
     * papers; only the visible text differs.
     */
    const testKindTitle =
        isCompanyPaper
            ? "Company Paper"
            : "Mock Test";


    const testKindLower =
        isCompanyPaper
            ? "company paper"
            : "mock test";


    const testKindPluralCapital =
        isCompanyPaper
            ? "Company papers"
            : "Mock tests";


    /*
     * Attempt information is read from the exam object first and then
     * from the participation-status response, so it works no matter
     * which of the two APIs the backend attaches it to.
     */
    const attemptInfoSources =
        [
            examDetails,
            participationStatus,
        ];


    /*
     * Attempt cards are now always shown for mock tests and company
     * papers. Values that the API did not return are displayed as "—"
     * instead of hiding the whole section.
     */
    const hasMockAttemptMetadata =
        isMockTest;


    const mockAttemptLimitRaw =
        pickFirstDefined(
            attemptInfoSources,
            [
                "attempt_limit_per_test",
                "attempt_limit",
                "max_attempts",
                "total_attempts_allowed",
            ]
        ) ??
        null;


    const mockAttemptsUsedRaw =
        pickFirstDefined(
            attemptInfoSources,
            [
                "attempts_used",
                "attempts_done",
                "attempts_taken",
                "attempt_count",
                "attempts_count",
            ]
        ) ??
        examDetails?.mock_attempt_counts?.total_count ??
        examDetails?.company_paper_attempt_counts?.total_count ??
        participationStatus?.mock_attempt_counts?.total_count ??
        participationStatus?.company_paper_attempt_counts?.total_count ??
        null;


    const mockAttemptsUsedKnown =
        mockAttemptsUsedRaw !== null &&
        mockAttemptsUsedRaw !== "" &&
        Number.isFinite(
            Number(
                mockAttemptsUsedRaw
            )
        );


    const mockAttemptsRemainingRaw =
        pickFirstDefined(
            attemptInfoSources,
            [
                "attempts_remaining",
                "attempts_left",
            ]
        ) ??
        null;


    const mockCanAttemptRaw =
        pickFirstDefined(
            attemptInfoSources,
            [
                "can_attempt",
            ]
        );


    const mockAttemptLimit =
        mockAttemptLimitRaw !== null &&
            mockAttemptLimitRaw !== "" &&
            Number.isFinite(
                Number(
                    mockAttemptLimitRaw
                )
            )
            ? Math.max(
                0,
                Number(
                    mockAttemptLimitRaw
                )
            )
            : null;


    const mockAttemptsUsed =
        Number.isFinite(
            Number(
                mockAttemptsUsedRaw
            )
        )
            ? Math.max(
                0,
                Number(
                    mockAttemptsUsedRaw
                )
            )
            : 0;


    const mockAttemptsRemaining =
        mockAttemptsRemainingRaw !== null &&
            mockAttemptsRemainingRaw !== "" &&
            Number.isFinite(
                Number(
                    mockAttemptsRemainingRaw
                )
            )
            ? Math.max(
                0,
                Number(
                    mockAttemptsRemainingRaw
                )
            )
            : mockAttemptLimit !== null
                ? Math.max(
                    0,
                    mockAttemptLimit -
                    mockAttemptsUsed
                )
                : null;


    const isDemoInstitute =
        isTrue(
            examDetails?.is_demo_institute
        );


    const mockCanAttempt =
        !isMockTest
            ? true
            : isDemoInstitute
                ? true
                : mockCanAttemptRaw !== undefined
                    ? isTrue(
                        mockCanAttemptRaw
                    )
                    : mockAttemptsRemaining !== null
                        ? mockAttemptsRemaining > 0
                        : true;


    const summaryCardCount =
        2 +
        (
            sectionsArray.length > 0
                ? 2
                : 0
        ) +
        (
            hasMockAttemptMetadata
                ? 2
                : 0
        );


    const summaryGridClass =
        summaryCardCount >= 6
            ? "grid-cols-2 lg:grid-cols-3"
            : summaryCardCount === 4
                ? "grid-cols-2 lg:grid-cols-4"
                : "grid-cols-2";


    const attemptsUsedPercent =
        mockAttemptLimit !== null &&
            mockAttemptLimit > 0 &&
            mockAttemptsUsedKnown
            ? Math.min(
                100,
                Math.round(
                    (
                        mockAttemptsUsed /
                        mockAttemptLimit
                    ) *
                    100
                )
            )
            : null;


    const pad =
        (n) =>
            String(n).padStart(
                2,
                "0"
            );


    const canStartExam =
        isMockTest
            ? (
                mockCanAttempt &&
                !examStartLoading
            )
            : (
                !!selecetdSlotDetails &&
                slotStatus === "ongoing" &&
                !examStartLoading
            );


    const renderSlotInfo =
        () => {

            if (
                isMockTest
            ) {

                const panelClass =
                    mockCanAttempt
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-red-300 bg-red-50";


                const badgeClass =
                    mockCanAttempt
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-800";


                return (
                    <div
                        className={`mt-4 border rounded-2xl p-4 flex flex-col gap-3 text-sm md:text-base ${panelClass}`}
                    >

                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <p className="text-gray-700">

                                <span
                                    className={`font-semibold ${mockCanAttempt
                                        ? "text-emerald-800"
                                        : "text-red-800"
                                        }`}
                                >
                                    {testKindTitle}
                                </span>

                            </p>


                            <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass}`}
                            >

                                {
                                    mockCanAttempt
                                        ? mockAttemptsUsed > 0
                                            ? "Ready to retake"
                                            : "Ready to start"
                                        : "No attempts left"
                                }

                            </span>

                        </div>


                        {
                            hasMockAttemptMetadata && (

                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

                                    <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3">

                                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

                                            Attempts used

                                        </p>

                                        <p className="mt-1 text-lg font-bold text-gray-900">

                                            {
                                                mockAttemptsUsedKnown
                                                    ? mockAttemptsUsed
                                                    : "—"
                                            }

                                            {
                                                mockAttemptLimit !== null &&
                                                    !isDemoInstitute
                                                    ? ` / ${mockAttemptLimit}`
                                                    : ""
                                            }

                                        </p>

                                    </div>


                                    <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3">

                                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

                                            Remaining

                                        </p>

                                        <p
                                            className={`mt-1 text-lg font-bold ${mockCanAttempt
                                                ? "text-emerald-700"
                                                : "text-red-700"
                                                }`}
                                        >

                                            {
                                                isDemoInstitute
                                                    ? "Unlimited"
                                                    : mockAttemptsRemaining !== null
                                                        ? mockAttemptsRemaining
                                                        : "—"
                                            }

                                        </p>

                                    </div>


                                    <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3 col-span-2 md:col-span-1">

                                        <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

                                            Status

                                        </p>

                                        <p
                                            className={`mt-1 text-sm font-bold ${mockCanAttempt
                                                ? "text-emerald-700"
                                                : "text-red-700"
                                                }`}
                                        >

                                            {
                                                mockCanAttempt
                                                    ? "Attempt available"
                                                    : "Attempt limit reached"
                                            }

                                        </p>

                                    </div>

                                </div>

                            )
                        }


                        <p
                            className={`${mockCanAttempt
                                ? "text-emerald-700"
                                : "text-red-700"
                                } font-medium`}
                        >

                            {
                                mockCanAttempt
                                    ? `${testKindPluralCapital} can be taken without slot selection while attempts are available.`
                                    : `You have used all available attempts for this ${testKindLower}.`
                            }

                        </p>


                        {
                            isDemoInstitute && (

                                <p className="text-xs md:text-sm text-emerald-700">

                                    Your institute is a demo institute, so attempt limits do not apply and you can retake this {testKindLower} any number of times.

                                </p>

                            )
                        }

                    </div>
                );
            }


            if (
                !selecetdSlotDetails
            ) {

                return (
                    <p className="mt-4 text-sm md:text-base text-red-600">

                        No slot selected. Please choose a slot to see timing and status.

                    </p>
                );
            }


            const startStr =
                formatUtcSlotTime(
                    selecetdSlotDetails
                        .slot_start_time
                );


            const endStr =
                formatUtcSlotTime(
                    selecetdSlotDetails
                        .slot_end_time
                );


            const statusMap =
            {
                ongoing: {
                    label:
                        "Ongoing",

                    cls:
                        "text-green-700 bg-green-50",
                },

                expired: {
                    label:
                        "Expired",

                    cls:
                        "text-red-700 bg-red-50",
                },

                upcoming: {
                    label:
                        "Upcoming",

                    cls:
                        "text-blue-700 bg-blue-50",
                },
            };


            const {
                label:
                statusLabel,

                cls:
                statusClass,
            } =
                statusMap[
                slotStatus
                ] ||
                statusMap
                    .upcoming;


            return (
                <div className="mt-4 border border-gray-300 rounded-2xl p-4 bg-gray-50 flex flex-col gap-2 text-sm md:text-base">

                    <div className="flex items-center justify-between">

                        <p className="text-gray-700">

                            <span className="font-semibold">

                                Selected slot

                            </span>{" "}

                            {
                                startStr
                            }{" "}

                            –{" "}

                            {
                                endStr
                            }

                        </p>


                        <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}
                        >

                            {
                                statusLabel
                            }

                        </span>

                    </div>


                    {
                        serverTimeError && (

                            <p className="text-xs text-amber-500">

                                {
                                    serverTimeError
                                }

                            </p>

                        )
                    }


                    {
                        slotStatus ===
                        "upcoming" &&

                        timeLeft
                            .totalSeconds >
                        0 && (

                            <div className="mt-2 inline-flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 border border-blue-100">

                                <div className="flex flex-col">

                                    <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">

                                        Starts in

                                    </span>


                                    {
                                        timeLeft
                                            .days >=
                                            1 ? (

                                            <span className="text-lg font-bold text-blue-900">

                                                {
                                                    timeLeft
                                                        .days
                                                }{" "}

                                                day

                                                {
                                                    timeLeft
                                                        .days >
                                                        1
                                                        ? "s"
                                                        : ""
                                                }{" "}

                                                {
                                                    timeLeft
                                                        .hours
                                                }{" "}

                                                hour

                                                {
                                                    timeLeft
                                                        .hours !==
                                                        1
                                                        ? "s"
                                                        : ""
                                                }

                                            </span>

                                        ) : (

                                            <span className="text-2xl font-mono font-extrabold text-blue-900">

                                                {
                                                    pad(
                                                        timeLeft
                                                            .hours
                                                    )
                                                }

                                                :

                                                {
                                                    pad(
                                                        timeLeft
                                                            .minutes
                                                    )
                                                }

                                                :

                                                {
                                                    pad(
                                                        timeLeft
                                                            .seconds
                                                    )
                                                }

                                            </span>

                                        )
                                    }

                                </div>

                            </div>

                        )
                    }


                    {
                        slotStatus ===
                        "ongoing" && (

                            <div className="mt-2 inline-flex flex-col gap-2 rounded-xl bg-emerald-50 px-4 py-3 border border-emerald-100">

                                <p className="text-sm md:text-base text-emerald-800 font-medium">

                                    Your slot is currently active. You can start the exam now.

                                </p>


                                {
                                    isProctoringExam && (

                                        <p className="text-xs md:text-sm text-emerald-700">

                                            This exam requires the Skolariq Proctor application.
                                            Camera and microphone access will be handled by the native application.

                                        </p>

                                    )
                                }

                            </div>

                        )
                    }


                    {
                        slotStatus ===
                        "expired" && (

                            <p className="mt-2 text-sm md:text-base text-red-600">

                                This slot has expired. Please contact your administrator.

                            </p>

                        )
                    }

                </div>
            );
        };


    const renderResumeBanner =
        () => {

            if (
                isMockTest
            ) {

                return null;
            }


            if (
                !adminResumeAvailable &&
                !getResumeFlag(
                    participationStatus
                )
            ) {

                return null;
            }


            return (
                <div className="mb-2 flex items-start gap-3 p-4 bg-amber-50 border border-amber-300 rounded-2xl shadow-sm">

                    <div className="text-amber-500 text-xl mt-0.5 flex-shrink-0">

                        ⚠️

                    </div>


                    <div>

                        <p className="text-sm font-bold text-amber-800">

                            You are resuming a previous attempt

                        </p>


                        <p className="text-xs text-amber-700 mt-0.5">

                            Your previous answers and progress have been loaded.
                            You will continue from where you left off.

                            {
                                savedTimeSpent
                                    ?.minutes !=
                                null && (

                                    <span className="ml-1 font-semibold">

                                        Time already spent: ~

                                        {
                                            Math.round(
                                                savedTimeSpent
                                                    .minutes
                                            )
                                        }{" "}

                                        min.

                                    </span>

                                )
                            }

                        </p>

                    </div>

                </div>
            );
        };


    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

            {
                participationChecking && (

                    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center px-4">

                        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center gap-5 text-center border border-indigo-100">

                            <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">

                                <Spinner />

                            </div>


                            <div>

                                <h2 className="text-xl font-bold text-gray-900">

                                    Checking your participation

                                </h2>


                                <p className="mt-2 text-sm text-gray-600">

                                    Please wait while we verify your exam participation before opening the exam screen.

                                </p>

                            </div>

                        </div>

                    </div>

                )
            }


            <ModalComponent
                isOpen={
                    slotsModalOpen
                }
                onClose={() =>
                    setSlotsModalOpen(
                        false
                    )
                }
            >

                <SlotsModal
                    allSlots={
                        allSlots
                    }
                    closeModal={() => {

                        setSlotsModalOpen(
                            false
                        );

                        fetchExamDetails();
                    }}
                />

            </ModalComponent>


            <div className="max-w-4xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6">

                <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800">

                    {
                        examDetails
                            ?.test_name ||
                        examDetails
                            ?.name ||
                        "Exam overview"
                    }


                    {
                        isMockTest && (

                            <span
                                className={`ml-2 px-3 py-1 text-xs md:text-sm rounded-full font-semibold ${isCompanyPaper
                                    ? "bg-teal-100 text-teal-800"
                                    : "bg-yellow-100 text-yellow-800"
                                    }`}
                            >

                                {
                                    isCompanyPaper
                                        ? "Company paper"
                                        : "Mock test"
                                }

                            </span>

                        )
                    }


                    {
                        isProctoringExam && (

                            <span className="ml-2 px-3 py-1 bg-indigo-100 text-indigo-800 text-xs md:text-sm rounded-full font-semibold">

                                Proctored

                            </span>

                        )
                    }

                </h1>


                {
                    renderResumeBanner()
                }


                {
                    isProctoringExam && (

                        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4">

                            <div className="flex items-start gap-3">

                                <div className="h-9 w-9 shrink-0 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">

                                    ✓

                                </div>


                                <div>

                                    <p className="font-semibold text-indigo-900">

                                        Secure proctoring required

                                    </p>


                                    <p className="mt-1 text-sm text-indigo-700">

                                        When you start this exam, the installed Skolariq Proctor application will be launched.
                                        The native application will open and control the camera.
                                        This browser will not request camera access.

                                    </p>

                                </div>

                            </div>

                        </div>

                    )
                }


                {isProctoringExam && !proctorMode && !isExamStarted && (
                    <ProctorSetupTrialCard disabled={examStartLoading || participationChecking || startupVisible || proctoringLaunchActive} />
                )}

                <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">

                    <div
                        className={`grid gap-4 ${summaryGridClass}`}
                    >

                        {/* Duration */}
                        <div className="group rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                            <div className="flex items-start justify-between gap-3">

                                <div>

                                    <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-blue-600 font-bold">
                                        Duration
                                    </p>

                                    <div className="mt-2 flex items-baseline gap-1">

                                        <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

                                            {
                                                examDuration !== null &&
                                                    examDuration !== undefined &&
                                                    examDuration !== ""
                                                    ? examDuration
                                                    : "—"
                                            }

                                        </span>

                                        {
                                            examDuration !== null &&
                                            examDuration !== undefined &&
                                            examDuration !== "" && (

                                                <span className="text-sm font-semibold text-slate-500">
                                                    min
                                                </span>

                                            )
                                        }

                                    </div>

                                </div>


                                <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg shrink-0">
                                    ⏱
                                </div>

                            </div>

                        </div>


                        {/* Total Marks */}
                        <div className="group rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                            <div className="flex items-start justify-between gap-3">

                                <div>

                                    <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-violet-600 font-bold">
                                        Total Marks
                                    </p>

                                    <div className="mt-2">

                                        <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

                                            {
                                                examTotalMarks !== null &&
                                                    examTotalMarks !== undefined &&
                                                    examTotalMarks !== ""
                                                    ? examTotalMarks
                                                    : "—"
                                            }

                                        </span>

                                    </div>

                                </div>


                                <div className="h-10 w-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg shrink-0">
                                    ★
                                </div>

                            </div>

                        </div>


                        {/* Old API compatibility: Sections */}
                        {
                            sectionsArray.length > 0 && (

                                <div className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                                    <div className="flex items-start justify-between gap-3">

                                        <div>

                                            <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-slate-500 font-bold">
                                                Sections
                                            </p>

                                            <p className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
                                                {sectionsArray.length}
                                            </p>

                                        </div>


                                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
                                            §
                                        </div>

                                    </div>

                                </div>

                            )
                        }


                        {/* Old API compatibility: Questions */}
                        {
                            sectionsArray.length > 0 && (

                                <div className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                                    <div className="flex items-start justify-between gap-3">

                                        <div>

                                            <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-slate-500 font-bold">
                                                Questions
                                            </p>

                                            <p className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
                                                {totalQuestions}
                                            </p>

                                        </div>


                                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
                                            ?
                                        </div>

                                    </div>

                                </div>

                            )
                        }


                        {/* Mock / Company Paper Attempts Used */}
                        {
                            hasMockAttemptMetadata && (

                                <div className="group rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                                    <div className="flex items-start justify-between gap-3">

                                        <div className="min-w-0 flex-1">

                                            <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-amber-700 font-bold">
                                                Attempts Used
                                            </p>

                                            <div className="mt-2 flex items-baseline gap-1.5">

                                                <span className="text-2xl md:text-3xl font-extrabold text-slate-900">
                                                    {
                                                        mockAttemptsUsedKnown
                                                            ? mockAttemptsUsed
                                                            : "—"
                                                    }
                                                </span>

                                                {
                                                    mockAttemptLimit !== null &&
                                                    !isDemoInstitute && (

                                                        <span className="text-sm font-bold text-slate-400">
                                                            / {mockAttemptLimit}
                                                        </span>

                                                    )
                                                }

                                            </div>


                                            {
                                                attemptsUsedPercent !== null &&
                                                !isDemoInstitute && (

                                                    <div className="mt-3 h-1.5 w-full rounded-full bg-amber-100 overflow-hidden">

                                                        <div
                                                            className={`h-full rounded-full transition-all duration-500 ${attemptsUsedPercent >= 100
                                                                ? "bg-red-500"
                                                                : "bg-amber-500"
                                                                }`}
                                                            style={{
                                                                width:
                                                                    `${attemptsUsedPercent}%`,
                                                            }}
                                                        />

                                                    </div>

                                                )
                                            }


                                            <p className="mt-2 text-[11px] text-slate-500">

                                                {
                                                    isDemoInstitute
                                                        ? "No attempt limit for your institute"
                                                        : mockAttemptsUsedKnown
                                                            ? mockAttemptsUsed === 1
                                                                ? "1 attempt completed"
                                                                : `${mockAttemptsUsed} attempts completed`
                                                            : "Attempt data not available"
                                                }

                                            </p>

                                        </div>


                                        <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold shrink-0">
                                            ↻
                                        </div>

                                    </div>

                                </div>

                            )
                        }


                        {/* Mock / Company Paper Attempts Remaining */}
                        {
                            hasMockAttemptMetadata && (

                                <div
                                    className={`group rounded-2xl border p-4 md:p-5 transition-all duration-200 hover:shadow-md ${mockCanAttempt
                                        ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white"
                                        : "border-red-200 bg-gradient-to-br from-red-50 to-white"
                                        }`}
                                >

                                    <div className="flex items-start justify-between gap-3">

                                        <div className="min-w-0 flex-1">

                                            <p
                                                className={`text-[11px] md:text-xs uppercase tracking-[0.08em] font-bold ${mockCanAttempt
                                                    ? "text-emerald-700"
                                                    : "text-red-700"
                                                    }`}
                                            >
                                                Attempts Left
                                            </p>


                                            <div className="mt-2 flex items-baseline gap-1.5">

                                                <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

                                                    {
                                                        isDemoInstitute
                                                            ? "∞"
                                                            : mockAttemptsRemaining !== null
                                                                ? mockAttemptsRemaining
                                                                : "—"
                                                    }

                                                </span>


                                                {
                                                    !isDemoInstitute &&
                                                    mockAttemptLimit !== null && (

                                                        <span className="text-sm font-bold text-slate-400">
                                                            of {mockAttemptLimit}
                                                        </span>

                                                    )
                                                }

                                            </div>


                                            <span
                                                className={`mt-2 inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${mockCanAttempt
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-red-100 text-red-700"
                                                    }`}
                                            >

                                                {
                                                    mockCanAttempt
                                                        ? isDemoInstitute
                                                            ? "Unlimited"
                                                            : "Available"
                                                        : "Limit reached"
                                                }

                                            </span>

                                        </div>


                                        <div
                                            className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${mockCanAttempt
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            {
                                                mockCanAttempt
                                                    ? "✓"
                                                    : "!"
                                            }
                                        </div>

                                    </div>

                                </div>

                            )
                        }


                    </div>

                </div>


                {
                    sectionsArray.length >
                    0 && (

                        <div className="w-full bg-white shadow-md rounded-2xl p-6">

                            <h2 className="text-xl font-semibold mb-3 text-gray-800 text-left">

                                Sections overview

                            </h2>


                            <div className="grid grid-cols-5 font-semibold text-gray-600 border-b pb-2 mb-2 text-xs md:text-sm">

                                <span>
                                    Section name
                                </span>

                                <span>
                                    Type
                                </span>

                                <span>
                                    Questions
                                </span>

                                <span>
                                    Marks
                                </span>

                                <span>
                                    Duration (mins)
                                </span>

                            </div>


                            {
                                sectionsArray.map(
                                    (
                                        section,
                                        index
                                    ) => {

                                        const questionCount =
                                            section
                                                ?.section_type ===
                                                "non-coding"

                                                ? section
                                                    ?.questions
                                                    ?.reduce(
                                                        (
                                                            count,
                                                            question
                                                        ) => {

                                                            if (
                                                                question
                                                                    .type ===
                                                                "grouped" &&
                                                                question
                                                                    .sub_questions
                                                            ) {

                                                                return (
                                                                    count +
                                                                    question
                                                                        .sub_questions
                                                                        .length
                                                                );
                                                            }


                                                            return (
                                                                count +
                                                                1
                                                            );
                                                        },
                                                        0
                                                    ) ??
                                                section
                                                    ?.question_no ??
                                                0

                                                : section
                                                    ?.questions
                                                    ?.length ??
                                                section
                                                    ?.question_no ??
                                                0;


                                        return (
                                            <div
                                                key={
                                                    index
                                                }
                                                className={`grid grid-cols-5 py-2 rounded-xl items-center transition-all hover:bg-gray-50 text-xs md:text-sm ${index %
                                                    2 ===
                                                    0
                                                    ? "bg-gray-100/50"
                                                    : "bg-transparent"
                                                    }`}
                                            >

                                                <span className="text-gray-800 font-medium">

                                                    {
                                                        section
                                                            .section_name ||
                                                        "Untitled section"
                                                    }

                                                </span>


                                                <span className="text-gray-700">

                                                    {
                                                        capitalizeFirstLetter(
                                                            section
                                                                .section_type
                                                        ) ||
                                                        "N/A"
                                                    }

                                                </span>


                                                <span className="text-gray-700">

                                                    {
                                                        questionCount
                                                    }

                                                </span>


                                                <span className="text-gray-700">

                                                    {
                                                        section
                                                            .marks ??
                                                        "-"
                                                    }

                                                </span>


                                                <span className="text-gray-700">

                                                    {
                                                        section
                                                            .duration ??
                                                        "-"
                                                    }

                                                </span>

                                            </div>
                                        );
                                    }
                                )
                            }

                        </div>

                    )
                }


                <div className="mt-3 rounded-2xl text-gray-800 leading-relaxed">

                    <div className="w-auto shadow-lg border border-gray-200 p-4 rounded-xl mb-4">

                        <h2 className="text-xl font-semibold mb-2">

                            Instructions

                        </h2>


                        {
                            assessmentInstructions ? (

                                <HtmlRenderer
                                    html={
                                        assessmentInstructions
                                    }
                                />

                            ) : (

                                <p className="text-sm md:text-base text-gray-700">

                                    No instructions available.

                                </p>

                            )
                        }

                    </div>


                    <div className="mt-4 space-y-4 text-sm md:text-base text-gray-700 border border-gray-200 rounded-xl shadow-xl p-5">

                        <p className="text-lg font-semibold text-gray-800">

                            Read the instructions carefully before you proceed to take the exam.
                            The questions are of MCQ type. You will be given options, mark the correct option.
                            Use the following buttons to navigate within the exam.

                        </p>


                        <div className="w-full flex justify-center">

                            <img
                                src={
                                    examButtonsImage
                                }
                                alt="Exam action buttons"
                                className="w-full max-w-3xl rounded-lg border border-gray-200"
                            />

                        </div>


                        <div className="w-full flex justify-center">

                            <img
                                src={
                                    examNavigationImage
                                }
                                alt="Exam navigation panel"
                                className="w-full max-w-xs rounded-lg border border-gray-200"
                            />

                        </div>


                        <ul className="list-disc list-inside space-y-1">

                            <li>

                                <span className="font-semibold">

                                    Mark for Review

                                </span>{" "}

                                In case you want to review the question later.

                            </li>


                            <li>

                                <span className="font-semibold">

                                    Previous

                                </span>{" "}

                                Navigate to the previous question.

                            </li>


                            <li>

                                <span className="font-semibold">

                                    Next

                                </span>{" "}

                                Navigate to the next question.

                            </li>


                            <li>

                                <span className="font-semibold">

                                    Submit Test

                                </span>{" "}

                                The assessment will be submitted. Use it carefully.

                            </li>


                            <li>

                                <span className="font-semibold">

                                    Submit Section

                                </span>{" "}

                                The section will be submitted and moved to next section.
                                You can't go back to the submitted section.
                                Use it carefully.

                            </li>


                            <li>

                                <span className="font-semibold">

                                    Remaining Time

                                </span>{" "}

                                The clock reflects the amount of time left in the test.

                            </li>


                            <li>

                                <span className="font-semibold">

                                    Report an Error

                                </span>{" "}

                                Click if you want to see the complete question paper.

                            </li>

                        </ul>

                    </div>

                </div>


                {
                    renderSlotInfo()
                }


                <div className="flex justify-center mt-6 gap-3">

                    {
                        !isMockTest &&
                        !selecetdSlotDetails && (

                            <Button
                                label="Choose Slot"
                                onClick={() =>
                                    setSlotsModalOpen(
                                        true
                                    )
                                }
                                className="px-10 py-3 text-base font-semibold"
                            />

                        )
                    }


                    <Button
                        label={
                            participationChecking
                                ? "Checking Participation..."

                                : isMockTest

                                    ? !mockCanAttempt
                                        ? "No Attempts Left"
                                        : mockAttemptsUsed > 0
                                            ? `Retake ${testKindTitle}`
                                            : `Start ${testKindTitle}`

                                    : isProctoringExam

                                        ? (
                                            adminResumeAvailable ||
                                            getResumeFlag(
                                                participationStatus
                                            )
                                        )
                                            ? "Resume Secure Exam"
                                            : "Start Secure Exam"

                                        : (
                                            adminResumeAvailable ||
                                            getResumeFlag(
                                                participationStatus
                                            )
                                        )
                                            ? "Resume Exam"
                                            : "Start Exam"
                        }

                        onClick={
                            handleExamStart
                        }

                        isLoading={
                            examStartLoading ||
                            participationChecking
                        }

                        disabled={
                            !canStartExam ||
                            participationChecking ||
                            (
                                !isMockTest &&
                                slotStatus !==
                                "ongoing"
                            )
                        }

                        className="px-10 py-3 text-base font-semibold"
                    />


                    <Button
                        label="Go Back"
                        onClick={() =>
                            navigate(
                                -1
                            )
                        }
                        variant="secondary"
                    />

                </div>

            </div>

        </div>
    );
};


export default AssessmentsNewPage;