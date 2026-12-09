// //---------------------------------------version 4----------------------

// import { useState, useEffect, useRef, useMemo, useCallback } from "react";
// import CodingQuestionV4 from "./CodingQuestionV4";
// import NonCodingQuestionV4 from "./NonCodingQuestionV4";
// import PsycometricQuestionV4 from "./PsychometricQuestionV4";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { upsertExamTime, createAnswerEvent, storeViolations, sendExamHeartbeat } from "../../../api/exam/examApi";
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
//     MdOutlineScreenShare, MdVideocamOff, MdMicOff,
//     MdContentCopy, MdContentCut, MdContentPaste,
//     MdFullscreen, MdFullscreenExit, MdWarning,
//     MdBlock,
// } from "react-icons/md";
// import { TbWindowMinimize } from "react-icons/tb";


// // ─── CONSTANTS ────────────────────────────────────────────────────────────────
// const VIOLATION_META = {
//     window_blur: { icon: TbWindowMinimize, label: "Window Focus Lost", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment." },
//     window_focus: null,
//     tab_switch: { icon: MdOutlineScreenShare, label: "Tab Switch Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited." },
//     tab_visible: null,
//     fullscreen_exit: { icon: MdFullscreenExit, label: "Fullscreen Exited", color: "#4A148C", bgColor: "#F3E5F5", borderColor: "#7B1FA2", description: "You exited fullscreen mode. It is recommended to stay in fullscreen during the assessment. You can re-enter fullscreen using the button in the top bar." },
//     fullscreen_enter: null,
//     copy: { icon: MdContentCopy, label: "Copy Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies." },
//     cut: { icon: MdContentCut, label: "Cut Attempt Detected", color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You attempted to cut content from the exam. This action is not permitted during the assessment." },
//     paste: { icon: MdContentPaste, label: "Paste Attempt Detected", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You attempted to paste content into the exam. Pasting external content is strictly prohibited." },
//     camera_off: { icon: MdVideocamOff, label: "Camera Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment." },
//     camera_on: null,
//     mic_off: { icon: MdMicOff, label: "Microphone Turned Off", color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment." },
//     mic_on: null,
// };

// const PENALIZING_TYPES = new Set([
//     "window_blur", "tab_switch", "fullscreen_exit",
//     "copy", "cut", "paste", "camera_off", "mic_off",
// ]);

// const AUTO_SUBMIT_THRESHOLD = 5;

// const EXAM_TYPE_MAP = {
//     "non-coding": "aptitude",
//     "psycometric": "psychometric",
//     "coding": "coding",
// };

// const HEARTBEAT_INTERVAL_MS = 5000;



// function normalizeStudentAnswers(studentAnswers) {
//     if (!studentAnswers) return [];

//     if (Array.isArray(studentAnswers)) return studentAnswers;

//     if (Array.isArray(studentAnswers.answers)) return studentAnswers.answers;

//     if (Array.isArray(studentAnswers.data)) return studentAnswers.data;

//     if (Array.isArray(studentAnswers.data?.answers)) return studentAnswers.data.answers;

//     return [];
// }

// function hasUsefulAnswer(answer) {
//     const value = answer?.answer_given;

//     if (Array.isArray(value)) return value.length > 0;

//     if (typeof value === "string") return value.trim() !== "";

//     return value !== null && value !== undefined;
// }

// function getSectionKey(section) {
//     return `${section?.section_name ?? ""}__${section?.section_type ?? ""}`;
// }


// function computeResumeState(studentAnswers, sections) {
//     const savedSections = normalizeStudentAnswers(studentAnswers);

//     if (!Array.isArray(savedSections) || savedSections.length === 0 || !Array.isArray(sections) || sections.length === 0) {
//         return { initialAnswerState: [], resumeSectionIndex: 0, remainingTimePerSection: {} };
//     }

//     // Build maps for O(1) lookup. Use section_name + section_type first, and keep
//     // section_name fallback for older data where type may be missing.
//     const savedSectionMap = {};
//     const savedSectionNameMap = {};

//     for (const saved of savedSections) {
//         if (!saved) continue;
//         savedSectionMap[getSectionKey(saved)] = saved;
//         if (saved.section_name) savedSectionNameMap[saved.section_name] = saved;
//     }

//     const getSavedForSection = (section) => {
//         return savedSectionMap[getSectionKey(section)] || savedSectionNameMap[section?.section_name] || null;
//     };

//     // ── Build initialAnswerState ───────────────────────────────────────────────
//     const initialAnswerState = [];

//     for (const section of sections) {
//         const saved = getSavedForSection(section);
//         if (!saved || !Array.isArray(saved.answers) || saved.answers.length === 0) continue;

//         const answers = saved.answers
//             .filter(hasUsefulAnswer)
//             .map((a) => ({
//                 question_id: a.question_id,
//                 question_name: a.question_name ?? null,
//                 answer_given: a.answer_given,
//                 language: a.language ?? null,
//                 parent_id: a.parent_id ?? null,
//                 order: a.order ?? 0,
//             }));

//         if (answers.length === 0) continue;

//         initialAnswerState.push({
//             section_name: section.section_name,
//             section_type: section.section_type,
//             uuid: section.uuid ?? saved.uuid ?? null,
//             answers,
//         });
//     }

//     // ── Find latest saved section index ────────────────────────────────────────
//     // Latest means the last section in the actual exam order that exists in saved data.
//     let resumeSectionIndex = 0;
//     for (let i = 0; i < sections.length; i++) {
//         if (getSavedForSection(sections[i])) {
//             resumeSectionIndex = i;
//         }
//     }

//     // ── Compute remaining seconds per section ─────────────────────────────────
//     const remainingTimePerSection = {};

//     for (let i = 0; i < sections.length; i++) {
//         const fullSecs = (sections[i]?.duration ?? 0) * 60;

//         if (i < resumeSectionIndex) {
//             remainingTimePerSection[i] = 0;
//         } else if (i === resumeSectionIndex) {
//             const saved = getSavedForSection(sections[i]);
//             const timeSpentSecs = Number(saved?.timeSpent ?? 0) || 0;
//             remainingTimePerSection[i] = Math.max(0, fullSecs - timeSpentSecs);
//         } else {
//             remainingTimePerSection[i] = fullSecs;
//         }
//     }

//     return { initialAnswerState, resumeSectionIndex, remainingTimePerSection };
// }



// // ─── HELPERS ──────────────────────────────────────────────────────────────────
// function resolveQuestionId(sectionType, question) {
//     if (!question) return null;
//     return (sectionType === "coding" || sectionType === "psycometric")
//         ? (question.id ?? null)
//         : (question.question_id ?? null);
// }

// function flattenNonCodingQuestions(sections) {
//     return sections.map((section) => {
//         if (!section.questions || section.section_type !== "non-coding") return section;
//         const flat = [];
//         for (const q of section.questions) {
//             if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
//                 q.sub_questions.forEach((child) =>
//                     flat.push({
//                         question_text: child.question_text,
//                         question_id: child.question_id,
//                         type: child.type || "MCQ",
//                         answers: child.answers,
//                         order: child.order,
//                         parent_question_text: q.question_text,
//                         parent_id: q.question_id,
//                     })
//                 );
//             } else {
//                 flat.push({ ...q, parent_question_text: null, parent_id: 0 });
//             }
//         }
//         return { ...section, questions: flat };
//     });
// }

// function makeTimestamp() {
//     return new Date().toLocaleString("en-IN", {
//         year: "numeric", month: "short", day: "2-digit",
//         hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
//     });
// }

// function goFullscreen() {
//     const e = document.documentElement;
//     if (e.requestFullscreen) e.requestFullscreen();
//     else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
//     else if (e.msRequestFullscreen) e.msRequestFullscreen();
// }

// function exitFullscreen() {
//     try {
//         if (!document.fullscreenElement) return;
//         const p = document.exitFullscreen?.() || document.webkitExitFullscreen?.() || document.msExitFullscreen?.();
//         if (p && typeof p.catch === "function") p.catch((err) => console.warn("[exitFullscreen]", err));
//     } catch (err) { console.warn("[exitFullscreen] error:", err); }
// }


// // ─── WATERMARK ────────────────────────────────────────────────────────────────
// function Watermark() {
//     const userData = (() => { try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; } })();
//     const name = [userData.first_name, userData.last_name].filter(Boolean).join(" ") || "Student";
//     const email = userData.email || "";
//     const text = email ? `${name} · ${email}` : name;
//     return (
//         <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998, overflow: "hidden" }}>
//             {Array.from({ length: 8 }).map((_, row) =>
//                 Array.from({ length: 5 }).map((_, col) => (
//                     <div
//                         key={`${row}-${col}`}
//                         style={{
//                             position: "absolute",
//                             top: `${row * 14 + (col % 2 === 0 ? 0 : 7)}%`,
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


// function BackNavigationBlockedOverlay({ onResume }) {
//     return (
//         <div
//             style={{
//                 position: "fixed", inset: 0, zIndex: 99998,
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 backgroundColor: "rgba(0,0,0,0.72)",
//                 backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)",
//                 fontFamily: "'Segoe UI',system-ui,sans-serif",
//             }}
//         >
//             <div
//                 style={{
//                     position: "relative", background: "#FFF", borderRadius: 18,
//                     width: "min(92vw,440px)",
//                     boxShadow: "0 28px 70px rgba(0,0,0,0.45), 0 0 0 1px #20334040",
//                     overflow: "hidden",
//                     animation: "backBlockSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)",
//                 }}
//             >
//                 <div style={{ height: 6, background: "linear-gradient(90deg,#203B72,#10A4DE)" }} />
//                 <div style={{ padding: "26px 26px 20px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
//                     <div
//                         style={{
//                             width: 56, height: 56, borderRadius: "50%",
//                             background: "#EAF1FB", border: "2px solid #203B72",
//                             display: "flex", alignItems: "center", justifyContent: "center",
//                             marginBottom: 14,
//                         }}
//                     >
//                         <MdBlock size={28} color="#203B72" />
//                     </div>
//                     <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#203B72", lineHeight: 1.35 }}>
//                         Navigation Disabled During Exam
//                     </h2>
//                     <p style={{ margin: "10px 0 0", fontSize: 13.5, color: "#4B5563", lineHeight: 1.6 }}>
//                         You cannot go back to a previous page while the assessment is in progress, whether by using the browser's back button, a mouse back button, or a trackpad back gesture. Please continue with your exam.
//                     </p>
//                 </div>
//                 <div style={{ padding: "0 26px 26px", display: "flex", justifyContent: "center" }}>
//                     <button
//                         onClick={onResume}
//                         autoFocus
//                         style={{
//                             background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff",
//                             border: "none", borderRadius: 10, padding: "12px 40px",
//                             fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px",
//                             boxShadow: "0 4px 14px rgba(32,59,114,0.4)",
//                             transition: "opacity 0.2s,transform 0.15s",
//                         }}
//                         onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
//                         onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
//                     >
//                         Resume Exam
//                     </button>
//                 </div>
//             </div>
//             <style>{`@keyframes backBlockSlideUp{from{opacity:0;transform:translateY(24px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
//         </div>
//     );
// }


// // ─── VIOLATION OVERLAY ────────────────────────────────────────────────────────
// function ViolationOverlay({ violation, violationCount, onDismiss }) {
//     const meta = violation ? VIOLATION_META[violation.violation_type] : null;
//     if (!meta) return null;
//     const Icon = meta.icon;
//     const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
//     const isAtLimit = violationCount >= AUTO_SUBMIT_THRESHOLD;
//     return (
//         <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
//             {[520, 420].map((size, i) => (
//                 <div key={size} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: `2px solid ${meta.borderColor}`, opacity: i === 0 ? 0.18 : 0.12, animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"}` }} />
//             ))}
//             <div style={{ position: "relative", background: "#FFF", borderRadius: 20, width: "min(92vw,500px)", boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`, overflow: "hidden", animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
//                 <div style={{ height: 6, background: `linear-gradient(90deg,${meta.borderColor},${meta.color})` }} />
//                 <div style={{ background: meta.bgColor, padding: "28px 28px 20px", borderBottom: `1px solid ${meta.borderColor}25`, display: "flex", alignItems: "flex-start", gap: 16 }}>
//                     <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: `2px solid ${meta.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${meta.borderColor}30` }}>
//                         <Icon size={28} color={meta.color} />
//                     </div>
//                     <div style={{ flex: 1 }}>
//                         <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: meta.color, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, marginBottom: 8 }}>
//                             <MdWarning size={11} /> Violation Detected
//                         </div>
//                         <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: meta.color, lineHeight: 1.3 }}>{meta.label}</h2>
//                     </div>
//                 </div>
//                 <div style={{ padding: "20px 28px 0" }}>
//                     <p style={{ margin: "0 0 16px", fontSize: 14, color: "#374151", lineHeight: 1.65 }}>{meta.description}</p>
//                     <div style={{ background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA", border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
//                         <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
//                             {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map((_, i) => (
//                                 <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, transition: "background 0.3s", background: i < violationCount ? (isAtLimit ? "#D32F2F" : isNearLimit ? "#F57C00" : "#203B72") : "#E5E7EB" }} />
//                             ))}
//                         </div>
//                         <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280" }}>{violationCount} / {AUTO_SUBMIT_THRESHOLD}</span>
//                     </div>
//                     <div style={{ background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF", borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 8 }}>
//                         <MdWarning size={16} color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"} style={{ flexShrink: 0, marginTop: 1 }} />
//                         <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E", fontWeight: isNearLimit || isAtLimit ? 600 : 400 }}>
//                             {isAtLimit
//                                 ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
//                                 : isNearLimit
//                                     ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
//                                     : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
//                         </p>
//                     </div>
//                 </div>
//                 <div style={{ padding: "0 28px 24px", display: "flex", justifyContent: "flex-end" }}>
//                     <button
//                         onClick={onDismiss}
//                         style={{ background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 14px rgba(32,59,114,0.4)", transition: "opacity 0.2s,transform 0.15s" }}
//                         onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
//                         onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
//                     >
//                         OK, Resume Assessment
//                     </button>
//                 </div>
//             </div>
//             <style>{`@keyframes pulseRing{0%{transform:scale(0.85);opacity:0.2}70%{transform:scale(1.05);opacity:0.05}100%{transform:scale(1.1);opacity:0}}@keyframes slideUp{from{opacity:0;transform:translateY(30px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
//         </div>
//     );
// }


// // ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
// export default function ExamScreenV4({
//     sections: originalSections,
//     testId,
//     schedule_id,
//     startDate,
//     endDate,
//     slotStartTime,
//     slotEndTime,

//     studentAnswers = null,
// }) {

//     const navigate = useNavigate();
//     const sections = useMemo(() => flattenNonCodingQuestions(originalSections), [originalSections]);


//     const resumeAppliedRef = useRef(false);
//     const [resumeReady, setResumeReady] = useState(() => normalizeStudentAnswers(studentAnswers).length === 0);
//     const [questionRenderVersion, setQuestionRenderVersion] = useState(0);


//     const remainingTimeMapRef = useRef({});

//     // ── Core exam state ────────────────────────────────────────────────────────
//     const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
//     const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//     const [answerState, setAnswersState] = useState([]);
//     const answerStateRef = useRef([]);
//     useEffect(() => { answerStateRef.current = answerState; }, [answerState]);

//     // Timer seconds — will be overwritten by bootstrap if resuming
//     const [time, setTime] = useState((sections?.[0]?.duration ?? 0) * 60);

//     // ── Bootstrap effect ── fires exactly once when studentAnswers is ready ────
//     useEffect(() => {
//         if (resumeAppliedRef.current) return;

//         const savedSections = normalizeStudentAnswers(studentAnswers);

//         // Fresh exam / no resume payload: render normally.
//         if (!studentAnswers || savedSections.length === 0) {
//             setResumeReady(true);
//             return;
//         }

//         // Sections may still be loading/empty; wait until they are available.
//         if (!Array.isArray(sections) || sections.length === 0) return;

//         setResumeReady(false);
//         resumeAppliedRef.current = true;

//         const { initialAnswerState, resumeSectionIndex, remainingTimePerSection } =
//             computeResumeState(savedSections, sections);

//         // Populate the time map BEFORE triggering section updates so the
//         // section-change effect can read it immediately.
//         remainingTimeMapRef.current = remainingTimePerSection;

//         if (initialAnswerState.length > 0) {
//             setAnswersState(initialAnswerState);
//             answerStateRef.current = initialAnswerState;
//         }

//         setCurrentSectionIndex(resumeSectionIndex);
//         setCurrentQuestionIndex(0);

//         const remainingSecs =
//             remainingTimePerSection[resumeSectionIndex] ??
//             (sections[resumeSectionIndex]?.duration ?? 0) * 60;

//         setTime(remainingSecs);

//         // Force question components to mount again after answerState is populated.
//         // This is important because child components usually resolve saved answers
//         // only on first mount / question change, not on every answerState change.
//         setQuestionRenderVersion((prev) => prev + 1);
//         setResumeReady(true);
//     }, [studentAnswers, sections]); // eslint-disable-line react-hooks/exhaustive-deps

//     const sectionStartTimeRef = useRef(Date.now());
//     const sectionElapsedRef = useRef(sections.map(() => 0));

//     // ── User data ──────────────────────────────────────────────────────────────
//     const userData = (() => { try { return JSON.parse(localStorage.getItem("userData")) || {}; } catch { return {}; } })();
//     const userId = userData.user_id;

//     // ── Exam Heartbeat ─────────────────────────────────────────────────────────
//     // Pings the backend every 5s with the schedule_id so exam liveness can be
//     // tracked server-side (used for resume/terminate detection elsewhere in
//     // the platform). This runs silently in the background — no sync/unsynced
//     // status is ever surfaced in the UI, by design.
//     //
//     // - Starts the moment this component mounts (fires once immediately, then
//     //   every HEARTBEAT_INTERVAL_MS after that).
//     // - setInterval keeps firing even if the tab loses focus / is backgrounded —
//     //   browsers may throttle background timers down to a 1s minimum resolution,
//     //   but a 5s interval is well above that floor so heartbeats won't be dropped.
//     // - Cleared on unmount so it never keeps running (or hitting the API) once
//     //   the exam screen is gone.
//     // - schedule_id is read via a ref so the same interval always sends the
//     //   latest value without needing to be torn down and recreated.
//     const scheduleIdRef = useRef(schedule_id);
//     useEffect(() => { scheduleIdRef.current = schedule_id; }, [schedule_id]);

//     useEffect(() => {
//         const sendHeartbeat = () => {
//             const sid = scheduleIdRef.current;
//             if (!sid) return;
//             sendExamHeartbeat(sid).catch((err) => {
//                 console.error("[Heartbeat] failed", err);
//             });
//         };

//         // Fire once right away on mount, then keep pinging every 5s.
//         sendHeartbeat();
//         const heartbeatIntervalId = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);

//         return () => {
//             clearInterval(heartbeatIntervalId);
//         };
//     }, []); // eslint-disable-line react-hooks/exhaustive-deps

//     // ── Block browser back / mouse back / trackpad back-swipe navigation ─────
//     // Shows a blocking popup instead of navigating away. This is deliberately
//     // NOT treated as a proctoring violation — it never calls addViolation,
//     // never increments penalizingCount, and never appears in the violations
//     // array sent to storeViolations.
//     //
//     // Mechanism:
//     //   1. Browser back button / mouse back button / OS-level back action all
//     //      fire a 'popstate' event. We seed one extra history entry on mount
//     //      so the first back press is absorbed instead of leaving the route,
//     //      then on every subsequent 'popstate' we push another entry right
//     //      back on top (cancelling the navigation) and show the blocking
//     //      popup with a "Resume Exam" button.
//     //   2. Trackpad two-finger swipe-back gesture (Chrome/Edge's built-in UI
//     //      on laptops) is a separate mechanism controlled by the CSS property
//     //      `overscroll-behavior-x`. Setting it to "none" disables that
//     //      gesture UI entirely while the exam screen is mounted; the
//     //      previous value is restored on unmount.
//     const [showBackBlockedOverlay, setShowBackBlockedOverlay] = useState(false);

//     useEffect(() => {
//         const previousHtmlOverscrollX = document.documentElement.style.overscrollBehaviorX;
//         const previousBodyOverscrollX = document.body.style.overscrollBehaviorX;
//         document.documentElement.style.overscrollBehaviorX = "none";
//         document.body.style.overscrollBehaviorX = "none";

//         // Seed an extra history entry so the very first back press is
//         // absorbed instead of immediately leaving the exam route.
//         window.history.pushState(null, "", window.location.href);

//         const handlePopState = () => {
//             // Cancel the navigation by pushing another entry right back on top.
//             window.history.pushState(null, "", window.location.href);
//             setShowBackBlockedOverlay(true);
//         };

//         window.addEventListener("popstate", handlePopState);

//         return () => {
//             window.removeEventListener("popstate", handlePopState);
//             document.documentElement.style.overscrollBehaviorX = previousHtmlOverscrollX;
//             document.body.style.overscrollBehaviorX = previousBodyOverscrollX;
//         };
//     }, []);

//     const handleResumeFromBackBlock = () => {
//         setShowBackBlockedOverlay(false);
//     };

//     // ── Warn on tab close / refresh ────────────────────────────────────────────
//     // Standard beforeunload confirmation — browsers show their own generic
//     // "leave site?" text regardless of what string is set here. This is
//     // separate from the popstate-based back-navigation block above.
//     useEffect(() => {
//         const handleBeforeUnload = (e) => {
//             e.preventDefault();
//             e.returnValue = "";
//             return "";
//         };
//         window.addEventListener("beforeunload", handleBeforeUnload);
//         return () => window.removeEventListener("beforeunload", handleBeforeUnload);
//     }, []);

//     // ── Fullscreen ─────────────────────────────────────────────────────────────
//     const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
//     useEffect(() => {
//         const h = () => setIsFullscreen(!!document.fullscreenElement);
//         document.addEventListener("fullscreenchange", h);
//         document.addEventListener("webkitfullscreenchange", h);
//         document.addEventListener("msfullscreenchange", h);
//         return () => {
//             document.removeEventListener("fullscreenchange", h);
//             document.removeEventListener("webkitfullscreenchange", h);
//             document.removeEventListener("msfullscreenchange", h);
//         };
//     }, []);

//     // ── Violations ─────────────────────────────────────────────────────────────
//     const [activeViolation, setActiveViolation] = useState(null);
//     const [penalizingCount, setPenalizingCount] = useState(0);
//     const penalizingCountRef = useRef(0);

//     useEffect(() => { goFullscreen(); return () => exitFullscreen(); }, []);

//     const [violations, setViolations] = useState([]);
//     const violationsRef = useRef([]);
//     useEffect(() => { violationsRef.current = violations; }, [violations]);

//     const currentSectionIndexRef = useRef(0);
//     const currentQuestionIndexRef = useRef(0);
//     const sectionsForViolation = useRef(sections);
//     useEffect(() => { sectionsForViolation.current = sections; }, [sections]);
//     useEffect(() => { currentSectionIndexRef.current = currentSectionIndex; }, [currentSectionIndex]);
//     useEffect(() => { currentQuestionIndexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

//     const addViolationRef = useRef(null);
//     function addViolation(violation_type, content = null) {
//         const sectionIdx = currentSectionIndexRef.current;
//         const qIdx = currentQuestionIndexRef.current;
//         const currentSec = sectionsForViolation.current?.[sectionIdx];
//         const currentQ = currentSec?.questions?.[qIdx];
//         const question_id = resolveQuestionId(currentSec?.section_type, currentQ);
//         const entry = {
//             student_id: userId ?? null,
//             exam_id: testId ?? null,
//             schedule_id: schedule_id ?? null,
//             question_id,
//             section_name: currentSec?.section_name ?? null,
//             section_type: currentSec?.section_type ?? null,
//             violation_type,
//             content,
//             timestamp: new Date().toISOString(),
//         };
//         setViolations((prev) => [...prev, entry]);
//         if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
//             penalizingCountRef.current += 1;
//             setPenalizingCount(penalizingCountRef.current);
//             setActiveViolation(entry);
//         }
//     }
//     useEffect(() => { addViolationRef.current = addViolation; });
//     const handleDismissViolation = () => { setActiveViolation(null); };

//     const listenerCleanupRef = useRef(null);
//     useEffect(() => {
//         const cleanup = setupWindowAndFullscreenListeners({
//             onWindowBlur: () => addViolationRef.current("window_blur"),
//             onWindowFocus: () => addViolationRef.current("window_focus"),
//             onVisibilityChange: (v) => addViolationRef.current(v === "hidden" ? "tab_switch" : "tab_visible"),
//             onFullscreenChange: (fs) => addViolationRef.current(fs ? "fullscreen_enter" : "fullscreen_exit"),
//             onCopy: (t) => addViolationRef.current("copy", t || null),
//             onCut: (t) => addViolationRef.current("cut", t || null),
//             onPaste: (t) => addViolationRef.current("paste", t || null),
//             onCameraOff: (info) => { toast.error("Violation detected: Camera turned off."); addViolationRef.current("camera_off", info?.message || `Camera turned off at ${makeTimestamp()}`); },
//             onCameraOn: (info) => { toast.info("Camera turned back on."); addViolationRef.current("camera_on", info?.message || `Camera turned back on at ${makeTimestamp()}`); },
//             onMicOff: (info) => { toast.error("Violation detected: Microphone turned off."); addViolationRef.current("mic_off", info?.message || `Microphone turned off at ${makeTimestamp()}`); },
//             onMicOn: (info) => { toast.info("Microphone turned back on."); addViolationRef.current("mic_on", info?.message || `Microphone turned back on at ${makeTimestamp()}`); },
//         });
//         listenerCleanupRef.current = cleanup;
//         return () => { if (typeof cleanup === "function") cleanup(); listenerCleanupRef.current = null; };
//     }, []);

//     // ── Camera ─────────────────────────────────────────────────────────────────
//     const videoRef = useRef(null);
//     const [cameraStream, setCameraStream] = useState(null);
//     const cameraStreamRef = useRef(null);
//     const mediaTrackListeners = useRef([]);
//     useEffect(() => { cameraStreamRef.current = cameraStream; }, [cameraStream]);

//     function detachMediaTrackListeners() {
//         mediaTrackListeners.current.forEach(({ track, onMute, onUnmute }) => {
//             try { track.removeEventListener("mute", onMute); } catch (_) { }
//             try { track.removeEventListener("unmute", onUnmute); } catch (_) { }
//         });
//         mediaTrackListeners.current = [];
//     }

//     function turnOffCamera() {
//         try {
//             const video = videoRef.current;
//             if (video) {
//                 if (video.srcObject?.getTracks) video.srcObject.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//                 video.srcObject = null;
//             }
//             const stream = cameraStreamRef.current;
//             if (stream?.getTracks) stream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//             setCameraStream(null);
//         } catch (err) { console.error("turnOffCamera", err); }
//     }

//     function attachMediaTrackListeners(stream) {
//         detachMediaTrackListeners();
//         stream.getTracks().forEach((track) => {
//             const isVideo = track.kind === "video";
//             const onMute = () => {
//                 const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${makeTimestamp()}`;
//                 if (listenerCleanupRef.current) {
//                     isVideo ? listenerCleanupRef.current.cameraOff?.({ message: msg }) : listenerCleanupRef.current.micOff?.({ message: msg });
//                 } else {
//                     toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`);
//                     addViolationRef.current(isVideo ? "camera_off" : "mic_off", msg);
//                 }
//             };
//             const onUnmute = () => {
//                 const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${makeTimestamp()}`;
//                 if (listenerCleanupRef.current) {
//                     isVideo ? listenerCleanupRef.current.cameraOn?.({ message: msg }) : listenerCleanupRef.current.micOn?.({ message: msg });
//                 } else {
//                     toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`);
//                     addViolationRef.current(isVideo ? "camera_on" : "mic_on", msg);
//                 }
//             };
//             track.addEventListener("mute", onMute);
//             track.addEventListener("unmute", onUnmute);
//             mediaTrackListeners.current.push({ track, onMute, onUnmute });
//         });
//     }

//     useEffect(() => {
//         let localStream = null;
//         (async () => {
//             try {
//                 const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//                 localStream = stream;
//                 setCameraStream(stream);
//                 cameraStreamRef.current = stream;
//                 if (videoRef.current) videoRef.current.srcObject = stream;
//                 attachMediaTrackListeners(stream);
//             } catch (_) { Swal.fire("Camera access is required to continue the test."); }
//         })();
//         return () => {
//             detachMediaTrackListeners();
//             if (localStream?.getTracks) localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) { } });
//             turnOffCamera();
//         };
//     }, []); // eslint-disable-line

//     useEffect(() => {
//         const h = () => turnOffCamera();
//         window.addEventListener("popstate", h);
//         window.addEventListener("beforeunload", h);
//         return () => { window.removeEventListener("popstate", h); window.removeEventListener("beforeunload", h); };
//     }, []); // eslint-disable-line

//     // ── Misc state ─────────────────────────────────────────────────────────────
//     const [statusWiseQuestions, setStatusWiseQuestions] = useState([]);
//     const [markLoading, setMarkLoading] = useState(false);
//     const [prevLoading, setPrevLoading] = useState(false);
//     const [nextLoading, setNextLoading] = useState(false);
//     const [saveNextLoading, setSaveNextLoading] = useState(false);
//     const [showQuestions, setShowQuestions] = useState(false);
//     const [showReportError, setShowReportError] = useState(false);
//     const [codeQuestionFalseLoading, setCodeQuestionFalseLoading] = useState(false);
//     const [traversingIndexLoading, setTraversingIndexLoading] = useState(false);
//     const [sectionTimings, setSectionTimings] = useState(sections.map(() => ({ start_time: null, end_time: null })));
//     const [examStartTime, setExamStartTime] = useState(null);

//     const sectionTimingsRef = useRef(sectionTimings);
//     useEffect(() => { sectionTimingsRef.current = sectionTimings; }, [sectionTimings]);
//     useEffect(() => { if (!examStartTime) setExamStartTime(new Date().toISOString()); }, [examStartTime]);
//     useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentQuestionIndex]);

//     // ── Section change effect ─────────────────────────────────────────────────
//     // Stamps start_time and updates the timer.
//     // remainingTimeMapRef is already populated by bootstrap before this runs.
//     useEffect(() => {
//         if (sections.length === 0 || currentSectionIndex >= sections.length) return;

//         setSectionTimings((prev) => {
//             const updated = [...prev];
//             if (!updated[currentSectionIndex]?.start_time) {
//                 updated[currentSectionIndex] = {
//                     ...updated[currentSectionIndex],
//                     start_time: new Date().toISOString(),
//                 };
//             }
//             return updated;
//         });
//         sectionStartTimeRef.current = Date.now();

//         const map = remainingTimeMapRef.current;
//         if (map[currentSectionIndex] !== undefined) {
//             // IMPORTANT:
//             // Do NOT delete/consume this value here.
//             // On resume, bootstrap sets the reduced remaining time in this map.
//             // React may run this section-change effect more than once because
//             // `sections` can be a new array reference after flattening/memo updates.
//             // If we delete it after the first run, a later run can reset the timer
//             // back to the full section duration.
//             setTime(map[currentSectionIndex]);
//         } else {
//             setTime((sections[currentSectionIndex]?.duration ?? 0) * 60);
//         }
//     }, [currentSectionIndex, sections]); // eslint-disable-line react-hooks/exhaustive-deps

//     // ── Question component ref ─────────────────────────────────────────────────
//     const currentQuestionRef = useRef(null);

//     // ── Answer-event helpers ───────────────────────────────────────────────────
//     const buildAnswerEventPayload = useCallback((snapshot, extraFields = {}) => {
//         const sectionType = snapshot.section_type ?? "non-coding";
//         return {
//             test_id: testId,
//             schedule_id,
//             question_id: snapshot.question_id,
//             section_name: snapshot.section_name,
//             section_type: sectionType,
//             exam_type: EXAM_TYPE_MAP[sectionType] ?? "aptitude",
//             language: snapshot.language ?? undefined,
//             answer: snapshot.answer ?? null,
//             type: snapshot.type,
//             ...extraFields,
//         };
//     }, [testId, schedule_id]);

//     const fireAnswerEvent = useCallback(async (payload) => {
//         try { await createAnswerEvent(payload); } catch (err) { console.error("[AnswerEvent] failed", err); }
//     }, []);

//     const handleTrackingEvent = useCallback((event) => {
//         const sectionType = event.section_type ?? "coding";
//         fireAnswerEvent({
//             test_id: testId,
//             schedule_id,
//             question_id: event.question_id,
//             section_name: event.section_name,
//             section_type: sectionType,
//             exam_type: EXAM_TYPE_MAP[sectionType] ?? "coding",
//             language: event.language ?? undefined,
//             answer: event.answer ?? null,
//             type: event.type,
//         });
//     }, [testId, schedule_id, fireAnswerEvent]);

//     const fireNavigationTracking = useCallback(async (examCompleted = false) => {
//         const qRef = currentQuestionRef.current;
//         if (!qRef || typeof qRef.getTrackingSnapshot !== "function") return;
//         if (typeof qRef.flushAnswer === "function") qRef.flushAnswer();
//         const snapshot = qRef.getTrackingSnapshot();
//         await fireAnswerEvent(buildAnswerEventPayload(snapshot, examCompleted ? { exam_completed: true } : {}));
//     }, [buildAnswerEventPayload, fireAnswerEvent]);

//     const fireViolations = useCallback(async (violationList) => {
//         if (!violationList?.length) return;
//         try { await storeViolations({ student_id: userId, test_id: testId, schedule_id, violations: violationList }); }
//         catch (err) { console.error("[Violations] failed to store", err); }
//     }, [userId, testId, schedule_id]);

//     // ── Section stats ──────────────────────────────────────────────────────────
//     function getSectionStats(sectionIdx) {
//         const section = sections[sectionIdx];
//         const totalQuestions = section?.questions?.length || 0;
//         const sectionAnswers = answerStateRef.current.find((s) => s.section_name === section?.section_name)?.answers || [];
//         const attemptedQuestions = sectionAnswers.length;
//         const skippedQuestions = totalQuestions - attemptedQuestions;
//         const elapsedSeconds = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
//         const totalSeconds = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
//         const hrs = Math.floor(totalSeconds / 3600);
//         const mins = Math.floor((totalSeconds % 3600) / 60);
//         const secs = totalSeconds % 60;
//         const timeTakenLabel = hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
//         return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
//     }

//     function advanceSection() {
//         setAnswersState([]);
//         setCurrentSectionIndex((prev) => prev + 1);
//         setCurrentQuestionIndex(0);
//     }

//     async function finalizeExam() {
//         try {
//             await upsertExamTime({
//                 exam_id: testId,
//                 schedule_id,
//                 start_time: examStartTime,
//                 end_time: new Date().toISOString(),
//                 studentId: userId,
//             });
//         } catch (err) { toast.error("Failed to save exam start/end time."); }
//         toast.success("Your answers and exam timing have been saved successfully.");
//         turnOffCamera();
//         if (document.fullscreenElement) {
//             document.exitFullscreen()
//                 .then(() => navigate("/student/my-tests/?exam-completed=true"))
//                 .catch((e) => console.log(e));
//         } else {
//             navigate("/student/my-tests/?exam-completed=true");
//         }
//     }

//     // ── Navigation ────────────────────────────────────────────────────────────
//     async function handleNavigation(direction, mode = null) {
//         const latestSectionTimings = sectionTimingsRef.current;
//         const latestSectionIndex = currentSectionIndexRef.current;
//         const latestViolations = violationsRef.current;
//         let setLoader = direction === "prev" ? setPrevLoading
//             : direction === "next" ? setNextLoading
//                 : !Number.isNaN(Number(direction)) ? setTraversingIndexLoading
//                     : setSaveNextLoading;
//         const currentIsLastQuestion = isLastQuestion;
//         const currentIsFirstQuestion = isFirstQuestion;

//         if (direction === "section" && !mode) {
//             const isLastSection = latestSectionIndex === sections.length - 1;
//             const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } = getSectionStats(latestSectionIndex);
//             const result = await Swal.fire({
//                 title: isLastSection ? "Are you sure you want to submit the assessment?" : "Are you sure you want to submit this section?",
//                 html: `<p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p><table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;"><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td><td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td><td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr><tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td><td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr></table>`,
//                 icon: undefined,
//                 showCancelButton: true,
//                 confirmButtonColor: "#203B72",
//                 cancelButtonColor: "#B80003",
//                 confirmButtonText: "Submit",
//                 cancelButtonText: "Cancel",
//                 customClass: { title: "swal2-custom-title" },
//             });
//             if (!result.isConfirmed) return;
//             await doNavigate("section", "confirmed", latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//             return;
//         }
//         await doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader);
//     }

//     async function doNavigate(direction, mode, latestSectionIndex, latestSectionTimings, latestViolations, currentIsLastQuestion, currentIsFirstQuestion, setLoader) {
//         let shouldClearViolations = false;
//         try {
//             if (sections[latestSectionIndex].section_type === "coding" && direction !== "section") {
//                 setCodeQuestionFalseLoading(true);
//             }
//             setLoader(true);
//             const isLastSection = latestSectionIndex === sections.length - 1;
//             const shouldEndSectionTiming =
//                 direction === "section" ||
//                 (direction === "next" && currentIsLastQuestion) ||
//                 (direction === "prev" && currentIsFirstQuestion);
//             if (shouldEndSectionTiming) {
//                 setSectionTimings((prev) => {
//                     const u = [...prev];
//                     u[latestSectionIndex] = { ...u[latestSectionIndex], end_time: new Date().toISOString() };
//                     return u;
//                 });
//             }
//             const isFinalSubmit = direction === "section" && isLastSection;
//             await Promise.all([fireNavigationTracking(isFinalSubmit), fireViolations(latestViolations)]);
//             shouldClearViolations = true;
//             if (direction === "next") { setCurrentQuestionIndex((p) => p + 1); return; }
//             if (direction === "prev") { setCurrentQuestionIndex((p) => p - 1); return; }
//             if (!Number.isNaN(Number(direction))) { setCurrentQuestionIndex(Number(direction)); return; }
//             if (direction === "section") {
//                 if (isLastSection) { await finalizeExam(); }
//                 else { toast.success("Section submitted. Moving to next section."); advanceSection(); }
//             }
//         } catch (err) {
//             console.log(err);
//             toast.error(err?.message || "Failed to save before navigation.");
//         } finally {
//             setLoader(false);
//             setCodeQuestionFalseLoading(false);
//             if (shouldClearViolations) setViolations((prev) => prev.slice(latestViolations.length));
//         }
//     }

//     const handleAutoSubmit = useCallback(() => {
//         doNavigate("section", "auto", currentSectionIndexRef.current, sectionTimingsRef.current, violationsRef.current, isLastQuestion, isFirstQuestion, setSaveNextLoading);
//     }, []); // eslint-disable-line

//     // ── Answer setter ─────────────────────────────────────────────────────────
//     function handleSetAnswer({ question_id, question_name = null, answer_given, language = null, parent_id = null, order = 0 }) {
//         if (question_id === undefined || answer_given === undefined) return;
//         const sectionName = sections[currentSectionIndexRef.current].section_name;
//         const sectionType = sections[currentSectionIndexRef.current].section_type;
//         const uuid = sections[currentSectionIndexRef.current].uuid;
//         setAnswersState((prev) => {
//             const updated = [...prev];
//             const secIdx = updated.findIndex((s) => s.section_name === sectionName);
//             const newAnswer = { question_id, question_name, answer_given, language, parent_id, order };
//             if (secIdx === -1) {
//                 updated.push({ section_name: sectionName, section_type: sectionType, uuid, answers: [newAnswer] });
//             } else {
//                 const ansIdx = updated[secIdx].answers.findIndex((a) => a.question_id === question_id);
//                 if (ansIdx === -1) updated[secIdx].answers.push(newAnswer);
//                 else updated[secIdx].answers[ansIdx] = newAnswer;
//             }
//             return updated;
//         });
//     }

//     // ── Status grid ───────────────────────────────────────────────────────────
//     useEffect(() => {
//         const updatedStatus = sections.map((section, sectionIndex) => ({
//             uuid: section.uuid,
//             sectionIndex,
//             questions: section.questions?.map((q, i) => {
//                 const questionId = resolveQuestionId(section.section_type, q);
//                 const isCurrent = sectionIndex === currentSectionIndex && i === currentQuestionIndex;
//                 let attempted = false;
//                 if (section.section_type === "coding") {
//                     if (isCurrent) attempted = true;
//                 } else {
//                     const sa = answerState.find((s) => s.section_name === section.section_name)?.answers;
//                     if (sa?.some((a) => a.question_id === questionId)) attempted = true;
//                 }
//                 return { question_id: questionId, visited: isCurrent, attempted, marked: false };
//             }),
//         }));
//         setStatusWiseQuestions((prev) =>
//             updatedStatus.map((ss, sIdx) => ({
//                 ...ss,
//                 questions: ss.questions.map((qStatus, qIdx) => {
//                     const prevQ = prev?.[sIdx]?.questions?.[qIdx];
//                     return {
//                         ...qStatus,
//                         marked: prevQ?.marked ?? false,
//                         visited: qStatus.visited || (prevQ?.visited ?? false),
//                     };
//                 }),
//             }))
//         );
//     }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

//     // ── Derived values ────────────────────────────────────────────────────────
//     const currentSection = sections[currentSectionIndex];
//     const currentSectionType = currentSection?.section_type;
//     const currentQuestion = currentSection?.questions?.[currentQuestionIndex] ?? null;
//     const isLastQuestion = currentQuestionIndex >= (currentSection?.questions?.length ?? 1) - 1;
//     const isFirstQuestion = currentQuestionIndex === 0;
//     const currentQuestionId = resolveQuestionId(currentSectionType, currentQuestion);

//     function toggleMarkedStatus(questionId) {
//         setMarkLoading(true);
//         setStatusWiseQuestions((prev) => {
//             const u = prev.map((s) => ({
//                 ...s,
//                 questions: s.questions.map((q) =>
//                     q.question_id === questionId ? { ...q, marked: !q.marked } : q
//                 ),
//             }));
//             setMarkLoading(false);
//             return u;
//         });
//     }

//     const currentMarkedStatus =
//         statusWiseQuestions?.[currentSectionIndex]?.questions?.find((q) => q.question_id === currentQuestionId)?.marked || false;
//     const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;

//     const commonQuestionProps = {
//         sectionName: currentSection?.section_name,
//         sectionType: currentSection?.section_type,
//         sectionAnswerState: answerState,
//         answerState,
//         onTrackingEvent: handleTrackingEvent,
//     };

//     // ── Render ────────────────────────────────────────────────────────────────
//     return (
//         <div className="w-screen h-screen flex overflow-hidden">
//             <Watermark />

//             {showBackBlockedOverlay && (
//                 <BackNavigationBlockedOverlay onResume={handleResumeFromBackBlock} />
//             )}

//             {activeViolation && (
//                 <ViolationOverlay
//                     violation={activeViolation}
//                     violationCount={penalizingCount}
//                     onDismiss={handleDismissViolation}
//                 />
//             )}

//             <ModalComponent isOpen={showReportError} onClose={() => setShowReportError(false)} title="Report an Error">
//                 <ReportModal
//                     serial={currentQuestionIndex + 1}
//                     questionId={currentQuestion?.question_id}
//                     onClose={() => setShowReportError(false)}
//                 />
//             </ModalComponent>

//             <QuestionsModal
//                 isOpen={showQuestions}
//                 handleClose={() => setShowQuestions(false)}
//                 questions={currentSection?.questions || []}
//                 sectionType={currentSection?.section_type}
//             />

//             {/* ── Main content ──────────────────────────────────────────────────── */}
//             <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

//                 {/* TOP BAR */}
//                 <div className="w-full flex items-center bg-[#EAEAEA] h-[65px] py-3 px-4 shrink-0 gap-2 overflow-hidden">
//                     <div className="flex gap-2 overflow-x-auto flex-1 min-w-0" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
//                         {sections.map((section, index) => (
//                             <div
//                                 key={index}
//                                 title={section.section_name}
//                                 className="flex-shrink-0 max-w-[180px] px-3 py-1.5 rounded-md font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis transition-colors duration-200"
//                                 style={{
//                                     cursor: "default",
//                                     background: index === currentSectionIndex ? "#203B72" : "#ffffff",
//                                     color: index === currentSectionIndex ? "#ffffff" : "#374151",
//                                     border: index === currentSectionIndex ? "none" : "1px solid #D1D5DB",
//                                     boxShadow: index === currentSectionIndex ? "0 2px 6px rgba(32,59,114,0.25)" : "none",
//                                 }}
//                             >
//                                 {section.section_name}
//                             </div>
//                         ))}
//                     </div>
//                     {!isFullscreen && (
//                         <button
//                             onClick={goFullscreen}
//                             title="Enter Fullscreen"
//                             className="flex-shrink-0 flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors duration-200 whitespace-nowrap"
//                             style={{ background: "#203B72", boxShadow: "0 2px 8px rgba(32,59,114,0.25)" }}
//                             onMouseEnter={(e) => { e.currentTarget.style.background = "#162c58"; }}
//                             onMouseLeave={(e) => { e.currentTarget.style.background = "#203B72"; }}
//                         >
//                             <MdFullscreen size={16} /> Fullscreen
//                         </button>
//                     )}
//                 </div>

//                 {/* Question area — gated by resumeReady */}
//                 <div className="flex-1 overflow-y-auto p-7">

//                     {

//                         !resumeReady ? (
//                             <div className="flex justify-center items-center h-full">
//                                 <ClipLoader size={50} color="#203B72" />
//                             </div>
//                         ) : currentSectionType === "coding" ? (
//                             codeQuestionFalseLoading ? (
//                                 <div className="flex justify-center items-center h-full">
//                                     <ClipLoader size={50} color="#203B72" />
//                                 </div>
//                             ) : (
//                                 <CodingQuestionV4
//                                     key={`coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                                     {...commonQuestionProps}
//                                     ref={currentQuestionRef}
//                                     section={currentSection?.section_name}
//                                     questionDetails={currentQuestion}
//                                     setAnswer={handleSetAnswer}
//                                     index={currentQuestionIndex + 1}
//                                     addViolation={addViolation}
//                                 />
//                             )
//                         ) : currentSectionType === "psycometric" ? (
//                             <PsycometricQuestionV4
//                                 key={`psy-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                                 {...commonQuestionProps}
//                                 ref={currentQuestionRef}
//                                 questionDetails={currentQuestion}
//                                 setAnswer={handleSetAnswer}
//                                 index={currentQuestionIndex + 1}
//                             />
//                         ) : (
//                             <NonCodingQuestionV4
//                                 key={`non-coding-${currentSectionIndex}-${currentQuestionId}-${questionRenderVersion}`}
//                                 {...commonQuestionProps}
//                                 ref={currentQuestionRef}
//                                 questionDetails={currentQuestion}
//                                 parentQuestionText={currentQuestion?.parent_question_text}
//                                 setAnswer={handleSetAnswer}
//                                 index={currentQuestionIndex}
//                             />
//                         )}
//                 </div>

//                 {/* Bottom nav (non-coding / psychometric) */}
//                 {currentSectionType !== "coding" && (
//                     <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
//                         <button
//                             style={{ width: 200 }}
//                             className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus ? "bg-yellow-500 hover:bg-yellow-600 text-black" : "bg-[#B80003] hover:bg-red-900 text-white"}`}
//                             onClick={() => toggleMarkedStatus(currentQuestionId)}
//                             disabled={anyButtonLoading}
//                         >
//                             {markLoading ? <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} /> : currentMarkedStatus ? "Unmark Review" : "Mark for Review"}
//                         </button>
//                         <div className="flex gap-2">
//                             <button
//                                 style={{ width: 120 }}
//                                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
//                                 disabled={isFirstQuestion || anyButtonLoading}
//                                 onClick={() => handleNavigation("prev")}
//                             >
//                                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//                             </button>
//                             <button
//                                 style={{ width: 120 }}
//                                 className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
//                                 disabled={isLastQuestion || anyButtonLoading}
//                                 onClick={() => handleNavigation("next")}
//                             >
//                                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//                             </button>
//                         </div>
//                         <button
//                             className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-5 min-w-[140px] cursor-pointer hover:bg-blue-950 transition-all duration-300"
//                             onClick={() => handleNavigation("section")}
//                             disabled={anyButtonLoading}
//                         >
//                             {saveNextLoading ? <ClipLoader size={20} color="#fff" /> : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
//                         </button>
//                     </div>
//                 )}
//             </div>

//             {/* ── Right sidebar ─────────────────────────────────────────────────── */}
//             <div className="w-[22vw] h-screen overflow-y-auto" style={{ boxShadow: "4px 0 15px rgba(0,0,0,0.5)" }}>
//                 <div className="w-full flex justify-center items-center gap-8 bg-[#EAEAEA] h-[65px] py-3 px-7 shrink-0">
//                     <p className="font-semibold text-md">Time Left</p>
//                 </div>
//                 <div className="w-full flex px-5 items-center justify-start gap-3 my-10">
//                     <span className="text-[#203B72] text-md">Remaining Time</span>
//                     <Timer time={time} onFinish={handleAutoSubmit} currentSectionIndex={currentSectionIndex} />
//                 </div>
//                 <div className="w-full flex px-4 justify-between items-center my-10">
//                     <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowReportError(true)}>
//                         <BiSolidError className="text-[#203B72]" />
//                         <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
//                     </div>
//                     <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowQuestions(true)}>
//                         <BsQuestionSquare className="text-[#203B72]" />
//                         <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
//                     </div>
//                 </div>

//                 {currentSectionType === "coding" && (
//                     <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
//                         <p className="text-[#203B72] font-semibold text-sm self-start">
//                             Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
//                         </p>
//                         <div className="flex gap-2 w-full">
//                             <button
//                                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
//                                 disabled={isFirstQuestion || anyButtonLoading}
//                                 onClick={() => handleNavigation("prev")}
//                             >
//                                 {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
//                             </button>
//                             <button
//                                 className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
//                                 disabled={isLastQuestion || anyButtonLoading}
//                                 onClick={() => handleNavigation("next")}
//                             >
//                                 {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
//                             </button>
//                         </div>
//                         <button
//                             className="w-full bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300 min-w-[140px]"
//                             onClick={() => handleNavigation("section")}
//                             disabled={anyButtonLoading}
//                         >
//                             {saveNextLoading ? <ClipLoader size={20} color="#fff" /> : currentSectionIndex < sections.length - 1 ? "Submit Section" : "Submit Test"}
//                         </button>
//                     </div>
//                 )}

//                 {currentSectionType !== "coding" && (
//                     <div className="w-full flex-1 border-b border-[#AFAFAF] py-3">
//                         <QuestionIndex
//                             data={statusWiseQuestions[currentSectionIndex]}
//                             questionNumber={currentSection?.questions?.length}
//                             navigateQuestion={(index) => handleNavigation(index)}
//                             traversingIndexLoading={traversingIndexLoading}
//                             prevLoading={prevLoading}
//                             nextLoading={nextLoading}
//                         />
//                     </div>
//                 )}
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

    useEffect(() => {
        let localStream = null;

        (async () => {
            try {
                const stream =
                    await navigator.mediaDevices.getUserMedia(
                        {
                            video: true,
                            audio: true,
                        }
                    );

                localStream = stream;

                setCameraStream(stream);

                cameraStreamRef.current =
                    stream;

                if (videoRef.current) {
                    videoRef.current.srcObject =
                        stream;
                }

                attachMediaTrackListeners(
                    stream
                );
            } catch (_) {
                Swal.fire(
                    "Camera access is required to continue the test."
                );
            }
        })();

        return () => {
            detachMediaTrackListeners();

            if (
                localStream?.getTracks
            ) {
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
    }, []);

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
                await createAnswerEvent(
                    payload
                );
            } catch (err) {
                console.error(
                    "[AnswerEvent] failed",
                    err
                );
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
                    return;
                }

                if (
                    typeof questionRef.flushAnswer ===
                    "function"
                ) {
                    questionRef.flushAnswer();
                }

                const snapshot =
                    questionRef.getTrackingSnapshot();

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

    // async function finalizeExam() {
    //     try {
    //         await upsertExamTime({
    //             exam_id:
    //                 testId,
    //             schedule_id,
    //             start_time:
    //                 examStartTime,
    //             end_time:
    //                 new Date().toISOString(),
    //             studentId:
    //                 userId,
    //         });
    //     } catch (err) {
    //         toast.error(
    //             "Failed to save exam start/end time."
    //         );
    //     }

    //     toast.success(
    //         "Your answers and exam timing have been saved successfully."
    //     );

    //     turnOffCamera();

    //     if (
    //         document.fullscreenElement
    //     ) {
    //         document
    //             .exitFullscreen()
    //             .then(() =>
    //                 navigate(
    //                     "/student/my-tests/?exam-completed=true"
    //                 )
    //             )
    //             .catch((err) =>
    //                 console.log(err)
    //             );
    //     } else {
    //         navigate(
    //             "/student/my-tests/?exam-completed=true"
    //         );
    //     }
    // }

    async function finalizeExam() {
        try {
            await upsertExamTime({
                exam_id:
                    testId,
                schedule_id,
                start_time:
                    examStartTime,
                end_time:
                    new Date().toISOString(),
                studentId:
                    userId,
            });
        } catch (err) {
            toast.error(
                "Failed to save exam start/end time."
            );
        }

        if (proctorSessionIdRef.current) {
            try {
                window.dispatchEvent(
                    new CustomEvent(
                        "proctor-exam-completed",
                        {
                            detail: {
                                proctor_session_id:
                                    proctorSessionIdRef.current,
                                test_id:
                                    testId,
                                schedule_id,
                            },
                        }
                    )
                );
            } catch (err) {
                console.error(
                    "[Proctor] Exam completion event failed",
                    err
                );
            }
        }

        toast.success(
            "Your answers and exam timing have been saved successfully."
        );

        turnOffCamera();

        if (
            document.fullscreenElement
        ) {
            document
                .exitFullscreen()
                .then(() =>
                    navigate(
                        "/student/assessment-center/?exam-completed=true"
                    )
                )
                .catch((err) =>
                    console.log(err)
                );
        } else {
            navigate(
                "/student/my-tests/?exam-completed=true"
            );
        }
    }

    async function handleNavigation(
        direction,
        mode = null
    ) {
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

            await Promise.all([
                fireNavigationTracking(
                    isFinalSubmit
                ),
                fireViolations(
                    latestViolations
                ),
            ]);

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
        }
    }

    const handleAutoSubmit =
        useCallback(() => {
            doNavigate(
                "section",
                "auto",
                currentSectionIndexRef.current,
                sectionTimingsRef.current,
                violationsRef.current,
                isLastQuestion,
                isFirstQuestion,
                setSaveNextLoading
            );
        }, []);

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

            {showBackBlockedOverlay && (
                <BackNavigationBlockedOverlay
                    onResume={
                        handleResumeFromBackBlock
                    }
                />
            )}

            {activeViolation && (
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
                                    <ClipLoader
                                        size={
                                            20
                                        }
                                        color="#fff"
                                    />
                                ) : currentSectionIndex <
                                    sections.length -
                                    1 ? (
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

                    <Timer
                        time={time}
                        onFinish={
                            handleAutoSubmit
                        }
                        currentSectionIndex={
                            currentSectionIndex
                        }
                    />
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
                                        size={
                                            20
                                        }
                                        color="#fff"
                                    />
                                ) : currentSectionIndex <
                                    sections.length -
                                    1 ? (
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