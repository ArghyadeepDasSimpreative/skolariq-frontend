import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import CodingQuestionV2 from "./CodingQuestionV2";
import NonCodingQuestionV2 from "./NonCodingQuestionV2";
import PsycometricQuestionV2 from "./PsychometricQuestionV2";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { handleTemporaryAnswerSubmit, upsertExamTime, createAnswerEvent } from "../../../api/exam/examApi";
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
import {
  MdOutlineScreenShare, MdVideocamOff, MdMicOff,
  MdContentCopy, MdContentCut, MdContentPaste,
  MdFullscreenExit, MdWarning,
} from "react-icons/md";
import { TbWindowMinimize } from "react-icons/tb";


// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const VIOLATION_META = {
  window_blur:      { icon: TbWindowMinimize,    label: "Window Focus Lost",      color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You navigated away from the exam window. Switching applications or minimizing the browser is not allowed during the assessment." },
  window_focus:     null,
  tab_switch:       { icon: MdOutlineScreenShare, label: "Tab Switch Detected",    color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You switched to another browser tab. Leaving the exam tab during the assessment is strictly prohibited." },
  tab_visible:      null,
  fullscreen_exit:  { icon: MdFullscreenExit,     label: "Fullscreen Exited",      color: "#4A148C", bgColor: "#F3E5F5", borderColor: "#7B1FA2", description: "You exited fullscreen mode. The assessment must be taken in fullscreen at all times. Clicking OK will restore fullscreen." },
  fullscreen_enter: null,
  copy:             { icon: MdContentCopy,        label: "Copy Attempt Detected",  color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You tried to copy content from the exam. Copying exam content is a violation of academic integrity policies." },
  cut:              { icon: MdContentCut,         label: "Cut Attempt Detected",   color: "#B71C1C", bgColor: "#FFEBEE", borderColor: "#D32F2F", description: "You attempted to cut content from the exam. This action is not permitted during the assessment." },
  paste:            { icon: MdContentPaste,       label: "Paste Attempt Detected", color: "#E65100", bgColor: "#FFF3E0", borderColor: "#FF6D00", description: "You attempted to paste content into the exam. Pasting external content is strictly prohibited." },
  camera_off:       { icon: MdVideocamOff,        label: "Camera Turned Off",      color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your camera was turned off or disconnected. The camera must remain active throughout the entire assessment." },
  camera_on:        null,
  mic_off:          { icon: MdMicOff,             label: "Microphone Turned Off",  color: "#1A237E", bgColor: "#E8EAF6", borderColor: "#3949AB", description: "Your microphone was turned off or disconnected. The microphone must remain active throughout the entire assessment." },
  mic_on:           null,
};

const PENALIZING_TYPES = new Set([
  "window_blur", "tab_switch", "fullscreen_exit",
  "copy", "cut", "paste", "camera_off", "mic_off",
]);

const AUTO_SUBMIT_THRESHOLD = 5;


// ─── HELPERS (module-level, no hoisting worries) ──────────────────────────────
function flattenNonCodingQuestions(sections) {
  return sections.map((section) => {
    if (!section.questions || section.section_type !== "non-coding") return section;
    const flatQuestions = [];
    for (const q of section.questions) {
      if ((q.type === "grouped" || Array.isArray(q.sub_questions)) && Array.isArray(q.sub_questions)) {
        q.sub_questions.forEach((child) => {
          flatQuestions.push({
            question_text:        child.question_text,
            question_id:          child.question_id,
            type:                 child.type || "MCQ",
            answers:              child.answers,
            order:                child.order,
            parent_question_text: q.question_text,
            parent_id:            q.question_id,
          });
        });
      } else {
        flatQuestions.push({ ...q, parent_question_text: null, parent_id: 0 });
      }
    }
    return { ...section, questions: flatQuestions };
  });
}

function makeTimestamp() {
  return new Date().toLocaleString("en-IN", {
    year:   "numeric",
    month:  "short",
    day:    "2-digit",
    hour:   "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function goFullscreen() {
  const e = document.documentElement;
  if (e.requestFullscreen)            e.requestFullscreen();
  else if (e.webkitRequestFullscreen) e.webkitRequestFullscreen();
  else if (e.msRequestFullscreen)     e.msRequestFullscreen();
}

function exitFullscreen() {
  if (document.exitFullscreen)            document.exitFullscreen();
  else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  else if (document.msExitFullscreen)     document.msExitFullscreen();
}


// ─── VIOLATION OVERLAY ────────────────────────────────────────────────────────
function ViolationOverlay({ violation, violationCount, onDismiss }) {
  const meta = violation ? VIOLATION_META[violation.violation_type] : null;
  if (!meta) return null;
  const Icon        = meta.icon;
  const isNearLimit = violationCount >= AUTO_SUBMIT_THRESHOLD - 1;
  const isAtLimit   = violationCount >= AUTO_SUBMIT_THRESHOLD;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {[520, 420].map((size, i) => (
        <div key={size} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: `2px solid ${meta.borderColor}`, opacity: i === 0 ? 0.18 : 0.12, animation: `pulseRing 2s ease-out infinite ${i === 0 ? "" : "0.5s"}` }} />
      ))}
      <div style={{ position: "relative", background: "#FFF", borderRadius: 20, width: "min(92vw,500px)", boxShadow: `0 32px 80px rgba(0,0,0,0.5),0 0 0 1px ${meta.borderColor}40`, overflow: "hidden", animation: "slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)" }}>
        <div style={{ height: 6, background: `linear-gradient(90deg,${meta.borderColor},${meta.color})` }} />
        <div style={{ background: meta.bgColor, padding: "28px 28px 20px", borderBottom: `1px solid ${meta.borderColor}25`, display: "flex", alignItems: "flex-start", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: `2px solid ${meta.borderColor}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `0 4px 12px ${meta.borderColor}30` }}>
            <Icon size={28} color={meta.color} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5, background: meta.color, color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", padding: "3px 10px", borderRadius: 20, marginBottom: 8 }}>
              <MdWarning size={11} /> Violation Detected
            </div>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 700, color: meta.color, lineHeight: 1.3 }}>{meta.label}</h2>
          </div>
        </div>
        <div style={{ padding: "20px 28px 0" }}>
          <p style={{ margin: "0 0 16px", fontSize: 14, color: "#374151", lineHeight: 1.65 }}>{meta.description}</p>
          <div style={{ background: isAtLimit ? "#FFF0F0" : isNearLimit ? "#FFF8E1" : "#F8F9FA", border: `1px solid ${isAtLimit ? "#FFCDD2" : isNearLimit ? "#FFE082" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
              {Array.from({ length: Math.max(AUTO_SUBMIT_THRESHOLD, violationCount) }).map((_, i) => (
                <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", flexShrink: 0, transition: "background 0.3s", background: i < violationCount ? (isAtLimit ? "#D32F2F" : isNearLimit ? "#F57C00" : "#203B72") : "#E5E7EB" }} />
              ))}
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", color: isAtLimit ? "#B71C1C" : isNearLimit ? "#E65100" : "#6B7280" }}>{violationCount} / {AUTO_SUBMIT_THRESHOLD}</span>
          </div>
          <div style={{ background: isAtLimit ? "#FFEBEE" : isNearLimit ? "#FFF3E0" : "#EFF6FF", borderLeft: `3px solid ${isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"}`, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 8 }}>
            <MdWarning size={16} color={isAtLimit ? "#D32F2F" : isNearLimit ? "#FF6D00" : "#203B72"} style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: isAtLimit ? "#B71C1C" : isNearLimit ? "#BF360C" : "#1E3A6E", fontWeight: isNearLimit || isAtLimit ? 600 : 400 }}>
              {isAtLimit
                ? `⚠️ Critical: You have reached ${violationCount} violations. Your assessment may be auto-submitted at any moment.`
                : isNearLimit
                ? `Warning: You are approaching the violation limit (${violationCount}/${AUTO_SUBMIT_THRESHOLD}). Further violations may trigger automatic submission.`
                : `Each violation is recorded. Repeated violations (${violationCount}/${AUTO_SUBMIT_THRESHOLD}) may result in automatic submission.`}
            </p>
          </div>
        </div>
        <div style={{ padding: "0 28px 24px", display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={onDismiss}
            style={{ background: "linear-gradient(135deg,#203B72,#10A4DE)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px", fontSize: 14, fontWeight: 700, cursor: "pointer", letterSpacing: "0.3px", boxShadow: "0 4px 14px rgba(32,59,114,0.4)", transition: "opacity 0.2s,transform 0.15s" }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            OK, Resume Assessment
          </button>
        </div>
      </div>
      <style>{`
        @keyframes pulseRing { 0%{transform:scale(0.85);opacity:0.2} 70%{transform:scale(1.05);opacity:0.05} 100%{transform:scale(1.1);opacity:0} }
        @keyframes slideUp   { from{opacity:0;transform:translateY(30px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
      `}</style>
    </div>
  );
}


// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function ExamScreenV2({
  sections: originalSections,
  testId,
  schedule_id,
  startDate,
  endDate,
  slotStartTime,
  slotEndTime,
}) {
  const navigate = useNavigate();

  const sections = useMemo(
    () => flattenNonCodingQuestions(originalSections),
    [originalSections]
  );

  const sectionStartTimeRef = useRef(Date.now());
  const sectionElapsedRef   = useRef(sections.map(() => 0));

  // ── Violation state ────────────────────────────────────────────────────────
  const [activeViolation, setActiveViolation] = useState(null);
  const [penalizingCount, setPenalizingCount] = useState(0);
  const penalizingCountRef = useRef(0);

  useEffect(() => { goFullscreen(); return () => exitFullscreen(); }, []);

  const [violations, setViolations] = useState([]);
  const violationsRef = useRef([]);
  useEffect(() => { violationsRef.current = violations; }, [violations]);

  const currentSectionIndexForViolation = useRef(0);
  const sectionsForViolation = useRef(sections);
  useEffect(() => { sectionsForViolation.current = sections; }, [sections]);

  const userId = JSON.parse(localStorage.getItem("userData"))?.user_id;

  const addViolationRef = useRef(null);

  // defined as a regular function so it is hoistable within the component scope
  function addViolation(violation_type, content = null) {
    const sectionIdx = currentSectionIndexForViolation.current;
    const currentSec = sectionsForViolation.current?.[sectionIdx];
    const entry = {
      student_id:   userId ?? null,
      exam_id:      testId ?? null,
      schedule_id:  schedule_id ?? null,
      question_id:  null,
      section_name: currentSec?.section_name ?? null,
      section_type: currentSec?.section_type ?? null,
      violation_type,
      content,
      timestamp:    new Date().toISOString(),
    };
    setViolations((prev) => [...prev, entry]);
    if (PENALIZING_TYPES.has(violation_type) && VIOLATION_META[violation_type]) {
      penalizingCountRef.current += 1;
      setPenalizingCount(penalizingCountRef.current);
      setActiveViolation(entry);
    }
  }

  // keep a stable ref so listeners always call the latest version
  useEffect(() => { addViolationRef.current = addViolation; });

  const handleDismissViolation = () => { setActiveViolation(null); goFullscreen(); };

  const listenerCleanupRef = useRef(null);

  useEffect(() => {
    const cleanup = setupWindowAndFullscreenListeners({
      onWindowBlur:       () => addViolationRef.current("window_blur"),
      onWindowFocus:      () => addViolationRef.current("window_focus"),
      onVisibilityChange: (v) => addViolationRef.current(v === "hidden" ? "tab_switch" : "tab_visible"),
      onFullscreenChange: (fs) => addViolationRef.current(fs ? "fullscreen_enter" : "fullscreen_exit"),
      onCopy:   (t) => addViolationRef.current("copy",  t || null),
      onCut:    (t) => addViolationRef.current("cut",   t || null),
      onPaste:  (t) => addViolationRef.current("paste", t || null),
      onCameraOff: (info) => { toast.error("Violation detected: Camera turned off.");     addViolationRef.current("camera_off", info?.message || `Camera turned off at ${makeTimestamp()}`); },
      onCameraOn:  (info) => { toast.info("Camera turned back on.");                      addViolationRef.current("camera_on",  info?.message || `Camera turned back on at ${makeTimestamp()}`); },
      onMicOff:    (info) => { toast.error("Violation detected: Microphone turned off."); addViolationRef.current("mic_off",    info?.message || `Microphone turned off at ${makeTimestamp()}`); },
      onMicOn:     (info) => { toast.info("Microphone turned back on.");                  addViolationRef.current("mic_on",     info?.message || `Microphone turned back on at ${makeTimestamp()}`); },
    });
    listenerCleanupRef.current = cleanup;
    return () => {
      if (typeof cleanup === "function") cleanup();
      listenerCleanupRef.current = null;
    };
  }, []);

  // ── Camera helpers — declared as functions so they hoist ──────────────────
  const videoRef    = useRef(null);
  const [cameraStream, setCameraStream] = useState(null);
  const cameraStreamRef = useRef(null); // ref mirror so turnOffCamera can read it without stale closure
  useEffect(() => { cameraStreamRef.current = cameraStream; }, [cameraStream]);

  const mediaTrackListenersRef = useRef([]);

  function detachMediaTrackListeners() {
    mediaTrackListenersRef.current.forEach(({ track, onMute, onUnmute }) => {
      try { track.removeEventListener("mute",   onMute);   } catch (_e) { /* ignore */ }
      try { track.removeEventListener("unmute", onUnmute); } catch (_e) { /* ignore */ }
    });
    mediaTrackListenersRef.current = [];
  }

  function turnOffCamera() {
    try {
      const video = videoRef.current;
      if (video) {
        if (video.srcObject && video.srcObject.getTracks) {
          video.srcObject.getTracks().forEach((t) => { try { t.stop(); } catch (_e) { /* ignore */ } });
        }
        video.srcObject = null;
      }
      const stream = cameraStreamRef.current;
      if (stream && stream.getTracks) {
        stream.getTracks().forEach((t) => { try { t.stop(); } catch (_e) { /* ignore */ } });
      }
      setCameraStream(null);
    } catch (err) {
      console.error("Error turning off camera", err);
    }
  }

  function attachMediaTrackListeners(stream) {
    detachMediaTrackListeners();
    stream.getTracks().forEach((track) => {
      const isVideo = track.kind === "video";
      const onMute = () => {
        const msg = `${isVideo ? "Camera" : "Microphone"} turned off at ${makeTimestamp()}`;
        if (listenerCleanupRef.current) {
          if (isVideo) listenerCleanupRef.current.cameraOff?.({ message: msg });
          else         listenerCleanupRef.current.micOff?.({ message: msg });
        } else {
          toast.error(`Violation detected: ${isVideo ? "Camera" : "Microphone"} turned off.`);
          addViolationRef.current(isVideo ? "camera_off" : "mic_off", msg);
        }
      };
      const onUnmute = () => {
        const msg = `${isVideo ? "Camera" : "Microphone"} turned back on at ${makeTimestamp()}`;
        if (listenerCleanupRef.current) {
          if (isVideo) listenerCleanupRef.current.cameraOn?.({ message: msg });
          else         listenerCleanupRef.current.micOn?.({ message: msg });
        } else {
          toast.info(`${isVideo ? "Camera" : "Microphone"} turned back on.`);
          addViolationRef.current(isVideo ? "camera_on" : "mic_on", msg);
        }
      };
      track.addEventListener("mute",   onMute);
      track.addEventListener("unmute", onUnmute);
      mediaTrackListenersRef.current.push({ track, onMute, onUnmute });
    });
  }

  // Camera setup effect — turnOffCamera and attachMediaTrackListeners are
  // declared above as function declarations so no hoisting issue here.
  useEffect(() => {
    let localStream = null;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStream = stream;
        setCameraStream(stream);
        cameraStreamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        attachMediaTrackListeners(stream);
      } catch (_e) {
        Swal.fire("Camera access is required to continue the test.");
      }
    })();
    return () => {
      detachMediaTrackListeners();
      if (localStream && localStream.getTracks) {
        localStream.getTracks().forEach((t) => { try { t.stop(); } catch (_e) { /* ignore */ } });
      }
      turnOffCamera();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handler = () => turnOffCamera();
    window.addEventListener("popstate",     handler);
    window.addEventListener("beforeunload", handler);
    return () => {
      window.removeEventListener("popstate",     handler);
      window.removeEventListener("beforeunload", handler);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Core exam state ────────────────────────────────────────────────────────
  const [currentSectionIndex,  setCurrentSectionIndex]  = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // V2: section-scoped answer state — reset to [] on section advance
  const [answerState, setAnswersState] = useState([]);
  const allSubmittedAnswersRef = useRef([]); // cross-section accumulation (ref, no re-renders)

  const [statusWiseQuestions,     setStatusWiseQuestions]     = useState([]);
  const [markLoading,             setMarkLoading]             = useState(false);
  const [prevLoading,             setPrevLoading]             = useState(false);
  const [nextLoading,             setNextLoading]             = useState(false);
  const [saveNextLoading,         setSaveNextLoading]         = useState(false);
  const [showQuestions,           setShowQuestions]           = useState(false);
  const [showReportError,         setShowReportError]         = useState(false);
  const [codeQuestionFalseLoading, setCodeQuestionFalseLaoding] = useState(false);
  const [time,                    setTime]                    = useState((sections?.[0]?.duration || 0) * 60);
  const [traversingIndexLoading,  setTraversingIndexLoading]  = useState(false);
  const [sectionTimings,          setSectionTimings]          = useState(sections.map(() => ({ start_time: null, end_time: null })));
  const [examStartTime,           setExamStartTime]           = useState(null);

  // Stale-closure refs
  const answerStateRef         = useRef(answerState);
  const sectionTimingsRef      = useRef(sectionTimings);
  const currentSectionIndexRef = useRef(currentSectionIndex);

  useEffect(() => { answerStateRef.current        = answerState;        }, [answerState]);
  useEffect(() => { sectionTimingsRef.current     = sectionTimings;     }, [sectionTimings]);
  useEffect(() => {
    currentSectionIndexRef.current               = currentSectionIndex;
    currentSectionIndexForViolation.current      = currentSectionIndex;
  }, [currentSectionIndex]);

  useEffect(() => { if (!examStartTime) setExamStartTime(new Date().toISOString()); }, [examStartTime]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [currentQuestionIndex]);

  useEffect(() => {
    if (sections.length > 0 && currentSectionIndex < sections.length) {
      setSectionTimings((prev) => {
        const updated = [...prev];
        if (!updated[currentSectionIndex]?.start_time)
          updated[currentSectionIndex].start_time = new Date().toISOString();
        return updated;
      });
      sectionStartTimeRef.current = Date.now();
      setTime(sections[currentSectionIndex]?.duration * 60);
    }
  }, [currentSectionIndex, sections]);

  // ── Ref to the currently rendered question component ──────────────────────
  // All three question components expose getTrackingSnapshot() via
  // useImperativeHandle + forwardRef. This ref always points to whichever is
  // currently mounted.
  const currentQuestionRef = useRef(null);

  // ── Single tracking log/API point ─────────────────────────────────────────
  const handleTrackingEvent = useCallback((event) => {
    const enriched = { ...event, timestamp: event.timestamp ?? makeTimestamp() };
    console.log("[TrackingEvent]", enriched);
    // TODO: replace console.log with API call when backend is ready
    // await trackingApi.record(enriched);
  }, []);

  // Pull snapshot from current question and fire — called before every navigation
  const fireNavigationTracking = useCallback(() => {
    if (!currentQuestionRef.current || typeof currentQuestionRef.current.getTrackingSnapshot !== "function") return;
    const snapshot = currentQuestionRef.current.getTrackingSnapshot();
    handleTrackingEvent({ ...snapshot, timestamp: makeTimestamp() });
  }, [handleTrackingEvent]);

  // ── Section stats ──────────────────────────────────────────────────────────
  function getSectionStats(sectionIdx) {
    const section        = sections[sectionIdx];
    const totalQuestions = section?.questions?.length || 0;
    const sectionAnswers = answerStateRef.current.find(
      (sec) => sec.section_name === section?.section_name
    )?.answers || [];
    const attemptedQuestions = sectionAnswers.length;
    const skippedQuestions   = totalQuestions - attemptedQuestions;
    const elapsedSeconds     = Math.floor((Date.now() - sectionStartTimeRef.current) / 1000);
    const totalSeconds       = (sectionElapsedRef.current[sectionIdx] || 0) + elapsedSeconds;
    const hrs  = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const timeTakenLabel =
      hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    return { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel };
  }

  function mergeAnswersIntoAccumulated(currentSectionAnswers) {
    const acc = [...allSubmittedAnswersRef.current];
    for (const block of currentSectionAnswers) {
      const idx = acc.findIndex((s) => s.section_name === block.section_name);
      if (idx === -1) acc.push(block);
      else            acc[idx] = block;
    }
    allSubmittedAnswersRef.current = acc;
    return acc;
  }

  function advanceSection() {
    setAnswersState([]);   // V2: wipe section-scoped answers before entering next section
    setCurrentSectionIndex((prev) => prev + 1);
    setCurrentQuestionIndex(0);
  }

  async function finalizeExam() {
    try {
      await upsertExamTime({
        exam_id:    testId,
        schedule_id,
        start_time: examStartTime,
        end_time:   new Date().toISOString(),
        studentId:  JSON.parse(localStorage.getItem("userData")).user_id,
      });
    } catch (err) {
      toast.error("Failed to save exam start/end time.");
    }
    toast.success("Your answers and exam timing have been saved successfully.");
    turnOffCamera();
    if (document.fullscreenElement) {
      document.exitFullscreen()
        .then(() => navigate("/student/my-tests/?exam-completed=true"))
        .catch((err) => console.log(err));
    } else {
      navigate("/student/my-tests/?exam-completed=true");
    }
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  async function handleNavigation(direction, mode = null) {
    const latestAnswerState    = answerStateRef.current;
    const latestSectionTimings = sectionTimingsRef.current;
    const latestSectionIndex   = currentSectionIndexRef.current;
    const latestViolations     = violationsRef.current;

    let setLoader;
    if (direction === "prev")                  setLoader = setPrevLoading;
    else if (direction === "next")             setLoader = setNextLoading;
    else if (!Number.isNaN(Number(direction))) setLoader = setTraversingIndexLoading;
    else                                       setLoader = setSaveNextLoading;

    const currentIsLastQuestion  = isLastQuestion;
    const currentIsFirstQuestion = isFirstQuestion;

    try {
      if (sections[latestSectionIndex].section_type === "coding" && !mode) {
        setCodeQuestionFalseLaoding(true);
      }
      setLoader(true);

      // Fire tracking for the question being LEFT — before any state changes
      fireNavigationTracking();

      const shouldEndSectionTiming =
        direction === "section" ||
        (direction === "next" && currentIsLastQuestion) ||
        (direction === "prev" && currentIsFirstQuestion);

      let newSectionTimings = latestSectionTimings;
      if (shouldEndSectionTiming) {
        setSectionTimings((prev) => {
          const updated = [...prev];
          updated[latestSectionIndex].end_time = new Date().toISOString();
          newSectionTimings = updated;
          return updated;
        });
      }

      const mergedAnswers = mergeAnswersIntoAccumulated(latestAnswerState);
      const payload = {
        test_id:              testId,
        student_id:           userId,
        section_wise_answers: mergedAnswers,
        exam_completed:       direction === "section" && latestSectionIndex === sections.length - 1,
        start_date:           startDate,
        end_date:             endDate,
        schedule_id,
        section_timings:      newSectionTimings,
        violations:           latestViolations,
      };

      await handleTemporaryAnswerSubmit(payload);

      if (direction === "next")                  { setCurrentQuestionIndex((p) => p + 1); return; }
      if (direction === "prev")                  { setCurrentQuestionIndex((p) => p - 1); return; }
      if (!Number.isNaN(Number(direction)))      { setCurrentQuestionIndex(Number(direction)); return; }

      if (direction === "section") {
        if (!mode) {
          const isLastSection = latestSectionIndex === sections.length - 1;
          const { totalQuestions, attemptedQuestions, skippedQuestions, timeTakenLabel } =
            getSectionStats(latestSectionIndex);

          Swal.fire({
            title: isLastSection
              ? "Are you sure you want to submit the assessment?"
              : "Are you sure you want to save and move to next section?",
            html: `
              <p style="font-size:13px;color:#555;margin-bottom:14px;">You will not be able to go back to it once you submit.</p>
              <table style="width:100%;font-size:13px;border-collapse:collapse;text-align:left;">
                <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Time Taken</td>
                    <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${timeTakenLabel}</td></tr>
                <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Total Questions</td>
                    <td style="padding:6px 10px;font-weight:600;color:#203B72;border-bottom:1px solid #eee;">${totalQuestions}</td></tr>
                <tr><td style="padding:6px 10px;color:#444;border-bottom:1px solid #eee;">Attempted Questions</td>
                    <td style="padding:6px 10px;font-weight:600;color:#22863a;border-bottom:1px solid #eee;">${attemptedQuestions}</td></tr>
                <tr><td style="padding:6px 10px;color:#444;">Skipped Questions</td>
                    <td style="padding:6px 10px;font-weight:600;color:#B80003;">${skippedQuestions}</td></tr>
              </table>
            `,
            icon: undefined,
            showCancelButton: true, confirmButtonColor: "#203B72",
            cancelButtonColor: "#B80003", confirmButtonText: "Submit", cancelButtonText: "Cancel",
            customClass: { title: "swal2-custom-title" },
          }).then(async (result) => {
            if (!result.isConfirmed) return;
            if (latestSectionIndex === sections.length - 1) await finalizeExam();
            else advanceSection();
          });
        } else {
          if (latestSectionIndex === sections.length - 1) {
            await finalizeExam();
          } else {
            toast.success("Answers saved. Moving to next section.");
            advanceSection();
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
  }

  // ── Answer setter ──────────────────────────────────────────────────────────
  function handleSetAnswer({ question_id, question_name = null, answer_given, language = null, timeSpent = null, parent_id = null, order = 0 }) {
    if (question_id === undefined || question_name === undefined || answer_given === undefined) return;

    const sectionName = sections[currentSectionIndex].section_name;
    const sectionType = sections[currentSectionIndex].section_type;
    const uuid        = sections[currentSectionIndex].uuid;

    setAnswersState((prev) => {
      const updated   = [...prev];
      const secIdx    = updated.findIndex((sec) => sec.section_name === sectionName);
      const newAnswer = { question_id, question_name, answer_given, language, parent_id, order };

      if (secIdx === -1) {
        updated.push({ section_name: sectionName, section_type: sectionType, uuid, answers: [newAnswer] });
      } else {
        const ansIdx = updated[secIdx].answers.findIndex((a) => a.question_id === question_id);
        if (ansIdx === -1) updated[secIdx].answers.push(newAnswer);
        else               updated[secIdx].answers[ansIdx] = newAnswer;
      }
      return updated;
    });
  }

  // ── Visited tracking for status grid ──────────────────────────────────────
  useEffect(() => {
    const qId = sections[currentSectionIndex]?.questions[currentQuestionIndex]?.question_id;
    // (no-op setState pattern removed — questionsVisited state was unused in render)
  }, [currentQuestionIndex, currentSectionIndex, sections]);

  // ── Status grid ───────────────────────────────────────────────────────────
  useEffect(() => {
    const updatedStatus = sections.map((section, sectionIndex) => ({
      uuid: section.uuid,
      sectionIndex,
      questions: section.questions?.map((q, i) => {
        const questionId = section.section_type !== "non-coding" ? q.id : q.question_id;
        const isCurrent  = sectionIndex === currentSectionIndex && i === currentQuestionIndex;
        let visited  = isCurrent;
        let attempted = false;

        if (section.section_type === "coding") {
          if (isCurrent) attempted = true;
        } else {
          const sectionAnswers = answerState.find(
            (sec) => sec.section_name === section.section_name
          )?.answers;
          if (sectionAnswers?.some((a) => a.question_id === questionId)) attempted = true;
        }
        return { question_id: questionId, visited, attempted, marked: false };
      }),
    }));

    setStatusWiseQuestions((prev) =>
      updatedStatus.map((sectionStatus, sIdx) => ({
        ...sectionStatus,
        questions: sectionStatus.questions.map((qStatus, qIdx) => {
          const prevQ = prev?.[sIdx]?.questions?.[qIdx];
          return {
            ...qStatus,
            marked:  prevQ?.marked  ?? false,
            visited: qStatus.visited || (prevQ?.visited ?? false),
          };
        }),
      }))
    );
  }, [answerState, currentQuestionIndex, currentSectionIndex, sections]);

  // ── Derived values ────────────────────────────────────────────────────────
  const isLastQuestion  = currentQuestionIndex >= sections[currentSectionIndex]?.questions?.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  function toggleMarkedStatus(questionId) {
    setMarkLoading(true);
    setStatusWiseQuestions((prev) => {
      const updated = prev.map((section) => ({
        ...section,
        questions: section.questions.map((q) =>
          q.question_id === questionId ? { ...q, marked: !q.marked } : q
        ),
      }));
      setMarkLoading(false);
      return updated;
    });
  }

  const currentSection     = sections[currentSectionIndex];
  const currentSectionType = currentSection?.section_type;
  const currentQuestion    = currentSection?.questions?.[currentQuestionIndex] ?? null;

  const currentQuestionId = currentSectionType !== "psycometric"
    ? currentQuestion?.question_id
    : currentQuestion?.id;

  const currentMarkedStatus = statusWiseQuestions?.[currentSectionIndex]?.questions
    ?.find((q) => q.question_id === currentQuestionId)?.marked || false;

  const anyButtonLoading = markLoading || prevLoading || nextLoading || saveNextLoading;
  const handleAutoSubmit = () => handleNavigation("section", "auto");

  // Props shared by all three question components (ref NOT included here —
  // React does not forward ref through spreads; it is passed directly on each JSX element)
  const commonQuestionProps = {
    sectionName:        currentSection?.section_name,
    sectionType:        currentSection?.section_type,
    sectionAnswerState: answerState,
    answerState,
    onTrackingEvent:    handleTrackingEvent,
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="w-screen h-screen flex overflow-hidden">

      {activeViolation && (
        <ViolationOverlay
          violation={activeViolation}
          violationCount={penalizingCount}
          onDismiss={handleDismissViolation}
        />
      )}

      <ModalComponent isOpen={showReportError} onClose={() => setShowReportError(false)} title="Report an Error">
        <ReportModal serial={currentQuestionIndex + 1} questionId={currentQuestion?.question_id} onClose={() => setShowReportError(false)} />
      </ModalComponent>

      <QuestionsModal
        isOpen={showQuestions} handleClose={() => setShowQuestions(false)}
        questions={currentSection?.questions || []} sectionType={currentSection?.section_type}
      />

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div className="w-[78vw] h-screen flex flex-col overflow-hidden">

        {/* Section tabs */}
        <div className="w-full flex gap-8 bg-[#EAEAEA] h-[65px] py-3 px-12 shrink-0">
          {sections.map((section, index) => (
            <div key={index} className={`${index === currentSectionIndex ? "bg-zinc-300 text-black" : "bg-zinc-100"} text-lg p-2 font-semibold rounded-md`}>
              {section.section_name}
            </div>
          ))}
        </div>

        {/* Question area — ref passed DIRECTLY, not via spread */}
        <div className="flex-1 overflow-y-auto p-7">
          {currentSection?.section_type === "coding" ? (
            codeQuestionFalseLoading ? (
              <div className="flex justify-center items-center h-full">
                <ClipLoader size={50} color="#203B72" />
              </div>
            ) : (
              <CodingQuestionV2
                {...commonQuestionProps}
                ref={currentQuestionRef}
                section={currentSection?.section_name}
                questionDetails={currentQuestion}
                setAnswer={handleSetAnswer}
                index={currentQuestionIndex + 1}
                addViolation={addViolation}
              />
            )
          ) : currentSection?.section_type === "psycometric" ? (
            <PsycometricQuestionV2
              {...commonQuestionProps}
              ref={currentQuestionRef}
              questionDetails={currentQuestion}
              setAnswer={handleSetAnswer}
              index={currentQuestionIndex + 1}
            />
          ) : (
            <NonCodingQuestionV2
              {...commonQuestionProps}
              ref={currentQuestionRef}
              questionDetails={currentQuestion}
              parentQuestionText={currentQuestion?.parent_question_text}
              setAnswer={handleSetAnswer}
              index={currentQuestionIndex}
            />
          )}
        </div>

        {/* Bottom nav bar (non-coding) */}
        {currentSection.section_type !== "coding" && (
          <div className="w-full flex justify-between items-center bg-[#EAEAEA] h-[120px] px-[30px] py-7 shrink-0">
            <button
              style={{ width: 200 }}
              className={`rounded-3xl h-[40px] py-2 px-4 cursor-pointer transition-all duration-300 ${currentMarkedStatus ? "bg-yellow-500 hover:bg-yellow-600 text-black" : "bg-[#B80003] hover:bg-red-900 text-white"}`}
              onClick={() => toggleMarkedStatus(currentQuestionId)}
              disabled={anyButtonLoading}
            >
              {markLoading ? <ClipLoader size={20} color={currentMarkedStatus ? "#000" : "#fff"} /> : currentMarkedStatus ? "Unmark Review" : "Mark for Review"}
            </button>

            <div className="flex gap-2">
              <button
                style={{ width: 120 }}
                className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
                disabled={isFirstQuestion || anyButtonLoading}
                onClick={() => handleNavigation("prev")}
              >
                {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
              </button>
              <button
                style={{ width: 120 }}
                className={`h-[40px] py-2 px-6 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
                disabled={isLastQuestion || anyButtonLoading}
                onClick={() => handleNavigation("next")}
              >
                {nextLoading ? <ClipLoader size={20} color="#fff" /> : "Next"}
              </button>
            </div>

            <button
              style={{ width: 150 }}
              className="bg-[#203B72] rounded-3xl text-white h-[40px] py-2 px-4 cursor-pointer hover:bg-blue-950 transition-all duration-300"
              onClick={() => handleNavigation("section")}
              disabled={anyButtonLoading}
            >
              {saveNextLoading ? <ClipLoader size={20} color="#fff" /> : currentSectionIndex < sections.length - 1 ? "Save & Next" : "Submit Test"}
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
          <Timer time={parseInt(time)} onFinish={handleAutoSubmit} currentSectionIndex={currentSectionIndex} />
        </div>

        <div className="w-full flex px-4 justify-between items-center my-10">
          <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowReportError(true)}>
            <BiSolidError className="text-[#203B72]" />
            <span className="text-[#203B72] font-semibold text-sm">Report an error</span>
          </div>
          <div className="flex justify-between items-center cursor-pointer gap-1 text-md" onClick={() => setShowQuestions(true)}>
            <BsQuestionSquare className="text-[#203B72]" />
            <span className="text-[#203B72] font-semibold text-sm">Question Paper</span>
          </div>
        </div>

        {/* Coding sidebar nav */}
        {currentSection.section_type === "coding" && (
          <div className="w-full flex flex-col items-center gap-4 px-4 py-3 border-b border-[#AFAFAF]">
            <p className="text-[#203B72] font-semibold text-sm self-start">
              Question {currentQuestionIndex + 1} / {currentSection?.questions?.length}
            </p>
            <div className="flex gap-2 w-full">
              <button
                className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-l-3xl rounded-r-none ${isFirstQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
                disabled={isFirstQuestion || anyButtonLoading}
                onClick={() => handleNavigation("prev")}
              >
                {prevLoading ? <ClipLoader size={20} color="#fff" /> : "Previous"}
              </button>
              <button
                className={`flex-1 h-[40px] py-2 px-4 transition-all duration-300 rounded-r-3xl rounded-l-none ${isLastQuestion ? "bg-[#A0DFF2] text-white cursor-not-allowed" : "bg-[#10A4DE] text-white cursor-pointer hover:bg-sky-700"}`}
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
              {saveNextLoading ? <ClipLoader size={20} color="#fff" /> : currentSectionIndex < sections.length - 1 ? "Save & Next" : "Submit Test"}
            </button>
          </div>
        )}

        {/* Non-coding question index grid */}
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
  );
}