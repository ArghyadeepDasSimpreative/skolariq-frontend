import { useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

const staticOptions = [
  { id: 1, label: "Very Inaccurate" },
  { id: 2, label: "Moderately Inaccurate" },
  { id: 3, label: "Neutral" },
  { id: 4, label: "Moderately Accurate" },
  { id: 5, label: "Very Accurate" },
];

/**
 * PsycometricQuestionV2
 *
 * Tracking contract (v3 rules):
 * ─────────────────────────────────────────────────────────────────────────────
 * • No self-fired tracking events.
 * • Exposes getTrackingSnapshot() via forwardRef so the parent can pull a
 *   snapshot right before navigating away.
 *
 * Snapshot shape:
 *   { question_id, section_name, section_type, answer, type: "answered"|"unanswered" }
 *
 * answer is the numeric option id (1–5), or null if unanswered.
 * ─────────────────────────────────────────────────────────────────────────────
 */
const PsycometricQuestionV2 = forwardRef(function PsycometricQuestionV2(
  {
    questionDetails,
    setAnswer,
    answerState,          // legacy fallback
    sectionAnswerState,   // current-section-only (preferred)
    sectionName,
    sectionType,
    index,
  },
  ref
) {
  const { id, question_text } = questionDetails;

  // ── Resolve saved answer ───────────────────────────────────────────────────
  const resolveSavedAnswer = () => {
    const source = sectionAnswerState ?? answerState;
    if (!Array.isArray(source)) return [];
    for (const section of source) {
      const found = section.answers?.find((ans) => ans.question_id === id);
      if (found) {
        return Array.isArray(found.answer_given)
          ? found.answer_given
          : [found.answer_given];
      }
    }
    return [];
  };

  const [selectedAnswer, setSelectedAnswer] = useState(resolveSavedAnswer);
  const selectedAnswerRef = useRef(selectedAnswer);
  useEffect(() => { selectedAnswerRef.current = selectedAnswer; }, [selectedAnswer]);

  useEffect(() => {
    scrollToTop();
    const saved = resolveSavedAnswer();
    setSelectedAnswer(saved);
    selectedAnswerRef.current = saved;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ── Snapshot exposed to parent ─────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    getTrackingSnapshot: () => {
      const current = selectedAnswerRef.current;
      const answered = current.length > 0;
      return {
        question_id:  id,
        section_name: sectionName ?? null,
        section_type: sectionType ?? "psycometric",
        answer:       answered ? current[0] : null,   // numeric option id or null
        type:         answered ? "answered" : "unanswered",
      };
    },
  }), [id, sectionName, sectionType]);

  // ── Answer handler ─────────────────────────────────────────────────────────
  const handleOptionChange = (optionId) => {
    const answerArray = [optionId];
    setSelectedAnswer(answerArray);
    setAnswer({
      question_id: id,
      question_name: question_text,
      answer_given: answerArray,
      language: null,
    });
  };

  return (
    <div className="bg-white px-6">
      <h2
        className="text-2xl font-semibold py-4 mb-10"
        style={{ borderBottom: "0.5px solid lightgrey" }}
      >
        Question {index}
      </h2>
      <p
        className="text-lg font-regular my-4"
        dangerouslySetInnerHTML={{ __html: question_text }}
      />

      <div className="flex flex-col gap-2">
        {staticOptions.map((option) => {
          const checked = selectedAnswer.includes(option.id);
          return (
            <label
              key={option.id}
              className={`flex items-center space-x-2 cursor-pointer rounded border px-3 py-2 ${
                checked
                  ? "bg-green-50 border-green-300"
                  : "bg-gray-50 border-gray-300 hover:bg-gray-100"
              }`}
            >
              <input
                type="radio"
                name={`psy-${id}`}
                value={option.id}
                checked={checked}
                onChange={() => handleOptionChange(option.id)}
                className="accent-green-600"
              />
              <div className="flex justify-start gap-2 items-center">
                {option.id}. <HtmlRenderer html={option.label} />
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
});

export default PsycometricQuestionV2;