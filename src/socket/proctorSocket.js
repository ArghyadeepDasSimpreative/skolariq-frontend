// import { io } from "socket.io-client";
// import { toast } from "react-toastify";
// import { VITE_SOCKET_BASE_URL } from "../config/configuration";

// let socket = null;

// const PROCTOR_VIOLATION_MESSAGES = {
//     NO_FACE:
//         "Your face is not clearly visible. Please stay in front of the camera.",

//     MULTIPLE_FACES:
//         "Multiple faces were detected. Please make sure only you are visible.",

//     GAZE_AWAY:
//         "Please keep your attention on the assessment screen.",

//     HEAD_AWAY:
//         "Please keep your face directed toward the assessment screen.",

//     PHONE_DETECTED:
//         "An unauthorized device (possibly a mobile phone) was detected. Please keep devices away during the assessment.",

//     BOOK_DETECTED:
//         "A book or study material was detected. Please remove unauthorized materials.",

//     EXTRA_PERSON:
//         "Another person appears to be present. Please make sure you are alone during the assessment.",

//     BODY_LEAN_LEFT:
//         "Please remain properly positioned in front of the camera.",

//     BODY_LEAN_RIGHT:
//         "Please remain properly positioned in front of the camera.",

//     LEFT_ARM_RAISED:
//         "Unusual movement was detected. Please remain properly positioned during the assessment.",

//     RIGHT_ARM_RAISED:
//         "Unusual movement was detected. Please remain properly positioned during the assessment.",

//     UNUSUAL_ARM_MOVEMENT:
//         "Unusual movement was detected. Please remain focused on the assessment.",

//     UPPER_BODY_NOT_VISIBLE:
//         "Please adjust your position so that your upper body remains clearly visible to the camera.",

//     CAMERA_OFF:
//         "Your camera appears to be unavailable. Please keep the camera active during the assessment.",

//     MIC_OFF:
//         "Your microphone appears to be unavailable. Please keep the microphone active during the assessment.",

//     CAMERA_ERROR:
//         "There is a problem with your camera. Please check it immediately.",

//     MIC_ERROR:
//         "There is a problem with your microphone. Please check it immediately.",

//     VOICE_DETECTED:
//         "Human speech was detected. Please remain silent and avoid speaking during the assessment.",

//     FACE_TOO_FAR:
//         "You are too far from the camera. Please move slightly closer.",

//     FACE_TOO_CLOSE:
//         "You are too close to the camera. Please move slightly back.",

//     FACE_NOT_CENTERED:
//         "Please keep your face centered in front of the camera.",

//     FACE_LEFT:
//         "Please return your face toward the assessment screen.",

//     FACE_RIGHT:
//         "Please return your face toward the assessment screen.",

//     LOOKING_LEFT:
//         "Please keep your attention on the assessment screen.",

//     LOOKING_RIGHT:
//         "Please keep your attention on the assessment screen.",

//     LOOKING_DOWN:
//         "Please keep your attention on the assessment screen.",

//     LOOKING_UP:
//         "Please keep your attention on the assessment screen.",

//     PERSON_NOT_VISIBLE:
//         "Please remain visible in front of the camera.",

//     CAMERA_BLOCKED:
//         "Your camera view appears to be blocked. Please make sure the camera remains unobstructed.",

//     AUDIO_NOT_AVAILABLE:
//         "Your microphone is not available. Please check your microphone.",

//     SUSPICIOUS_OBJECT:
//         "An unauthorized object may have been detected. Please keep your assessment area clear.",
// };

// const normalizeViolationType = (value) => {
//     return String(value || "")
//         .trim()
//         .toUpperCase()
//         .replace(/[\s-]+/g, "_");
// };

// const getViolationType = (payload) => {
//     return normalizeViolationType(
//         payload?.event_type ??
//         payload?.violation_type ??
//         payload?.type ??
//         payload?.event
//     );
// };

// const getViolationMessage = (
//     payload,
//     eventType
// ) => {
//     if (eventType === "VOICE_DETECTED") {
//         return PROCTOR_VIOLATION_MESSAGES.VOICE_DETECTED;
//     }

//     const backendMessage =
//         payload?.message;

//     if (
//         typeof backendMessage === "string" &&
//         backendMessage.trim()
//     ) {
//         return backendMessage.trim();
//     }

//     if (
//         eventType &&
//         PROCTOR_VIOLATION_MESSAGES[eventType]
//     ) {
//         return PROCTOR_VIOLATION_MESSAGES[eventType];
//     }

//     return (
//         "A proctoring issue was detected. " +
//         "Please remain visible, properly positioned, and focused on the assessment."
//     );
// };

// const normalizeViolationSeverity = (
//     severity
// ) => {
//     const normalized = String(
//         severity || "warning"
//     )
//         .trim()
//         .toLowerCase();

//     if (
//         [
//             "info",
//             "warning",
//             "violation",
//             "error",
//         ].includes(normalized)
//     ) {
//         return normalized;
//     }

//     return "warning";
// };

// const getViolationSeverity = (
//     payload,
//     eventType
// ) => {
//     if (eventType === "VOICE_DETECTED") {
//         return "violation";
//     }

//     return normalizeViolationSeverity(
//         payload?.severity
//     );
// };

// const showProctorViolationToast = (
//     payload
// ) => {
//     try {
//         const eventType =
//             getViolationType(payload);

//         const severity =
//             getViolationSeverity(
//                 payload,
//                 eventType
//             );

//         const message =
//             getViolationMessage(
//                 payload,
//                 eventType
//             );

//         console.warn(
//             "[PROCTOR SOCKET] VIOLATION RECEIVED:",
//             {
//                 eventType,
//                 severity,
//                 message,
//                 payload,
//             }
//         );

//         const toastId =
//             `proctor-violation-${eventType || "UNKNOWN"}`;

//         const toastOptions = {
//             toastId,

//             position:
//                 "top-right",

//             autoClose:
//                 severity === "violation" ||
//                     severity === "error"
//                     ? 7000
//                     : 5000,

//             hideProgressBar:
//                 false,

//             closeOnClick:
//                 true,

//             pauseOnHover:
//                 true,

//             draggable:
//                 true,
//         };

//         if (
//             severity === "violation" ||
//             severity === "error"
//         ) {
//             toast.error(
//                 message,
//                 toastOptions
//             );

//             return;
//         }

//         if (severity === "info") {
//             toast.info(
//                 message,
//                 toastOptions
//             );

//             return;
//         }

//         toast.warning(
//             message,
//             toastOptions
//         );

//     } catch (error) {

//         console.error(
//             "[PROCTOR SOCKET] Failed to display violation notification:",
//             error
//         );

//         toast.warning(
//             "A proctoring issue was detected. Please remain focused on the assessment.",
//             {
//                 toastId:
//                     "proctor-violation-fallback",

//                 position:
//                     "top-right",

//                 autoClose:
//                     5000,
//             }
//         );
//     }
// };

// const sanitizeProctorMessage = (
//     value,
//     fallback = ""
// ) => {
//     if (typeof value !== "string") {
//         return fallback;
//     }

//     const normalized = value
//         .replace(
//             /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
//             ""
//         )
//         .replace(/\s+/g, " ")
//         .trim()
//         .slice(0, 500);

//     return normalized || fallback;
// };

// const showProctorStartupStatus = (
//     payload
// ) => {
//     const message =
//         sanitizeProctorMessage(
//             payload?.message,
//             "Preparing Skolariq Proctor..."
//         );

//     console.log(
//         "[PROCTOR SOCKET] STARTUP STATUS:",
//         {
//             message,
//             payload,
//         }
//     );
// };

// const showApplicationIntegrityError = (
//     payload
// ) => {
//     const message =
//         sanitizeProctorMessage(
//             payload?.message,
//             (
//                 "Skolariq Proctor could not verify the required " +
//                 "application files. Please reinstall the application " +
//                 "or contact support."
//             )
//         );

//     console.error(
//         "[PROCTOR SOCKET] APPLICATION INTEGRITY ERROR:",
//         {
//             message,
//             payload,
//         }
//     );
// };

// export const initializeProctorSocket = ({
//     token,
// }) => {
//     if (socket) {
//         return socket;
//     }

//     const socketInstance = io(
//         VITE_SOCKET_BASE_URL,
//         {
//             auth: {
//                 token,
//             },

//             transports: [
//                 "websocket",
//             ],

//             reconnection:
//                 true,
//         }
//     );

//     socket = socketInstance;

//     socketInstance.on(
//         "connect",
//         () => {
//             console.log(
//                 "[PROCTOR SOCKET] Connected:",
//                 socketInstance.id
//             );
//         }
//     );

//     socketInstance.on(
//         "disconnect",
//         (reason) => {
//             console.log(
//                 "[PROCTOR SOCKET] Disconnected",
//                 reason || ""
//             );
//         }
//     );

//     socketInstance.on(
//         "connect_error",
//         (error) => {
//             console.error(
//                 "[PROCTOR SOCKET] Connection error:",
//                 error
//             );
//         }
//     );

//     socketInstance.on(
//         "proctor-violation",
//         (payload) => {
//             showProctorViolationToast(
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "proctor-violation-error",
//         (payload) => {
//             console.error(
//                 "[PROCTOR SOCKET] Violation event error:",
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "proctor-startup-status",
//         (payload) => {
//             showProctorStartupStatus(
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "proctor-application-integrity-error",
//         (payload) => {
//             showApplicationIntegrityError(
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "exam-completed-accepted",
//         (payload) => {
//             console.log(
//                 "[PROCTOR SOCKET] EXAM COMPLETION ACCEPTED:",
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "exam-completed-error",
//         (payload) => {
//             console.error(
//                 "[PROCTOR SOCKET] EXAM COMPLETION ERROR:",
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "proctor-process-terminated-accepted",
//         (payload) => {
//             console.log(
//                 "[PROCTOR SOCKET] PROCESS TERMINATION ACCEPTED:",
//                 payload
//             );
//         }
//     );

//     socketInstance.on(
//         "proctor-process-terminated-error",
//         (payload) => {
//             console.error(
//                 "[PROCTOR SOCKET] PROCESS TERMINATION ERROR:",
//                 payload
//             );
//         }
//     );

//     return socketInstance;
// };

// export const joinProctorSession = ({
//     proctor_session_id,
//     test_id,
//     schedule_id,
// }) => {
//     if (!socket) {
//         throw new Error(
//             "Proctor socket not initialized."
//         );
//     }

//     socket.emit(
//         "join-proctor-session",
//         {
//             proctor_session_id,
//             test_id,
//             schedule_id,
//         }
//     );
// };

// export const emitExamCompleted = (
//     {
//         proctor_session_id,
//         test_id,
//         schedule_id,
//     },
//     acknowledgement
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return false;
//     }

//     if (!socketInstance.connected) {

//         console.error(
//             "[PROCTOR SOCKET] Socket is not connected."
//         );

//         return false;
//     }

//     if (
//         !proctor_session_id ||
//         !test_id ||
//         !schedule_id
//     ) {
//         console.error(
//             "[PROCTOR SOCKET] Missing exam completion information.",
//             {
//                 proctor_session_id,
//                 test_id,
//                 schedule_id,
//             }
//         );

//         return false;
//     }

//     const payload = {
//         proctor_session_id,
//         test_id,
//         schedule_id,
//     };

//     try {
//         if (
//             typeof acknowledgement === "function"
//         ) {
//             socketInstance.emit(
//                 "exam-completed",
//                 payload,
//                 acknowledgement
//             );
//         } else {
//             socketInstance.emit(
//                 "exam-completed",
//                 payload
//             );
//         }

//         console.log(
//             "[PROCTOR SOCKET] Exam completed emitted.",
//             payload
//         );

//         return true;

//     } catch (error) {

//         console.error(
//             "[PROCTOR SOCKET] Failed to emit exam completion:",
//             error
//         );

//         return false;
//     }
// };

// export const onProctorProcessTerminated = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleTermination = (
//         data
//     ) => {
//         console.log(
//             "[PROCTOR SOCKET] TERMINATION EVENT RECEIVED:",
//             data
//         );

//         if (
//             typeof callback ===
//             "function"
//         ) {
//             callback(
//                 data
//             );
//         }
//     };

//     socketInstance.on(
//         "proctor-process-terminated",
//         handleTermination
//     );

//     return () => {
//         socketInstance.off(
//             "proctor-process-terminated",
//             handleTermination
//         );
//     };
// };

// export const onProctorViolation = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleViolation = (
//         data
//     ) => {
//         console.log(
//             "[PROCTOR SOCKET] VIOLATION CALLBACK EVENT:",
//             data
//         );

//         if (
//             typeof callback ===
//             "function"
//         ) {
//             callback(
//                 data
//             );
//         }
//     };

//     socketInstance.on(
//         "proctor-violation",
//         handleViolation
//     );

//     return () => {
//         socketInstance.off(
//             "proctor-violation",
//             handleViolation
//         );
//     };
// };

// export const onProctorProcessMonitorEvent = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleProcessMonitorEvent = (
//         data
//     ) => {
//         const message =
//             typeof data?.message ===
//                 "string"
//                 ? data.message.trim()
//                 : "";

//         if (!message) {
//             return;
//         }

//         const safePayload = {
//             message,
//         };

//         console.log(
//             "[PROCTOR SOCKET] PROCESS MONITOR EVENT:",
//             safePayload
//         );

//         if (
//             typeof callback ===
//             "function"
//         ) {
//             callback(
//                 safePayload
//             );
//         }
//     };

//     socketInstance.on(
//         "proctor-process-monitor-event",
//         handleProcessMonitorEvent
//     );

//     return () => {
//         socketInstance.off(
//             "proctor-process-monitor-event",
//             handleProcessMonitorEvent
//         );
//     };
// };

// export const onProctorStartupStatus = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleStartupStatus = (
//         data
//     ) => {
//         const message =
//             sanitizeProctorMessage(
//                 data?.message
//             );

//         if (!message) {
//             return;
//         }

//         const safePayload = {
//             ...data,
//             message,
//         };

//         console.log(
//             "[PROCTOR SOCKET] STARTUP STATUS CALLBACK:",
//             safePayload
//         );

//         if (
//             typeof callback ===
//             "function"
//         ) {
//             callback(
//                 safePayload
//             );
//         }
//     };

//     socketInstance.on(
//         "proctor-startup-status",
//         handleStartupStatus
//     );

//     return () => {
//         socketInstance.off(
//             "proctor-startup-status",
//             handleStartupStatus
//         );
//     };
// };

// export const onProctorApplicationIntegrityError = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleIntegrityError = (
//         data
//     ) => {
//         const message =
//             sanitizeProctorMessage(
//                 data?.message,
//                 (
//                     "Skolariq Proctor could not verify the required " +
//                     "application files. Please reinstall the application " +
//                     "or contact support."
//                 )
//             );

//         const safePayload = {
//             ...data,

//             success:
//                 false,

//             message,
//         };

//         console.error(
//             "[PROCTOR SOCKET] APPLICATION INTEGRITY ERROR CALLBACK:",
//             safePayload
//         );

//         if (
//             typeof callback ===
//             "function"
//         ) {
//             callback(
//                 safePayload
//             );
//         }
//     };

//     socketInstance.on(
//         "proctor-application-integrity-error",
//         handleIntegrityError
//     );

//     return () => {
//         socketInstance.off(
//             "proctor-application-integrity-error",
//             handleIntegrityError
//         );
//     };
// };

// export const onProctorExamCompleted = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleExamCompleted = (
//         data
//     ) => {
//         console.log(
//             "[PROCTOR SOCKET] EXAM COMPLETED EVENT:",
//             data
//         );

//         if (
//             typeof callback === "function"
//         ) {
//             callback(data);
//         }
//     };

//     socketInstance.on(
//         "exam-completed",
//         handleExamCompleted
//     );

//     return () => {
//         socketInstance.off(
//             "exam-completed",
//             handleExamCompleted
//         );
//     };
// };

// export const onProctorExamCompletionAccepted = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleAccepted = (
//         data
//     ) => {
//         if (
//             typeof callback === "function"
//         ) {
//             callback(data);
//         }
//     };

//     socketInstance.on(
//         "exam-completed-accepted",
//         handleAccepted
//     );

//     return () => {
//         socketInstance.off(
//             "exam-completed-accepted",
//             handleAccepted
//         );
//     };
// };

// export const onProctorExamCompletionError = (
//     callback
// ) => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {

//         console.error(
//             "[PROCTOR SOCKET] Socket not initialized."
//         );

//         return () => { };
//     }

//     const handleError = (
//         data
//     ) => {
//         if (
//             typeof callback === "function"
//         ) {
//             callback(data);
//         }
//     };

//     socketInstance.on(
//         "exam-completed-error",
//         handleError
//     );

//     return () => {
//         socketInstance.off(
//             "exam-completed-error",
//             handleError
//         );
//     };
// };

// export const getProctorSocket = () => {
//     return socket;
// };

// export const disconnectProctorSocket = () => {
//     const socketInstance =
//         socket;

//     if (!socketInstance) {
//         return;
//     }

//     try {
//         socketInstance.disconnect();

//     } catch (error) {

//         console.error(
//             "[PROCTOR SOCKET] Disconnect error:",
//             error
//         );

//     } finally {

//         try {
//             socketInstance.removeAllListeners();

//         } catch (error) {

//             console.error(
//                 "[PROCTOR SOCKET] Listener cleanup error:",
//                 error
//             );
//         }

//         if (socket === socketInstance) {
//             socket = null;
//         }
//     }
// };

import { io } from "socket.io-client";
import { VITE_SOCKET_BASE_URL } from "../config/configuration";

let socket = null;

// ==================================================
// Cancelable window event announced for every
// `proctor-violation`.
//
// A screen that renders its own native notification
// (for example ExamScreenV4) can listen to this event.
//
// IMPORTANT:
// The socket layer DOES NOT render any react-toastify
// notification anymore.
//
// NOTE: keep this string in sync with
// PROCTOR_VIOLATION_NOTICE_EVENT in ExamToastV4.jsx.
// ==================================================
const PROCTOR_VIOLATION_NOTICE_EVENT =
    "proctor-violation-notice";

const dispatchProctorViolationNotice = (
    detail
) => {
    if (
        typeof window === "undefined" ||
        typeof window.dispatchEvent !==
        "function" ||
        typeof CustomEvent !== "function"
    ) {
        return true;
    }

    try {
        return window.dispatchEvent(
            new CustomEvent(
                PROCTOR_VIOLATION_NOTICE_EVENT,
                {
                    cancelable: true,
                    detail,
                }
            )
        );
    } catch (error) {
        console.error(
            "[PROCTOR SOCKET] Failed to dispatch violation notice:",
            error
        );

        return true;
    }
};

const PROCTOR_VIOLATION_MESSAGES = {
    NO_FACE:
        "Your face is not clearly visible. Please stay in front of the camera.",

    MULTIPLE_FACES:
        "Multiple faces were detected. Please make sure only you are visible.",

    GAZE_AWAY:
        "Please keep your attention on the assessment screen.",

    HEAD_AWAY:
        "Please keep your face directed toward the assessment screen.",

    PHONE_DETECTED:
        "An unauthorized device (possibly a mobile phone) was detected. Please keep devices away during the assessment.",

    BOOK_DETECTED:
        "A book or study material was detected. Please remove unauthorized materials.",

    EXTRA_PERSON:
        "Another person appears to be present. Please make sure you are alone during the assessment.",

    BODY_LEAN_LEFT:
        "Please remain properly positioned in front of the camera.",

    BODY_LEAN_RIGHT:
        "Please remain properly positioned in front of the camera.",

    LEFT_ARM_RAISED:
        "Unusual movement was detected. Please remain properly positioned during the assessment.",

    RIGHT_ARM_RAISED:
        "Unusual movement was detected. Please remain properly positioned during the assessment.",

    UNUSUAL_ARM_MOVEMENT:
        "Unusual movement was detected. Please remain focused on the assessment.",

    UPPER_BODY_NOT_VISIBLE:
        "Please adjust your position so that your upper body remains clearly visible to the camera.",

    CAMERA_OFF:
        "Your camera appears to be unavailable. Please keep the camera active during the assessment.",

    MIC_OFF:
        "Your microphone appears to be unavailable. Please keep the microphone active during the assessment.",

    CAMERA_ERROR:
        "There is a problem with your camera. Please check it immediately.",

    MIC_ERROR:
        "There is a problem with your microphone. Please check it immediately.",

    VOICE_DETECTED:
        "Human speech was detected. Please remain silent and avoid speaking during the assessment.",

    FACE_TOO_FAR:
        "You are too far from the camera. Please move slightly closer.",

    FACE_TOO_CLOSE:
        "You are too close to the camera. Please move slightly back.",

    FACE_NOT_CENTERED:
        "Please keep your face centered in front of the camera.",

    FACE_LEFT:
        "Please return your face toward the assessment screen.",

    FACE_RIGHT:
        "Please return your face toward the assessment screen.",

    LOOKING_LEFT:
        "Please keep your attention on the assessment screen.",

    LOOKING_RIGHT:
        "Please keep your attention on the assessment screen.",

    LOOKING_DOWN:
        "Please keep your attention on the assessment screen.",

    LOOKING_UP:
        "Please keep your attention on the assessment screen.",

    PERSON_NOT_VISIBLE:
        "Please remain visible in front of the camera.",

    CAMERA_BLOCKED:
        "Your camera view appears to be blocked. Please make sure the camera remains unobstructed.",

    AUDIO_NOT_AVAILABLE:
        "Your microphone is not available. Please check your microphone.",

    SUSPICIOUS_OBJECT:
        "An unauthorized object may have been detected. Please keep your assessment area clear.",
};

const normalizeViolationType = (value) => {
    return String(value || "")
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, "_");
};

const getViolationType = (payload) => {
    return normalizeViolationType(
        payload?.event_type ??
        payload?.violation_type ??
        payload?.type ??
        payload?.event
    );
};

const getViolationMessage = (
    payload,
    eventType
) => {
    if (eventType === "VOICE_DETECTED") {
        return PROCTOR_VIOLATION_MESSAGES.VOICE_DETECTED;
    }

    const backendMessage =
        payload?.message;

    if (
        typeof backendMessage === "string" &&
        backendMessage.trim()
    ) {
        return backendMessage.trim();
    }

    if (
        eventType &&
        PROCTOR_VIOLATION_MESSAGES[eventType]
    ) {
        return PROCTOR_VIOLATION_MESSAGES[eventType];
    }

    return (
        "A proctoring issue was detected. " +
        "Please remain visible, properly positioned, and focused on the assessment."
    );
};

const normalizeViolationSeverity = (
    severity
) => {
    const normalized = String(
        severity || "warning"
    )
        .trim()
        .toLowerCase();

    if (
        [
            "info",
            "warning",
            "violation",
            "error",
        ].includes(normalized)
    ) {
        return normalized;
    }

    return "warning";
};

const getViolationSeverity = (
    payload,
    eventType
) => {
    if (eventType === "VOICE_DETECTED") {
        return "violation";
    }

    return normalizeViolationSeverity(
        payload?.severity
    );
};

const showProctorViolationToast = (
    payload
) => {
    try {
        const eventType =
            getViolationType(payload);

        const severity =
            getViolationSeverity(
                payload,
                eventType
            );

        const message =
            getViolationMessage(
                payload,
                eventType
            );

        console.warn(
            "[PROCTOR SOCKET] VIOLATION RECEIVED:",
            {
                eventType,
                severity,
                message,
                payload,
            }
        );

        dispatchProctorViolationNotice({
            eventType,
            severity,
            message,
            payload,
        });

    } catch (error) {

        console.error(
            "[PROCTOR SOCKET] Failed to dispatch violation notification:",
            error
        );
    }
};

const sanitizeProctorMessage = (
    value,
    fallback = ""
) => {
    if (typeof value !== "string") {
        return fallback;
    }

    const normalized = value
        .replace(
            /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
            ""
        )
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 500);

    return normalized || fallback;
};

const showProctorStartupStatus = (
    payload
) => {
    const message =
        sanitizeProctorMessage(
            payload?.message,
            "Preparing Skolariq Proctor..."
        );

    console.log(
        "[PROCTOR SOCKET] STARTUP STATUS:",
        {
            message,
            payload,
        }
    );
};

const showApplicationIntegrityError = (
    payload
) => {
    const message =
        sanitizeProctorMessage(
            payload?.message,
            (
                "Skolariq Proctor could not verify the required " +
                "application files. Please reinstall the application " +
                "or contact support."
            )
        );

    console.error(
        "[PROCTOR SOCKET] APPLICATION INTEGRITY ERROR:",
        {
            message,
            payload,
        }
    );
};

export const initializeProctorSocket = ({
    token,
}) => {
    if (socket) {
        return socket;
    }

    const socketInstance = io(
        VITE_SOCKET_BASE_URL,
        {
            auth: {
                token,
            },

            transports: [
                "websocket",
            ],

            reconnection:
                true,
        }
    );

    socket = socketInstance;

    socketInstance.on(
        "connect",
        () => {
            console.log(
                "[PROCTOR SOCKET] Connected:",
                socketInstance.id
            );
        }
    );

    socketInstance.on(
        "disconnect",
        (reason) => {
            console.log(
                "[PROCTOR SOCKET] Disconnected",
                reason || ""
            );
        }
    );

    socketInstance.on(
        "connect_error",
        (error) => {
            console.error(
                "[PROCTOR SOCKET] Connection error:",
                error
            );
        }
    );

    socketInstance.on(
        "proctor-violation",
        (payload) => {
            showProctorViolationToast(
                payload
            );
        }
    );

    socketInstance.on(
        "proctor-violation-error",
        (payload) => {
            console.error(
                "[PROCTOR SOCKET] Violation event error:",
                payload
            );
        }
    );

    socketInstance.on(
        "proctor-startup-status",
        (payload) => {
            showProctorStartupStatus(
                payload
            );
        }
    );

    socketInstance.on(
        "proctor-application-integrity-error",
        (payload) => {
            showApplicationIntegrityError(
                payload
            );
        }
    );

    socketInstance.on(
        "exam-completed-accepted",
        (payload) => {
            console.log(
                "[PROCTOR SOCKET] EXAM COMPLETION ACCEPTED:",
                payload
            );
        }
    );

    socketInstance.on(
        "exam-completed-error",
        (payload) => {
            console.error(
                "[PROCTOR SOCKET] EXAM COMPLETION ERROR:",
                payload
            );
        }
    );

    socketInstance.on(
        "proctor-process-terminated-accepted",
        (payload) => {
            console.log(
                "[PROCTOR SOCKET] PROCESS TERMINATION ACCEPTED:",
                payload
            );
        }
    );

    socketInstance.on(
        "proctor-process-terminated-error",
        (payload) => {
            console.error(
                "[PROCTOR SOCKET] PROCESS TERMINATION ERROR:",
                payload
            );
        }
    );

    return socketInstance;
};

export const joinProctorSession = ({
    proctor_session_id,
    test_id,
    schedule_id,
}) => {
    if (!socket) {
        throw new Error(
            "Proctor socket not initialized."
        );
    }

    socket.emit(
        "join-proctor-session",
        {
            proctor_session_id,
            test_id,
            schedule_id,
        }
    );
};

export const emitExamCompleted = (
    {
        proctor_session_id,
        test_id,
        schedule_id,
    },
    acknowledgement
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return false;
    }

    if (!socketInstance.connected) {

        console.error(
            "[PROCTOR SOCKET] Socket is not connected."
        );

        return false;
    }

    if (
        !proctor_session_id ||
        !test_id ||
        !schedule_id
    ) {
        console.error(
            "[PROCTOR SOCKET] Missing exam completion information.",
            {
                proctor_session_id,
                test_id,
                schedule_id,
            }
        );

        return false;
    }

    const payload = {
        proctor_session_id,
        test_id,
        schedule_id,
    };

    try {
        if (
            typeof acknowledgement === "function"
        ) {
            socketInstance.emit(
                "exam-completed",
                payload,
                acknowledgement
            );
        } else {
            socketInstance.emit(
                "exam-completed",
                payload
            );
        }

        console.log(
            "[PROCTOR SOCKET] Exam completed emitted.",
            payload
        );

        return true;

    } catch (error) {

        console.error(
            "[PROCTOR SOCKET] Failed to emit exam completion:",
            error
        );

        return false;
    }
};

export const onProctorProcessTerminated = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleTermination = (
        data
    ) => {
        console.log(
            "[PROCTOR SOCKET] TERMINATION EVENT RECEIVED:",
            data
        );

        if (
            typeof callback ===
            "function"
        ) {
            callback(
                data
            );
        }
    };

    socketInstance.on(
        "proctor-process-terminated",
        handleTermination
    );

    return () => {
        socketInstance.off(
            "proctor-process-terminated",
            handleTermination
        );
    };
};

export const onProctorViolation = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleViolation = (
        data
    ) => {
        console.log(
            "[PROCTOR SOCKET] VIOLATION CALLBACK EVENT:",
            data
        );

        if (
            typeof callback ===
            "function"
        ) {
            callback(
                data
            );
        }
    };

    socketInstance.on(
        "proctor-violation",
        handleViolation
    );

    return () => {
        socketInstance.off(
            "proctor-violation",
            handleViolation
        );
    };
};

export const onProctorProcessMonitorEvent = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleProcessMonitorEvent = (
        data
    ) => {
        const message =
            typeof data?.message ===
                "string"
                ? data.message.trim()
                : "";

        if (!message) {
            return;
        }

        const safePayload = {
            message,
        };

        console.log(
            "[PROCTOR SOCKET] PROCESS MONITOR EVENT:",
            safePayload
        );

        if (
            typeof callback ===
            "function"
        ) {
            callback(
                safePayload
            );
        }
    };

    socketInstance.on(
        "proctor-process-monitor-event",
        handleProcessMonitorEvent
    );

    return () => {
        socketInstance.off(
            "proctor-process-monitor-event",
            handleProcessMonitorEvent
        );
    };
};

export const onProctorStartupStatus = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleStartupStatus = (
        data
    ) => {
        const message =
            sanitizeProctorMessage(
                data?.message
            );

        if (!message) {
            return;
        }

        const safePayload = {
            ...data,
            message,
        };

        console.log(
            "[PROCTOR SOCKET] STARTUP STATUS CALLBACK:",
            safePayload
        );

        if (
            typeof callback ===
            "function"
        ) {
            callback(
                safePayload
            );
        }
    };

    socketInstance.on(
        "proctor-startup-status",
        handleStartupStatus
    );

    return () => {
        socketInstance.off(
            "proctor-startup-status",
            handleStartupStatus
        );
    };
};

export const onProctorApplicationIntegrityError = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleIntegrityError = (
        data
    ) => {
        const message =
            sanitizeProctorMessage(
                data?.message,
                (
                    "Skolariq Proctor could not verify the required " +
                    "application files. Please reinstall the application " +
                    "or contact support."
                )
            );

        const safePayload = {
            ...data,

            success:
                false,

            message,
        };

        console.error(
            "[PROCTOR SOCKET] APPLICATION INTEGRITY ERROR CALLBACK:",
            safePayload
        );

        if (
            typeof callback ===
            "function"
        ) {
            callback(
                safePayload
            );
        }
    };

    socketInstance.on(
        "proctor-application-integrity-error",
        handleIntegrityError
    );

    return () => {
        socketInstance.off(
            "proctor-application-integrity-error",
            handleIntegrityError
        );
    };
};

export const onProctorExamCompleted = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleExamCompleted = (
        data
    ) => {
        console.log(
            "[PROCTOR SOCKET] EXAM COMPLETED EVENT:",
            data
        );

        if (
            typeof callback === "function"
        ) {
            callback(data);
        }
    };

    socketInstance.on(
        "exam-completed",
        handleExamCompleted
    );

    return () => {
        socketInstance.off(
            "exam-completed",
            handleExamCompleted
        );
    };
};

export const onProctorExamCompletionAccepted = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleAccepted = (
        data
    ) => {
        if (
            typeof callback === "function"
        ) {
            callback(data);
        }
    };

    socketInstance.on(
        "exam-completed-accepted",
        handleAccepted
    );

    return () => {
        socketInstance.off(
            "exam-completed-accepted",
            handleAccepted
        );
    };
};

export const onProctorExamCompletionError = (
    callback
) => {
    const socketInstance =
        socket;

    if (!socketInstance) {

        console.error(
            "[PROCTOR SOCKET] Socket not initialized."
        );

        return () => { };
    }

    const handleError = (
        data
    ) => {
        if (
            typeof callback === "function"
        ) {
            callback(data);
        }
    };

    socketInstance.on(
        "exam-completed-error",
        handleError
    );

    return () => {
        socketInstance.off(
            "exam-completed-error",
            handleError
        );
    };
};

export const getProctorSocket = () => {
    return socket;
};

export const disconnectProctorSocket = () => {
    const socketInstance =
        socket;

    if (!socketInstance) {
        return;
    }

    try {
        socketInstance.disconnect();

    } catch (error) {

        console.error(
            "[PROCTOR SOCKET] Disconnect error:",
            error
        );

    } finally {

        try {
            socketInstance.removeAllListeners();

        } catch (error) {

            console.error(
                "[PROCTOR SOCKET] Listener cleanup error:",
                error
            );
        }

        if (socket === socketInstance) {
            socket = null;
        }
    }
};