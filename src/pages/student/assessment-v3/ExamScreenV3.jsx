// import { useState, useEffect, useRef, useMemo, useCallback } from "react";
// import CodingQuestionV3 from "./CodingQuestionV3";
// import NonCodingQuestionV3 from "./NonCodingQuestionV3";
// import PsycometricQuestionV3 from "./PsychometricQuestionV3";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { upsertExamTime, createAnswerEvent, storeViolations } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndexV3";
// import Timer from "../assessments-new/Timer";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "../assessments-new/QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "../assessments-new/ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
// import {
//   MdOutlineScreenShare, MdVideocamOff, MdMicOff,
//   MdContentCopy, MdContentCut, MdContentPaste,
//   MdFullscreenExit, MdWarning,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";


// // ─── CONSTANTS ────────────────────────────────────────────────────────────────
// const VIOLATION_META = {
//   window_blur: { icon: TbWindowMinimize, label: "Window Focus Lost", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment." },
//   window_focus: null,
//   tab_switch: { icon: MdOutlineScreenShare, label: "Tab Switch Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited." },
//   tab_visible: null,
//   fullscreen_exit: { icon: MdFullscreenExit, label: "Fullscreen Exited", color: "#4A148C", bgColor: "#F3E5F5", borderColor: "#7B1FA2", description: "You exited fullscreen mode. The assessment must be taken in fullscreen at all times. Clicking OK will restore fullscreen." },
//   fullscreen_enter: null,
//   copy: { icon: MdContentCopy, label: "Copy Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies." },
//   cut: { icon: MdContentCut, label: "Cut Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You attempted to cut content from the exam. This action is not permitted during the assessment." },
//   paste: { icon: MdContentPaste, label: "Paste Attempt Detected", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You attempted to paste content into the exam. Pasting external content is strictly prohibited." },
//   camera_off: { icon: MdVideocamOff, label: "Camera Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment." },
//   camera_on: null,
//   mic_off: { icon: MdMicOff, label: "Microphone Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment." },
//   mic_on: null,
// };

// const PENALIZING_TYPES = new Set([
//   "window_blur", "tab_switch", "fullscreen_exit",
//   "copy", "cut", "paste", "camera_off", "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5;

// // Maps section_type -> exam_type string expected by the API
// const EXAM_TYPE_MAP = {
//   "non-coding": "aptitude",
//   "psycometric": "psychometric",
//   "coding": "coding",
// };


// // ─── HELPERS ──────────────────────────────────────────────────────────────────
// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flat = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//           flat.push({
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
//         flat.push({ ...q, parent_question_text: null, parent_id: 0 });
//       }
//     }
//     return { ...section, questions: flat };
//   });
// }

// function makeTimestamp() {
//   return new Date().toLocaleString("en-IN", {
//     year: "numeric", month: "short", day: "2-digit",
//     hour: "2-digit", minute: "2-digit", second: "2-digit",
//     hour12: false,
//   });
// }

// function goFullscreen() {
//   const e = document.documentElement;
//   if (e.requestFullscreen) e.requestFullscreen();
//   else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
//   else if (e.msRequestFullscreen) e.msRequestFullscreen();
// }

// function exitFullscreen() {
//   if (document.exitFullscreen) document.exitFullscreen();
//   else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
//   else if (document.msExitFullscreen) document.msExitFullscreen();
// }


// // ─── WATERMARK ────────────────────────────────────────────────────────────────
// function Watermark() {
//   const userData = (() => {
//     try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; }
//   })();
//   const name = [userData.first_name, userData.last_name].filter(Boolean).join(" ") || "Student";
//   const email = userData.email || "";
//   const text = email ? `${name} · ${email}` : name;

//   return (
//     <div
//       aria-hidden="true"
//       style={{
//         position: "fixed",
//         inset: 0,
//         pointerEvents: "none",
//         zIndex: 9998,
//         overflow: "hidden",
//       }}
//     >
//       {/* Diagonal repeating grid */}
//       {Array.from({ length: 8 }).map((_, row) =>
//         Array.from({ length: 5 }).map((_, col) => (
//           <div
//             key={`${row}-${col}`}
//             style={{
//               position: "absolute",
//               top: `${row * 14 + (col % 2 === 0 ? 0 : 7)}%`,
//               left: `${col * 22}%`,
//               transform: "rotate(-25deg)",
//               fontSize: "15px",
//               fontWeight: 500,
//               color: "rgba(0,0,0,0.07)",
//               whiteSpace: "nowrap",
//               userSelect: "none",
//               lineHeight: 1.4,
//               letterSpacing: "0.02em",
//             }}
//           >
//             {text}
//           </div>
//         ))
//       )}
//     </div>
//   );
// }


// // ─── VIOLATION OVERLAY ────────────────────────────────────────────────────────
// function ViolationOverlay({ violation, violationCount, onDismiss }) {
//   const meta = violation ? VIOLATION_META[violation.violation_type] : null;
//   if (!meta) return null;
//   const Icon = meta.icon;
//   const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
//   const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;

//   return (
//     <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
//       {[520, 420].map((size, i) => (
//         <div key={size} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: `2px solid ${meta.borderColor}`, opacity: i === 0 ? 0.18 : 0.12, animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"}` }} />
//       ))}
//       <div style={{ position: "relative", background: "#FFF", borderRadius: 20, width: "min(92vw,500px)", boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`, overflow: "hidden", animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
//         <div style={{ height: 6, background: `linear-gradient(90deg,${meta.borderColor},${meta.color})` }} />
//         <div style={{ background: meta.bgColor, padding: "28px 28px 20px", borderBottom: `1px solid ${meta.borderColor}25`, display: "flex", alignItems: "flex-start", gap: 16 }}>
//           <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: `2px solid ${meta.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${meta.borderColor}30` }}>
//             <Icon size={28} color={meta.color} />
//           </div>
//           <div style={{ flex: 1 }}>
//             <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: meta.color, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, marginBottom: 8 }}>
//               <MdWarning size={11} /> Violation Detected
//             </div>
//             <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: meta.color, lineHeight: 1.3 }}>{meta.label}</h2>
//           </div>
//         </div>
//         <div style={{ padding: "20px 28px 0" }}>
//           <p style={{ margin: "0 0 16px", fontSize: 14, color: "#374151", lineHeight: 1.65 }}>{meta.description}</p>
//           <div style={{ background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA", border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
//             <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
//               {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map((_, i) => (
//                 <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, transition: "background 0.3s", background: i < violationCount ? (isAtLimit ? "#D32F2F" : isNearLimit ? "#F57C00" : "#203B72") : "#E5E7EB" }} />
//               ))}
//             </div>
//             <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280" }}>{violationCount} / {AUTO_SUBMIT_THRESHOLD}</span>
//           </div>
//           <div style={{ background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF", borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 8 }}>
//             <MdWarning size={16} color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"} style={{ flexShrink: 0, marginTop: 1 }} />
//             <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E", fontWeight: isNearLimit || isAtLimit ? 600 : 400 }}>
//               {isAtLimit
//                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
//                 : isNearLimit
//                   ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
//                   : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
//             </p>
//           </div>
//         </div>
//         <div style={{ padding: "0 28px 24px", display: "flex", justifyContent: "flex-end" }}>
//           <button
//             onClick={onDismiss}
//             style={{ background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 14px rgba(32,59,114,0.4)", transition: "opacity 0.2s,transform 0.15s" }}
//             onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
//             onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
//           >
//             OK, Resume Assessment
//           </button>
//         </div>
//       </div>
//       <style>{`
//         @keyframes pulseRing { 0%{transform:scale(0.85);opacity:0.2} 70%{transform:scale(1.05);opacity:0.05} 100%{transform:scale(1.1);opacity:0} }
//         @keyframes slideUp   { from{opacity:0;transform:translateY(30px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
//       `}</style>
//     </div>
//   );
// }


// // ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// export default function ExamScreenV3({
//   sections: originalSections,
//   testId,
//   schedule_id,
//   startDate,
//   endDate,
//   slotStartTime,
//   slotEndTime,
// }) {
//   const navigate = useNavigate();

//   const sections = useMemo(
//     () => flattenNonCodingQuestions(originalSections),
//     [originalSections]
//   );

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   // ── User data ──────────────────────────────────────────────────────────────
//   const userData = (() => {
//     try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; }
//   })();
//   const userId = userData.user_id;

//   // ── Violation state ────────────────────────────────────────────────────────
//   const [activeViolation, setActiveViolation] = useState(null);
//   const [penalizingCount, setPenalizingCount] = useState(0);
//   const penalizingCountRef = useRef(0);

//   useEffect(() => { goFullscreen(); return () => exitFullscreen(); }, []);

//   const [violations, setViolations] = useState([]);
//   const violationsRef = useRef([]);
//   useEffect(() => { violationsRef.current = violations; }, [violations]);

//   const currentSectionIndexRef = useRef(0);
//   const currentQuestionIndexRef = useRef(0);
//   const sectionsForViolation = useRef(sections);
//   useEffect(() => { sectionsForViolation.current = sections; }, [sections]);

//   const addViolationRef = useRef(null);

//   function addViolation(violation_type, content = null) {
//     const sectionIdx = currentSectionIndexRef.current;
//     const qIdx = currentQuestionIndexRef.current;
//     const currentSec = sectionsForViolation.current?.[sectionIdx];

//     // Capture current question_id for the violation
//     const currentQ = currentSec?.questions?.[qIdx];
//     const question_id = currentSec?.section_type !== "psycometric"
//       ? (currentQ?.question_id ?? null)
//       : (currentQ?.id ?? null);

//     const entry = {
//       student_id: userId ?? null,
//       exam_id: testId ?? null,
//       schedule_id: schedule_id ?? null,
//       question_id,
//       section_name: currentSec?.section_name ?? null,
//       section_type: currentSec?.section_type ?? null,
//       violation_type,
//       content,
//       timestamp: new Date().toISOString(),
//     };
//     setViolations((prev) => [...prev, entry]);
//     if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
//       penalizingCountRef.current += 1;
//       setPenalizingCount(penalizingCountRef.current);
//       setActiveViolation(entry);
//     }
//   }

//   useEffect(() => { addViolationRef.current = addViolation; });

//   const handleDismissViolation = () => { setActiveViolation(null); goFullscreen(); };

//   const listenerCleanupRef = useRef(null);

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => addViolationRef.current("window_blur"),
//       onWindowFocus: () => addViolationRef.current("window_focus"),
//       onVisibilityChange: (v) => addViolationRef.current(v === "hidden" ? "tab_switch" : "tab_visible"),
//       onFullscreenChange: (fs) => addViolationRef.current(fs ? "fullscreen_enter" : "fullscreen_exit"),
//       onCopy: (t) => addViolationRef.current("copy", t || null),
//       onCut: (t) => addViolationRef.current("cut", t || null),
//       onPaste: (t) => addViolationRef.current("paste", t || null),
//       onCameraOff: (info) => { toast.error("Violation detected: Camera turned off."); addViolationRef.current("camera_off", info?.message || `Camera turned off at ${makeTimestamp()}`); },
//       onCameraOn: (info) => { toast.info("Camera turned back on."); addViolationRef.current("camera_on", info?.message || `Camera turned back on at ${makeTimestamp()}`); },
//       onMicOff: (info) => { toast.error("Violation detected: Microphone turned off."); addViolationRef.current("mic_off", info?.message || `Microphone turned off at ${makeTimestamp()}`); },
//       onMicOn: (info) => { toast.info("Microphone turned back on."); addViolationRef.current("mic_on", info?.message || `Microphone turned back on at ${makeTimestamp()}`); },
//     });
//     listenerCleanupRef.current = cleanup;
//     return () => {
//       if (typeof cleanup === "function") cleanup();
//       listenerCleanupRef.current = null;
//     };
//   }, []);

//   // ── Camera ─────────────────────────────────────────────────────────────────
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const cameraStreamRef = useRef(null);
//   const mediaTrackListeners = useRef([]);
//   useEffect(() => { cameraStreamRef.current = cameraStream; }, [cameraStream]);

//   function detachMediaTrackListeners() {
//     mediaTrackListeners.current.forEach(({ track, onMute, onUnmute }) => {
//       try { track.removeEventListener("mute", onMute); } catch (_) { }
//       try { track.removeEventListener("unmute", onUnmute); } catch (_) { }
//     });
//     mediaTrackListeners.current = [];
//   }

//   function turnOffCamera() {
//     try {
//       const video = videoRef.current;
//       if (video) { if (video.srcObject?.getTracks) video.srcObject.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } }); video.srcObject = null; }
//       const stream = cameraStreamRef.current;
//       if (stream?.getTracks) stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//       setCameraStream(null);
//     } catch (err) { console.error("turnOffCamera", err); }
//   }

//   function attachMediaTrackListeners(stream) {
//     detachMediaTrackListeners();
//     stream.getTracks().forEach((track) => {
//       const isVideo = track.kind === "video";
//       const onMute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${makeTimestamp()}`;
//         if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOff?.({ message: msg }) : listenerCleanupRef.current.micOff?.({ message: msg }); }
//         else { toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`); addViolationRef.current(isVideo ? "camera_off" : "mic_off", msg); }
//       };
//       const onUnmute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${makeTimestamp()}`;
//         if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOn?.({ message: msg }) : listenerCleanupRef.current.micOn?.({ message: msg }); }
//         else { toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`); addViolationRef.current(isVideo ? "camera_on" : "mic_on", msg); }
//       };
//       track.addEventListener("mute", onMute);
//       track.addEventListener("unmute", onUnmute);
//       mediaTrackListeners.current.push({ track, onMute, onUnmute });
//     });
//   }

//   useEffect(() => {
//     let localStream = null;
//     (async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         localStream = stream;
//         setCameraStream(stream);
//         cameraStreamRef.current = stream;
//         if (videoRef.current) videoRef.current.srcObject = stream;
//         attachMediaTrackListeners(stream);
//       } catch (_) { Swal.fire("Camera access is required to continue the test."); }
//     })();
//     return () => {
//       detachMediaTrackListeners();
//       if (localStream?.getTracks) localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//       turnOffCamera();
//     };
//   }, []); // eslint-disable-line

//   useEffect(() => {
//     const handler = () => turnOffCamera();
//     window.addEventListener("popstate", handler);
//     window.addEventListener("beforeunload", handler);
//     return () => { window.removeEventListener("popstate", handler); window.removeEventListener("beforeunload", handler); };
//   }, []); // eslint-disable-line

//   // ── Core exam state ────────────────────────────────────────────────────────
//   const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

//   /**
//    * answerState — section-scoped, wiped on section advance.
//    * Used ONLY for pre-populating answers within the current section.
//    * The actual answer-event is fired per question via createAnswerEvent.
//    */
//   const [answerState, setAnswersState] = useState([]);
//   const answerStateRef = useRef([]);
//   useEffect(() => { answerStateRef.current = answerState; }, [answerState]);

//   const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//   const [markLoading, setMarkLoading] = useState(false);
//   const [prevLoading, setPrevLoading] = useState(false);
//   const [nextLoading, setNextLoading] = useState(false);
//   const [saveNextLoading, setSaveNextLoading] = useState(false);
//   const [showQuestions, setShowQuestions] = useState(false);
//   const [showReportError, setShowReportError] = useState(false);
//   const [codeQuestionFalseLoading, setCodeQuestionFalseLoading] = useState(false);
//   const [time, setTime] = useState((sections?.[0]?.duration || 0) * 60);
//   const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);
//   const [sectionTimings, setSectionTimings] = useState(sections.map(() => ({ start_time: null, end_time: null })));
//   const [examStartTime, setExamStartTime] = useState(null);

//   const sectionTimingsRef = useRef(sectionTimings);
//   useEffect(() => { sectionTimingsRef.current = sectionTimings; }, [sectionTimings]);

//   useEffect(() => {
//     currentSectionIndexRef.current = currentSectionIndex;
//   }, [currentSectionIndex]);

//   useEffect(() => {
//     currentQuestionIndexRef.current = currentQuestionIndex;
//   }, [currentQuestionIndex]);

//   useEffect(() => { if (!examStartTime) setExamStartTime(new Date().toISOString()); }, [examStartTime]);
//   useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentQuestionIndex]);

//   useEffect(() => {
//     if (sections.length > 0 && currentSectionIndex < sections.length) {
//       setSectionTimings((prev) => {
//         const updated = [...prev];
//         if (!updated[currentSectionIndex]?.start_time)
//           updated[currentSectionIndex].start_time = new Date().toISOString();
//         return updated;
//       });
//       sectionStartTimeRef.current = Date.now();
//       setTime(sections[currentSectionIndex]?.duration * 60);
//     }
//   }, [currentSectionIndex, sections]);

//   // ── Ref to the currently rendered question component ──────────────────────
//   const currentQuestionRef = useRef(null);

//   // ── Build answer-event payload from snapshot ──────────────────────────────
//   const buildAnswerEventPayload = useCallback((snapshot, extraFields = {}) => {
//     const sectionType = snapshot.section_type ?? "non-coding";
//     return {
//       test_id: testId,
//       schedule_id,
//       question_id: snapshot.question_id,
//       section_name: snapshot.section_name,
//       section_type: sectionType,
//       exam_type: EXAM_TYPE_MAP[sectionType] ?? "aptitude",
//       language: snapshot.language ?? undefined,
//       answer: snapshot.answer ?? null,
//       type: snapshot.type,
//       ...extraFields,
//     };
//   }, [testId, schedule_id]);

//   // ── Fire answer-event API ──────────────────────────────────────────────────
//   const fireAnswerEvent = useCallback(async (payload) => {
//     try {
//       await createAnswerEvent(payload);
//     } catch (err) {
//       console.error("[AnswerEvent] failed", err);
//     }
//   }, []);

//   /**
//    * handleTrackingEvent — called by child components (CodingQuestionV3)
//    * for run_code / run_testcases events.
//    */
//   const handleTrackingEvent = useCallback((event) => {
//     const sectionType = event.section_type ?? "coding";
//     const payload = {
//       test_id: testId,
//       schedule_id,
//       question_id: event.question_id,
//       section_name: event.section_name,
//       section_type: sectionType,
//       exam_type: EXAM_TYPE_MAP[sectionType] ?? "coding",
//       language: event.language ?? undefined,
//       answer: event.answer ?? null,
//       type: event.type,
//     };
//     fireAnswerEvent(payload);
//   }, [testId, schedule_id, fireAnswerEvent]);

//   /**
//    * fireNavigationTracking — pulls snapshot from the current question,
//    * calls flushAnswer() on coding questions, then fires the answer-event API.
//    * Pass examCompleted=true when this is the final submit.
//    */
//   const fireNavigationTracking = useCallback(async (examCompleted = false) => {
//     const qRef = currentQuestionRef.current;
//     if (!qRef || typeof qRef.getTrackingSnapshot !== "function") return;

//     // For coding questions: flush editor state into cumulative answer state first
//     if (typeof qRef.flushAnswer === "function") qRef.flushAnswer();

//     const snapshot = qRef.getTrackingSnapshot();
//     const payload = buildAnswerEventPayload(snapshot, examCompleted ? { exam_completed: true } : {});
//     await fireAnswerEvent(payload);
//   }, [buildAnswerEventPayload, fireAnswerEvent]);

//   // ── Section stats (for Swal confirmation dialog) ──────────────────────────
//   function getSectionStats(sectionIdx) {
//     const section = sections[sectionIdx];
//     const totalQuestions = section?.questions?.length || 0;
//     const sectionAnswers = answerStateRef.current.find(
//       (sec) => sec.section_name === section?.section_name
//     )?.answers || [];
//     const attemptedQuestions = sectionAnswers.length;
//     const skippedQuestions = totalQuestions - attemptedQuestions;
//     const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//     const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     const timeTakenLabel =
//       hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
//     return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//   }

//   function advanceSection() {
//     setAnswersState([]);  // wipe section-scoped answer state
//     setCurrentSectionIndex((prev) => prev + 1);
//     setCurrentQuestionIndex(0);
//   }

//   async function finalizeExam() {
//     try {
//       await upsertExamTime({
//         exam_id: testId,
//         schedule_id,
//         start_time: examStartTime,
//         end_time: new Date().toISOString(),
//         studentId: userId,
//       });
//     } catch (err) {
//       toast.error("Failed to save exam start/end time.");
//     }
//     toast.success("Your answers and exam timing have been saved successfully.");
//     turnOffCamera();
//     if (document.fullscreenElement) {
//       document.exitFullscreen()
//         .then(() => navigate("/student/my-tests/?exam-completed=true"))
//         .catch((err) => console.log(err));
//     } else {
//       navigate("/student/my-tests/?exam-completed=true");
//     }
//   }

//   // ── Navigation ────────────────────────────────────────────────────────────
//   async function handleNavigation(direction, mode = null) {
//     const latestSectionTimings = sectionTimingsRef.current;
//     const latestSectionIndex = currentSectionIndexRef.current;
//     const latestViolations = violationsRef.current;

//     let setLoader;
//     if (direction === "prev") setLoader = setPrevLoading;
//     else if (direction === "next") setLoader = setNextLoading;
//     else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
//     else setLoader = setSaveNextLoading;

//     const currentIsLastQuestion = isLastQuestion;
//     const currentIsFirstQuestion = isFirstQuestion;

//     // ── Section submit: show Swal FIRST, API only after confirmation ──────
//     if (direction === "section" && !mode) {
//       const isLastSection = latestSectionIndex === sections.length - 1;
//       const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } =
//         getSectionStats(latestSectionIndex);

//       const result = await Swal.fire({
//         title: isLastSection
//           ? "Are you sure you want to submit the assessment?"
//           : "Are you sure you want to submit this section?",
//         html: `
//           <p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
//           <table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;">
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr>
//           </table>
//         `,
//         icon: undefined,
//         showCancelButton: true,
//         confirmButtonColor: "#203B72",
//         cancelButtonColor: "#B80003",
//         confirmButtonText: "Submit",
//         cancelButtonText: "Cancel",
//         customClass: { title: "swal2-custom-title" },
//       });

//       if (!result.isConfirmed) return; // user cancelled — nothing fired
//       // User confirmed — proceed with API + navigation below
//       await doNavigate("section", "confirmed", latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//       return;
//     }

//     await doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//   }

//   async function doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader) {
//     try {
//       if (sections[latestSectionIndex].section_type === "coding" && direction !== "section") {
//         setCodeQuestionFalseLoading(true);
//       }
//       setLoader(true);

//       const isLastSection = latestSectionIndex === sections.length - 1;

//       // Determine if this nav ends the section timing
//       const shouldEndSectionTiming =
//         direction === "section" ||
//         (direction === "next" && currentIsLastQuestion) ||
//         (direction === "prev" && currentIsFirstQuestion);

//       if (shouldEndSectionTiming) {
//         setSectionTimings((prev) => {
//           const updated = [...prev];
//           updated[latestSectionIndex].end_time = new Date().toISOString();
//           return updated;
//         });
//       }

//       // Fire tracking for the question being LEFT (with exam_completed flag if final)
//       const isFinalSubmit = direction === "section" && isLastSection;
//       await fireNavigationTracking(isFinalSubmit);

//       // Navigate
//       if (direction === "next") { setCurrentQuestionIndex((p) => p + 1); return; }
//       if (direction === "prev") { setCurrentQuestionIndex((p) => p - 1); return; }
//       if (!Number.isNaN(Number(direction))) { setCurrentQuestionIndex(Number(direction)); return; }

//       if (direction === "section") {
//         if (isLastSection) {
//           await finalizeExam();
//         } else {
//           toast.success("Section submitted. Moving to next section.");
//           advanceSection();
//         }
//       }
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || "Failed to save before navigation.");
//     } finally {
//       setLoader(false);
//       setCodeQuestionFalseLoading(false);
//     }
//   }

//   // Auto-submit (timer expiry or violation threshold)
//   const handleAutoSubmit = useCallback(() => {
//     doNavigate("section", "auto",
//       currentSectionIndexRef.current,
//       sectionTimingsRef.current,
//       violationsRef.current,
//       isLastQuestion,
//       isFirstQuestion,
//       setSaveNextLoading
//     );
//   }, []); // eslint-disable-line

//   // ── Answer setter (pre-populate / status grid use only) ──────────────────
//   function handleSetAnswer({ question_id, question_name = null, answer_given, language = null, parent_id = null, order = 0 }) {
//     if (question_id === undefined || answer_given === undefined) return;
//     const sectionName = sections[currentSectionIndexRef.current].section_name;
//     const sectionType = sections[currentSectionIndexRef.current].section_type;
//     const uuid = sections[currentSectionIndexRef.current].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const secIdx = updated.findIndex((sec) => sec.section_name === sectionName);
//       const newAnswer = { question_id, question_name, answer_given, language, parent_id, order };
//       if (secIdx === -1) {
//         updated.push({ section_name: sectionName, section_type: sectionType, uuid, answers: [newAnswer] });
//       } else {
//         const ansIdx = updated[secIdx].answers.findIndex((a) => a.question_id === question_id);
//         if (ansIdx === -1) updated[secIdx].answers.push(newAnswer);
//         else updated[secIdx].answers[ansIdx] = newAnswer;
//       }
//       return updated;
//     });
//   }

//   // ── Status grid ───────────────────────────────────────────────────────────
//   useEffect(() => {
//     const updatedStatus = sections.map((section, sectionIndex) => ({
//       uuid: section.uuid,
//       sectionIndex,
//       questions: section.questions?.map((q, i) => {
//         const questionId = section.section_type !== "non-coding" ? q.id : q.question_id;
//         const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;
//         let attempted = false;
//         if (section.section_type === "coding") {
//           if (isCurrent) attempted = true;
//         } else {
//           const sectionAnswers = answerState.find(
//             (sec) => sec.section_name === section.section_name
//           )?.answers;
//           if (sectionAnswers?.some((a) => a.question_id === questionId)) attempted = true;
//         }
//         return { question_id: questionId, visited: isCurrent, attempted, marked: false };
//       }),
//     }));

//     setStatusWiseQuestions((prev) =>
//       updatedStatus.map((sectionStatus, sIdx) => ({
//         ...sectionStatus,
//         questions: sectionStatus.questions.map((qStatus, qIdx) => {
//           const prevQ = prev?.[sIdx]?.questions?.[qIdx];
//           return {
//             ...qStatus,
//             marked: prevQ?.marked ?? false,
//             visited: qStatus.visited || (prevQ?.visited ?? false),
//           };
//         }),
//       }))
//     );
//   }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//   // ── Derived values ────────────────────────────────────────────────────────
//   const currentSection = sections[currentSectionIndex];
//   const currentSectionType = currentSection?.section_type;
//   const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;
//   const isLastQuestion = currentQuestionIndex >= (currentSection?.questions?.length ?? 1) - 1;
//   const isFirstQuestion = currentQuestionIndex === 0;

//   const currentQuestionId = currentSectionType !== "psycometric"
//     ? currentQuestion?.question_id
//     : currentQuestion?.id;

//   function toggleMarkedStatus(questionId) {
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) =>
//           q.question_id === questionId ? { ...q, marked: !q.marked } : q
//         ),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   }

//   const currentMarkedStatus = statusWiseQuestions?.[currentSectionIndex]?.questions
//     ?.find((q) => q.question_id === currentQuestionId)?.marked || false;

//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;

//   const commonQuestionProps = {
//     sectionName: currentSection?.section_name,
//     sectionType: currentSection?.section_type,
//     sectionAnswerState: answerState,
//     answerState,
//     onTrackingEvent: handleTrackingEvent,
//   };

//   // ── Render ────────────────────────────────────────────────────────────────
//   return (
//     <div className="w-screen h-screen flex overflow-hidden">

//       <Watermark />

//       {activeViolation && (
//         <ViolationOverlay
//           violation={activeViolation}
//           violationCount={penalizingCount}
//           onDismiss={handleDismissViolation}
//         />
//       )}

//       <ModalComponent isOpen={showReportError} onClose={() => setShowReportError(false)} title="Report an Error">
//         <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions} handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []} sectionType={currentSection?.section_type}
//       />

//       {/* ── Main content ──────────────────────────────────────────────────── */}
//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

//         {/* Section tabs */}
//         <div className="w-full flex gap-8 bg-[#EAEAEA] h-[65px] py-3 px-12 shrink-0">
//           {sections.map((section, index) => (
//             <div key={index} className={`${index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"} text-lg p-2 font-semibold rounded-md`}>
//               {section.section_name}
//             </div>
//           ))}
//         </div>

//         {/* Question area */}
//         <div className="flex-1 overflow-y-auto p-7">
//           {currentSectionType === "coding" ? (
//             codeQuestionFalseLoading ? (
//               <div className="flex justify-center items-center h-full">
//                 <ClipLoader size={50} color="#203B72" />
//               </div>
//             ) : (
//               <CodingQuestionV3
//                 {...commonQuestionProps}
//                 ref={currentQuestionRef}
//                 section={currentSection?.section_name}
//                 questionDetails={currentQuestion}
//                 setAnswer={handleSetAnswer}
//                 index={currentQuestionIndex + 1}
//                 addViolation={addViolation}
//               />
//             )
//           ) : currentSectionType === "psycometric" ? (
//             <PsycometricQuestionV3
//               {...commonQuestionProps}
//               ref={currentQuestionRef}
//               questionDetails={currentQuestion}
//               setAnswer={handleSetAnswer}
//               index={currentQuestionIndex + 1}
//             />
//           ) : (
//             <NonCodingQuestionV3
//               {...commonQuestionProps}
//               ref={currentQuestionRef}
//               questionDetails={currentQuestion}
//               parentQuestionText={currentQuestion?.parent_question_text}
//               setAnswer={handleSetAnswer}
//               index={currentQuestionIndex}
//             />
//           )}
//         </div>

//         {/* Bottom nav bar (non-coding / psychometric) */}
//         {currentSectionType !== "coding" && (
//           <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//             <button
//               style={{ width: 200 }}
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                   ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                   : "bg-[#B80003] hover:bg-red-900 text-white"
//                 }`}
//               onClick={() => toggleMarkedStatus(currentQuestionId)}
//               disabled={anyButtonLoading}
//             >
//               {markLoading
//                 ? <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
//                 : currentMarkedStatus ? "Unmark Review" : "Mark for Review"}
//             </button>

//             <div className="flex gap-2">
//               <button
//                 style={{ width: 120 }}
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>
//               <button
//                 style={{ width: 120 }}
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isLastQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("next")}
//               >
//                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//               </button>
//             </div>

//             <button
//               style={{ width: 160 }}
//               className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
//               onClick={() => handleNavigation("section")}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading
//                 ? <ClipLoader size={20} color="#fff" />
//                 : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
//             </button>
//           </div>
//         )}
//       </div>

//       {/* ── Right sidebar ─────────────────────────────────────────────────── */}
//       <div className="w-[22vw] h-screen overflow-y-auto" style={{ boxShadow: "4px 0 15px rgba(0,0,0,0.5)" }}>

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
//           <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowReportError(true)}>
//             <BiSolidError className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//           </div>
//           <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowQuestions(true)}>
//             <BsQuestionSquare className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//           </div>
//         </div>

//         {/* Coding sidebar nav */}
//         {currentSectionType === "coding" && (
//           <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//             <p className="text-[#203B72] font-semibold text-sm self-start">
//               Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//             </p>
//             <div className="flex gap-2 w-full">
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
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
//               {saveNextLoading
//                 ? <ClipLoader size={20} color="#fff" />
//                 : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
//             </button>
//           </div>
//         )}

//         {/* Non-coding question index grid */}
//         {currentSectionType !== "coding" && (
//           <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//             <QuestionIndex
//               data={statusWiseQuestions[currentSectionIndex]}
//               questionNumber={currentSection?.questions?.length}
//               navigateQuestion={(index) => handleNavigation(index)}
//               traversingIndexLoading={traversingIndexLoading}
//               prevLoading={prevLoading}
//               nextLoading={nextLoading}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

//--------------------------------------------------

// import { useState, useEffect, useRef, useMemo, useCallback } from "react";
// import CodingQuestionV3 from "./CodingQuestionV3";
// import NonCodingQuestionV3 from "./NonCodingQuestionV3";
// import PsycometricQuestionV3 from "./PsychometricQuestionV3";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { upsertExamTime, createAnswerEvent, storeViolations } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndexV3";
// import Timer from "../assessments-new/Timer";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "../assessments-new/QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "../assessments-new/ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
// import {
//   MdOutlineScreenShare, MdVideocamOff, MdMicOff,
//   MdContentCopy, MdContentCut, MdContentPaste,
//   MdFullscreen, MdFullscreenExit, MdWarning,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";


// // ─── CONSTANTS ────────────────────────────────────────────────────────────────
// const VIOLATION_META = {
//   window_blur: { icon: TbWindowMinimize, label: "Window Focus Lost", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment." },
//   window_focus: null,
//   tab_switch: { icon: MdOutlineScreenShare, label: "Tab Switch Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited." },
//   tab_visible: null,
//   fullscreen_exit: { icon: MdFullscreenExit, label: "Fullscreen Exited", color: "#4A148C", bgColor: "#F3E5F5", borderColor: "#7B1FA2", description: "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar." },
//   fullscreen_enter: null,
//   copy: { icon: MdContentCopy, label: "Copy Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies." },
//   cut: { icon: MdContentCut, label: "Cut Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You attempted to cut content from the exam. This action is not permitted during the assessment." },
//   paste: { icon: MdContentPaste, label: "Paste Attempt Detected", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You attempted to paste content into the exam. Pasting external content is strictly prohibited." },
//   camera_off: { icon: MdVideocamOff, label: "Camera Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment." },
//   camera_on: null,
//   mic_off: { icon: MdMicOff, label: "Microphone Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment." },
//   mic_on: null,
// };

// const PENALIZING_TYPES = new Set([
//   "window_blur", "tab_switch", "fullscreen_exit",
//   "copy", "cut", "paste", "camera_off", "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5;

// // Maps section_type -> exam_type string expected by the API
// const EXAM_TYPE_MAP = {
//   "non-coding": "aptitude",
//   "psycometric": "psychometric",
//   "coding": "coding",
// };


// // ─── HELPERS ──────────────────────────────────────────────────────────────────
// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flat = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//           flat.push({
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
//         flat.push({ ...q, parent_question_text: null, parent_id: 0 });
//       }
//     }
//     return { ...section, questions: flat };
//   });
// }

// function makeTimestamp() {
//   return new Date().toLocaleString("en-IN", {
//     year: "numeric", month: "short", day: "2-digit",
//     hour: "2-digit", minute: "2-digit", second: "2-digit",
//     hour12: false,
//   });
// }

// function goFullscreen() {
//   const e = document.documentElement;
//   if (e.requestFullscreen) e.requestFullscreen();
//   else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
//   else if (e.msRequestFullscreen) e.msRequestFullscreen();
// }

// function exitFullscreen() {
//   try {
//     if (!document.fullscreenElement) return;
//     const p = document.exitFullscreen?.() || document.webkitExitFullscreen?.() || document.msExitFullscreen?.();
//     if (p && typeof p.catch === "function") p.catch((err) => console.warn("[exitFullscreen]", err));
//   } catch (err) {
//     console.warn("[exitFullscreen] error:", err);
//   }
// }


// // ─── WATERMARK ────────────────────────────────────────────────────────────────
// function Watermark() {
//   const userData = (() => {
//     try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; }
//   })();
//   const name = [userData.first_name, userData.last_name].filter(Boolean).join(" ") || "Student";
//   const email = userData.email || "";
//   const text = email ? `${name} · ${email}` : name;

//   return (
//     <div
//       aria-hidden="true"
//       style={{
//         position: "fixed",
//         inset: 0,
//         pointerEvents: "none",
//         zIndex: 9998,
//         overflow: "hidden",
//       }}
//     >
//       {Array.from({ length: 8 }).map((_, row) =>
//         Array.from({ length: 5 }).map((_, col) => (
//           <div
//             key={`${row}-${col}`}
//             style={{
//               position: "absolute",
//               top: `${row * 14 + (col % 2 === 0 ? 0 : 7)}%`,
//               left: `${col * 22}%`,
//               transform: "rotate(-25deg)",
//               fontSize: "15px",
//               fontWeight: 500,
//               color: "rgba(0,0,0,0.07)",
//               whiteSpace: "nowrap",
//               userSelect: "none",
//               lineHeight: 1.4,
//               letterSpacing: "0.02em",
//             }}
//           >
//             {text}
//           </div>
//         ))
//       )}
//     </div>
//   );
// }


// // ─── VIOLATION OVERLAY ────────────────────────────────────────────────────────
// function ViolationOverlay({ violation, violationCount, onDismiss }) {
//   const meta = violation ? VIOLATION_META[violation.violation_type] : null;
//   if (!meta) return null;
//   const Icon = meta.icon;
//   const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
//   const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;

//   return (
//     <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
//       {[520, 420].map((size, i) => (
//         <div key={size} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: `2px solid ${meta.borderColor}`, opacity: i === 0 ? 0.18 : 0.12, animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"}` }} />
//       ))}
//       <div style={{ position: "relative", background: "#FFF", borderRadius: 20, width: "min(92vw,500px)", boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`, overflow: "hidden", animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
//         <div style={{ height: 6, background: `linear-gradient(90deg,${meta.borderColor},${meta.color})` }} />
//         <div style={{ background: meta.bgColor, padding: "28px 28px 20px", borderBottom: `1px solid ${meta.borderColor}25`, display: "flex", alignItems: "flex-start", gap: 16 }}>
//           <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: `2px solid ${meta.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${meta.borderColor}30` }}>
//             <Icon size={28} color={meta.color} />
//           </div>
//           <div style={{ flex: 1 }}>
//             <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: meta.color, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, marginBottom: 8 }}>
//               <MdWarning size={11} /> Violation Detected
//             </div>
//             <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: meta.color, lineHeight: 1.3 }}>{meta.label}</h2>
//           </div>
//         </div>
//         <div style={{ padding: "20px 28px 0" }}>
//           <p style={{ margin: "0 0 16px", fontSize: 14, color: "#374151", lineHeight: 1.65 }}>{meta.description}</p>
//           <div style={{ background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA", border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
//             <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
//               {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map((_, i) => (
//                 <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, transition: "background 0.3s", background: i < violationCount ? (isAtLimit ? "#D32F2F" : isNearLimit ? "#F57C00" : "#203B72") : "#E5E7EB" }} />
//               ))}
//             </div>
//             <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280" }}>{violationCount} / {AUTO_SUBMIT_THRESHOLD}</span>
//           </div>
//           <div style={{ background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF", borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 8 }}>
//             <MdWarning size={16} color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"} style={{ flexShrink: 0, marginTop: 1 }} />
//             <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E", fontWeight: isNearLimit || isAtLimit ? 600 : 400 }}>
//               {isAtLimit
//                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
//                 : isNearLimit
//                   ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
//                   : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
//             </p>
//           </div>
//         </div>
//         <div style={{ padding: "0 28px 24px", display: "flex", justifyContent: "flex-end" }}>
//           <button
//             onClick={onDismiss}
//             style={{ background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 14px rgba(32,59,114,0.4)", transition: "opacity 0.2s,transform 0.15s" }}
//             onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
//             onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
//           >
//             OK, Resume Assessment
//           </button>
//         </div>
//       </div>
//       <style>{`
//         @keyframes pulseRing { 0%{transform:scale(0.85);opacity:0.2} 70%{transform:scale(1.05);opacity:0.05} 100%{transform:scale(1.1);opacity:0} }
//         @keyframes slideUp   { from{opacity:0;transform:translateY(30px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
//       `}</style>
//     </div>
//   );
// }


// // ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// export default function ExamScreenV3({
//   sections: originalSections,
//   testId,
//   schedule_id,
//   startDate,
//   endDate,
//   slotStartTime,
//   slotEndTime,
// }) {
//   const navigate = useNavigate();

//   const sections = useMemo(
//     () => flattenNonCodingQuestions(originalSections),
//     [originalSections]
//   );

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   // ── User data ──────────────────────────────────────────────────────────────
//   const userData = (() => {
//     try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; }
//   })();
//   const userId = userData.user_id;

//   // ── Fullscreen state (mirrors reference component) ─────────────────────────
//   const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

//   useEffect(() => {
//     const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
//     document.addEventListener("fullscreenchange", onFsChange);
//     document.addEventListener("webkitfullscreenchange", onFsChange);
//     document.addEventListener("msfullscreenchange", onFsChange);
//     return () => {
//       document.removeEventListener("fullscreenchange", onFsChange);
//       document.removeEventListener("webkitfullscreenchange", onFsChange);
//       document.removeEventListener("msfullscreenchange", onFsChange);
//     };
//   }, []);

//   // ── Violation state ────────────────────────────────────────────────────────
//   const [activeViolation, setActiveViolation] = useState(null);
//   const [penalizingCount, setPenalizingCount] = useState(0);
//   const penalizingCountRef = useRef(0);

//   // On mount: enter fullscreen. On unmount: exit. Do NOT force on dismiss.
//   useEffect(() => { goFullscreen(); return () => exitFullscreen(); }, []);

//   const [violations, setViolations] = useState([]);
//   const violationsRef = useRef([]);
//   useEffect(() => { violationsRef.current = violations; }, [violations]);

//   const currentSectionIndexRef = useRef(0);
//   const currentQuestionIndexRef = useRef(0);
//   const sectionsForViolation = useRef(sections);
//   useEffect(() => { sectionsForViolation.current = sections; }, [sections]);

//   const addViolationRef = useRef(null);

//   function addViolation(violation_type, content = null) {
//     const sectionIdx = currentSectionIndexRef.current;
//     const qIdx = currentQuestionIndexRef.current;
//     const currentSec = sectionsForViolation.current?.[sectionIdx];

//     const currentQ = currentSec?.questions?.[qIdx];
//     const question_id = currentSec?.section_type !== "psycometric"
//       ? (currentQ?.question_id ?? null)
//       : (currentQ?.id ?? null);

//     const entry = {
//       student_id: userId ?? null,
//       exam_id: testId ?? null,
//       schedule_id: schedule_id ?? null,
//       question_id,
//       section_name: currentSec?.section_name ?? null,
//       section_type: currentSec?.section_type ?? null,
//       violation_type,
//       content,
//       timestamp: new Date().toISOString(),
//     };
//     setViolations((prev) => [...prev, entry]);
//     if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
//       penalizingCountRef.current += 1;
//       setPenalizingCount(penalizingCountRef.current);
//       setActiveViolation(entry);
//     }
//   }

//   useEffect(() => { addViolationRef.current = addViolation; });

//   // ── On dismiss: show fullscreen button (no force), just close overlay ──────
//   const handleDismissViolation = () => { setActiveViolation(null); };

//   const listenerCleanupRef = useRef(null);

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => addViolationRef.current("window_blur"),
//       onWindowFocus: () => addViolationRef.current("window_focus"),
//       onVisibilityChange: (v) => addViolationRef.current(v === "hidden" ? "tab_switch" : "tab_visible"),
//       onFullscreenChange: (fs) => addViolationRef.current(fs ? "fullscreen_enter" : "fullscreen_exit"),
//       onCopy: (t) => addViolationRef.current("copy", t || null),
//       onCut: (t) => addViolationRef.current("cut", t || null),
//       onPaste: (t) => addViolationRef.current("paste", t || null),
//       onCameraOff: (info) => { toast.error("Violation detected: Camera turned off."); addViolationRef.current("camera_off", info?.message || `Camera turned off at ${makeTimestamp()}`); },
//       onCameraOn: (info) => { toast.info("Camera turned back on."); addViolationRef.current("camera_on", info?.message || `Camera turned back on at ${makeTimestamp()}`); },
//       onMicOff: (info) => { toast.error("Violation detected: Microphone turned off."); addViolationRef.current("mic_off", info?.message || `Microphone turned off at ${makeTimestamp()}`); },
//       onMicOn: (info) => { toast.info("Microphone turned back on."); addViolationRef.current("mic_on", info?.message || `Microphone turned back on at ${makeTimestamp()}`); },
//     });
//     listenerCleanupRef.current = cleanup;
//     return () => {
//       if (typeof cleanup === "function") cleanup();
//       listenerCleanupRef.current = null;
//     };
//   }, []);

//   // ── Camera ─────────────────────────────────────────────────────────────────
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const cameraStreamRef = useRef(null);
//   const mediaTrackListeners = useRef([]);
//   useEffect(() => { cameraStreamRef.current = cameraStream; }, [cameraStream]);

//   function detachMediaTrackListeners() {
//     mediaTrackListeners.current.forEach(({ track, onMute, onUnmute }) => {
//       try { track.removeEventListener("mute", onMute); } catch (_) { }
//       try { track.removeEventListener("unmute", onUnmute); } catch (_) { }
//     });
//     mediaTrackListeners.current = [];
//   }

//   function turnOffCamera() {
//     try {
//       const video = videoRef.current;
//       if (video) { if (video.srcObject?.getTracks) video.srcObject.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } }); video.srcObject = null; }
//       const stream = cameraStreamRef.current;
//       if (stream?.getTracks) stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//       setCameraStream(null);
//     } catch (err) { console.error("turnOffCamera", err); }
//   }

//   function attachMediaTrackListeners(stream) {
//     detachMediaTrackListeners();
//     stream.getTracks().forEach((track) => {
//       const isVideo = track.kind === "video";
//       const onMute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${makeTimestamp()}`;
//         if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOff?.({ message: msg }) : listenerCleanupRef.current.micOff?.({ message: msg }); }
//         else { toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`); addViolationRef.current(isVideo ? "camera_off" : "mic_off", msg); }
//       };
//       const onUnmute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${makeTimestamp()}`;
//         if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOn?.({ message: msg }) : listenerCleanupRef.current.micOn?.({ message: msg }); }
//         else { toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`); addViolationRef.current(isVideo ? "camera_on" : "mic_on", msg); }
//       };
//       track.addEventListener("mute", onMute);
//       track.addEventListener("unmute", onUnmute);
//       mediaTrackListeners.current.push({ track, onMute, onUnmute });
//     });
//   }

//   useEffect(() => {
//     let localStream = null;
//     (async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         localStream = stream;
//         setCameraStream(stream);
//         cameraStreamRef.current = stream;
//         if (videoRef.current) videoRef.current.srcObject = stream;
//         attachMediaTrackListeners(stream);
//       } catch (_) { Swal.fire("Camera access is required to continue the test."); }
//     })();
//     return () => {
//       detachMediaTrackListeners();
//       if (localStream?.getTracks) localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//       turnOffCamera();
//     };
//   }, []); // eslint-disable-line

//   useEffect(() => {
//     const handler = () => turnOffCamera();
//     window.addEventListener("popstate", handler);
//     window.addEventListener("beforeunload", handler);
//     return () => { window.removeEventListener("popstate", handler); window.removeEventListener("beforeunload", handler); };
//   }, []); // eslint-disable-line

//   // ── Core exam state ────────────────────────────────────────────────────────
//   const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

//   const [answerState, setAnswersState] = useState([]);
//   const answerStateRef = useRef([]);
//   useEffect(() => { answerStateRef.current = answerState; }, [answerState]);

//   const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//   const [markLoading, setMarkLoading] = useState(false);
//   const [prevLoading, setPrevLoading] = useState(false);
//   const [nextLoading, setNextLoading] = useState(false);
//   const [saveNextLoading, setSaveNextLoading] = useState(false);
//   const [showQuestions, setShowQuestions] = useState(false);
//   const [showReportError, setShowReportError] = useState(false);
//   const [codeQuestionFalseLoading, setCodeQuestionFalseLoading] = useState(false);
//   const [time, setTime] = useState((sections?.[0]?.duration || 0) * 60);
//   const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);
//   const [sectionTimings, setSectionTimings] = useState(sections.map(() => ({ start_time: null, end_time: null })));
//   const [examStartTime, setExamStartTime] = useState(null);

//   const sectionTimingsRef = useRef(sectionTimings);
//   useEffect(() => { sectionTimingsRef.current = sectionTimings; }, [sectionTimings]);

//   useEffect(() => {
//     currentSectionIndexRef.current = currentSectionIndex;
//   }, [currentSectionIndex]);

//   useEffect(() => {
//     currentQuestionIndexRef.current = currentQuestionIndex;
//   }, [currentQuestionIndex]);

//   useEffect(() => { if (!examStartTime) setExamStartTime(new Date().toISOString()); }, [examStartTime]);
//   useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentQuestionIndex]);

//   useEffect(() => {
//     if (sections.length > 0 && currentSectionIndex < sections.length) {
//       setSectionTimings((prev) => {
//         const updated = [...prev];
//         if (!updated[currentSectionIndex]?.start_time)
//           updated[currentSectionIndex].start_time = new Date().toISOString();
//         return updated;
//       });
//       sectionStartTimeRef.current = Date.now();
//       setTime(sections[currentSectionIndex]?.duration * 60);
//     }
//   }, [currentSectionIndex, sections]);

//   // ── Ref to the currently rendered question component ──────────────────────
//   const currentQuestionRef = useRef(null);

//   // ── Build answer-event payload from snapshot ──────────────────────────────
//   const buildAnswerEventPayload = useCallback((snapshot, extraFields = {}) => {
//     const sectionType = snapshot.section_type ?? "non-coding";
//     return {
//       test_id: testId,
//       schedule_id,
//       question_id: snapshot.question_id,
//       section_name: snapshot.section_name,
//       section_type: sectionType,
//       exam_type: EXAM_TYPE_MAP[sectionType] ?? "aptitude",
//       language: snapshot.language ?? undefined,
//       answer: snapshot.answer ?? null,
//       type: snapshot.type,
//       ...extraFields,
//     };
//   }, [testId, schedule_id]);

//   // ── Fire answer-event API ──────────────────────────────────────────────────
//   const fireAnswerEvent = useCallback(async (payload) => {
//     try {
//       await createAnswerEvent(payload);
//     } catch (err) {
//       console.error("[AnswerEvent] failed", err);
//     }
//   }, []);

//   /**
//    * handleTrackingEvent — called by child components (CodingQuestionV3)
//    * for run_code / run_testcases events.
//    */
//   const handleTrackingEvent = useCallback((event) => {
//     const sectionType = event.section_type ?? "coding";
//     const payload = {
//       test_id: testId,
//       schedule_id,
//       question_id: event.question_id,
//       section_name: event.section_name,
//       section_type: sectionType,
//       exam_type: EXAM_TYPE_MAP[sectionType] ?? "coding",
//       language: event.language ?? undefined,
//       answer: event.answer ?? null,
//       type: event.type,
//     };
//     fireAnswerEvent(payload);
//   }, [testId, schedule_id, fireAnswerEvent]);

//   /**
//    * fireNavigationTracking — pulls snapshot from the current question,
//    * calls flushAnswer() on coding questions, then fires the answer-event API.
//    * Pass examCompleted=true when this is the final submit.
//    */
//   const fireNavigationTracking = useCallback(async (examCompleted = false) => {
//     const qRef = currentQuestionRef.current;
//     if (!qRef || typeof qRef.getTrackingSnapshot !== "function") return;

//     if (typeof qRef.flushAnswer === "function") qRef.flushAnswer();

//     const snapshot = qRef.getTrackingSnapshot();
//     const payload = buildAnswerEventPayload(snapshot, examCompleted ? { exam_completed: true } : {});
//     await fireAnswerEvent(payload);
//   }, [buildAnswerEventPayload, fireAnswerEvent]);

//   // ── Fire violations to backend ─────────────────────────────────────────────
//   const fireViolations = useCallback(async (violationList) => {
//     if (!violationList || violationList.length === 0) return;
//     try {
//       await storeViolations({
//         student_id: userId,
//         test_id: testId,
//         schedule_id,
//         violations: violationList,
//       });
//     } catch (err) {
//       console.error("[Violations] failed to store", err);
//     }
//   }, [userId, testId, schedule_id]);

//   // ── Section stats (for Swal confirmation dialog) ──────────────────────────
//   function getSectionStats(sectionIdx) {
//     const section = sections[sectionIdx];
//     const totalQuestions = section?.questions?.length || 0;
//     const sectionAnswers = answerStateRef.current.find(
//       (sec) => sec.section_name === section?.section_name
//     )?.answers || [];
//     const attemptedQuestions = sectionAnswers.length;
//     const skippedQuestions = totalQuestions - attemptedQuestions;
//     const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//     const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     const timeTakenLabel =
//       hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
//     return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//   }

//   function advanceSection() {
//     setAnswersState([]);
//     setCurrentSectionIndex((prev) => prev + 1);
//     setCurrentQuestionIndex(0);
//   }

//   async function finalizeExam() {
//     try {
//       await upsertExamTime({
//         exam_id: testId,
//         schedule_id,
//         start_time: examStartTime,
//         end_time: new Date().toISOString(),
//         studentId: userId,
//       });
//     } catch (err) {
//       toast.error("Failed to save exam start/end time.");
//     }
//     toast.success("Your answers and exam timing have been saved successfully.");
//     turnOffCamera();
//     if (document.fullscreenElement) {
//       document.exitFullscreen()
//         .then(() => navigate("/student/my-tests/?exam-completed=true"))
//         .catch((err) => console.log(err));
//     } else {
//       navigate("/student/my-tests/?exam-completed=true");
//     }
//   }

//   // ── Navigation ────────────────────────────────────────────────────────────
//   async function handleNavigation(direction, mode = null) {
//     const latestSectionTimings = sectionTimingsRef.current;
//     const latestSectionIndex = currentSectionIndexRef.current;
//     // Snapshot violations at the moment navigation fires
//     const latestViolations = violationsRef.current;

//     let setLoader;
//     if (direction === "prev") setLoader = setPrevLoading;
//     else if (direction === "next") setLoader = setNextLoading;
//     else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
//     else setLoader = setSaveNextLoading;

//     const currentIsLastQuestion = isLastQuestion;
//     const currentIsFirstQuestion = isFirstQuestion;

//     // ── Section submit: show Swal FIRST, API only after confirmation ──────
//     if (direction === "section" && !mode) {
//       const isLastSection = latestSectionIndex === sections.length - 1;
//       const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } =
//         getSectionStats(latestSectionIndex);

//       const result = await Swal.fire({
//         title: isLastSection
//           ? "Are you sure you want to submit the assessment?"
//           : "Are you sure you want to submit this section?",
//         html: `
//           <p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
//           <table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;">
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr>
//           </table>
//         `,
//         icon: undefined,
//         showCancelButton: true,
//         confirmButtonColor: "#203B72",
//         cancelButtonColor: "#B80003",
//         confirmButtonText: "Submit",
//         cancelButtonText: "Cancel",
//         customClass: { title: "swal2-custom-title" },
//       });

//       if (!result.isConfirmed) return;
//       await doNavigate("section", "confirmed", latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//       return;
//     }

//     await doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//   }

//   async function doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader) {
//     // Track whether API calls succeeded so we know it's safe to clear violations
//     let shouldClearViolations = false;

//     try {
//       if (sections[latestSectionIndex].section_type === "coding" && direction !== "section") {
//         setCodeQuestionFalseLoading(true);
//       }
//       setLoader(true);

//       const isLastSection = latestSectionIndex === sections.length - 1;

//       const shouldEndSectionTiming =
//         direction === "section" ||
//         (direction === "next" && currentIsLastQuestion) ||
//         (direction === "prev" && currentIsFirstQuestion);

//       if (shouldEndSectionTiming) {
//         setSectionTimings((prev) => {
//           const updated = [...prev];
//           updated[latestSectionIndex].end_time = new Date().toISOString();
//           return updated;
//         });
//       }

//       // Fire answer-event and violation store in parallel
//       const isFinalSubmit = direction === "section" && isLastSection;
//       await Promise.all([
//         fireNavigationTracking(isFinalSubmit),
//         fireViolations(latestViolations),
//       ]);

//       // Both succeeded — safe to drop the sent violations from state
//       shouldClearViolations = true;

//       // Navigate
//       if (direction === "next") { setCurrentQuestionIndex((p) => p + 1); return; }
//       if (direction === "prev") { setCurrentQuestionIndex((p) => p - 1); return; }
//       if (!Number.isNaN(Number(direction))) { setCurrentQuestionIndex(Number(direction)); return; }

//       if (direction === "section") {
//         if (isLastSection) {
//           await finalizeExam();
//         } else {
//           toast.success("Section submitted. Moving to next section.");
//           advanceSection();
//         }
//       }
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || "Failed to save before navigation.");
//     } finally {
//       setLoader(false);
//       setCodeQuestionFalseLoading(false);
//       // Only clear the violations that were snapshotted before this call —
//       // any new violations that fired during the await are preserved.
//       if (shouldClearViolations) {
//         setViolations((prev) => prev.slice(latestViolations.length));
//       }
//     }
//   }

//   // Auto-submit (timer expiry or violation threshold)
//   const handleAutoSubmit = useCallback(() => {
//     doNavigate(
//       "section", "auto",
//       currentSectionIndexRef.current,
//       sectionTimingsRef.current,
//       violationsRef.current,
//       isLastQuestion,
//       isFirstQuestion,
//       setSaveNextLoading
//     );
//   }, []); // eslint-disable-line

//   // ── Answer setter (pre-populate / status grid use only) ──────────────────
//   function handleSetAnswer({ question_id, question_name = null, answer_given, language = null, parent_id = null, order = 0 }) {
//     if (question_id === undefined || answer_given === undefined) return;
//     const sectionName = sections[currentSectionIndexRef.current].section_name;
//     const sectionType = sections[currentSectionIndexRef.current].section_type;
//     const uuid = sections[currentSectionIndexRef.current].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const secIdx = updated.findIndex((sec) => sec.section_name === sectionName);
//       const newAnswer = { question_id, question_name, answer_given, language, parent_id, order };
//       if (secIdx === -1) {
//         updated.push({ section_name: sectionName, section_type: sectionType, uuid, answers: [newAnswer] });
//       } else {
//         const ansIdx = updated[secIdx].answers.findIndex((a) => a.question_id === question_id);
//         if (ansIdx === -1) updated[secIdx].answers.push(newAnswer);
//         else updated[secIdx].answers[ansIdx] = newAnswer;
//       }
//       return updated;
//     });
//   }

//   // ── Status grid ───────────────────────────────────────────────────────────
//   useEffect(() => {
//     const updatedStatus = sections.map((section, sectionIndex) => ({
//       uuid: section.uuid,
//       sectionIndex,
//       questions: section.questions?.map((q, i) => {
//         const questionId = section.section_type !== "non-coding" ? q.id : q.question_id;
//         const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;
//         let attempted = false;
//         if (section.section_type === "coding") {
//           if (isCurrent) attempted = true;
//         } else {
//           const sectionAnswers = answerState.find(
//             (sec) => sec.section_name === section.section_name
//           )?.answers;
//           if (sectionAnswers?.some((a) => a.question_id === questionId)) attempted = true;
//         }
//         return { question_id: questionId, visited: isCurrent, attempted, marked: false };
//       }),
//     }));

//     setStatusWiseQuestions((prev) =>
//       updatedStatus.map((sectionStatus, sIdx) => ({
//         ...sectionStatus,
//         questions: sectionStatus.questions.map((qStatus, qIdx) => {
//           const prevQ = prev?.[sIdx]?.questions?.[qIdx];
//           return {
//             ...qStatus,
//             marked: prevQ?.marked ?? false,
//             visited: qStatus.visited || (prevQ?.visited ?? false),
//           };
//         }),
//       }))
//     );
//   }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//   // ── Derived values ────────────────────────────────────────────────────────
//   const currentSection = sections[currentSectionIndex];
//   const currentSectionType = currentSection?.section_type;
//   const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;
//   const isLastQuestion = currentQuestionIndex >= (currentSection?.questions?.length ?? 1) - 1;
//   const isFirstQuestion = currentQuestionIndex === 0;

//   const currentQuestionId = currentSectionType !== "psycometric"
//     ? currentQuestion?.question_id
//     : currentQuestion?.id;

//   function toggleMarkedStatus(questionId) {
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) =>
//           q.question_id === questionId ? { ...q, marked: !q.marked } : q
//         ),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   }

//   const currentMarkedStatus = statusWiseQuestions?.[currentSectionIndex]?.questions
//     ?.find((q) => q.question_id === currentQuestionId)?.marked || false;

//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;

//   const commonQuestionProps = {
//     sectionName: currentSection?.section_name,
//     sectionType: currentSection?.section_type,
//     sectionAnswerState: answerState,
//     answerState,
//     onTrackingEvent: handleTrackingEvent,
//   };

//   // ── Render ────────────────────────────────────────────────────────────────
//   return (
//     <div className="w-screen h-screen flex overflow-hidden">

//       <Watermark />

//       {activeViolation && (
//         <ViolationOverlay
//           violation={activeViolation}
//           violationCount={penalizingCount}
//           onDismiss={handleDismissViolation}
//         />
//       )}

//       <ModalComponent isOpen={showReportError} onClose={() => setShowReportError(false)} title="Report an Error">
//         <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions} handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []} sectionType={currentSection?.section_type}
//       />

//       {/* ── Main content ──────────────────────────────────────────────────── */}
//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

//         {/* ── TOP BAR: scrollable section pills + optional Fullscreen button ── */}
//         <div
//           className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden"
//         >
//           {/* Scrollable section pill row */}
//           <div
//             className="flex gap-2 overflow-x-auto flex-1 min-w-0"
//             style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
//           >
//             {sections.map((section, index) => (
//               <div
//                 key={index}
//                 title={section.section_name}
//                 className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200"
//                 style={{
//                   cursor: "default",
//                   background: index === currentSectionIndex ? "#203B72" : "#ffffff",
//                   color: index === currentSectionIndex ? "#ffffff" : "#374151",
//                   border: index === currentSectionIndex ? "none" : "1px solid #D1D5DB",
//                   boxShadow: index === currentSectionIndex ? "0 2px 6px rgba(32,59,114,0.25)" : "none",
//                 }}
//               >
//                 {section.section_name}
//               </div>
//             ))}
//           </div>

//           {/* Fullscreen re-enter button — shown only when not in fullscreen */}
//           {!isFullscreen && (
//             <button
//               onClick={goFullscreen}
//               title="Enter Fullscreen"
//               className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
//               style={{
//                 background: "#203B72",
//                 boxShadow: "0 2px 8px rgba(32,59,114,0.25)",
//               }}
//               onMouseEnter={(e) => { e.currentTarget.style.background = "#162c58"; }}
//               onMouseLeave={(e) => { e.currentTarget.style.background = "#203B72"; }}
//             >
//               <MdFullscreen size={16} />
//               Fullscreen
//             </button>
//           )}
//         </div>

//         {/* Question area */}
//         <div className="flex-1 overflow-y-auto p-7">
//           {currentSectionType === "coding" ? (
//             codeQuestionFalseLoading ? (
//               <div className="flex justify-center items-center h-full">
//                 <ClipLoader size={50} color="#203B72" />
//               </div>
//             ) : (
//               <CodingQuestionV3
//                 {...commonQuestionProps}
//                 ref={currentQuestionRef}
//                 section={currentSection?.section_name}
//                 questionDetails={currentQuestion}
//                 setAnswer={handleSetAnswer}
//                 index={currentQuestionIndex + 1}
//                 addViolation={addViolation}
//               />
//             )
//           ) : currentSectionType === "psycometric" ? (
//             <PsycometricQuestionV3
//               {...commonQuestionProps}
//               ref={currentQuestionRef}
//               questionDetails={currentQuestion}
//               setAnswer={handleSetAnswer}
//               index={currentQuestionIndex + 1}
//             />
//           ) : (
//             <NonCodingQuestionV3
//               {...commonQuestionProps}
//               ref={currentQuestionRef}
//               questionDetails={currentQuestion}
//               parentQuestionText={currentQuestion?.parent_question_text}
//               setAnswer={handleSetAnswer}
//               index={currentQuestionIndex}
//             />
//           )}
//         </div>

//         {/* Bottom nav bar (non-coding / psychometric) */}
//         {currentSectionType !== "coding" && (
//           <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//             <button
//               style={{ width: 200 }}
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                   ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                   : "bg-[#B80003] hover:bg-red-900 text-white"
//                 }`}
//               onClick={() => toggleMarkedStatus(currentQuestionId)}
//               disabled={anyButtonLoading}
//             >
//               {markLoading
//                 ? <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
//                 : currentMarkedStatus ? "Unmark Review" : "Mark for Review"}
//             </button>

//             <div className="flex gap-2">
//               <button
//                 style={{ width: 120 }}
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>
//               <button
//                 style={{ width: 120 }}
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isLastQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("next")}
//               >
//                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//               </button>
//             </div>

//             <button
//               style={{ width: 160 }}
//               className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
//               onClick={() => handleNavigation("section")}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading
//                 ? <ClipLoader size={20} color="#fff" />
//                 : currentSectionIndex < sections.length - 1 ? "Save & Next" : "Submit Test"}
//             </button>
//           </div>
//         )}
//       </div>

//       {/* ── Right sidebar ─────────────────────────────────────────────────── */}
//       <div className="w-[22vw] h-screen overflow-y-auto" style={{ boxShadow: "4px 0 15px rgba(0,0,0,0.5)" }}>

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
//           <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowReportError(true)}>
//             <BiSolidError className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//           </div>
//           <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowQuestions(true)}>
//             <BsQuestionSquare className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//           </div>
//         </div>

//         {/* Coding sidebar nav */}
//         {currentSectionType === "coding" && (
//           <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//             <p className="text-[#203B72] font-semibold text-sm self-start">
//               Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//             </p>
//             <div className="flex gap-2 w-full">
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>
//               <button
//                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
//                     ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                     : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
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
//               {saveNextLoading
//                 ? <ClipLoader size={20} color="#fff" />
//                 : currentSectionIndex < sections.length - 1 ? "Save & Next" : "Submit Test"}
//             </button>
//           </div>
//         )}

//         {/* Non-coding question index grid */}
//         {currentSectionType !== "coding" && (
//           <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//             <QuestionIndex
//               data={statusWiseQuestions[currentSectionIndex]}
//               questionNumber={currentSection?.questions?.length}
//               navigateQuestion={(index) => handleNavigation(index)}
//               traversingIndexLoading={traversingIndexLoading}
//               prevLoading={prevLoading}
//               nextLoading={nextLoading}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

//--------------------------------------------------------------------

// import { useState, useEffect, useRef, useMemo, useCallback } from "react";
// import CodingQuestionV3 from "./CodingQuestionV3";
// import NonCodingQuestionV3 from "./NonCodingQuestionV3";
// import PsycometricQuestionV3 from "./PsychometricQuestionV3";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { upsertExamTime, createAnswerEvent, storeViolations } from "../../../api/exam/examApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import QuestionIndex from "./QuestionIndexV3";
// import Timer from "../assessments-new/Timer";
// import Swal from "sweetalert2";
// import { BiSolidError } from "react-icons/bi";
// import { BsQuestionSquare } from "react-icons/bs";
// import QuestionsModal from "../assessments-new/QuestionsModal";
// import ModalComponent from "../../../components/Modal";
// import ReportModal from "../assessments-new/ReportModal";
// import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
// import {
//   MdOutlineScreenShare, MdVideocamOff, MdMicOff,
//   MdContentCopy, MdContentCut, MdContentPaste,
//   MdFullscreen, MdFullscreenExit, MdWarning,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";


// // ─── CONSTANTS ────────────────────────────────────────────────────────────────
// const VIOLATION_META = {
//   window_blur: { icon: TbWindowMinimize, label: "Window Focus Lost", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment." },
//   window_focus: null,
//   tab_switch: { icon: MdOutlineScreenShare, label: "Tab Switch Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited." },
//   tab_visible: null,
//   fullscreen_exit: { icon: MdFullscreenExit, label: "Fullscreen Exited", color: "#4A148C", bgColor: "#F3E5F5", borderColor: "#7B1FA2", description: "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar." },
//   fullscreen_enter: null,
//   copy: { icon: MdContentCopy, label: "Copy Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies." },
//   cut: { icon: MdContentCut, label: "Cut Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You attempted to cut content from the exam. This action is not permitted during the assessment." },
//   paste: { icon: MdContentPaste, label: "Paste Attempt Detected", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You attempted to paste content into the exam. Pasting external content is strictly prohibited." },
//   camera_off: { icon: MdVideocamOff, label: "Camera Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment." },
//   camera_on: null,
//   mic_off: { icon: MdMicOff, label: "Microphone Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment." },
//   mic_on: null,
// };

// const PENALIZING_TYPES = new Set([
//   "window_blur", "tab_switch", "fullscreen_exit",
//   "copy", "cut", "paste", "camera_off", "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5;

// // Maps section_type -> exam_type string expected by the API
// const EXAM_TYPE_MAP = {
//   "non-coding": "aptitude",
//   "psycometric": "psychometric",
//   "coding": "coding",
// };


// // ─── HELPERS ──────────────────────────────────────────────────────────────────

// /**
//  * Resolves the correct primary-key field for any question object based on
//  * which Sequelize model backs it:
//  *   • non-coding  → Questions model        → question_id  (explicit PK)
//  *   • coding      → code_questions model   → id           (Sequelize auto PK)
//  *   • psycometric → Psychometric_questions → id           (Sequelize auto PK)
//  */
// function resolveQuestionId(sectionType, question) {
//   if (!question) return null;
//   if (sectionType === "coding" || sectionType === "psycometric") {
//     return question.id ?? null;
//   }
//   return question.question_id ?? null;
// }

// function flattenNonCodingQuestions(sections) {
//   return sections.map((section) => {
//     if (!section.questions || section.section_type !== "non-coding") return section;
//     const flat = [];
//     for (const q of section.questions) {
//       if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//         q.sub_questions.forEach((child) => {
//           flat.push({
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
//         flat.push({ ...q, parent_question_text: null, parent_id: 0 });
//       }
//     }
//     return { ...section, questions: flat };
//   });
// }

// function makeTimestamp() {
//   return new Date().toLocaleString("en-IN", {
//     year: "numeric", month: "short", day: "2-digit",
//     hour: "2-digit", minute: "2-digit", second: "2-digit",
//     hour12: false,
//   });
// }

// function goFullscreen() {
//   const e = document.documentElement;
//   if (e.requestFullscreen) e.requestFullscreen();
//   else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
//   else if (e.msRequestFullscreen) e.msRequestFullscreen();
// }

// function exitFullscreen() {
//   try {
//     if (!document.fullscreenElement) return;
//     const p = document.exitFullscreen?.() || document.webkitExitFullscreen?.() || document.msExitFullscreen?.();
//     if (p && typeof p.catch === "function") p.catch((err) => console.warn("[exitFullscreen]", err));
//   } catch (err) {
//     console.warn("[exitFullscreen] error:", err);
//   }
// }


// // ─── WATERMARK ────────────────────────────────────────────────────────────────
// function Watermark() {
//   const userData = (() => {
//     try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; }
//   })();
//   const name = [userData.first_name, userData.last_name].filter(Boolean).join(" ") || "Student";
//   const email = userData.email || "";
//   const text = email ? `${name} · ${email}` : name;

//   return (
//     <div
//       aria-hidden="true"
//       style={{
//         position: "fixed",
//         inset: 0,
//         pointerEvents: "none",
//         zIndex: 9998,
//         overflow: "hidden",
//       }}
//     >
//       {Array.from({ length: 8 }).map((_, row) =>
//         Array.from({ length: 5 }).map((_, col) => (
//           <div
//             key={`${row}-${col}`}
//             style={{
//               position: "absolute",
//               top: `${row * 14 + (col % 2 === 0 ? 0 : 7)}%`,
//               left: `${col * 22}%`,
//               transform: "rotate(-25deg)",
//               fontSize: "15px",
//               fontWeight: 500,
//               color: "rgba(0,0,0,0.07)",
//               whiteSpace: "nowrap",
//               userSelect: "none",
//               lineHeight: 1.4,
//               letterSpacing: "0.02em",
//             }}
//           >
//             {text}
//           </div>
//         ))
//       )}
//     </div>
//   );
// }


// // ─── VIOLATION OVERLAY ────────────────────────────────────────────────────────
// function ViolationOverlay({ violation, violationCount, onDismiss }) {
//   const meta = violation ? VIOLATION_META[violation.violation_type] : null;
//   if (!meta) return null;
//   const Icon = meta.icon;
//   const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
//   const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;

//   return (
//     <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
//       {[520, 420].map((size, i) => (
//         <div key={size} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: `2px solid ${meta.borderColor}`, opacity: i === 0 ? 0.18 : 0.12, animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"}` }} />
//       ))}
//       <div style={{ position: "relative", background: "#FFF", borderRadius: 20, width: "min(92vw,500px)", boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`, overflow: "hidden", animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
//         <div style={{ height: 6, background: `linear-gradient(90deg,${meta.borderColor},${meta.color})` }} />
//         <div style={{ background: meta.bgColor, padding: "28px 28px 20px", borderBottom: `1px solid ${meta.borderColor}25`, display: "flex", alignItems: "flex-start", gap: 16 }}>
//           <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: `2px solid ${meta.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${meta.borderColor}30` }}>
//             <Icon size={28} color={meta.color} />
//           </div>
//           <div style={{ flex: 1 }}>
//             <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: meta.color, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, marginBottom: 8 }}>
//               <MdWarning size={11} /> Violation Detected
//             </div>
//             <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: meta.color, lineHeight: 1.3 }}>{meta.label}</h2>
//           </div>
//         </div>
//         <div style={{ padding: "20px 28px 0" }}>
//           <p style={{ margin: "0 0 16px", fontSize: 14, color: "#374151", lineHeight: 1.65 }}>{meta.description}</p>
//           <div style={{ background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA", border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
//             <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
//               {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map((_, i) => (
//                 <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, transition: "background 0.3s", background: i < violationCount ? (isAtLimit ? "#D32F2F" : isNearLimit ? "#F57C00" : "#203B72") : "#E5E7EB" }} />
//               ))}
//             </div>
//             <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280" }}>{violationCount} / {AUTO_SUBMIT_THRESHOLD}</span>
//           </div>
//           <div style={{ background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF", borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 8 }}>
//             <MdWarning size={16} color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"} style={{ flexShrink: 0, marginTop: 1 }} />
//             <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E", fontWeight: isNearLimit || isAtLimit ? 600 : 400 }}>
//               {isAtLimit
//                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
//                 : isNearLimit
//                   ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
//                   : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
//             </p>
//           </div>
//         </div>
//         <div style={{ padding: "0 28px 24px", display: "flex", justifyContent: "flex-end" }}>
//           <button
//             onClick={onDismiss}
//             style={{ background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 14px rgba(32,59,114,0.4)", transition: "opacity 0.2s,transform 0.15s" }}
//             onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
//             onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
//           >
//             OK, Resume Assessment
//           </button>
//         </div>
//       </div>
//       <style>{`
//         @keyframes pulseRing { 0%{transform:scale(0.85);opacity:0.2} 70%{transform:scale(1.05);opacity:0.05} 100%{transform:scale(1.1);opacity:0} }
//         @keyframes slideUp   { from{opacity:0;transform:translateY(30px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
//       `}</style>
//     </div>
//   );
// }


// // ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// export default function ExamScreenV3({
//   sections: originalSections,
//   testId,
//   schedule_id,
//   startDate,
//   endDate,
//   slotStartTime,
//   slotEndTime,
// }) {
//   const navigate = useNavigate();

//   const sections = useMemo(
//     () => flattenNonCodingQuestions(originalSections),
//     [originalSections]
//   );

//   const sectionStartTimeRef = useRef(Date.now());
//   const sectionElapsedRef = useRef(sections.map(() => 0));

//   // ── User data ──────────────────────────────────────────────────────────────
//   const userData = (() => {
//     try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; }
//   })();
//   const userId = userData.user_id;

//   // ── Fullscreen state (mirrors reference component) ─────────────────────────
//   const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

//   useEffect(() => {
//     const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
//     document.addEventListener("fullscreenchange", onFsChange);
//     document.addEventListener("webkitfullscreenchange", onFsChange);
//     document.addEventListener("msfullscreenchange", onFsChange);
//     return () => {
//       document.removeEventListener("fullscreenchange", onFsChange);
//       document.removeEventListener("webkitfullscreenchange", onFsChange);
//       document.removeEventListener("msfullscreenchange", onFsChange);
//     };
//   }, []);

//   // ── Violation state ────────────────────────────────────────────────────────
//   const [activeViolation, setActiveViolation] = useState(null);
//   const [penalizingCount, setPenalizingCount] = useState(0);
//   const penalizingCountRef = useRef(0);

//   // On mount: enter fullscreen. On unmount: exit. Do NOT force on dismiss.
//   useEffect(() => { goFullscreen(); return () => exitFullscreen(); }, []);

//   const [violations, setViolations] = useState([]);
//   const violationsRef = useRef([]);
//   useEffect(() => { violationsRef.current = violations; }, [violations]);

//   const currentSectionIndexRef = useRef(0);
//   const currentQuestionIndexRef = useRef(0);
//   const sectionsForViolation = useRef(sections);
//   useEffect(() => { sectionsForViolation.current = sections; }, [sections]);

//   const addViolationRef = useRef(null);

//   function addViolation(violation_type, content = null) {
//     const sectionIdx = currentSectionIndexRef.current;
//     const qIdx = currentQuestionIndexRef.current;
//     const currentSec = sectionsForViolation.current?.[sectionIdx];

//     const currentQ = currentSec?.questions?.[qIdx];
//     const question_id = resolveQuestionId(currentSec?.section_type, currentQ);

//     const entry = {
//       student_id: userId ?? null,
//       exam_id: testId ?? null,
//       schedule_id: schedule_id ?? null,
//       question_id,
//       section_name: currentSec?.section_name ?? null,
//       section_type: currentSec?.section_type ?? null,
//       violation_type,
//       content,
//       timestamp: new Date().toISOString(),
//     };
//     setViolations((prev) => [...prev, entry]);
//     if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
//       penalizingCountRef.current += 1;
//       setPenalizingCount(penalizingCountRef.current);
//       setActiveViolation(entry);
//     }
//   }

//   useEffect(() => { addViolationRef.current = addViolation; });

//   // ── On dismiss: show fullscreen button (no force), just close overlay ──────
//   const handleDismissViolation = () => { setActiveViolation(null); };

//   const listenerCleanupRef = useRef(null);

//   useEffect(() => {
//     const cleanup = setupWindowAndFullscreenListeners({
//       onWindowBlur: () => addViolationRef.current("window_blur"),
//       onWindowFocus: () => addViolationRef.current("window_focus"),
//       onVisibilityChange: (v) => addViolationRef.current(v === "hidden" ? "tab_switch" : "tab_visible"),
//       onFullscreenChange: (fs) => addViolationRef.current(fs ? "fullscreen_enter" : "fullscreen_exit"),
//       onCopy: (t) => addViolationRef.current("copy", t || null),
//       onCut: (t) => addViolationRef.current("cut", t || null),
//       onPaste: (t) => addViolationRef.current("paste", t || null),
//       onCameraOff: (info) => { toast.error("Violation detected: Camera turned off."); addViolationRef.current("camera_off", info?.message || `Camera turned off at ${makeTimestamp()}`); },
//       onCameraOn: (info) => { toast.info("Camera turned back on."); addViolationRef.current("camera_on", info?.message || `Camera turned back on at ${makeTimestamp()}`); },
//       onMicOff: (info) => { toast.error("Violation detected: Microphone turned off."); addViolationRef.current("mic_off", info?.message || `Microphone turned off at ${makeTimestamp()}`); },
//       onMicOn: (info) => { toast.info("Microphone turned back on."); addViolationRef.current("mic_on", info?.message || `Microphone turned back on at ${makeTimestamp()}`); },
//     });
//     listenerCleanupRef.current = cleanup;
//     return () => {
//       if (typeof cleanup === "function") cleanup();
//       listenerCleanupRef.current = null;
//     };
//   }, []);

//   // ── Camera ─────────────────────────────────────────────────────────────────
//   const videoRef = useRef(null);
//   const [cameraStream, setCameraStream] = useState(null);
//   const cameraStreamRef = useRef(null);
//   const mediaTrackListeners = useRef([]);
//   useEffect(() => { cameraStreamRef.current = cameraStream; }, [cameraStream]);

//   function detachMediaTrackListeners() {
//     mediaTrackListeners.current.forEach(({ track, onMute, onUnmute }) => {
//       try { track.removeEventListener("mute", onMute); } catch (_) { }
//       try { track.removeEventListener("unmute", onUnmute); } catch (_) { }
//     });
//     mediaTrackListeners.current = [];
//   }

//   function turnOffCamera() {
//     try {
//       const video = videoRef.current;
//       if (video) { if (video.srcObject?.getTracks) video.srcObject.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } }); video.srcObject = null; }
//       const stream = cameraStreamRef.current;
//       if (stream?.getTracks) stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//       setCameraStream(null);
//     } catch (err) { console.error("turnOffCamera", err); }
//   }

//   function attachMediaTrackListeners(stream) {
//     detachMediaTrackListeners();
//     stream.getTracks().forEach((track) => {
//       const isVideo = track.kind === "video";
//       const onMute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${makeTimestamp()}`;
//         if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOff?.({ message: msg }) : listenerCleanupRef.current.micOff?.({ message: msg }); }
//         else { toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`); addViolationRef.current(isVideo ? "camera_off" : "mic_off", msg); }
//       };
//       const onUnmute = () => {
//         const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${makeTimestamp()}`;
//         if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOn?.({ message: msg }) : listenerCleanupRef.current.micOn?.({ message: msg }); }
//         else { toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`); addViolationRef.current(isVideo ? "camera_on" : "mic_on", msg); }
//       };
//       track.addEventListener("mute", onMute);
//       track.addEventListener("unmute", onUnmute);
//       mediaTrackListeners.current.push({ track, onMute, onUnmute });
//     });
//   }

//   useEffect(() => {
//     let localStream = null;
//     (async () => {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//         localStream = stream;
//         setCameraStream(stream);
//         cameraStreamRef.current = stream;
//         if (videoRef.current) videoRef.current.srcObject = stream;
//         attachMediaTrackListeners(stream);
//       } catch (_) { Swal.fire("Camera access is required to continue the test."); }
//     })();
//     return () => {
//       detachMediaTrackListeners();
//       if (localStream?.getTracks) localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//       turnOffCamera();
//     };
//   }, []); // eslint-disable-line

//   useEffect(() => {
//     const handler = () => turnOffCamera();
//     window.addEventListener("popstate", handler);
//     window.addEventListener("beforeunload", handler);
//     return () => { window.removeEventListener("popstate", handler); window.removeEventListener("beforeunload", handler); };
//   }, []); // eslint-disable-line

//   // ── Core exam state ────────────────────────────────────────────────────────
//   const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

//   const [answerState, setAnswersState] = useState([]);
//   const answerStateRef = useRef([]);
//   useEffect(() => { answerStateRef.current = answerState; }, [answerState]);

//   const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//   const [markLoading, setMarkLoading] = useState(false);
//   const [prevLoading, setPrevLoading] = useState(false);
//   const [nextLoading, setNextLoading] = useState(false);
//   const [saveNextLoading, setSaveNextLoading] = useState(false);
//   const [showQuestions, setShowQuestions] = useState(false);
//   const [showReportError, setShowReportError] = useState(false);
//   const [codeQuestionFalseLoading, setCodeQuestionFalseLoading] = useState(false);
//   const [time, setTime] = useState((sections?.[0]?.duration || 0) * 60);
//   const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);
//   const [sectionTimings, setSectionTimings] = useState(sections.map(() => ({ start_time: null, end_time: null })));
//   const [examStartTime, setExamStartTime] = useState(null);

//   const sectionTimingsRef = useRef(sectionTimings);
//   useEffect(() => { sectionTimingsRef.current = sectionTimings; }, [sectionTimings]);

//   useEffect(() => {
//     currentSectionIndexRef.current = currentSectionIndex;
//   }, [currentSectionIndex]);

//   useEffect(() => {
//     currentQuestionIndexRef.current = currentQuestionIndex;
//   }, [currentQuestionIndex]);

//   useEffect(() => { if (!examStartTime) setExamStartTime(new Date().toISOString()); }, [examStartTime]);
//   useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentQuestionIndex]);

//   useEffect(() => {
//     if (sections.length > 0 && currentSectionIndex < sections.length) {
//       setSectionTimings((prev) => {
//         const updated = [...prev];
//         if (!updated[currentSectionIndex]?.start_time)
//           updated[currentSectionIndex].start_time = new Date().toISOString();
//         return updated;
//       });
//       sectionStartTimeRef.current = Date.now();
//       setTime(sections[currentSectionIndex]?.duration * 60);
//     }
//   }, [currentSectionIndex, sections]);

//   // ── Ref to the currently rendered question component ──────────────────────
//   const currentQuestionRef = useRef(null);

//   // ── Build answer-event payload from snapshot ──────────────────────────────
//   const buildAnswerEventPayload = useCallback((snapshot, extraFields = {}) => {
//     const sectionType = snapshot.section_type ?? "non-coding";
//     return {
//       test_id: testId,
//       schedule_id,
//       question_id: snapshot.question_id,
//       section_name: snapshot.section_name,
//       section_type: sectionType,
//       exam_type: EXAM_TYPE_MAP[sectionType] ?? "aptitude",
//       language: snapshot.language ?? undefined,
//       answer: snapshot.answer ?? null,
//       type: snapshot.type,
//       ...extraFields,
//     };
//   }, [testId, schedule_id]);

//   // ── Fire answer-event API ──────────────────────────────────────────────────
//   const fireAnswerEvent = useCallback(async (payload) => {
//     try {
//       await createAnswerEvent(payload);
//     } catch (err) {
//       console.error("[AnswerEvent] failed", err);
//     }
//   }, []);

//   /**
//    * handleTrackingEvent — called by child components (CodingQuestionV3)
//    * for run_code / run_testcases events.
//    */
//   const handleTrackingEvent = useCallback((event) => {
//     const sectionType = event.section_type ?? "coding";
//     const payload = {
//       test_id: testId,
//       schedule_id,
//       question_id: event.question_id,
//       section_name: event.section_name,
//       section_type: sectionType,
//       exam_type: EXAM_TYPE_MAP[sectionType] ?? "coding",
//       language: event.language ?? undefined,
//       answer: event.answer ?? null,
//       type: event.type,
//     };
//     fireAnswerEvent(payload);
//   }, [testId, schedule_id, fireAnswerEvent]);

//   /**
//    * fireNavigationTracking — pulls snapshot from the current question,
//    * calls flushAnswer() on coding questions, then fires the answer-event API.
//    * Pass examCompleted=true when this is the final submit.
//    */
//   const fireNavigationTracking = useCallback(async (examCompleted = false) => {
//     const qRef = currentQuestionRef.current;
//     if (!qRef || typeof qRef.getTrackingSnapshot !== "function") return;

//     if (typeof qRef.flushAnswer === "function") qRef.flushAnswer();

//     const snapshot = qRef.getTrackingSnapshot();
//     const payload = buildAnswerEventPayload(snapshot, examCompleted ? { exam_completed: true } : {});
//     await fireAnswerEvent(payload);
//   }, [buildAnswerEventPayload, fireAnswerEvent]);

//   // ── Fire violations to backend ─────────────────────────────────────────────
//   const fireViolations = useCallback(async (violationList) => {
//     if (!violationList || violationList.length === 0) return;
//     try {
//       await storeViolations({
//         student_id: userId,
//         test_id: testId,
//         schedule_id,
//         violations: violationList,
//       });
//     } catch (err) {
//       console.error("[Violations] failed to store", err);
//     }
//   }, [userId, testId, schedule_id]);

//   // ── Section stats (for Swal confirmation dialog) ──────────────────────────
//   function getSectionStats(sectionIdx) {
//     const section = sections[sectionIdx];
//     const totalQuestions = section?.questions?.length || 0;
//     const sectionAnswers = answerStateRef.current.find(
//       (sec) => sec.section_name === section?.section_name
//     )?.answers || [];
//     const attemptedQuestions = sectionAnswers.length;
//     const skippedQuestions = totalQuestions - attemptedQuestions;
//     const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//     const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//     const hrs = Math.floor(totalSeconds / 3600);
//     const mins = Math.floor((totalSeconds % 3600) / 60);
//     const secs = totalSeconds % 60;
//     const timeTakenLabel =
//       hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
//     return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//   }

//   function advanceSection() {
//     setAnswersState([]);
//     setCurrentSectionIndex((prev) => prev + 1);
//     setCurrentQuestionIndex(0);
//   }

//   async function finalizeExam() {
//     try {
//       await upsertExamTime({
//         exam_id: testId,
//         schedule_id,
//         start_time: examStartTime,
//         end_time: new Date().toISOString(),
//         studentId: userId,
//       });
//     } catch (err) {
//       toast.error("Failed to save exam start/end time.");
//     }
//     toast.success("Your answers and exam timing have been saved successfully.");
//     turnOffCamera();
//     if (document.fullscreenElement) {
//       document.exitFullscreen()
//         .then(() => navigate("/student/my-tests/?exam-completed=true"))
//         .catch((err) => console.log(err));
//     } else {
//       navigate("/student/my-tests/?exam-completed=true");
//     }
//   }

//   // ── Navigation ────────────────────────────────────────────────────────────
//   async function handleNavigation(direction, mode = null) {
//     const latestSectionTimings = sectionTimingsRef.current;
//     const latestSectionIndex = currentSectionIndexRef.current;
//     // Snapshot violations at the moment navigation fires
//     const latestViolations = violationsRef.current;

//     let setLoader;
//     if (direction === "prev") setLoader = setPrevLoading;
//     else if (direction === "next") setLoader = setNextLoading;
//     else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
//     else setLoader = setSaveNextLoading;

//     const currentIsLastQuestion = isLastQuestion;
//     const currentIsFirstQuestion = isFirstQuestion;

//     // ── Section submit: show Swal FIRST, API only after confirmation ──────
//     if (direction === "section" && !mode) {
//       const isLastSection = latestSectionIndex === sections.length - 1;
//       const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } =
//         getSectionStats(latestSectionIndex);

//       const result = await Swal.fire({
//         title: isLastSection
//           ? "Are you sure you want to submit the assessment?"
//           : "Are you sure you want to submit this section?",
//         html: `
//           <p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
//           <table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;">
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr>
//             <tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td>
//                 <td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr>
//           </table>
//         `,
//         icon: undefined,
//         showCancelButton: true,
//         confirmButtonColor: "#203B72",
//         cancelButtonColor: "#B80003",
//         confirmButtonText: "Submit",
//         cancelButtonText: "Cancel",
//         customClass: { title: "swal2-custom-title" },
//       });

//       if (!result.isConfirmed) return;
//       await doNavigate("section", "confirmed", latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//       return;
//     }

//     await doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//   }

//   async function doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader) {
//     // Track whether API calls succeeded so we know it's safe to clear violations
//     let shouldClearViolations = false;

//     try {
//       if (sections[latestSectionIndex].section_type === "coding" && direction !== "section") {
//         setCodeQuestionFalseLoading(true);
//       }
//       setLoader(true);

//       const isLastSection = latestSectionIndex === sections.length - 1;

//       const shouldEndSectionTiming =
//         direction === "section" ||
//         (direction === "next" && currentIsLastQuestion) ||
//         (direction === "prev" && currentIsFirstQuestion);

//       if (shouldEndSectionTiming) {
//         setSectionTimings((prev) => {
//           const updated = [...prev];
//           updated[latestSectionIndex].end_time = new Date().toISOString();
//           return updated;
//         });
//       }

//       // Fire answer-event and violation store in parallel
//       const isFinalSubmit = direction === "section" && isLastSection;
//       await Promise.all([
//         fireNavigationTracking(isFinalSubmit),
//         fireViolations(latestViolations),
//       ]);

//       // Both succeeded — safe to drop the sent violations from state
//       shouldClearViolations = true;

//       // Navigate
//       if (direction === "next") { setCurrentQuestionIndex((p) => p + 1); return; }
//       if (direction === "prev") { setCurrentQuestionIndex((p) => p - 1); return; }
//       if (!Number.isNaN(Number(direction))) { setCurrentQuestionIndex(Number(direction)); return; }

//       if (direction === "section") {
//         if (isLastSection) {
//           await finalizeExam();
//         } else {
//           toast.success("Section submitted. Moving to next section.");
//           advanceSection();
//         }
//       }
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || "Failed to save before navigation.");
//     } finally {
//       setLoader(false);
//       setCodeQuestionFalseLoading(false);
//       // Only clear the violations that were snapshotted before this call —
//       // any new violations that fired during the await are preserved.
//       if (shouldClearViolations) {
//         setViolations((prev) => prev.slice(latestViolations.length));
//       }
//     }
//   }

//   // Auto-submit (timer expiry or violation threshold)
//   const handleAutoSubmit = useCallback(() => {
//     doNavigate(
//       "section", "auto",
//       currentSectionIndexRef.current,
//       sectionTimingsRef.current,
//       violationsRef.current,
//       isLastQuestion,
//       isFirstQuestion,
//       setSaveNextLoading
//     );
//   }, []); // eslint-disable-line

//   // ── Answer setter (pre-populate / status grid use only) ──────────────────
//   function handleSetAnswer({ question_id, question_name = null, answer_given, language = null, parent_id = null, order = 0 }) {
//     if (question_id === undefined || answer_given === undefined) return;
//     const sectionName = sections[currentSectionIndexRef.current].section_name;
//     const sectionType = sections[currentSectionIndexRef.current].section_type;
//     const uuid = sections[currentSectionIndexRef.current].uuid;

//     setAnswersState((prev) => {
//       const updated = [...prev];
//       const secIdx = updated.findIndex((sec) => sec.section_name === sectionName);
//       const newAnswer = { question_id, question_name, answer_given, language, parent_id, order };
//       if (secIdx === -1) {
//         updated.push({ section_name: sectionName, section_type: sectionType, uuid, answers: [newAnswer] });
//       } else {
//         const ansIdx = updated[secIdx].answers.findIndex((a) => a.question_id === question_id);
//         if (ansIdx === -1) updated[secIdx].answers.push(newAnswer);
//         else updated[secIdx].answers[ansIdx] = newAnswer;
//       }
//       return updated;
//     });
//   }

//   // ── Status grid ───────────────────────────────────────────────────────────
//   useEffect(() => {
//     const updatedStatus = sections.map((section, sectionIndex) => ({
//       uuid: section.uuid,
//       sectionIndex,
//       questions: section.questions?.map((q, i) => {
//         const questionId = resolveQuestionId(section.section_type, q);
//         const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;
//         let attempted = false;
//         if (section.section_type === "coding") {
//           if (isCurrent) attempted = true;
//         } else {
//           const sectionAnswers = answerState.find(
//             (sec) => sec.section_name === section.section_name
//           )?.answers;
//           if (sectionAnswers?.some((a) => a.question_id === questionId)) attempted = true;
//         }
//         return { question_id: questionId, visited: isCurrent, attempted, marked: false };
//       }),
//     }));

//     setStatusWiseQuestions((prev) =>
//       updatedStatus.map((sectionStatus, sIdx) => ({
//         ...sectionStatus,
//         questions: sectionStatus.questions.map((qStatus, qIdx) => {
//           const prevQ = prev?.[sIdx]?.questions?.[qIdx];
//           return {
//             ...qStatus,
//             marked: prevQ?.marked ?? false,
//             visited: qStatus.visited || (prevQ?.visited ?? false),
//           };
//         }),
//       }))
//     );
//   }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//   // ── Derived values ────────────────────────────────────────────────────────
//   const currentSection = sections[currentSectionIndex];
//   const currentSectionType = currentSection?.section_type;
//   const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;
//   const isLastQuestion = currentQuestionIndex >= (currentSection?.questions?.length ?? 1) - 1;
//   const isFirstQuestion = currentQuestionIndex === 0;

//   const currentQuestionId = resolveQuestionId(currentSectionType, currentQuestion);

//   function toggleMarkedStatus(questionId) {
//     setMarkLoading(true);
//     setStatusWiseQuestions((prev) => {
//       const updated = prev.map((section) => ({
//         ...section,
//         questions: section.questions.map((q) =>
//           q.question_id === questionId ? { ...q, marked: !q.marked } : q
//         ),
//       }));
//       setMarkLoading(false);
//       return updated;
//     });
//   }

//   const currentMarkedStatus = statusWiseQuestions?.[currentSectionIndex]?.questions
//     ?.find((q) => q.question_id === currentQuestionId)?.marked || false;

//   const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;

//   const commonQuestionProps = {
//     sectionName: currentSection?.section_name,
//     sectionType: currentSection?.section_type,
//     sectionAnswerState: answerState,
//     answerState,
//     onTrackingEvent: handleTrackingEvent,
//   };

//   // ── Render ────────────────────────────────────────────────────────────────
//   return (
//     <div className="w-screen h-screen flex overflow-hidden">

//       <Watermark />

//       {activeViolation && (
//         <ViolationOverlay
//           violation={activeViolation}
//           violationCount={penalizingCount}
//           onDismiss={handleDismissViolation}
//         />
//       )}

//       <ModalComponent isOpen={showReportError} onClose={() => setShowReportError(false)} title="Report an Error">
//         <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
//       </ModalComponent>

//       <QuestionsModal
//         isOpen={showQuestions} handleClose={() => setShowQuestions(false)}
//         questions={currentSection?.questions || []} sectionType={currentSection?.section_type}
//       />

//       {/* ── Main content ──────────────────────────────────────────────────── */}
//       <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

//         {/* ── TOP BAR: scrollable section pills + optional Fullscreen button ── */}
//         <div
//           className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden"
//         >
//           {/* Scrollable section pill row */}
//           <div
//             className="flex gap-2 overflow-x-auto flex-1 min-w-0"
//             style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
//           >
//             {sections.map((section, index) => (
//               <div
//                 key={index}
//                 title={section.section_name}
//                 className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200"
//                 style={{
//                   cursor: "default",
//                   background: index === currentSectionIndex ? "#203B72" : "#ffffff",
//                   color: index === currentSectionIndex ? "#ffffff" : "#374151",
//                   border: index === currentSectionIndex ? "none" : "1px solid #D1D5DB",
//                   boxShadow: index === currentSectionIndex ? "0 2px 6px rgba(32,59,114,0.25)" : "none",
//                 }}
//               >
//                 {section.section_name}
//               </div>
//             ))}
//           </div>

//           {/* Fullscreen re-enter button — shown only when not in fullscreen */}
//           {!isFullscreen && (
//             <button
//               onClick={goFullscreen}
//               title="Enter Fullscreen"
//               className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
//               style={{
//                 background: "#203B72",
//                 boxShadow: "0 2px 8px rgba(32,59,114,0.25)",
//               }}
//               onMouseEnter={(e) => { e.currentTarget.style.background = "#162c58"; }}
//               onMouseLeave={(e) => { e.currentTarget.style.background = "#203B72"; }}
//             >
//               <MdFullscreen size={16} />
//               Fullscreen
//             </button>
//           )}
//         </div>

//         {/* Question area */}
//         <div className="flex-1 overflow-y-auto p-7">
//           {currentSectionType === "coding" ? (
//             codeQuestionFalseLoading ? (
//               <div className="flex justify-center items-center h-full">
//                 <ClipLoader size={50} color="#203B72" />
//               </div>
//             ) : (
//               <CodingQuestionV3
//                 {...commonQuestionProps}
//                 ref={currentQuestionRef}
//                 section={currentSection?.section_name}
//                 questionDetails={currentQuestion}
//                 setAnswer={handleSetAnswer}
//                 index={currentQuestionIndex + 1}
//                 addViolation={addViolation}
//               />
//             )
//           ) : currentSectionType === "psycometric" ? (
//             <PsycometricQuestionV3
//               {...commonQuestionProps}
//               ref={currentQuestionRef}
//               questionDetails={currentQuestion}
//               setAnswer={handleSetAnswer}
//               index={currentQuestionIndex + 1}
//             />
//           ) : (
//             <NonCodingQuestionV3
//               {...commonQuestionProps}
//               ref={currentQuestionRef}
//               questionDetails={currentQuestion}
//               parentQuestionText={currentQuestion?.parent_question_text}
//               setAnswer={handleSetAnswer}
//               index={currentQuestionIndex}
//             />
//           )}
//         </div>

//         {/* Bottom nav bar (non-coding / psychometric) */}
//         {currentSectionType !== "coding" && (
//           <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//             <button
//               style={{ width: 200 }}
//               className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus
//                 ? "bg-yellow-500 hover:bg-yellow-600 text-black"
//                 : "bg-[#B80003] hover:bg-red-900 text-white"
//                 }`}
//               onClick={() => toggleMarkedStatus(currentQuestionId)}
//               disabled={anyButtonLoading}
//             >
//               {markLoading
//                 ? <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} />
//                 : currentMarkedStatus ? "Unmark Review" : "Mark for Review"}
//             </button>

//             <div className="flex gap-2">
//               <button
//                 style={{ width: 120 }}
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion
//                   ? "bg-[#A0DFF2] text-white cursor-not-allowed"
//                   : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"
//                   }`}
//                 disabled={isFirstQuestion || anyButtonLoading}
//                 onClick={() => handleNavigation("prev")}
//               >
//                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//               </button>
//               <button
//                 style={{ width: 120 }}
//                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion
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
//               className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-5 min-w-[140px] cursor-pointer hover:bg-blue-950 transition-all duration-300"
//               onClick={() => handleNavigation("section")}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading ? (
//                 <ClipLoader size={20} color="#fff" />
//               ) : currentSectionIndex < sections.length - 1 ? (
//                 "Submit Section"
//               ) : (
//                 "Submit Test"
//               )}
//             </button>
//           </div>
//         )}
//       </div>

//       {/* ── Right sidebar ─────────────────────────────────────────────────── */}
//       <div className="w-[22vw] h-screen overflow-y-auto" style={{ boxShadow: "4px 0 15px rgba(0,0,0,0.5)" }}>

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
//           <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowReportError(true)}>
//             <BiSolidError className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//           </div>
//           <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowQuestions(true)}>
//             <BsQuestionSquare className="text-[#203B72]" />
//             <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//           </div>
//         </div>

//         {/* Coding sidebar nav */}
//         {currentSectionType === "coding" && (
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
//               className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300 min-w-[140px]"
//               onClick={() => handleNavigation("section")}
//               disabled={anyButtonLoading}
//             >
//               {saveNextLoading
//                 ? <ClipLoader size={20} color="#fff" />
//                 : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
//             </button>
//           </div>
//         )}

//         {/* Non-coding question index grid */}
//         {currentSectionType !== "coding" && (
//           <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//             <QuestionIndex
//               data={statusWiseQuestions[currentSectionIndex]}
//               questionNumber={currentSection?.questions?.length}
//               navigateQuestion={(index) => handleNavigation(index)}
//               traversingIndexLoading={traversingIndexLoading}
//               prevLoading={prevLoading}
//               nextLoading={nextLoading}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

//-------------------------------------------------------------------------------------------------------

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import CodingQuestionV3 from "./CodingQuestionV3";
import NonCodingQuestionV3 from "./NonCodingQuestionV3";
import PsycometricQuestionV3 from "./PsychometricQuestionV3";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { upsertExamTime, createAnswerEvent, storeViolations } from "../../../api/exam/examApi";
import ClipLoader from "react-spinners/ClipLoader";
import QuestionIndex from "./QuestionIndexV3";
import Timer from "../assessments-new/Timer";
import Swal from "sweetalert2";
import { BiSolidError } from "react-icons/bi";
import { BsQuestionSquare } from "react-icons/bs";
import QuestionsModal from "../assessments-new/QuestionsModal";
import ModalComponent from "../../../components/Modal";
import ReportModal from "../assessments-new/ReportModal";
import { setupWindowAndFullscreenListeners } from "../../../utils/proctoringHelper";
import {
  MdOutlineScreenShare, MdVideocamOff, MdMicOff,
  MdContentCopy, MdContentCut, MdContentPaste,
  MdFullscreen, MdFullscreenExit, MdWarning,
} from "react-icons/md";
import { TbWindowMinimize } from "react-icons/tb";


// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const VIOLATION_META = {
  window_blur: { icon: TbWindowMinimize, label: "Window Focus Lost", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment." },
  window_focus: null,
  tab_switch: { icon: MdOutlineScreenShare, label: "Tab Switch Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited." },
  tab_visible: null,
  fullscreen_exit: { icon: MdFullscreenExit, label: "Fullscreen Exited", color: "#4A148C", bgColor: "#F3E5F5", borderColor: "#7B1FA2", description: "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar." },
  fullscreen_enter: null,
  copy: { icon: MdContentCopy, label: "Copy Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies." },
  cut: { icon: MdContentCut, label: "Cut Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You attempted to cut content from the exam. This action is not permitted during the assessment." },
  paste: { icon: MdContentPaste, label: "Paste Attempt Detected", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You attempted to paste content into the exam. Pasting external content is strictly prohibited." },
  camera_off: { icon: MdVideocamOff, label: "Camera Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment." },
  camera_on: null,
  mic_off: { icon: MdMicOff, label: "Microphone Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment." },
  mic_on: null,
};

const PENALIZING_TYPES = new Set([
  "window_blur", "tab_switch", "fullscreen_exit",
  "copy", "cut", "paste", "camera_off", "mic_off",
]);

const AUTO_SUBMIT_THRESHOLD = 5;

const EXAM_TYPE_MAP = {
  "non-coding": "aptitude",
  "psycometric": "psychometric",
  "coding": "coding",
};


// ─── RESUME HELPER ────────────────────────────────────────────────────────────
/**
 * Given studentAnswers (the `data` object from getTemporaryAnswers API) and the
 * already-flattened sections array, returns:
 *   initialAnswerState      — pre-populated answerState array
 *   resumeSectionIndex      — section index to land on
 *   remainingTimePerSection — { [sectionIndex]: remainingSeconds }
 */
function computeResumeState(studentAnswers, sections) {
  if (!studentAnswers || !Array.isArray(studentAnswers.answers)) {
    return { initialAnswerState: [], resumeSectionIndex: 0, remainingTimePerSection: {} };
  }

  const savedSectionMap = {};
  for (const s of studentAnswers.answers) {
    savedSectionMap[s.section_name] = s;
  }

  // Build answerState entries
  const initialAnswerState = [];
  for (const section of sections) {
    const saved = savedSectionMap[section.section_name];
    if (!saved || !Array.isArray(saved.answers) || saved.answers.length === 0) continue;

    const answers = saved.answers
      .filter((a) => {
        if (section.section_type === "coding") return a.answer_given != null && a.answer_given !== "";
        return Array.isArray(a.answer_given) ? a.answer_given.length > 0 : (a.answer_given != null && a.answer_given !== "");
      })
      .map((a) => ({
        question_id: a.question_id,
        question_name: a.question_name ?? null,
        answer_given: a.answer_given,
        language: a.language ?? null,
        parent_id: a.parent_id ?? null,
        order: a.order ?? 0,
      }));

    if (answers.length === 0) continue;
    initialAnswerState.push({ section_name: section.section_name, section_type: section.section_type, uuid: section.uuid ?? null, answers });
  }

  // Find the resume section: first one without an end_time
  let resumeSectionIndex = 0;
  for (let i = 0; i < sections.length; i++) {
    const endTime = savedSectionMap[sections[i].section_name]?.section_timings?.end_time;
    if (!endTime) { resumeSectionIndex = i; break; }
    if (i === sections.length - 1) resumeSectionIndex = i;
  }

  // Compute remaining seconds per section
  const nowMs = Date.now();
  const remainingTimePerSection = {};
  for (let i = 0; i < sections.length; i++) {
    const fullSecs = (sections[i].duration ?? 0) * 60;
    const timings = savedSectionMap[sections[i].section_name]?.section_timings;
    if (i < resumeSectionIndex) {
      remainingTimePerSection[i] = 0;
    } else if (i === resumeSectionIndex) {
      if (timings?.start_time) {
        const elapsed = Math.floor((nowMs - new Date(timings.start_time).getTime()) / 1000);
        remainingTimePerSection[i] = Math.max(0, fullSecs - elapsed);
      } else {
        remainingTimePerSection[i] = fullSecs;
      }
    } else {
      remainingTimePerSection[i] = fullSecs;
    }
  }

  return { initialAnswerState, resumeSectionIndex, remainingTimePerSection };
}


// ─── HELPERS ──────────────────────────────────────────────────────────────────
function resolveQuestionId(sectionType, question) {
  if (!question) return null;
  return (sectionType === "coding" || sectionType === "psycometric") ? (question.id ?? null) : (question.question_id ?? null);
}

function flattenNonCodingQuestions(sections) {
  return sections.map((section) => {
    if (!section.questions || section.section_type !== "non-coding") return section;
    const flat = [];
    for (const q of section.questions) {
      if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
        q.sub_questions.forEach((child) => flat.push({ question_text: child.question_text, question_id: child.question_id, type: child.type || "MCQ", answers: child.answers, order: child.order, parent_question_text: q.question_text, parent_id: q.question_id }));
      } else {
        flat.push({ ...q, parent_question_text: null, parent_id: 0 });
      }
    }
    return { ...section, questions: flat };
  });
}

function makeTimestamp() {
  return new Date().toLocaleString("en-IN", { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

function goFullscreen() {
  const e = document.documentElement;
  if (e.requestFullscreen) e.requestFullscreen();
  else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
  else if (e.msRequestFullscreen) e.msRequestFullscreen();
}

function exitFullscreen() {
  try {
    if (!document.fullscreenElement) return;
    const p = document.exitFullscreen?.() || document.webkitExitFullscreen?.() || document.msExitFullscreen?.();
    if (p && typeof p.catch === "function") p.catch((err) => console.warn("[exitFullscreen]", err));
  } catch (err) { console.warn("[exitFullscreen] error:", err); }
}


// ─── WATERMARK ────────────────────────────────────────────────────────────────
function Watermark() {
  const userData = (() => { try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; } })();
  const name = [userData.first_name, userData.last_name].filter(Boolean).join(" ") || "Student";
  const email = userData.email || "";
  const text = email ? `${name} · ${email}` : name;
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998, overflow: "hidden" }}>
      {Array.from({ length: 8 }).map((_, row) =>
        Array.from({ length: 5 }).map((_, col) => (
          <div key={`${row}-${col}`} style={{ position: "absolute", top: `${row * 14 + (col % 2 === 0 ? 0 : 7)}%`, left: `${col * 22}%`, transform: "rotate(-25deg)", fontSize: "15px", fontWeight: 500, color: "rgba(0,0,0,0.07)", whiteSpace: "nowrap", userSelect: "none", lineHeight: 1.4, letterSpacing: "0.02em" }}>{text}</div>
        ))
      )}
    </div>
  );
}


// ─── VIOLATION OVERLAY ────────────────────────────────────────────────────────
function ViolationOverlay({ violation, violationCount, onDismiss }) {
  const meta = violation ? VIOLATION_META[violation.violation_type] : null;
  if (!meta) return null;
  const Icon = meta.icon;
  const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
  const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {[520, 420].map((size, i) => (<div key={size} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: `2px solid ${meta.borderColor}`, opacity: i === 0 ? 0.18 : 0.12, animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"}` }} />))}
      <div style={{ position: "relative", background: "#FFF", borderRadius: 20, width: "min(92vw,500px)", boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`, overflow: "hidden", animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
        <div style={{ height: 6, background: `linear-gradient(90deg,${meta.borderColor},${meta.color})` }} />
        <div style={{ background: meta.bgColor, padding: "28px 28px 20px", borderBottom: `1px solid ${meta.borderColor}25`, display: "flex", alignItems: "flex-start", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: `2px solid ${meta.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${meta.borderColor}30` }}><Icon size={28} color={meta.color} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: meta.color, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, marginBottom: 8 }}><MdWarning size={11} /> Violation Detected</div>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: meta.color, lineHeight: 1.3 }}>{meta.label}</h2>
          </div>
        </div>
        <div style={{ padding: "20px 28px 0" }}>
          <p style={{ margin: "0 0 16px", fontSize: 14, color: "#374151", lineHeight: 1.65 }}>{meta.description}</p>
          <div style={{ background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA", border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>{Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map((_, i) => (<div key={i} style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, transition: "background 0.3s", background: i < violationCount ? (isAtLimit ? "#D32F2F" : isNearLimit ? "#F57C00" : "#203B72") : "#E5E7EB" }} />))}</div>
            <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280" }}>{violationCount} / {AUTO_SUBMIT_THRESHOLD}</span>
          </div>
          <div style={{ background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF", borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 8 }}>
            <MdWarning size={16} color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"} style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E", fontWeight: isNearLimit || isAtLimit ? 600 : 400 }}>
              {isAtLimit ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.` : isNearLimit ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.` : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
            </p>
          </div>
        </div>
        <div style={{ padding: "0 28px 24px", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onDismiss} style={{ background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 14px rgba(32,59,114,0.4)", transition: "opacity 0.2s,transform 0.15s" }} onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }} onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}>OK, Resume Assessment</button>
        </div>
      </div>
      <style>{`@keyframes pulseRing{0%{transform:scale(0.85);opacity:0.2}70%{transform:scale(1.05);opacity:0.05}100%{transform:scale(1.1);opacity:0}}@keyframes slideUp{from{opacity:0;transform:translateY(30px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
    </div>
  );
}


// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function ExamScreenV3({
  sections: originalSections,
  testId,
  schedule_id,
  startDate,
  endDate,
  slotStartTime,
  slotEndTime,
  // Optional: the `data` object from getTemporaryAnswers API.
  // null/undefined → fresh exam (default behaviour, fully backward compatible).
  // non-null        → resume: answers pre-populated, timer starts from remaining time.
  studentAnswers = null,
}) {
  useEffect(() => console.log("[ExamScreenV3] sections:", originalSections, "studentAnswers:", studentAnswers), [originalSections, studentAnswers]);
  const navigate = useNavigate();

  const sections = useMemo(() => flattenNonCodingQuestions(originalSections), [originalSections]);

  // ── Resume bootstrap ───────────────────────────────────────────────────────
  // studentAnswers arrives asynchronously (parent fetches then re-renders).
  // We cannot use useState(computeResumeState(...)) because that runs before the prop
  // is available. Instead we use a ref-guarded effect that fires exactly once when
  // studentAnswers first becomes non-null, and imperatively sets all state together.
  //
  // KEY INSIGHT FOR ANSWERS:
  // Child question components (NonCodingQuestionV3 etc.) read answerState on their
  // first mount via a useEffect([question_id, type]) — which only re-runs on question
  // change, NOT on answerState change. So we must ensure answerState is already
  // populated BEFORE the children first mount.
  //
  // We achieve this by keeping `resumeReady` false until bootstrap completes.
  // While false, we render a loading spinner instead of the question panel.
  // Once bootstrap fires (answerState + section + timer all set), we flip resumeReady=true
  // and children mount for the first time with the correct data already in place.
  //
  // For fresh exams (studentAnswers=null), resumeReady starts as true immediately.
  const resumeAppliedRef = useRef(false);
  const [resumeReady, setResumeReady] = useState(!studentAnswers); // true if no resume needed

  // Store remaining-time map in a ref so the section-change effect can read it
  // without stale closure issues. Populated synchronously inside the bootstrap effect.
  const remainingTimeMapRef = useRef({});

  // ── Core exam state ────────────────────────────────────────────────────────
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerState, setAnswersState] = useState([]);
  const answerStateRef = useRef([]);
  useEffect(() => { answerStateRef.current = answerState; }, [answerState]);

  // Timer seconds — will be overwritten by bootstrap if resuming
  const [time, setTime] = useState((sections?.[0]?.duration ?? 0) * 60);

  // ── Bootstrap effect — runs once when studentAnswers becomes available ─────
  useEffect(() => {
    if (resumeAppliedRef.current) return;             // already applied
    if (!studentAnswers || !Array.isArray(studentAnswers.answers)) return; // not ready yet

    resumeAppliedRef.current = true;

    const { initialAnswerState, resumeSectionIndex, remainingTimePerSection } =
      computeResumeState(studentAnswers, sections);

    // Store the time map FIRST so the section-change effect (below) can read it
    // when React processes the setCurrentSectionIndex state update.
    remainingTimeMapRef.current = remainingTimePerSection;

    // Set all state synchronously in one shot before marking resumeReady.
    // React will batch these into a single re-render.
    if (initialAnswerState.length > 0) {
      setAnswersState(initialAnswerState);
      answerStateRef.current = initialAnswerState;
    }

    setCurrentSectionIndex(resumeSectionIndex);

    // Set timer directly here. The section-change effect will also run after
    // setCurrentSectionIndex triggers a re-render, but it reads remainingTimeMapRef
    // which we've already populated above — so both paths produce the same value.
    const remainingSecs = remainingTimePerSection[resumeSectionIndex] ?? (sections[resumeSectionIndex]?.duration ?? 0) * 60;
    setTime(remainingSecs);

    // Now safe to render question components — answerState is already set.
    setResumeReady(true);
  }, [studentAnswers, sections]); // eslint-disable-line react-hooks/exhaustive-deps

  const sectionStartTimeRef = useRef(Date.now());
  const sectionElapsedRef = useRef(sections.map(() => 0));

  // ── User data ──────────────────────────────────────────────────────────────
  const userData = (() => { try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; } })();
  const userId = userData.user_id;

  // ── Fullscreen ─────────────────────────────────────────────────────────────
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    document.addEventListener("webkitfullscreenchange", h);
    document.addEventListener("msfullscreenchange", h);
    return () => { document.removeEventListener("fullscreenchange", h); document.removeEventListener("webkitfullscreenchange", h); document.removeEventListener("msfullscreenchange", h); };
  }, []);

  // ── Violations ─────────────────────────────────────────────────────────────
  const [activeViolation, setActiveViolation] = useState(null);
  const [penalizingCount, setPenalizingCount] = useState(0);
  const penalizingCountRef = useRef(0);

  useEffect(() => { goFullscreen(); return () => exitFullscreen(); }, []);

  const [violations, setViolations] = useState([]);
  const violationsRef = useRef([]);
  useEffect(() => { violationsRef.current = violations; }, [violations]);

  const currentSectionIndexRef = useRef(0);
  const currentQuestionIndexRef = useRef(0);
  const sectionsForViolation = useRef(sections);
  useEffect(() => { sectionsForViolation.current = sections; }, [sections]);
  useEffect(() => { currentSectionIndexRef.current = currentSectionIndex; }, [currentSectionIndex]);
  useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

  const addViolationRef = useRef(null);
  function addViolation(violation_type, content = null) {
    const sectionIdx = currentSectionIndexRef.current;
    const qIdx = currentQuestionIndexRef.current;
    const currentSec = sectionsForViolation.current?.[sectionIdx];
    const currentQ = currentSec?.questions?.[qIdx];
    const question_id = resolveQuestionId(currentSec?.section_type, currentQ);
    const entry = { student_id: userId ?? null, exam_id: testId ?? null, schedule_id: schedule_id ?? null, question_id, section_name: currentSec?.section_name ?? null, section_type: currentSec?.section_type ?? null, violation_type, content, timestamp: new Date().toISOString() };
    setViolations((prev) => [...prev, entry]);
    if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
      penalizingCountRef.current += 1;
      setPenalizingCount(penalizingCountRef.current);
      setActiveViolation(entry);
    }
  }
  useEffect(() => { addViolationRef.current = addViolation; });
  const handleDismissViolation = () => { setActiveViolation(null); };

  const listenerCleanupRef = useRef(null);
  useEffect(() => {
    const cleanup = setupWindowAndFullscreenListeners({
      onWindowBlur: () => addViolationRef.current("window_blur"),
      onWindowFocus: () => addViolationRef.current("window_focus"),
      onVisibilityChange: (v) => addViolationRef.current(v === "hidden" ? "tab_switch" : "tab_visible"),
      onFullscreenChange: (fs) => addViolationRef.current(fs ? "fullscreen_enter" : "fullscreen_exit"),
      onCopy: (t) => addViolationRef.current("copy", t || null),
      onCut: (t) => addViolationRef.current("cut", t || null),
      onPaste: (t) => addViolationRef.current("paste", t || null),
      onCameraOff: (info) => { toast.error("Violation detected: Camera turned off."); addViolationRef.current("camera_off", info?.message || `Camera turned off at ${makeTimestamp()}`); },
      onCameraOn: (info) => { toast.info("Camera turned back on."); addViolationRef.current("camera_on", info?.message || `Camera turned back on at ${makeTimestamp()}`); },
      onMicOff: (info) => { toast.error("Violation detected: Microphone turned off."); addViolationRef.current("mic_off", info?.message || `Microphone turned off at ${makeTimestamp()}`); },
      onMicOn: (info) => { toast.info("Microphone turned back on."); addViolationRef.current("mic_on", info?.message || `Microphone turned back on at ${makeTimestamp()}`); },
    });
    listenerCleanupRef.current = cleanup;
    return () => { if (typeof cleanup === "function") cleanup(); listenerCleanupRef.current = null; };
  }, []);

  // ── Camera ─────────────────────────────────────────────────────────────────
  const videoRef = useRef(null);
  const [cameraStream, setCameraStream] = useState(null);
  const cameraStreamRef = useRef(null);
  const mediaTrackListeners = useRef([]);
  useEffect(() => { cameraStreamRef.current = cameraStream; }, [cameraStream]);

  function detachMediaTrackListeners() {
    mediaTrackListeners.current.forEach(({ track, onMute, onUnmute }) => { try { track.removeEventListener("mute", onMute); } catch (_) { } try { track.removeEventListener("unmute", onUnmute); } catch (_) { } });
    mediaTrackListeners.current = [];
  }
  function turnOffCamera() {
    try {
      const video = videoRef.current;
      if (video) { if (video.srcObject?.getTracks) video.srcObject.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } }); video.srcObject = null; }
      const stream = cameraStreamRef.current;
      if (stream?.getTracks) stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
      setCameraStream(null);
    } catch (err) { console.error("turnOffCamera", err); }
  }
  function attachMediaTrackListeners(stream) {
    detachMediaTrackListeners();
    stream.getTracks().forEach((track) => {
      const isVideo = track.kind === "video";
      const onMute = () => { const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${makeTimestamp()}`; if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOff?.({ message: msg }) : listenerCleanupRef.current.micOff?.({ message: msg }); } else { toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`); addViolationRef.current(isVideo ? "camera_off" : "mic_off", msg); } };
      const onUnmute = () => { const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${makeTimestamp()}`; if (listenerCleanupRef.current) { isVideo ? listenerCleanupRef.current.cameraOn?.({ message: msg }) : listenerCleanupRef.current.micOn?.({ message: msg }); } else { toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`); addViolationRef.current(isVideo ? "camera_on" : "mic_on", msg); } };
      track.addEventListener("mute", onMute); track.addEventListener("unmute", onUnmute);
      mediaTrackListeners.current.push({ track, onMute, onUnmute });
    });
  }
  useEffect(() => {
    let localStream = null;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStream = stream; setCameraStream(stream); cameraStreamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        attachMediaTrackListeners(stream);
      } catch (_) { Swal.fire("Camera access is required to continue the test."); }
    })();
    return () => { detachMediaTrackListeners(); if (localStream?.getTracks) localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } }); turnOffCamera(); };
  }, []); // eslint-disable-line
  useEffect(() => {
    const h = () => turnOffCamera();
    window.addEventListener("popstate", h); window.addEventListener("beforeunload", h);
    return () => { window.removeEventListener("popstate", h); window.removeEventListener("beforeunload", h); };
  }, []); // eslint-disable-line

  // ── Misc state ─────────────────────────────────────────────────────────────
  const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
  const [markLoading, setMarkLoading] = useState(false);
  const [prevLoading, setPrevLoading] = useState(false);
  const [nextLoading, setNextLoading] = useState(false);
  const [saveNextLoading, setSaveNextLoading] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [showReportError, setShowReportError] = useState(false);
  const [codeQuestionFalseLoading, setCodeQuestionFalseLoading] = useState(false);
  const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);
  const [sectionTimings, setSectionTimings] = useState(sections.map(() => ({ start_time: null, end_time: null })));
  const [examStartTime, setExamStartTime] = useState(null);

  const sectionTimingsRef = useRef(sectionTimings);
  useEffect(() => { sectionTimingsRef.current = sectionTimings; }, [sectionTimings]);
  useEffect(() => { if (!examStartTime) setExamStartTime(new Date().toISOString()); }, [examStartTime]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentQuestionIndex]);

  // On section change: stamp start_time and update timer.
  // remainingTimeMapRef is already populated by the bootstrap effect before
  // setCurrentSectionIndex triggers this effect's re-run.
  useEffect(() => {
    if (sections.length === 0 || currentSectionIndex >= sections.length) return;
    setSectionTimings((prev) => {
      const updated = [...prev];
      if (!updated[currentSectionIndex]?.start_time)
        updated[currentSectionIndex].start_time = new Date().toISOString();
      return updated;
    });
    sectionStartTimeRef.current = Date.now();

    const map = remainingTimeMapRef.current;
    if (map[currentSectionIndex] !== undefined) {
      setTime(map[currentSectionIndex]);
      // Consume it so subsequent visits to the same index use full duration
      const next = { ...map };
      delete next[currentSectionIndex];
      remainingTimeMapRef.current = next;
    } else {
      setTime((sections[currentSectionIndex]?.duration ?? 0) * 60);
    }
  }, [currentSectionIndex, sections]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Question component ref ─────────────────────────────────────────────────
  const currentQuestionRef = useRef(null);

  // ── Answer-event helpers ───────────────────────────────────────────────────
  const buildAnswerEventPayload = useCallback((snapshot, extraFields = {}) => {
    const sectionType = snapshot.section_type ?? "non-coding";
    return { test_id: testId, schedule_id, question_id: snapshot.question_id, section_name: snapshot.section_name, section_type: sectionType, exam_type: EXAM_TYPE_MAP[sectionType] ?? "aptitude", language: snapshot.language ?? undefined, answer: snapshot.answer ?? null, type: snapshot.type, ...extraFields };
  }, [testId, schedule_id]);

  const fireAnswerEvent = useCallback(async (payload) => {
    try { await createAnswerEvent(payload); } catch (err) { console.error("[AnswerEvent] failed", err); }
  }, []);

  const handleTrackingEvent = useCallback((event) => {
    const sectionType = event.section_type ?? "coding";
    fireAnswerEvent({ test_id: testId, schedule_id, question_id: event.question_id, section_name: event.section_name, section_type: sectionType, exam_type: EXAM_TYPE_MAP[sectionType] ?? "coding", language: event.language ?? undefined, answer: event.answer ?? null, type: event.type });
  }, [testId, schedule_id, fireAnswerEvent]);

  const fireNavigationTracking = useCallback(async (examCompleted = false) => {
    const qRef = currentQuestionRef.current;
    if (!qRef || typeof qRef.getTrackingSnapshot !== "function") return;
    if (typeof qRef.flushAnswer === "function") qRef.flushAnswer();
    const snapshot = qRef.getTrackingSnapshot();
    await fireAnswerEvent(buildAnswerEventPayload(snapshot, examCompleted ? { exam_completed: true } : {}));
  }, [buildAnswerEventPayload, fireAnswerEvent]);

  const fireViolations = useCallback(async (violationList) => {
    if (!violationList?.length) return;
    try { await storeViolations({ student_id: userId, test_id: testId, schedule_id, violations: violationList }); }
    catch (err) { console.error("[Violations] failed to store", err); }
  }, [userId, testId, schedule_id]);

  // ── Section stats ──────────────────────────────────────────────────────────
  function getSectionStats(sectionIdx) {
    const section = sections[sectionIdx];
    const totalQuestions = section?.questions?.length || 0;
    const sectionAnswers = answerStateRef.current.find((s) => s.section_name === section?.section_name)?.answers || [];
    const attemptedQuestions = sectionAnswers.length;
    const skippedQuestions = totalQuestions - attemptedQuestions;
    const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
    const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
    const hrs = Math.floor(totalSeconds / 3600), mins = Math.floor((totalSeconds % 3600) / 60), secs = totalSeconds % 60;
    const timeTakenLabel = hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
  }

  function advanceSection() {
    setAnswersState([]);
    setCurrentSectionIndex((prev) => prev + 1);
    setCurrentQuestionIndex(0);
    // Timer for the next section is handled by the section-change useEffect above,
    // which reads remainingTimeMapRef (already populated for future sections if resuming).
  }

  async function finalizeExam() {
    try { await upsertExamTime({ exam_id: testId, schedule_id, start_time: examStartTime, end_time: new Date().toISOString(), studentId: userId }); }
    catch (err) { toast.error("Failed to save exam start/end time."); }
    toast.success("Your answers and exam timing have been saved successfully.");
    turnOffCamera();
    if (document.fullscreenElement) { document.exitFullscreen().then(() => navigate("/student/my-tests/?exam-completed=true")).catch((e) => console.log(e)); }
    else { navigate("/student/my-tests/?exam-completed=true"); }
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  async function handleNavigation(direction, mode = null) {
    const latestSectionTimings = sectionTimingsRef.current;
    const latestSectionIndex = currentSectionIndexRef.current;
    const latestViolations = violationsRef.current;
    let setLoader = direction === "prev" ? setPrevLoading : direction === "next" ? setNextLoading : !Number.isNaN(Number(direction)) ? setTraversingIndexLoading : setSaveNextLoading;
    const currentIsLastQuestion = isLastQuestion;
    const currentIsFirstQuestion = isFirstQuestion;

    if (direction === "section" && !mode) {
      const isLastSection = latestSectionIndex === sections.length - 1;
      const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } = getSectionStats(latestSectionIndex);
      const result = await Swal.fire({
        title: isLastSection ? "Are you sure you want to submit the assessment?" : "Are you sure you want to submit this section?",
        html: `<p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p><table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;"><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td><td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td><td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr></table>`,
        icon: undefined, showCancelButton: true, confirmButtonColor: "#203B72", cancelButtonColor: "#B80003", confirmButtonText: "Submit", cancelButtonText: "Cancel", customClass: { title: "swal2-custom-title" },
      });
      if (!result.isConfirmed) return;
      await doNavigate("section", "confirmed", latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
      return;
    }
    await doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
  }

  async function doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader) {
    let shouldClearViolations = false;
    try {
      if (sections[latestSectionIndex].section_type === "coding" && direction !== "section") setCodeQuestionFalseLoading(true);
      setLoader(true);
      const isLastSection = latestSectionIndex === sections.length - 1;
      const shouldEndSectionTiming = direction === "section" || (direction === "next" && currentIsLastQuestion) || (direction === "prev" && currentIsFirstQuestion);
      if (shouldEndSectionTiming) {
        setSectionTimings((prev) => { const u = [...prev]; u[latestSectionIndex].end_time = new Date().toISOString(); return u; });
      }
      const isFinalSubmit = direction === "section" && isLastSection;
      await Promise.all([fireNavigationTracking(isFinalSubmit), fireViolations(latestViolations)]);
      shouldClearViolations = true;
      if (direction === "next") { setCurrentQuestionIndex((p) => p + 1); return; }
      if (direction === "prev") { setCurrentQuestionIndex((p) => p - 1); return; }
      if (!Number.isNaN(Number(direction))) { setCurrentQuestionIndex(Number(direction)); return; }
      if (direction === "section") {
        if (isLastSection) { await finalizeExam(); }
        else { toast.success("Section submitted. Moving to next section."); advanceSection(); }
      }
    } catch (err) {
      console.log(err); toast.error(err?.message || "Failed to save before navigation.");
    } finally {
      setLoader(false); setCodeQuestionFalseLoading(false);
      if (shouldClearViolations) setViolations((prev) => prev.slice(latestViolations.length));
    }
  }

  const handleAutoSubmit = useCallback(() => {
    doNavigate("section", "auto", currentSectionIndexRef.current, sectionTimingsRef.current, violationsRef.current, isLastQuestion, isFirstQuestion, setSaveNextLoading);
  }, []); // eslint-disable-line

  // ── Answer setter ─────────────────────────────────────────────────────────
  function handleSetAnswer({ question_id, question_name = null, answer_given, language = null, parent_id = null, order = 0 }) {
    if (question_id === undefined || answer_given === undefined) return;
    const sectionName = sections[currentSectionIndexRef.current].section_name;
    const sectionType = sections[currentSectionIndexRef.current].section_type;
    const uuid = sections[currentSectionIndexRef.current].uuid;
    setAnswersState((prev) => {
      const updated = [...prev];
      const secIdx = updated.findIndex((s) => s.section_name === sectionName);
      const newAnswer = { question_id, question_name, answer_given, language, parent_id, order };
      if (secIdx === -1) { updated.push({ section_name: sectionName, section_type: sectionType, uuid, answers: [newAnswer] }); }
      else { const ansIdx = updated[secIdx].answers.findIndex((a) => a.question_id === question_id); if (ansIdx === -1) updated[secIdx].answers.push(newAnswer); else updated[secIdx].answers[ansIdx] = newAnswer; }
      return updated;
    });
  }

  // ── Status grid ───────────────────────────────────────────────────────────
  useEffect(() => {
    const updatedStatus = sections.map((section, sectionIndex) => ({
      uuid: section.uuid, sectionIndex,
      questions: section.questions?.map((q, i) => {
        const questionId = resolveQuestionId(section.section_type, q);
        const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;
        let attempted = false;
        if (section.section_type === "coding") { if (isCurrent) attempted = true; }
        else { const sa = answerState.find((s) => s.section_name === section.section_name)?.answers; if (sa?.some((a) => a.question_id === questionId)) attempted = true; }
        return { question_id: questionId, visited: isCurrent, attempted, marked: false };
      }),
    }));
    setStatusWiseQuestions((prev) =>
      updatedStatus.map((ss, sIdx) => ({
        ...ss,
        questions: ss.questions.map((qStatus, qIdx) => {
          const prevQ = prev?.[sIdx]?.questions?.[qIdx];
          return { ...qStatus, marked: prevQ?.marked ?? false, visited: qStatus.visited || (prevQ?.visited ?? false) };
        }),
      }))
    );
  }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

  // ── Derived values ────────────────────────────────────────────────────────
  const currentSection = sections[currentSectionIndex];
  const currentSectionType = currentSection?.section_type;
  const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;
  const isLastQuestion = currentQuestionIndex >= (currentSection?.questions?.length ?? 1) - 1;
  const isFirstQuestion = currentQuestionIndex === 0;
  const currentQuestionId = resolveQuestionId(currentSectionType, currentQuestion);

  function toggleMarkedStatus(questionId) {
    setMarkLoading(true);
    setStatusWiseQuestions((prev) => { const u = prev.map((s) => ({ ...s, questions: s.questions.map((q) => q.question_id === questionId ? { ...q, marked: !q.marked } : q) })); setMarkLoading(false); return u; });
  }

  const currentMarkedStatus = statusWiseQuestions?.[currentSectionIndex]?.questions?.find((q) => q.question_id === currentQuestionId)?.marked || false;
  const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;

  const commonQuestionProps = {
    sectionName: currentSection?.section_name,
    sectionType: currentSection?.section_type,
    sectionAnswerState: answerState,
    answerState,
    onTrackingEvent: handleTrackingEvent,
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-screen h-screen flex overflow-hidden">
      <Watermark />

      {activeViolation && <ViolationOverlay violation={activeViolation} violationCount={penalizingCount} onDismiss={handleDismissViolation} />}

      <ModalComponent isOpen={showReportError} onClose={() => setShowReportError(false)} title="Report an Error">
        <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
      </ModalComponent>

      <QuestionsModal isOpen={showQuestions} handleClose={() => setShowQuestions(false)} questions={currentSection?.questions || []} sectionType={currentSection?.section_type} />

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

        {/* TOP BAR */}
        <div className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden">
          <div className="flex gap-2 overflow-x-auto flex-1 min-w-0" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
            {sections.map((section, index) => (
              <div key={index} title={section.section_name} className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200" style={{ cursor: "default", background: index === currentSectionIndex ? "#203B72" : "#ffffff", color: index === currentSectionIndex ? "#ffffff" : "#374151", border: index === currentSectionIndex ? "none" : "1px solid #D1D5DB", boxShadow: index === currentSectionIndex ? "0 2px 6px rgba(32,59,114,0.25)" : "none" }}>{section.section_name}</div>
            ))}
          </div>
          {!isFullscreen && (
            <button onClick={goFullscreen} title="Enter Fullscreen" className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap" style={{ background: "#203B72", boxShadow: "0 2px 8px rgba(32,59,114,0.25)" }} onMouseEnter={(e) => { e.currentTarget.style.background = "#162c58"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "#203B72"; }}>
              <MdFullscreen size={16} /> Fullscreen
            </button>
          )}
        </div>

        {/* Question area — gated by resumeReady so children always mount with correct answerState */}
        <div className="flex-1 overflow-y-auto p-7">
          {!resumeReady ? (
            // Waiting for studentAnswers to be applied before mounting question components.
            // This ensures NonCodingQuestionV3 / PsycometricQuestionV3 read the correct
            // answerState on their very first mount, so pre-selection works correctly.
            <div className="flex justify-center items-center h-full">
              <ClipLoader size={50} color="#203B72" />
            </div>
          ) : currentSectionType === "coding" ? (
            codeQuestionFalseLoading ? (
              <div className="flex justify-center items-center h-full"><ClipLoader size={50} color="#203B72" /></div>
            ) : (
              <CodingQuestionV3 {...commonQuestionProps} ref={currentQuestionRef} section={currentSection?.section_name} questionDetails={currentQuestion} setAnswer={handleSetAnswer} index={currentQuestionIndex + 1} addViolation={addViolation} />
            )
          ) : currentSectionType === "psycometric" ? (
            <PsycometricQuestionV3 {...commonQuestionProps} ref={currentQuestionRef} questionDetails={currentQuestion} setAnswer={handleSetAnswer} index={currentQuestionIndex + 1} />
          ) : (
            <NonCodingQuestionV3 {...commonQuestionProps} ref={currentQuestionRef} questionDetails={currentQuestion} parentQuestionText={currentQuestion?.parent_question_text} setAnswer={handleSetAnswer} index={currentQuestionIndex} />
          )}
        </div>

        {/* Bottom nav (non-coding / psychometric) */}
        {currentSectionType !== "coding" && (
          <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
            <button style={{ width: 200 }} className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus ? "bg-yellow-500 hover:bg-yellow-600 text-black" : "bg-[#B80003] hover:bg-red-900 text-white"}`} onClick={() => toggleMarkedStatus(currentQuestionId)} disabled={anyButtonLoading}>
              {markLoading ? <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} /> : currentMarkedStatus ? "Unmark Review" : "Mark for Review"}
            </button>
            <div className="flex gap-2">
              <button style={{ width: 120 }} className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`} disabled={isFirstQuestion || anyButtonLoading} onClick={() => handleNavigation("prev")}>{prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}</button>
              <button style={{ width: 120 }} className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`} disabled={isLastQuestion || anyButtonLoading} onClick={() => handleNavigation("next")}>{nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}</button>
            </div>
            <button className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-5 min-w-[140px] cursor-pointer hover:bg-blue-950 transition-all duration-300" onClick={() => handleNavigation("section")} disabled={anyButtonLoading}>
              {saveNextLoading ? <ClipLoader size={20} color="#fff" /> : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
            </button>
          </div>
        )}
      </div>

      {/* ── Right sidebar ─────────────────────────────────────────────────── */}
      <div className="w-[22vw] h-screen overflow-y-auto" style={{ boxShadow: "4px 0 15px rgba(0,0,0,0.5)" }}>
        <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
          <p className="font-semibold text-md">Time Left</p>
        </div>
        <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
          <span className="text-[#203B72] text-md">Remaining Time</span>
          <Timer time={time} onFinish={handleAutoSubmit} currentSectionIndex={currentSectionIndex} />
        </div>
        <div className="w-full flex px-4 justify-between items-center my-10">
          <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowReportError(true)}><BiSolidError className="text-[#203B72]" /><span className="text-[#203B72] font-semibold text-sm">Report an error</span></div>
          <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowQuestions(true)}><BsQuestionSquare className="text-[#203B72]" /><span className="text-[#203B72] font-semibold text-sm">Question Paper</span></div>
        </div>

        {currentSectionType === "coding" && (
          <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
            <p className="text-[#203B72] font-semibold text-sm self-start">Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}</p>
            <div className="flex gap-2 w-full">
              <button className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`} disabled={isFirstQuestion || anyButtonLoading} onClick={() => handleNavigation("prev")}>{prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}</button>
              <button className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`} disabled={isLastQuestion || anyButtonLoading} onClick={() => handleNavigation("next")}>{nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}</button>
            </div>
            <button className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300 min-w-[140px]" onClick={() => handleNavigation("section")} disabled={anyButtonLoading}>
              {saveNextLoading ? <ClipLoader size={20} color="#fff" /> : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
            </button>
          </div>
        )}

        {currentSectionType !== "coding" && (
          <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
            <QuestionIndex data={statusWiseQuestions[currentSectionIndex]} questionNumber={currentSection?.questions?.length} navigateQuestion={(index) => handleNavigation(index)} traversingIndexLoading={traversingIndexLoading} prevLoading={prevLoading} nextLoading={nextLoading} />
          </div>
        )}
      </div>
    </div>
  );
}