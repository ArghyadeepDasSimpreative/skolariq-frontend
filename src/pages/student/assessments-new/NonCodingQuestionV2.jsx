import { useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

const optionLabels = ["A", "B", "C", "D", "E", "F", "G"];

/**
 * NonCodingQuestionV2
 *
 * Tracking contract (v3 rules):
 * ─────────────────────────────────────────────────────────────────────────────
 * • No self-fired tracking events — no "visited", no on-answer-change fire.
 * • Exposes getTrackingSnapshot() via forwardRef / useImperativeHandle so the
 *   parent (ExamScreenV2) can pull a snapshot RIGHT BEFORE it navigates.
 *   The parent is the single place that calls console.log and fires the API.
 *
 * Snapshot shape:
 *   { question_id, section_name, section_type, answer, type: "answered"|"unanswered" }
 *
 * answer is the raw answer_given array (strings / fill text), or null if the
 * question has not been touched.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const NonCodingQuestionV2 = forwardRef(function NonCodingQuestionV2(
  {
    questionDetails = {},
    parentQuestionText,
    setAnswer,
    answerState,          // legacy full-cumulative (fallback)
    sectionAnswerState,   // current-section-only (preferred)
    sectionName,
    sectionType,
    index,
    // onTrackingEvent removed from here — parent drives all tracking
  },
  ref
) {
  const {
    question_id = null,
    question_text = "",
    type = "",
    answers = [],
    parent_id = 0,
    order,
  } = questionDetails;

  useEffect(() => { scrollToTop(); }, [questionDetails?.question_id]);

  // ── Parse options ──────────────────────────────────────────────────────────
  const parsedOptions =
    Array.isArray(answers) && answers.length > 0
      ? (() => {
          try {
            const rawOptions = JSON.parse(answers[0].answer_text) || [];
            return rawOptions.map((o) =>
              typeof o === "string" ? o.replace(/[\n\r]+/g, " ").replace(/\s+/g, " ").trim() : o
            );
          } catch { return []; }
        })()
      : [];

  // ── Resolve saved answer ───────────────────────────────────────────────────
  const resolveSavedAnswer = () => {
    const source = sectionAnswerState ?? answerState;
    if (!Array.isArray(source)) return [];
    for (const section of source) {
      const found = section.answers?.find((ans) => ans.question_id === question_id);
      if (found) return found.answer_given || [];
    }
    return [];
  };

  const [selectedAnswer, setSelectedAnswer] = useState([]);

  // Keep a ref so getTrackingSnapshot() always reads the latest without stale closures
  const selectedAnswerRef = useRef([]);
  useEffect(() => { selectedAnswerRef.current = selectedAnswer; }, [selectedAnswer]);

  useEffect(() => {
    const saved = resolveSavedAnswer();
    const initial = saved.length > 0 ? saved : type === "fill" ? [""] : [];
    setSelectedAnswer(initial);
    selectedAnswerRef.current = initial;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question_id, type]);

  // ── Snapshot exposed to parent via ref ────────────────────────────────────
  useImperativeHandle(ref, () => ({
    getTrackingSnapshot: () => {
      const current = selectedAnswerRef.current;
      const hasAnswer =
        current.length > 0 && !(current.length === 1 && current[0] === "");
      return {
        question_id,
        section_name: sectionName ?? null,
        section_type: sectionType ?? "non-coding",
        answer:       hasAnswer ? current : null,
        type:         hasAnswer ? "answered" : "unanswered",
      };
    },
  }), [question_id, sectionName, sectionType]);

  // ── Answer handlers ────────────────────────────────────────────────────────
  const handleMCQChange = (optionIndex) => {
    const answer = [parsedOptions[optionIndex]];
    setSelectedAnswer(answer);
    setAnswer({ question_id, answer_given: answer, parent_id, order });
  };

  const handleMultipleChange = (optionIndex) => {
    const option = parsedOptions[optionIndex];
    const updated = selectedAnswer.includes(option)
      ? selectedAnswer.filter((a) => a !== option)
      : [...selectedAnswer, option];
    setSelectedAnswer(updated);
    setAnswer({ question_id, answer_given: updated, parent_id, order });
  };

  const handleFillChange = (e) => {
    const val = e.target.value;
    setSelectedAnswer([val]);
    setAnswer({ question_id, answer_given: [val], parent_id, order });
  };

  const isSingleSelect  = type === "MCQ" || type === "static";
  const isMultiSelect   = type === "multiple_correct";
  const isOptionSelected = (option) => selectedAnswer.includes(option);

  return (
    <div className="bg-white px-6 py-4 border-b border-gray-200">
      <h2 className="text-2xl font-semibold py-4 mb-6 border-b border-gray-200">
        Question {index + 1}
      </h2>

      {parentQuestionText && (
        <div className="mb-6 py-4 px-6 rounded-lg bg-gray-50 border border-gray-200">
          <HtmlRenderer html={parentQuestionText} />
        </div>
      )}

      <div
        className="mb-8 select-none"
        onCopy={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
      >
        <HtmlRenderer html={question_text} />
      </div>

      {isSingleSelect && parsedOptions.length > 0 && (
        <div className="space-y-3">
          {parsedOptions.map((option, idx) => {
            const selected = isOptionSelected(option);
            return (
              <label
                key={`${question_id}-option-${idx}`}
                className={`flex items-center space-x-3 p-4 rounded-xl cursor-pointer border-2 ${
                  selected
                    ? "bg-green-50 border-green-400 shadow-md"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name={`mcq-${question_id}`}
                  checked={selected}
                  onChange={() => handleMCQChange(idx)}
                  className="h-5 w-5"
                />
                <div className="flex items-center flex-1">
                  <span className="font-bold text-xl mr-3">{optionLabels[idx]}.</span>
                  <div className="flex-1 break-words"><HtmlRenderer html={option} /></div>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {isMultiSelect && parsedOptions.length > 0 && (
        <div className="space-y-3">
          {parsedOptions.map((option, idx) => {
            const selected = isOptionSelected(option);
            return (
              <label
                key={`${question_id}-option-${idx}`}
                className={`flex items-center space-x-3 p-4 rounded-xl cursor-pointer border-2 ${
                  selected
                    ? "bg-green-50 border-green-400 shadow-md"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => handleMultipleChange(idx)}
                  className="h-5 w-5"
                />
                <div className="flex items-center flex-1">
                  <span className="font-bold text-xl mr-3">{optionLabels[idx]}.</span>
                  <div className="flex-1 break-words"><HtmlRenderer html={option} /></div>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {type === "fill" && (
        <div className="mt-6">
          <textarea
            rows={4}
            value={selectedAnswer[0] || ""}
            onChange={handleFillChange}
            placeholder="Type your answer here..."
            className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none resize-vertical"
          />
        </div>
      )}
    </div>
  );
});

export default NonCodingQuestionV2;