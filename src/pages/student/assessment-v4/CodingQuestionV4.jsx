import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import CodeEditor from "../../../components/CodeEditor";
import { submitCodingPracticeSession } from "../../../api/practice/practiceApi";
import ClipLoader from "react-spinners/ClipLoader";
import { FiPlay, FiRefreshCw } from "react-icons/fi";
import Swal from "sweetalert2";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

/**
 * CodingQuestionV4
 *
 * Key changes vs V1:
 * • Code editor changes are ONLY stored in local ref — setAnswer (which updates
 *   the section cumulative answer state) is NOT called on every keystroke.
 *   setAnswer is called only when the parent pulls a snapshot via
 *   getTrackingSnapshot() — the parent calls flushAnswer() before navigation.
 * • Cumulative time tracking: time spent on the same question across multiple
 *   visits is summed up and returned in the snapshot.
 * • Exposes getTrackingSnapshot() + flushAnswer() via ref.
 * • Fires onTrackingEvent for run_code and run_testcases — parent handles API.
 *
 * Resume fix:
 * • getExistingAnswerEntry now searches ALL section objects in answerState
 *   (matching by question_id only) instead of first filtering by section_name.
 *   This matches the pattern used in NonCodingQuestionV4 and PsycometricQuestionV4
 *   and correctly finds pre-populated answers when resuming an exam.
 */
const CodingQuestionV4 = forwardRef(function CodingQuestionV4(
    {
        questionDetails,
        answerState,
        sectionAnswerState,
        setAnswer,
        section,
        sectionName,
        sectionType,
        onTrackingEvent,
        addViolation,
    },
    ref
) {
    const [runResponse, setRunResponse] = useState(null);
    const [outputLoading, setOutputLoading] = useState(false);
    const [codeRunLoading, setCodeRunLoading] = useState(false);
    const [testCaseLoading, setTestCaseLoading] = useState(false);
    const [activeLanguage, setActiveLanguage] = useState("");
    const [codePerLanguage, setCodePerLanguage] = useState({});
    const [customInput, setCustomInput] = useState("");

    const question_id = questionDetails?.id;

    // ── Refs ──────────────────────────────────────────────────────────────────
    const activeLanguageRef = useRef("");
    const codePerLanguageRef = useRef({});
    const answerStateRef = useRef(answerState);
    const sectionAnswerStateRef = useRef(sectionAnswerState);
    const onTrackingEventRef = useRef(onTrackingEvent);

    // Cumulative time: persists across visits to the same question_id.
    // Map: question_id -> total milliseconds spent so far (before current visit).
    const cumulativeTimeRef = useRef({});
    // When did the current visit start?
    const visitStartRef = useRef(Date.now());

    useEffect(() => { activeLanguageRef.current = activeLanguage; }, [activeLanguage]);
    useEffect(() => { codePerLanguageRef.current = codePerLanguage; }, [codePerLanguage]);
    useEffect(() => { answerStateRef.current = answerState; }, [answerState]);
    useEffect(() => { sectionAnswerStateRef.current = sectionAnswerState; }, [sectionAnswerState]);
    useEffect(() => { onTrackingEventRef.current = onTrackingEvent; }, [onTrackingEvent]);

    // ── Resolve stored answer entry ────────────────────────────────────────────
    // Search ALL section objects for an answer matching this question_id.
    // We do NOT filter by section_name first — this is the same pattern used in
    // NonCodingQuestionV4/PsycometricQuestionV4 and correctly handles the resume
    // case where answerState is pre-populated from studentAnswers.
    const getExistingAnswerEntry = () => {
        const source = sectionAnswerStateRef.current ?? answerStateRef.current;
        if (!Array.isArray(source)) return null;
        for (const sec of source) {
            if (!Array.isArray(sec.answers)) continue;
            const found = sec.answers.find((q) => q.question_id === question_id);
            if (found) return found;
        }
        return null;
    };

    const getCurrentCode = () => {
        const existing = getExistingAnswerEntry();
        if (existing?.answer_given != null) return existing.answer_given;
        const lang = activeLanguageRef.current;
        return codePerLanguageRef.current[lang] ?? "";
    };

    // ── Helpers ───────────────────────────────────────────────────────────────
    const getTemplate = (lang) => {
        try {
            const parsed = JSON.parse(questionDetails?.code_template || "[]");
            return parsed.find((t) => t.language?.toLowerCase() === lang)?.template ?? "";
        } catch { return ""; }
    };

    const getCumulativeMs = () => {
        const prior = cumulativeTimeRef.current[question_id] ?? 0;
        const thisVisit = Date.now() - visitStartRef.current;
        return prior + thisVisit;
    };

    // ── Snapshot + flush exposed to parent ────────────────────────────────────
    useImperativeHandle(ref, () => ({
        /**
         * getTrackingSnapshot — returns snapshot WITHOUT calling setAnswer.
         * Parent uses this for the answer-event payload.
         */
        getTrackingSnapshot: () => {
            const lang = activeLanguageRef.current;
            const code = codePerLanguageRef.current[lang] ?? getCurrentCode();
            const template = getTemplate(lang);
            const answered = code.trim() !== "" && code !== template;
            const totalMs = getCumulativeMs();
            return {
                question_id,
                section_name: sectionName ?? section ?? null,
                section_type: sectionType ?? "coding",
                language: lang,
                answer: answered ? code : null,
                type: answered ? "answered" : "unanswered",
                time_spent_ms: totalMs,
            };
        },

        /**
         * flushAnswer — persist current editor state into the cumulative answer
         * state (so the parent's pre-populate logic can use it) AND lock in time.
         * Called by ExamScreenV4 right before navigating away.
         */
        flushAnswer: () => {
            const lang = activeLanguageRef.current;
            const code = codePerLanguageRef.current[lang] ?? getCurrentCode();
            // Commit time for this visit
            cumulativeTimeRef.current[question_id] = getCumulativeMs();
            visitStartRef.current = Date.now(); // reset for next visit
            setAnswer({
                question_id,
                question_name: questionDetails.question_text,
                answer_given: code,
                language: lang,
            });
        },
    }), [question_id, sectionName, section, sectionType, questionDetails?.code_template]); // eslint-disable-line

    // ── Question initialisation ───────────────────────────────────────────────
    useEffect(() => {
        if (!questionDetails?.language || !question_id) return;

        const langs = questionDetails.language.split(",").map((l) => l.trim().toLowerCase());
        const parsedTemplates = JSON.parse(questionDetails.code_template || "[]");
        const langMap = {};
        parsedTemplates.forEach((t) => { if (t.language) langMap[t.language.toLowerCase()] = t.template; });

        let initialLang = langs[0];
        let initialCode = langMap[initialLang] ?? "";

        // Check for a previously saved answer (works for both fresh and resumed exams
        // because getExistingAnswerEntry searches the full answerState array).
        const existing = getExistingAnswerEntry();
        if (existing) {
            const storedLang = (existing.language || initialLang).toLowerCase();
            initialLang = storedLang;
            initialCode = existing.answer_given ?? langMap[storedLang] ?? "";
        }

        setActiveLanguage(initialLang);
        setCodePerLanguage({ ...langMap, [initialLang]: initialCode });
        activeLanguageRef.current = initialLang;
        codePerLanguageRef.current = { ...langMap, [initialLang]: initialCode };

        // Start timing this visit
        visitStartRef.current = Date.now();

        scrollToTop();
        setRunResponse(null);
        setOutputLoading(false);
        setCustomInput("");

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [question_id]);

    // ── Code/language change — ONLY updates local ref + local state ───────────
    // setAnswer (cumulative state) is NOT called here.
    const handleCodeChange = ({ answer, language }) => {
        setCodePerLanguage((prev) => {
            const next = { ...prev, [language]: answer };
            codePerLanguageRef.current = next;
            return next;
        });
        setActiveLanguage(language);
        activeLanguageRef.current = language;
    };

    // ── Fire run/testcase event through parent ────────────────────────────────
    const fireRunEvent = (runType) => {
        const lang = activeLanguageRef.current;
        const code = codePerLanguageRef.current[lang] ?? getCurrentCode();
        if (typeof onTrackingEventRef.current === "function") {
            onTrackingEventRef.current({
                question_id,
                section_name: sectionName ?? section ?? null,
                section_type: sectionType ?? "coding",
                language: lang,
                answer: code,
                type: runType,
            });
        }
    };

    // ── Run code ──────────────────────────────────────────────────────────────
    const handleRunCode = async () => {
        const lang = activeLanguageRef.current;
        const code = codePerLanguageRef.current[lang] ?? getCurrentCode();
        if (!code) return;
        fireRunEvent("run_code");
        try {
            setCodeRunLoading(true);
            setOutputLoading(true);
            setRunResponse(null);
            const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;
            const response = await submitCodingPracticeSession({
                user_id: student_id,
                language: lang,
                sourceCode: code,
                type: "self-test",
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
        const lang = activeLanguageRef.current;
        const code = codePerLanguageRef.current[lang] ?? getCurrentCode();
        fireRunEvent("run_testcases");
        try {
            setTestCaseLoading(true);
            setOutputLoading(true);
            setRunResponse(null);
            const response = await submitCodingPracticeSession({
                question_id,
                language: lang,
                sourceCode: code,
                type: "testcases",
                user_id: JSON.parse(localStorage.getItem("userData")).user_id,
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
            text: "This will reset your code to the base template for the current language.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, reset",
            cancelButtonText: "Cancel",
        }).then((result) => {
            if (!result.isConfirmed) return;
            const template = getTemplate(activeLanguage);
            setCodePerLanguage((prev) => {
                const next = { ...prev, [activeLanguage]: template };
                codePerLanguageRef.current = next;
                return next;
            });
            setRunResponse(null);
            setOutputLoading(false);
            setCustomInput("");
            Swal.fire({ title: "Template Reset!", text: "Your code has been restored.", icon: "success", timer: 1200, showConfirmButton: false });
        });
    };

    const isAnyLoading = codeRunLoading || testCaseLoading;
    const isRunDisabled = customInput.trim().length === 0 || isAnyLoading;
    const isTestDisabled = isAnyLoading;

    const currentCode = codePerLanguage[activeLanguage] ?? getCurrentCode();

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

            {/* Right: Editor + IO panel */}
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
                            value={currentCode}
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
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isRunDisabled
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
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isTestDisabled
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
                        <div className={`px-4 py-2.5 border-b bg-gray-900 transition-colors ${runResponse?.type === "error" ? "border-red-900/60" : "border-gray-700"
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
                                    <pre className={`font-mono text-sm whitespace-pre-wrap break-words ${runResponse.type === "success" ? "text-green-400" : "text-red-400"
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

export default CodingQuestionV4;