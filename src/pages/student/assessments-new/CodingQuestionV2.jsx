import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import CodeEditor from "../../../components/CodeEditor";
import { submitCodingPracticeSession } from "../../../api/practice/practiceApi";
import ClipLoader from "react-spinners/ClipLoader";
import { FiPlay, FiRefreshCw } from "react-icons/fi";
import Swal from "sweetalert2";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

/**
 * CodingQuestionV2
 *
 * Tracking contract (v3 rules):
 * ─────────────────────────────────────────────────────────────────────────────
 * • No self-fired visit/leave events.
 * • Exposes getTrackingSnapshot() via forwardRef so the parent can pull the
 *   current state right before navigating away.
 * • Additionally fires onTrackingEvent (via parent) when the user clicks
 *   "Run Code" or "Run Test Cases" — these are the only self-initiated fires.
 *   Parent is still the single log/API call point.
 *
 * Snapshot shape:
 *   { question_id, section_name, section_type, language, answer, type }
 *   answer = current code string | null if untouched blank template
 *   type   = "answered" | "unanswered"
 *
 * Run-triggered event type = "run_code" | "run_testcases"
 * ─────────────────────────────────────────────────────────────────────────────
 */
const CodingQuestionV2 = forwardRef(function CodingQuestionV2(
  {
    questionDetails,
    answerState,          // legacy full-cumulative (fallback)
    sectionAnswerState,   // current-section-only (preferred)
    setAnswer,
    section,              // legacy section-name prop
    sectionName,          // alias
    sectionType,
    onTrackingEvent,      // parent's handler — only used for run events from here
    addViolation,
  },
  ref
) {
  const [runResponse,     setRunResponse]     = useState(null);
  const [outputLoading,   setOutputLoading]   = useState(false);
  const [codeRunLoading,  setCodeRunLoading]  = useState(false);
  const [testCaseLoading, setTestCaseLoading] = useState(false);
  const [activeLanguage,  setActiveLanguage]  = useState("");
  const [codePerLanguage, setCodePerLanguage] = useState({});
  const [customInput,     setCustomInput]     = useState("");

  const question_id = questionDetails?.id;

  // ── Refs so closures always read latest values ────────────────────────────
  const activeLanguageRef     = useRef("");
  const codePerLanguageRef    = useRef({});
  const answerStateRef        = useRef(answerState);
  const sectionAnswerStateRef = useRef(sectionAnswerState);
  const onTrackingEventRef    = useRef(onTrackingEvent);

  useEffect(() => { activeLanguageRef.current     = activeLanguage;     }, [activeLanguage]);
  useEffect(() => { codePerLanguageRef.current    = codePerLanguage;    }, [codePerLanguage]);
  useEffect(() => { answerStateRef.current        = answerState;        }, [answerState]);
  useEffect(() => { sectionAnswerStateRef.current = sectionAnswerState; }, [sectionAnswerState]);
  useEffect(() => { onTrackingEventRef.current    = onTrackingEvent;    }, [onTrackingEvent]);

  // ── Resolve stored answer entry ────────────────────────────────────────────
  const getExistingAnswerEntry = () => {
    const secName = sectionName ?? section;
    const source  = sectionAnswerStateRef.current ?? answerStateRef.current;
    const sec     = source?.find((s) => s.section_name === secName);
    return sec?.answers?.find((q) => q.question_id === question_id);
  };

  const getCurrentCode = () => {
    const existing = getExistingAnswerEntry();
    if (existing?.answer_given != null) return existing.answer_given;
    const lang = activeLanguageRef.current;
    return codePerLanguageRef.current[lang] ?? "";
  };

  // ── Snapshot exposed to parent ─────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    getTrackingSnapshot: () => {
      const code     = getCurrentCode();
      const template = (() => {
        try {
          const parsed = JSON.parse(questionDetails?.code_template || "[]");
          const t = parsed.find(
            (t) => t.language?.toLowerCase() === activeLanguageRef.current
          );
          return t?.template ?? "";
        } catch { return ""; }
      })();
      // "unanswered" if code is blank or still identical to the pristine template
      const answered = code.trim() !== "" && code !== template;
      return {
        question_id,
        section_name: sectionName ?? section ?? null,
        section_type: sectionType ?? "coding",
        language:     activeLanguageRef.current,
        answer:       answered ? code : null,
        type:         answered ? "answered" : "unanswered",
      };
    },
  }), [question_id, sectionName, section, sectionType, questionDetails?.code_template]);

  // ── Timestamp helper ──────────────────────────────────────────────────────
  const makeTimestamp = () =>
    new Date().toLocaleString("en-IN", {
      year: "numeric", month: "short", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false,
    });

  // ── Fire run event through parent handler (parent logs + calls API) ────────
  const fireRunEvent = (runType) => {
    const event = {
      question_id,
      section_name: sectionName ?? section ?? null,
      section_type: sectionType ?? "coding",
      language:     activeLanguageRef.current,
      answer:       getCurrentCode(),
      type:         runType,     // "run_code" | "run_testcases"
      timestamp:    makeTimestamp(),
    };
    if (typeof onTrackingEventRef.current === "function") {
      onTrackingEventRef.current(event);
    }
  };

  // ── Question initialisation ───────────────────────────────────────────────
  useEffect(() => {
    if (!questionDetails?.language || !question_id) return;

    const langs = questionDetails.language.split(",").map((l) => l.trim().toLowerCase());
    const parsedTemplates = JSON.parse(questionDetails.code_template || "[]");
    const langMap = {};
    parsedTemplates.forEach((t) => {
      if (t.language) langMap[t.language.toLowerCase()] = t.template;
    });

    let initialLang = langs[0];
    let initialCode = langMap[initialLang] ?? "";

    const existing = getExistingAnswerEntry();
    if (existing) {
      const storedLang = (existing.language || initialLang).toLowerCase();
      initialLang = storedLang;
      initialCode = existing.answer_given ?? langMap[storedLang] ?? "";
    }

    setActiveLanguage(initialLang);
    setCodePerLanguage({ ...langMap, [initialLang]: initialCode });
    scrollToTop();
    setRunResponse(null);
    setOutputLoading(false);
    setCustomInput("");

    // Seed the cumulative answer JSON (same as V1 — for pre-population)
    setAnswer({
      question_id,
      question_name: questionDetails.question_text,
      answer_given:  initialCode,
      language:      initialLang,
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionDetails?.id]);

  // ── Code / language change — updates cumulative answer JSON (same as V1) ──
  const handleCodeChange = ({ answer, language }) => {
    setCodePerLanguage((prev) => ({ ...prev, [language]: answer }));
    setActiveLanguage(language);
    setAnswer({
      question_id,
      question_name: questionDetails.question_text,
      answer_given:  answer,
      language,
    });
  };

  // ── Run code ──────────────────────────────────────────────────────────────
  const handleRunCode = async () => {
    const code = getCurrentCode();
    if (!code) return;
    // Fire tracking event for "run_code"
    fireRunEvent("run_code");
    try {
      setCodeRunLoading(true);
      setOutputLoading(true);
      setRunResponse(null);
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;
      const response = await submitCodingPracticeSession({
        user_id:    student_id,
        language:   activeLanguage,
        sourceCode: code,
        type:       "self-test",
        singleTestCase: { input: customInput, expected_output: "" },
      });
      if (response.success) {
        const result = response.data;
        setRunResponse(
          result?.error
            ? { type: "error", message: result.error }
            : { type: "success", message: result?.actualOutput ?? result?.compiled_output ?? "No output" }
        );
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setRunResponse({ type: "error", message: `❌ Error executing code: ${err.message}` });
    } finally {
      setCodeRunLoading(false);
      setOutputLoading(false);
    }
  };

  // ── Run test cases ────────────────────────────────────────────────────────
  const runInitialTestCases = async () => {
    // Fire tracking event for "run_testcases"
    fireRunEvent("run_testcases");
    try {
      setTestCaseLoading(true);
      setOutputLoading(true);
      setRunResponse(null);
      const response = await submitCodingPracticeSession({
        question_id,
        language:   activeLanguage,
        sourceCode: getCurrentCode(),
        type:       "testcases",
        user_id:    JSON.parse(localStorage.getItem("userData")).user_id,
      });
      if (response.success) {
        setRunResponse({ type: "testcases", result: response.data.summary });
      } else {
        throw new Error(response.message || "Failed to run test cases");
      }
    } catch (err) {
      setRunResponse({ type: "error", message: `❌ Test case run failed. ${err.message}` });
    } finally {
      setTestCaseLoading(false);
      setOutputLoading(false);
    }
  };

  // ── Restore template ──────────────────────────────────────────────────────
  const handleRestoreTemplate = () => {
    Swal.fire({
      title: "Reset code?",
      text:  "This will reset your code to the base template for the current language.",
      icon:  "warning",
      showCancelButton: true, confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6", confirmButtonText: "Yes, reset", cancelButtonText: "Cancel",
    }).then((result) => {
      if (!result.isConfirmed) return;
      const parsedTemplates = JSON.parse(questionDetails.code_template || "[]");
      const template =
        parsedTemplates.find((t) => t.language.toLowerCase() === activeLanguage)?.template || "";
      setCodePerLanguage((prev) => ({ ...prev, [activeLanguage]: template }));
      setAnswer({
        question_id,
        question_name: questionDetails.question_text,
        answer_given:  template,
        language:      activeLanguage,
      });
      setRunResponse(null);
      setOutputLoading(false);
      setCustomInput("");
      Swal.fire({ title: "Template Reset!", text: "Your code has been restored.", icon: "success", timer: 1200, showConfirmButton: false });
    });
  };

  const isAnyLoading   = codeRunLoading || testCaseLoading;
  const isRunDisabled  = customInput.trim().length === 0 || isAnyLoading;
  const isTestDisabled = isAnyLoading;

  return (
    <div className="w-full h-full flex gap-4 overflow-hidden">

      {/* Left: Question Panel */}
      <div className="w-1/4 min-w-0 bg-gray-800 border border-gray-700 rounded-xl flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-700 shrink-0">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Question</h2>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3 text-gray-300 text-sm leading-relaxed">
          <HtmlRenderer html={questionDetails?.question_text} />
        </div>
      </div>

      {/* Right: Scrollable panel */}
      <div className="w-3/4 min-w-0 overflow-y-auto">
        <div className="flex flex-col gap-4 pb-4">

          {/* Editor */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-700 bg-gray-800">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Code Editor</span>
              <div className="relative group">
                <button
                  onClick={handleRestoreTemplate}
                  className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                >
                  <FiRefreshCw size={12} /> Reset
                </button>
                <div className="absolute top-full right-0 mt-2 z-20 hidden group-hover:block bg-gray-950 border border-gray-700 text-gray-300 text-xs px-3 py-2 rounded-lg w-56 shadow-2xl pointer-events-none">
                  Resets code to the base template.{" "}
                  <span className="text-red-400 font-semibold">All changes will be lost.</span>
                </div>
              </div>
            </div>
            <CodeEditor
              value={getCurrentCode()}
              onChange={handleCodeChange}
              selectedLanguages={questionDetails.language.split(",").map((l) => l.trim().toLowerCase())}
              activeLanguage={activeLanguage}
              height="350px"
              questionId={question_id}
              languageTemplates={questionDetails.code_template}
              theme="dark"
            />
          </div>

          {/* Custom Input */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-700 bg-gray-800">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                Custom Input (std input, one per line)
              </span>
            </div>
            <div className="px-4 py-3">
              <textarea
                placeholder="Enter stdin input here..."
                rows={4}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all duration-200"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={handleRunCode}
              disabled={isRunDisabled}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isRunDisabled
                  ? "bg-blue-900/30 text-blue-400/40 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
              }`}
            >
              {codeRunLoading
                ? <><ClipLoader size={13} color="#93c5fd" /> Running...</>
                : <><FiPlay size={13} /> Run Code</>}
            </button>
            <button
              onClick={runInitialTestCases}
              disabled={isTestDisabled}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isTestDisabled
                  ? "bg-green-900/30 text-green-400/40 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-500 text-white cursor-pointer"
              }`}
            >
              {testCaseLoading
                ? <><ClipLoader size={13} color="#86efac" /> Running Tests...</>
                : <><FiPlay size={13} /> Run Test Cases</>}
            </button>
          </div>

          {/* Output */}
          <div className="bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
            <div className={`px-4 py-2.5 border-b bg-gray-900 transition-colors ${
              runResponse?.type === "error" ? "border-red-900/60" : "border-gray-700"
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Output</span>
                {runResponse?.type === "error" && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30">
                    Error
                  </span>
                )}
              </div>
            </div>
            <div className="px-4 py-3 min-h-[100px]">
              {outputLoading ? (
                <span className="text-amber-300 animate-pulse text-sm font-mono">...please wait</span>
              ) : runResponse ? (
                runResponse.type === "testcases" ? (
                  <div className="text-sm text-green-400">{runResponse.result}</div>
                ) : (
                  <pre className={`font-mono text-sm whitespace-pre-wrap break-words ${
                    runResponse.type === "success" ? "text-green-400" : "text-red-400"
                  }`}>
                    {runResponse.message}
                  </pre>
                )
              ) : (
                <span className="text-gray-600 italic text-xs">
                  Run your code or test cases to see output here.
                </span>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
});

export default CodingQuestionV2;