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
 * PsycometricQuestionV4
 * Exposes getTrackingSnapshot() via ref — parent drives all API calls.
 *
 * answerState / sectionAnswerState shape:
 *   Array<{
 *     section_name: string,
 *     section_type: string,
 *     answers: Array<{ question_id, answer_given, ... }>
 *   }>
 *
 * answer_given for psychometric is stored as [numericOptionId], e.g. [4].
 */
const PsycometricQuestionV4 = forwardRef(function PsycometricQuestionV4(
    {
        questionDetails,
        setAnswer,
        answerState,
        sectionAnswerState,
        sectionName,
        sectionType,
        index,
    },
    ref
) {
    const { id, question_text } = questionDetails;

    /**
     * Search the full answerState array (multiple section objects) for an entry
     * matching this question's id. Returns the saved answer array or [].
     */
    const resolveSavedAnswer = () => {
        const source = sectionAnswerState ?? answerState;
        if (!Array.isArray(source)) return [];
        for (const section of source) {
            if (!Array.isArray(section.answers)) continue;
            const found = section.answers.find((a) => a.question_id === id);
            if (found) {
                return Array.isArray(found.answer_given)
                    ? found.answer_given
                    : found.answer_given != null
                        ? [found.answer_given]
                        : [];
            }
        }
        return [];
    };

    // Do NOT initialise from resolveSavedAnswer() inside useState() — that only
    // runs once at component creation and the answerState prop may not yet be
    // populated at that moment (even though ExamScreenV4's resumeReady gate
    // makes this safe, initialising from [] and letting the useEffect below
    // do the population is cleaner and avoids any timing subtlety).
    const [selectedAnswer, setSelectedAnswer] = useState([]);
    const selectedAnswerRef = useRef([]);
    useEffect(() => { selectedAnswerRef.current = selectedAnswer; }, [selectedAnswer]);

    // Runs on first mount and whenever the displayed question changes.
    // answerState is guaranteed to be populated before this component mounts
    // (ExamScreenV4 keeps resumeReady=false until answerState is set).
    useEffect(() => {
        scrollToTop();
        const saved = resolveSavedAnswer();
        setSelectedAnswer(saved);
        selectedAnswerRef.current = saved;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useImperativeHandle(ref, () => ({
        getTrackingSnapshot: () => {
            const current = selectedAnswerRef.current;
            const answered = current.length > 0;
            return {
                question_id: id,
                section_name: sectionName ?? null,
                section_type: sectionType ?? "psycometric",
                answer: answered ? current[0] : null,
                type: answered ? "answered" : "unanswered",
            };
        },
    }), [id, sectionName, sectionType]);

    const handleOptionChange = (optionId) => {
        const answerArray = [optionId];
        setSelectedAnswer(answerArray);
        setAnswer({ question_id: id, question_name: question_text, answer_given: answerArray, language: null });
    };

    return (
        <div className="bg-white px-6">
            <h2 className="text-2xl font-semibold py-4 mb-10" style={{ borderBottom: "0.5px solid lightgrey" }}>
                Question {index}
            </h2>
            <p className="text-lg font-regular my-4" dangerouslySetInnerHTML={{ __html: question_text }} />
            <div className="flex flex-col gap-2">
                {staticOptions.map((option) => {
                    const checked = selectedAnswer.includes(option.id);
                    return (
                        <label
                            key={option.id}
                            className={`flex items-center space-x-2 cursor-pointer rounded border px-3 py-2 ${checked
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

export default PsycometricQuestionV4;