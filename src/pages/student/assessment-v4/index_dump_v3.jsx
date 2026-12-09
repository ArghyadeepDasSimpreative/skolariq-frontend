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


//     const [
//         examDetails,
//         setExamDetails,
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

//     const [
//         isMockTest,
//         setIsMockTest,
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

//     /*
//      * Secure kiosk Socket.IO readiness.
//      *
//      * Normal assessment pages do not depend on this flag.
//      * In proctorMode, the exam is not allowed to auto-start
//      * until Node confirms that this browser joined the
//      * active proctor session room.
//      */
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

//     /*
//      * Secure kiosk tracking readiness.
//      *
//      * The kiosk first joins the proctor room. Only after Node
//      * confirms the room join do we emit proctor-tracking-start.
//      *
//      * The assessment will not auto-start until Node accepts that
//      * tracking start request.
//      */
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

//     /*
//      * Prevent duplicate secure-kiosk socket setup while
//      * React state changes during the same page lifecycle.
//      */
//     const proctorSocketSetupAttemptedRef =
//         useRef(false);

//     /*
//      * Keeps the currently active browser-side
//      * proctor session ID.
//      *
//      * A ref is used because socket callbacks must
//      * always see the newest session id without
//      * suffering from stale React closures.
//      */
//     const activeProctorSessionIdRef =
//         useRef(null);

//     /*
//      * Cleanup function for all listeners attached
//      * to the browser-side proctor socket.
//      */
//     const browserProctorSocketCleanupRef =
//         useRef(null);


//     /*
//      * ============================================================
//      * CLEANUP BROWSER PROCTOR SOCKET
//      * ============================================================
//      */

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
//             },
//             []
//         );


//     useEffect(() => {

//         mountedRef.current =
//             true;

//         return () => {

//             mountedRef.current =
//                 false;

//             /*
//              * AssessmentsNewPage owns the browser-side socket
//              * for both the normal launcher page and the secure
//              * kiosk route.
//              *
//              * Therefore always clean it up when this component
//              * actually leaves the page.
//              */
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


//     /*
//      * ============================================================
//      * BROWSER PROCTOR SOCKET
//      * ============================================================
//      *
//      * This is the important new part.
//      *
//      * The Node backend sends:
//      *
//      * proctor-process-terminated
//      *
//      * ONLY to:
//      *
//      * proctor_session_<proctor_session_id>
//      *
//      * Therefore the browser page from which Python was
//      * launched must ALSO join that exact room.
//      *
//      * We use the same short-lived proctor token returned
//      * by createProctorSessionToken().
//      *
//      * This also automatically re-joins the room after
//      * Socket.IO reconnects.
//      */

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


//                 /*
//                  * Never reuse a socket from an older
//                  * assessment/session.
//                  */

//                 cleanupBrowserProctorSocket();


//                 proctorTerminationHandledRef.current =
//                     false;

//                 activeProctorSessionIdRef.current =
//                     normalizedSessionId;


//                 /*
//                  * IMPORTANT:
//                  *
//                  * We use the newly-created PROCTOR TOKEN here,
//                  * not the ordinary previously stored browser
//                  * access token.
//                  */

//                 const socketInstance =
//                     initializeProctorSocket({
//                         token,
//                     });


//                 /*
//                  * Join this browser to the SAME room
//                  * that Python joins.
//                  */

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


//                 /*
//                  * ========================================================
//                  * LIVE KIOSK TERMINATION EVENT
//                  * ========================================================
//                  */

//                 const handleProctorProcessTerminated =
//                     (payload) => {

//                         if (
//                             !mountedRef.current
//                         ) {
//                             return;
//                         }


//                         const eventSessionId =
//                             payload
//                                 ?.proctor_session_id !=
//                                 null
//                                 ? String(
//                                     payload
//                                         .proctor_session_id
//                                 )
//                                 : null;


//                         const activeSessionId =
//                             activeProctorSessionIdRef.current;


//                         /*
//                          * Extra protection against any stale event.
//                          */

//                         if (
//                             eventSessionId &&
//                             activeSessionId &&
//                             eventSessionId !==
//                             activeSessionId
//                         ) {

//                             console.warn(
//                                 "[PROCTOR] Ignoring termination event for another session:",
//                                 eventSessionId
//                             );

//                             return;
//                         }


//                         /*
//                          * Prevent duplicate handling.
//                          */

//                         if (
//                             proctorTerminationHandledRef.current
//                         ) {
//                             return;
//                         }


//                         proctorTerminationHandledRef.current =
//                             true;


//                         console.warn(
//                             "[PROCTOR] Secure kiosk/proctor session closed. Updating launcher UI.",
//                             payload
//                         );


//                         /*
//                          * Immediately change React UI.
//                          */

//                         setProctoringLaunchActive(
//                             false
//                         );

//                         setIsExamStarted(
//                             false
//                         );

//                         setProctoringSessionId(
//                             null
//                         );

//                         activeProctorSessionIdRef.current =
//                             null;

//                         setProctorProcessTerminated(
//                             true
//                         );
//                     };


//                 /*
//                  * Optional logging for debugging.
//                  */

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


//                         /*
//                          * IMPORTANT:
//                          *
//                          * Native tracking must start only after Node
//                          * confirms this browser is actually inside the
//                          * secure proctor room.
//                          *
//                          * This runs again after Socket.IO reconnects,
//                          * because the browser must re-join the room and
//                          * Python can safely receive the idempotent start
//                          * signal again.
//                          */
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


//                 /*
//                  * Node sends this acknowledgment after validating
//                  * proctor-tracking-start and broadcasting it to the
//                  * other sockets in the room (including Python).
//                  */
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


//                 /*
//                  * When Socket.IO reconnects, room membership
//                  * is lost on the server.
//                  *
//                  * Therefore re-join the room after EVERY
//                  * successful reconnect.
//                  */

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


//                 const terminationCleanup =
//                     onProctorProcessTerminated(
//                         handleProctorProcessTerminated
//                     );


//                 /*
//                  * Socket may already be connected.
//                  */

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


//                         if (
//                             typeof terminationCleanup ===
//                             "function"
//                         ) {

//                             terminationCleanup();
//                         }
//                     };


//                 return socketInstance;
//             },
//             [
//                 id,
//                 schedule_id,
//                 cleanupBrowserProctorSocket,
//             ]
//         );


//     /*
//      * ============================================================
//      * SECURE KIOSK / PROCTOR-MODE SOCKET
//      * ============================================================
//      *
//      * ProctorBootstrapPage performs a hard redirect so the
//      * application can initialize the authenticated student
//      * session normally.
//      *
//      * A hard redirect destroys the bootstrap Socket.IO
//      * connection, therefore THIS page owns the persistent
//      * kiosk socket used during the actual exam.
//      *
//      * The bootstrap page stores the original short-lived
//      * proctor JWT and session identifiers in sessionStorage.
//      *
//      * Flow:
//      *
//      * 1. Read the original proctor token/session.
//      * 2. Validate route IDs against the stored session.
//      * 3. Connect using the PROCTOR token.
//      * 4. Join proctor_session_<id>.
//      * 5. Wait for Node's proctor-session-joined event.
//      * 6. Emit proctor-tracking-start to Node.
//      * 7. Node forwards that event to Python.
//      * 8. Wait for Node's proctor-tracking-start-accepted ack.
//      * 9. Only then allow the secure exam to auto-start.
//      *
//      * setupBrowserProctorSocket() is intentionally reused here
//      * because it is also the working socket path used by the
//      * original launcher browser. This preserves all existing
//      * proctor-violation handling inside proctorSocket.js.
//      * ============================================================
//      */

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

//                 /*
//                  * This is the critical new behavior.
//                  *
//                  * As soon as Node confirms that this kiosk has
//                  * joined the room, setupBrowserProctorSocket()
//                  * emits:
//                  *
//                  *     proctor-tracking-start
//                  *
//                  * Node then validates and forwards that signal
//                  * to Python in the same proctor session room.
//                  */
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


//     /*
//      * ============================================================
//      * SERVER TIME
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * BROWSER CHECK
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * SELF RESUME TIMER
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * SLOT TIMER
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * FETCH EXAM DETAILS
//      * ============================================================
//      */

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

//                 setProctoringSessionId(
//                     null
//                 );

//                 activeProctorSessionIdRef.current =
//                     null;

//                 proctorTerminationHandledRef.current =
//                     false;


//                 /*
//                  * If this is the normal browser launcher,
//                  * discard any old socket/room before
//                  * loading the assessment again.
//                  */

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
//                     examRes
//                         ?.data?.[0];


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


//                 const isMock =
//                     isTrue(
//                         participationRes
//                             ?.is_mock_test
//                     ) ||
//                     isTrue(
//                         exam
//                             ?.is_mock_test
//                     );


//                 setIsMockTest(
//                     isMock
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


//     /*
//      * ============================================================
//      * CAMERA / MICROPHONE
//      * ============================================================
//      */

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


//             /*
//              * Native app owns the camera for
//              * proctored exams.
//              */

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


//     /*
//      * ============================================================
//      * LAUNCH NATIVE PROCTOR
//      * ============================================================
//      */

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


//             /*
//              * ========================================================
//              * CREATE NATIVE PROCTOR SESSION
//              * ========================================================
//              */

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


//             /*
//              * Do not print the complete token here.
//              */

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


//             /*
//              * ========================================================
//              * TOKEN INTEGRITY CHECKS
//              * ========================================================
//              */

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


//             /*
//              * ========================================================
//              * SETUP BROWSER PROCTOR SOCKET
//              * ========================================================
//              */

//             console.log(
//                 `[PROCTOR DEBUG +${getElapsedMs()}ms] Calling setupBrowserProctorSocket()`
//             );


//             try {

//                 setupBrowserProctorSocket({
//                     token:
//                         sessionResponse
//                             .token,

//                     proctorSessionId:
//                         createdProctorSessionId,
//                 });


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


//             /*
//              * Store session ID for UI / existing behavior.
//              */

//             setProctoringSessionId(
//                 createdProctorSessionId
//             );


//             console.log(
//                 "[PROCTOR DEBUG] React proctoringSessionId state requested:",
//                 createdProctorSessionId
//             );


//             /*
//              * ========================================================
//              * BUILD CUSTOM PROTOCOL URL
//              * ========================================================
//              */

//             const encodedToken =
//                 encodeURIComponent(
//                     rawToken
//                 );


//             const protocolUrl =
//                 `skolariq-proctor://launch?token=${encodedToken}`;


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
//                             "skolariq-proctor://launch?token="
//                         ),

//                     containsPercentEncoding:
//                         encodedToken.includes(
//                             "%"
//                         ),
//                 }
//             );


//             console.log(
//                 "[PROCTOR DEBUG] Masked protocol URL:",
//                 `skolariq-proctor://launch?token=${maskToken(
//                     encodedToken
//                 )}`
//             );


//             /*
//              * This is useful to compare the beginning/end
//              * without exposing the complete JWT.
//              */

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


//             /*
//              * ========================================================
//              * EXTERNAL APPLICATION LAUNCH
//              * ========================================================
//              */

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


//                     /*
//                      * ====================================================
//                      * THIS IS THE ACTUAL CUSTOM PROTOCOL CALL
//                      * ====================================================
//                      */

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


//                         /*
//                          * Do NOT expect window.location.href itself
//                          * necessarily to become the custom protocol URL.
//                          * Browsers handle external schemes specially.
//                          */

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


//                     /*
//                      * Preserve existing 8-second launch detection
//                      * behavior.
//                      */

//                     setTimeout(
//                         () => {

//                             console.log(
//                                 "============================================================"
//                             );

//                             console.log(
//                                 `[PROCTOR DEBUG +${getElapsedMs()}ms] 8-SECOND LAUNCH CHECK`
//                             );


//                             console.log(
//                                 "[PROCTOR DEBUG] Launch detection summary:",
//                                 {
//                                     launchDetected,
//                                     blurDetected,
//                                     pageHideDetected,
//                                     visibilityHiddenDetected,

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
//                                 launchDetected
//                             ) {

//                                 console.log(
//                                     "[PROCTOR DEBUG] RESULT: Browser launch signal detected."
//                                 );


//                                 if (
//                                     mountedRef.current
//                                 ) {

//                                     console.log(
//                                         "[PROCTOR DEBUG] Setting proctoringLaunchActive = true"
//                                     );


//                                     setProctoringLaunchActive(
//                                         true
//                                     );

//                                 } else {

//                                     console.warn(
//                                         "[PROCTOR DEBUG] Component is no longer mounted."
//                                     );
//                                 }


//                                 console.log(
//                                     "[PROCTOR DEBUG] launchProctoringApplication() RESOLVING true"
//                                 );

//                                 console.log(
//                                     "============================================================"
//                                 );


//                                 resolve(
//                                     true
//                                 );


//                                 return;
//                             }


//                             console.error(
//                                 "[PROCTOR DEBUG] RESULT: No browser blur/pagehide/hidden signal was detected."
//                             );


//                             console.error(
//                                 "[PROCTOR DEBUG] IMPORTANT: This does NOT conclusively prove that Windows failed to open the native application."
//                             );


//                             console.error(
//                                 "[PROCTOR DEBUG] launchProctoringApplication() REJECTING because existing launch-detection logic timed out."
//                             );


//                             console.log(
//                                 "============================================================"
//                             );


//                             reject(
//                                 new Error(
//                                     "The Skolariq Proctor application could not be opened. Please make sure the application is installed."
//                                 )
//                             );

//                         },
//                         8000
//                     );
//                 }
//             );
//         };


//     const handleProctoringLaunch =
//         async () => {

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


//                     /*
//                      * Application did not launch.
//                      * The browser should not remain in
//                      * a stale proctor room.
//                      */

//                     cleanupBrowserProctorSocket();
//                 }


//                 await Swal.fire({
//                     icon:
//                         "error",

//                     title:
//                         "Unable to Open Proctoring Application",

//                     text:
//                         error?.message ||
//                         "The proctoring application could not be opened. Please make sure Skolariq Proctor is installed and try again.",

//                     confirmButtonText:
//                         "OK",
//                 });


//                 return false;
//             }
//         };


//     /*
//      * ============================================================
//      * ACTUAL EXAM START
//      * ============================================================
//      */

//     const performAssessmentStart =
//         useCallback(
//             async () => {

//                 if (
//                     !examDetails
//                 ) {

//                     return false;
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
//                 getVerifiedParticipationStatus,
//                 captureAdditionalResumeTimeSpent,
//                 resetResumeElapsedTracking,
//                 proctorMode,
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

//                 setParticipationVerificationFailed(
//                     false
//                 );

//                 captureAdditionalResumeTimeSpent();

//                 setIsExamStarted(
//                     true
//                 );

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


//                 setParticipationVerificationFailed(
//                     false
//                 );

//                 captureAdditionalResumeTimeSpent();

//                 setIsExamStarted(
//                     true
//                 );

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


//     /*
//      * ============================================================
//      * PROCTOR MODE AUTO START
//      * ============================================================
//      */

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


//         /*
//          * The secure exam must not start until this kiosk
//          * browser has connected to Socket.IO AND Node has
//          * confirmed its proctor room membership.
//          */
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

//             setParticipationVerificationFailed(
//                 false
//             );

//             captureAdditionalResumeTimeSpent();

//             setIsExamStarted(
//                 true
//             );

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


//     /*
//      * ============================================================
//      * LOADING
//      * ============================================================
//      */

//     if (
//         loading
//     ) {

//         return (
//             <div className="flex min-h-screen w-full justify-center items-center bg-gray-50">
//                 <Spinner />
//             </div>
//         );
//     }


//     /*
//      * ============================================================
//      * ERROR
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * LIVE PROCTOR / KIOSK CLOSED SCREEN
//      * ============================================================
//      *
//      * This screen now appears immediately when Python emits:
//      *
//      * proctor-process-terminated
//      *
//      * and Node broadcasts it into the shared proctor room.
//      */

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


//     /*
//      * ============================================================
//      * UNSUPPORTED BROWSER
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * COMPLETED EXAM
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * TERMINATED RESUME WINDOW
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * PROCTOR MODE PREPARATION SCREEN
//      * ============================================================
//      */

//     if (
//         proctorMode &&
//         !isExamStarted
//     ) {

//         return (
//             <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">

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


//     /*
//      * ============================================================
//      * SELF RESUME
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * PARTICIPATION VERIFICATION FAILURE
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * ALREADY PARTICIPATED
//      * ============================================================
//      */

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


//     /*
//      * ============================================================
//      * NORMAL BROWSER - PROCTOR APP RUNNING
//      * ============================================================
//      */

//     if (
//         isProctoringExam &&
//         proctoringLaunchActive &&
//         !proctorMode
//     ) {

//         return (
//             <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 px-4 py-10">

//                 <div className="w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-indigo-100 overflow-hidden">

//                     <div className="px-8 md:px-10 pt-10 pb-8 text-center">

//                         <div className="mx-auto h-20 w-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center">

//                             <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xl font-bold">

//                                 ✓

//                             </div>

//                         </div>


//                         <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs md:text-sm font-semibold">

//                             Secure proctoring session launched

//                         </div>


//                         <h1 className="mt-5 text-3xl md:text-4xl font-extrabold text-slate-900">

//                             Your exam is ongoing

//                         </h1>


//                         <p className="mt-4 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">

//                             Your proctored exam has been opened in the Skolariq Proctor application.
//                             The native application is responsible for camera access and proctoring.

//                         </p>

//                     </div>


//                     <div className="mx-8 md:mx-10 mb-8 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-5">

//                         <div className="flex items-start gap-4">

//                             <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold">

//                                 i

//                             </div>


//                             <div>

//                                 <p className="font-semibold text-slate-800">

//                                     Secure exam in progress

//                                 </p>


//                                 <p className="mt-1 text-sm text-slate-600 leading-relaxed">

//                                     The Skolariq Proctor application is handling the camera and proctoring process.
//                                     Do not attempt to start the exam again from this browser window.

//                                 </p>

//                             </div>

//                         </div>

//                     </div>


//                     <div className="border-t border-slate-100 bg-slate-50 px-8 md:px-10 py-5">

//                         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">

//                             <div>

//                                 <span className="text-slate-500">
//                                     Exam
//                                 </span>


//                                 <p className="font-semibold text-slate-800">

//                                     {
//                                         examDetails
//                                             ?.test_name ||
//                                         examDetails
//                                             ?.name ||
//                                         `Exam ${id}`
//                                     }

//                                 </p>

//                             </div>


//                             <div className="sm:text-right">

//                                 <span className="text-slate-500">
//                                     Proctor status
//                                 </span>


//                                 <p className="font-semibold text-emerald-700">

//                                     Application launched

//                                 </p>

//                             </div>

//                         </div>


//                         {
//                             proctoringSessionId && (

//                                 <p className="mt-4 text-[11px] text-slate-400 break-all">

//                                     Session:{" "}

//                                     {
//                                         proctoringSessionId
//                                     }

//                                 </p>

//                             )
//                         }

//                     </div>

//                 </div>

//             </div>
//         );
//     }


//     /*
//      * ============================================================
//      * EXAM SCREEN
//      * ============================================================
//      */

//     if (
//         isExamStarted
//     ) {

//         return (
//             <ExamScreen
//                 sections={
//                     examDetails
//                         ?.test_question_bank?.[0]
//                         ?.test_questions ||
//                     []
//                 }

//                 testId={
//                     id
//                 }

//                 schedule_id={
//                     schedule_id
//                 }

//                 startDate={
//                     examDetails
//                         .start_date
//                 }

//                 endDate={
//                     examDetails
//                         .end_date
//                 }

//                 slotStartTime={
//                     isMockTest
//                         ? null
//                         : selecetdSlotDetails
//                             ?.slot_start_time
//                 }

//                 slotEndTime={
//                     isMockTest
//                         ? null
//                         : selecetdSlotDetails
//                             ?.slot_end_time
//                 }

//                 studentAnswers={
//                     isMockTest
//                         ? null
//                         : savedAnswers
//                 }

//                 savedTimeSpent={
//                     isMockTest
//                         ? null
//                         : savedTimeSpent
//                 }

//                 additionalResumeTimeSpentSeconds={
//                     isMockTest
//                         ? 0
//                         : additionalResumeTimeSpentSeconds
//                 }

//                 is_proctored={
//                     isProctoringExam
//                 }

//                 proctor_session_id={
//                     isProctoringExam
//                         ? proctoringSessionId
//                         : "NULL"
//                 }
//             />
//         );
//     }


//     /*
//      * ============================================================
//      * NORMAL ASSESSMENT OVERVIEW
//      * ============================================================
//      */

//     const sectionsArray =
//         examDetails
//             ?.test_question_bank?.[0]
//             ?.test_questions ||
//         [];


//     const totalQuestions =
//         sectionsArray.reduce(
//             (
//                 acc,
//                 section
//             ) => {

//                 let count =
//                     0;


//                 if (
//                     section
//                         ?.section_type ===
//                     "non-coding"
//                 ) {

//                     count =
//                         section
//                             ?.questions
//                             ?.reduce(
//                                 (
//                                     innerCount,
//                                     question
//                                 ) => {

//                                     if (
//                                         question
//                                             .type ===
//                                         "grouped" &&
//                                         question
//                                             .sub_questions
//                                     ) {

//                                         return (
//                                             innerCount +
//                                             question
//                                                 .sub_questions
//                                                 .length
//                                         );
//                                     }


//                                     return (
//                                         innerCount +
//                                         1
//                                     );
//                                 },
//                                 0
//                             ) ??
//                         section
//                             ?.question_no ??
//                         0;

//                 } else {

//                     count =
//                         section
//                             ?.questions
//                             ?.length ??
//                         section
//                             ?.question_no ??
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


//     const pad =
//         (
//             n
//         ) =>
//             String(
//                 n
//             ).padStart(
//                 2,
//                 "0"
//             );


//     const canStartExam =
//         isMockTest ||
//         (
//             !!selecetdSlotDetails &&
//             slotStatus ===
//             "ongoing" &&
//             !examStartLoading
//         );


//     const renderSlotInfo =
//         () => {

//             if (
//                 isMockTest
//             ) {

//                 return (
//                     <div className="mt-4 border border-green-500 rounded-2xl p-4 bg-emerald-50 flex flex-col gap-2 text-sm md:text-base">

//                         <div className="flex items-center justify-between">

//                             <p className="text-gray-700">

//                                 <span className="font-semibold text-green-800">

//                                     Mock Test

//                                 </span>

//                             </p>


//                             <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">

//                                 Ready to start

//                             </span>

//                         </div>


//                         <p className="text-green-700 font-medium">

//                             Mock tests can be taken anytime. No slot selection or previous attempt check is required.

//                         </p>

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

//                             <span className="ml-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs md:text-sm rounded-full font-semibold">

//                                 Mock test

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


//                 <div className="flex flex-wrap justify-between text-gray-700 bg-gray-100 rounded-2xl p-4 text-sm md:text-base gap-2">

//                     <span>

//                         <span className="font-semibold">

//                             Total sections{" "}

//                         </span>


//                         {
//                             sectionsArray.length ||
//                             0
//                         }

//                     </span>


//                     <span>

//                         <span className="font-semibold">

//                             Total questions{" "}

//                         </span>


//                         {
//                             totalQuestions
//                         }

//                     </span>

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
//                             examDetails
//                                 ?.assessment_information ? (

//                                 <HtmlRenderer
//                                     html={
//                                         examDetails
//                                             .assessment_information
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

//                                 : isProctoringExam

//                                     ? (
//                                         adminResumeAvailable ||
//                                         getResumeFlag(
//                                             participationStatus
//                                         )
//                                     )
//                                         ? "Resume Secure Exam"
//                                         : "Start Secure Exam"

//                                     : !isMockTest &&
//                                         (
//                                             adminResumeAvailable ||
//                                             getResumeFlag(
//                                                 participationStatus
//                                             )
//                                         )
//                                         ? "Resume Exam"
//                                         : "Start Exam"
//                         }

//                         onClick={
//                             handleExamStart
//                         }

//                         isLoading={
//                             examStartLoading ||
//                             participationChecking
//                         }

//                         disabled={
//                             slotStatus !==
//                             "ongoing" ||
//                             !canStartExam ||
//                             participationChecking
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
    disconnectProctorSocket,
} from "../../../socket/proctorSocket.js";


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


    const [
        examDetails,
        setExamDetails,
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

    const [
        isMockTest,
        setIsMockTest,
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

    /*
     * Secure kiosk Socket.IO readiness.
     *
     * Normal assessment pages do not depend on this flag.
     * In proctorMode, the exam is not allowed to auto-start
     * until Node confirms that this browser joined the
     * active proctor session room.
     */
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

    /*
     * Secure kiosk tracking readiness.
     *
     * The kiosk first joins the proctor room. Only after Node
     * confirms the room join do we emit proctor-tracking-start.
     *
     * The assessment will not auto-start until Node accepts that
     * tracking start request.
     */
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

    /*
     * Prevent duplicate secure-kiosk socket setup while
     * React state changes during the same page lifecycle.
     */
    const proctorSocketSetupAttemptedRef =
        useRef(false);

    /*
     * Keeps the currently active browser-side
     * proctor session ID.
     *
     * A ref is used because socket callbacks must
     * always see the newest session id without
     * suffering from stale React closures.
     */
    const activeProctorSessionIdRef =
        useRef(null);

    /*
     * Cleanup function for all listeners attached
     * to the browser-side proctor socket.
     */
    const browserProctorSocketCleanupRef =
        useRef(null);


    /*
     * ============================================================
     * CLEANUP BROWSER PROCTOR SOCKET
     * ============================================================
     */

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
            },
            []
        );


    useEffect(() => {

        mountedRef.current =
            true;

        return () => {

            mountedRef.current =
                false;

            /*
             * AssessmentsNewPage owns the browser-side socket
             * for both the normal launcher page and the secure
             * kiosk route.
             *
             * Therefore always clean it up when this component
             * actually leaves the page.
             */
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


    /*
     * ============================================================
     * BROWSER PROCTOR SOCKET
     * ============================================================
     *
     * This is the important new part.
     *
     * The Node backend sends:
     *
     * proctor-process-terminated
     *
     * ONLY to:
     *
     * proctor_session_<proctor_session_id>
     *
     * Therefore the browser page from which Python was
     * launched must ALSO join that exact room.
     *
     * We use the same short-lived proctor token returned
     * by createProctorSessionToken().
     *
     * This also automatically re-joins the room after
     * Socket.IO reconnects.
     */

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


                /*
                 * Never reuse a socket from an older
                 * assessment/session.
                 */

                cleanupBrowserProctorSocket();


                proctorTerminationHandledRef.current =
                    false;

                activeProctorSessionIdRef.current =
                    normalizedSessionId;


                /*
                 * IMPORTANT:
                 *
                 * We use the newly-created PROCTOR TOKEN here,
                 * not the ordinary previously stored browser
                 * access token.
                 */

                const socketInstance =
                    initializeProctorSocket({
                        token,
                    });


                /*
                 * Join this browser to the SAME room
                 * that Python joins.
                 */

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


                /*
                 * ========================================================
                 * LIVE KIOSK TERMINATION EVENT
                 * ========================================================
                 */

                const handleProctorProcessTerminated =
                    (payload) => {

                        if (
                            !mountedRef.current
                        ) {
                            return;
                        }


                        const eventSessionId =
                            payload
                                ?.proctor_session_id !=
                                null
                                ? String(
                                    payload
                                        .proctor_session_id
                                )
                                : null;


                        const activeSessionId =
                            activeProctorSessionIdRef.current;


                        /*
                         * Extra protection against any stale event.
                         */

                        if (
                            eventSessionId &&
                            activeSessionId &&
                            eventSessionId !==
                            activeSessionId
                        ) {

                            console.warn(
                                "[PROCTOR] Ignoring termination event for another session:",
                                eventSessionId
                            );

                            return;
                        }


                        /*
                         * Prevent duplicate handling.
                         */

                        if (
                            proctorTerminationHandledRef.current
                        ) {
                            return;
                        }


                        proctorTerminationHandledRef.current =
                            true;


                        console.warn(
                            "[PROCTOR] Secure kiosk/proctor session closed. Updating launcher UI.",
                            payload
                        );


                        /*
                         * Immediately change React UI.
                         */

                        setProctoringLaunchActive(
                            false
                        );

                        setIsExamStarted(
                            false
                        );

                        setProctoringSessionId(
                            null
                        );

                        activeProctorSessionIdRef.current =
                            null;

                        setProctorProcessTerminated(
                            true
                        );
                    };


                /*
                 * Optional logging for debugging.
                 */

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


                        /*
                         * IMPORTANT:
                         *
                         * Native tracking must start only after Node
                         * confirms this browser is actually inside the
                         * secure proctor room.
                         *
                         * This runs again after Socket.IO reconnects,
                         * because the browser must re-join the room and
                         * Python can safely receive the idempotent start
                         * signal again.
                         */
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


                /*
                 * Node sends this acknowledgment after validating
                 * proctor-tracking-start and broadcasting it to the
                 * other sockets in the room (including Python).
                 */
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


                /*
                 * When Socket.IO reconnects, room membership
                 * is lost on the server.
                 *
                 * Therefore re-join the room after EVERY
                 * successful reconnect.
                 */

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


                const terminationCleanup =
                    onProctorProcessTerminated(
                        handleProctorProcessTerminated
                    );


                /*
                 * Socket may already be connected.
                 */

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


                        if (
                            typeof terminationCleanup ===
                            "function"
                        ) {

                            terminationCleanup();
                        }
                    };


                return socketInstance;
            },
            [
                id,
                schedule_id,
                cleanupBrowserProctorSocket,
            ]
        );


    /*
     * ============================================================
     * SECURE KIOSK / PROCTOR-MODE SOCKET
     * ============================================================
     *
     * ProctorBootstrapPage performs a hard redirect so the
     * application can initialize the authenticated student
     * session normally.
     *
     * A hard redirect destroys the bootstrap Socket.IO
     * connection, therefore THIS page owns the persistent
     * kiosk socket used during the actual exam.
     *
     * The bootstrap page stores the original short-lived
     * proctor JWT and session identifiers in sessionStorage.
     *
     * Flow:
     *
     * 1. Read the original proctor token/session.
     * 2. Validate route IDs against the stored session.
     * 3. Connect using the PROCTOR token.
     * 4. Join proctor_session_<id>.
     * 5. Wait for Node's proctor-session-joined event.
     * 6. Emit proctor-tracking-start to Node.
     * 7. Node forwards that event to Python.
     * 8. Wait for Node's proctor-tracking-start-accepted ack.
     * 9. Only then allow the secure exam to auto-start.
     *
     * setupBrowserProctorSocket() is intentionally reused here
     * because it is also the working socket path used by the
     * original launcher browser. This preserves all existing
     * proctor-violation handling inside proctorSocket.js.
     * ============================================================
     */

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

                /*
                 * This is the critical new behavior.
                 *
                 * As soon as Node confirms that this kiosk has
                 * joined the room, setupBrowserProctorSocket()
                 * emits:
                 *
                 *     proctor-tracking-start
                 *
                 * Node then validates and forwards that signal
                 * to Python in the same proctor session room.
                 */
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


    /*
     * ============================================================
     * SERVER TIME
     * ============================================================
     */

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


    /*
     * ============================================================
     * BROWSER CHECK
     * ============================================================
     */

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


    /*
     * ============================================================
     * SELF RESUME TIMER
     * ============================================================
     */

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


    /*
     * ============================================================
     * SLOT TIMER
     * ============================================================
     */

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


    /*
     * ============================================================
     * FETCH EXAM DETAILS
     * ============================================================
     */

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

                setProctoringSessionId(
                    null
                );

                activeProctorSessionIdRef.current =
                    null;

                proctorTerminationHandledRef.current =
                    false;


                /*
                 * If this is the normal browser launcher,
                 * discard any old socket/room before
                 * loading the assessment again.
                 */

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
                    examRes
                        ?.data?.[0];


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


                const isMock =
                    isTrue(
                        participationRes
                            ?.is_mock_test
                    ) ||
                    isTrue(
                        exam
                            ?.is_mock_test
                    );


                setIsMockTest(
                    isMock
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


                /*
                 * ========================================================
                 * LOAD SLOT BEFORE ANY RESUME EARLY RETURN
                 * ========================================================
                 *
                 * A self-resume path can return early after loading
                 * temporary answers. The native proctor launcher still
                 * needs the student's selected slot ID, so slot details
                 * must be loaded before any of those resume returns.
                 *
                 * Normal first-start behavior remains unchanged.
                 * ========================================================
                 */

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


    /*
     * ============================================================
     * CAMERA / MICROPHONE
     * ============================================================
     */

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


            /*
             * Native app owns the camera for
             * proctored exams.
             */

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


    /*
     * ============================================================
     * LAUNCH NATIVE PROCTOR
     * ============================================================
     */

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


            /*
             * ========================================================
             * CREATE NATIVE PROCTOR SESSION
             * ========================================================
             */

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


            /*
             * Do not print the complete token here.
             */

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


            /*
             * ========================================================
             * TOKEN INTEGRITY CHECKS
             * ========================================================
             */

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


            /*
             * ========================================================
             * SETUP BROWSER PROCTOR SOCKET
             * ========================================================
             */

            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] Calling setupBrowserProctorSocket()`
            );


            try {

                setupBrowserProctorSocket({
                    token:
                        sessionResponse
                            .token,

                    proctorSessionId:
                        createdProctorSessionId,
                });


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


            /*
             * Store session ID for UI / existing behavior.
             */

            setProctoringSessionId(
                createdProctorSessionId
            );


            console.log(
                "[PROCTOR DEBUG] React proctoringSessionId state requested:",
                createdProctorSessionId
            );


            /*
             * ========================================================
             * BUILD CUSTOM PROTOCOL URL
             * ========================================================
             */

            const encodedToken =
                encodeURIComponent(
                    rawToken
                );


            const protocolUrl =
                `skolariq-proctor://launch?token=${encodedToken}`;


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
                            "skolariq-proctor://launch?token="
                        ),

                    containsPercentEncoding:
                        encodedToken.includes(
                            "%"
                        ),
                }
            );


            console.log(
                "[PROCTOR DEBUG] Masked protocol URL:",
                `skolariq-proctor://launch?token=${maskToken(
                    encodedToken
                )}`
            );


            /*
             * This is useful to compare the beginning/end
             * without exposing the complete JWT.
             */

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


            /*
             * ========================================================
             * EXTERNAL APPLICATION LAUNCH
             * ========================================================
             */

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


                    /*
                     * ====================================================
                     * THIS IS THE ACTUAL CUSTOM PROTOCOL CALL
                     * ====================================================
                     */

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


                        /*
                         * Do NOT expect window.location.href itself
                         * necessarily to become the custom protocol URL.
                         * Browsers handle external schemes specially.
                         */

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


                    /*
                     * Preserve existing 8-second launch detection
                     * behavior.
                     */

                    setTimeout(
                        () => {

                            console.log(
                                "============================================================"
                            );

                            console.log(
                                `[PROCTOR DEBUG +${getElapsedMs()}ms] 8-SECOND LAUNCH CHECK`
                            );


                            console.log(
                                "[PROCTOR DEBUG] Launch detection summary:",
                                {
                                    launchDetected,
                                    blurDetected,
                                    pageHideDetected,
                                    visibilityHiddenDetected,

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
                                launchDetected
                            ) {

                                console.log(
                                    "[PROCTOR DEBUG] RESULT: Browser launch signal detected."
                                );


                                if (
                                    mountedRef.current
                                ) {

                                    console.log(
                                        "[PROCTOR DEBUG] Setting proctoringLaunchActive = true"
                                    );


                                    setProctoringLaunchActive(
                                        true
                                    );

                                } else {

                                    console.warn(
                                        "[PROCTOR DEBUG] Component is no longer mounted."
                                    );
                                }


                                console.log(
                                    "[PROCTOR DEBUG] launchProctoringApplication() RESOLVING true"
                                );

                                console.log(
                                    "============================================================"
                                );


                                resolve(
                                    true
                                );


                                return;
                            }


                            console.error(
                                "[PROCTOR DEBUG] RESULT: No browser blur/pagehide/hidden signal was detected."
                            );


                            console.error(
                                "[PROCTOR DEBUG] IMPORTANT: This does NOT conclusively prove that Windows failed to open the native application."
                            );


                            console.error(
                                "[PROCTOR DEBUG] launchProctoringApplication() REJECTING because existing launch-detection logic timed out."
                            );


                            console.log(
                                "============================================================"
                            );


                            reject(
                                new Error(
                                    "The Skolariq Proctor application could not be opened. Please make sure the application is installed."
                                )
                            );

                        },
                        8000
                    );
                }
            );
        };


    const handleProctoringLaunch =
        async () => {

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


                    /*
                     * Application did not launch.
                     * The browser should not remain in
                     * a stale proctor room.
                     */

                    cleanupBrowserProctorSocket();
                }


                await Swal.fire({
                    icon:
                        "error",

                    title:
                        "Unable to Open Proctoring Application",

                    text:
                        error?.message ||
                        "The proctoring application could not be opened. Please make sure Skolariq Proctor is installed and try again.",

                    confirmButtonText:
                        "OK",
                });


                return false;
            }
        };


    /*
     * ============================================================
     * ACTUAL EXAM START
     * ============================================================
     */

    const performAssessmentStart =
        useCallback(
            async () => {

                if (
                    !examDetails
                ) {

                    return false;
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
                getVerifiedParticipationStatus,
                captureAdditionalResumeTimeSpent,
                resetResumeElapsedTracking,
                proctorMode,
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

                setParticipationVerificationFailed(
                    false
                );

                captureAdditionalResumeTimeSpent();

                setIsExamStarted(
                    true
                );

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


                setParticipationVerificationFailed(
                    false
                );

                captureAdditionalResumeTimeSpent();

                setIsExamStarted(
                    true
                );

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


    /*
     * ============================================================
     * PROCTOR MODE AUTO START
     * ============================================================
     */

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


        /*
         * The secure exam must not start until this kiosk
         * browser has connected to Socket.IO AND Node has
         * confirmed its proctor room membership.
         */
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

            setParticipationVerificationFailed(
                false
            );

            captureAdditionalResumeTimeSpent();

            setIsExamStarted(
                true
            );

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


    /*
     * ============================================================
     * LOADING
     * ============================================================
     */

    if (
        loading
    ) {

        return (
            <div className="flex min-h-screen w-full justify-center items-center bg-gray-50">
                <Spinner />
            </div>
        );
    }


    /*
     * ============================================================
     * ERROR
     * ============================================================
     */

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


    /*
     * ============================================================
     * LIVE PROCTOR / KIOSK CLOSED SCREEN
     * ============================================================
     *
     * This screen now appears immediately when Python emits:
     *
     * proctor-process-terminated
     *
     * and Node broadcasts it into the shared proctor room.
     */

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


    /*
     * ============================================================
     * UNSUPPORTED BROWSER
     * ============================================================
     */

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


    /*
     * ============================================================
     * COMPLETED EXAM
     * ============================================================
     */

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


    /*
     * ============================================================
     * TERMINATED RESUME WINDOW
     * ============================================================
     */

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


    /*
     * ============================================================
     * PROCTOR MODE PREPARATION SCREEN
     * ============================================================
     */

    if (
        proctorMode &&
        !isExamStarted
    ) {

        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">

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


    /*
     * ============================================================
     * SELF RESUME
     * ============================================================
     */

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


    /*
     * ============================================================
     * PARTICIPATION VERIFICATION FAILURE
     * ============================================================
     */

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


    /*
     * ============================================================
     * ALREADY PARTICIPATED
     * ============================================================
     */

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


    /*
     * ============================================================
     * NORMAL BROWSER - PROCTOR APP RUNNING
     * ============================================================
     */

    if (
        isProctoringExam &&
        proctoringLaunchActive &&
        !proctorMode
    ) {

        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 px-4 py-10">

                <div className="w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-indigo-100 overflow-hidden">

                    <div className="px-8 md:px-10 pt-10 pb-8 text-center">

                        <div className="mx-auto h-20 w-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center">

                            <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xl font-bold">

                                ✓

                            </div>

                        </div>


                        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs md:text-sm font-semibold">

                            Secure proctoring session launched

                        </div>


                        <h1 className="mt-5 text-3xl md:text-4xl font-extrabold text-slate-900">

                            Your exam is ongoing

                        </h1>


                        <p className="mt-4 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">

                            Your proctored exam has been opened in the Skolariq Proctor application.
                            The native application is responsible for camera access and proctoring.

                        </p>

                    </div>


                    <div className="mx-8 md:mx-10 mb-8 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-5">

                        <div className="flex items-start gap-4">

                            <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold">

                                i

                            </div>


                            <div>

                                <p className="font-semibold text-slate-800">

                                    Secure exam in progress

                                </p>


                                <p className="mt-1 text-sm text-slate-600 leading-relaxed">

                                    The Skolariq Proctor application is handling the camera and proctoring process.
                                    Do not attempt to start the exam again from this browser window.

                                </p>

                            </div>

                        </div>

                    </div>


                    <div className="border-t border-slate-100 bg-slate-50 px-8 md:px-10 py-5">

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">

                            <div>

                                <span className="text-slate-500">
                                    Exam
                                </span>


                                <p className="font-semibold text-slate-800">

                                    {
                                        examDetails
                                            ?.test_name ||
                                        examDetails
                                            ?.name ||
                                        `Exam ${id}`
                                    }

                                </p>

                            </div>


                            <div className="sm:text-right">

                                <span className="text-slate-500">
                                    Proctor status
                                </span>


                                <p className="font-semibold text-emerald-700">

                                    Application launched

                                </p>

                            </div>

                        </div>


                        {
                            proctoringSessionId && (

                                <p className="mt-4 text-[11px] text-slate-400 break-all">

                                    Session:{" "}

                                    {
                                        proctoringSessionId
                                    }

                                </p>

                            )
                        }

                    </div>

                </div>

            </div>
        );
    }


    /*
     * ============================================================
     * EXAM SCREEN
     * ============================================================
     */

    if (
        isExamStarted
    ) {

        return (
            <ExamScreen
                sections={
                    examDetails
                        ?.test_question_bank?.[0]
                        ?.test_questions ||
                    []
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
            />
        );
    }


    /*
     * ============================================================
     * NORMAL ASSESSMENT OVERVIEW
     * ============================================================
     */

    const sectionsArray =
        examDetails
            ?.test_question_bank?.[0]
            ?.test_questions ||
        [];


    const totalQuestions =
        sectionsArray.reduce(
            (
                acc,
                section
            ) => {

                let count =
                    0;


                if (
                    section
                        ?.section_type ===
                    "non-coding"
                ) {

                    count =
                        section
                            ?.questions
                            ?.reduce(
                                (
                                    innerCount,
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
                        section
                            ?.question_no ??
                        0;

                } else {

                    count =
                        section
                            ?.questions
                            ?.length ??
                        section
                            ?.question_no ??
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


    const pad =
        (
            n
        ) =>
            String(
                n
            ).padStart(
                2,
                "0"
            );


    const canStartExam =
        isMockTest ||
        (
            !!selecetdSlotDetails &&
            slotStatus ===
            "ongoing" &&
            !examStartLoading
        );


    const renderSlotInfo =
        () => {

            if (
                isMockTest
            ) {

                return (
                    <div className="mt-4 border border-green-500 rounded-2xl p-4 bg-emerald-50 flex flex-col gap-2 text-sm md:text-base">

                        <div className="flex items-center justify-between">

                            <p className="text-gray-700">

                                <span className="font-semibold text-green-800">

                                    Mock Test

                                </span>

                            </p>


                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">

                                Ready to start

                            </span>

                        </div>


                        <p className="text-green-700 font-medium">

                            Mock tests can be taken anytime. No slot selection or previous attempt check is required.

                        </p>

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

                            <span className="ml-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs md:text-sm rounded-full font-semibold">

                                Mock test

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


                <div className="flex flex-wrap justify-between text-gray-700 bg-gray-100 rounded-2xl p-4 text-sm md:text-base gap-2">

                    <span>

                        <span className="font-semibold">

                            Total sections{" "}

                        </span>


                        {
                            sectionsArray.length ||
                            0
                        }

                    </span>


                    <span>

                        <span className="font-semibold">

                            Total questions{" "}

                        </span>


                        {
                            totalQuestions
                        }

                    </span>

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
                            examDetails
                                ?.assessment_information ? (

                                <HtmlRenderer
                                    html={
                                        examDetails
                                            .assessment_information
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

                                : isProctoringExam

                                    ? (
                                        adminResumeAvailable ||
                                        getResumeFlag(
                                            participationStatus
                                        )
                                    )
                                        ? "Resume Secure Exam"
                                        : "Start Secure Exam"

                                    : !isMockTest &&
                                        (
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
                            slotStatus !==
                            "ongoing" ||
                            !canStartExam ||
                            participationChecking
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