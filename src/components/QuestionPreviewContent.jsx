import React, { useEffect, useState } from "react";
import { getQuestionDetails } from "../api/question/questionApi";
import HtmlRenderer from "./HtmlRenderer";
import {
  FaUniversity,
  FaCheckCircle,
  FaRegCircle,
  FaClipboardCheck,
} from "react-icons/fa";
import { MdOutlineSubdirectoryArrowRight } from "react-icons/md";
import Spinner from "./Spinner";

const typeLabels = {
  MCQ: "MCQ (Single correct)",
  mcq: "MCQ (Single correct)",
  multiple_correct: "MCQ (Multiple correct)",
  fill: "Subjective",
  grouped: "Grouped Question",
};

const QuestionPreviewContent = ({ questionId, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchQuestion = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await getQuestionDetails(questionId);

        if (!mounted) return;

        if (res?.success && res.data) {
          setQuestion(res.data);
        } else {
          setQuestion(null);
          setError("Failed to load question details.");
        }
      } catch (err) {
        if (!mounted) return;

        setQuestion(null);
        setError(
          err?.message ||
          "Failed to load question details."
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    if (questionId) {
      fetchQuestion();
    } else {
      setLoading(false);
      setQuestion(null);
      setError("Question ID is required.");
    }

    return () => {
      mounted = false;
    };
  }, [questionId]);

  const normalizeType = (type) => {
    const normalized = String(type || "")
      .trim()
      .toLowerCase();

    if (normalized === "mcq") return "MCQ";
    if (normalized === "multiple_correct") {
      return "multiple_correct";
    }
    if (normalized === "fill") return "fill";
    if (normalized === "grouped") return "grouped";

    return String(type || "").trim();
  };

  const isFillType = (type) =>
    normalizeType(type) === "fill";

  const normalizeHtmlString = (value) =>
    String(value || "")
      .replace(/\s+/g, " ")
      .trim();

  const getEvaluationParameters = (questionData) => {
    if (!questionData) return [];

    const rawParameters =
      questionData.subjective_evaluation_parameters ||
      questionData.question_evaluation_parameters ||
      questionData.evaluation_parameters ||
      [];

    if (!Array.isArray(rawParameters)) {
      return [];
    }

    return rawParameters
      .map((parameter, index) => {
        const name =
          parameter?.name ||
          parameter?.evaluation_parameter_name ||
          parameter?.evaluation_parameter?.name ||
          parameter?.parameter_name ||
          "";

        const rawWeightage =
          parameter?.weightage ??
          parameter?.percentage ??
          parameter?.parameter_weightage ??
          null;

        const numericWeightage =
          rawWeightage === null ||
            rawWeightage === undefined ||
            rawWeightage === ""
            ? null
            : Number(rawWeightage);

        return {
          id:
            parameter?.id ||
            parameter?.evaluation_parameter_id ||
            `evaluation-parameter-${index}`,
          evaluation_parameter_id:
            parameter?.evaluation_parameter_id ||
            parameter?.evaluation_parameter?.id ||
            null,
          name: String(name || "").trim(),
          weightage: Number.isFinite(numericWeightage)
            ? numericWeightage
            : rawWeightage,
        };
      })
      .filter(
        (parameter) =>
          parameter.name ||
          parameter.weightage !== null
      );
  };

  const renderEvaluationParameters = (
    questionData,
    isChild = false
  ) => {
    const parameters =
      getEvaluationParameters(questionData);

    if (!parameters.length) {
      return (
        <div
          className={`mt-4 rounded-lg border border-dashed p-3 ${isChild
            ? "border-orange-200 bg-white"
            : "border-amber-200 bg-amber-50"
            }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
            <FaClipboardCheck />
            Evaluation Parameters
          </div>

          <p className="mt-2 text-sm italic text-gray-400">
            No evaluation parameters found.
          </p>
        </div>
      );
    }

    const totalWeightage = parameters.reduce(
      (total, parameter) => {
        const weightage = Number(parameter.weightage);
        return Number.isFinite(weightage)
          ? total + weightage
          : total;
      },
      0
    );

    return (
      <div
        className={`mt-4 overflow-hidden rounded-lg border ${isChild
          ? "border-orange-200 bg-white"
          : "border-amber-200 bg-amber-50"
          }`}
      >
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 ${isChild
            ? "border-orange-200 bg-orange-100/60"
            : "border-amber-200 bg-amber-100/60"
            }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <FaClipboardCheck />
            Evaluation Parameters
          </div>

          <span className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-gray-700 shadow-sm">
            Total: {Number(totalWeightage.toFixed(2))}%
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {parameters.map((parameter, index) => (
            <div
              key={
                parameter.id ||
                parameter.evaluation_parameter_id ||
                index
              }
              className="flex items-center justify-between gap-4 px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-gray-600 shadow-sm">
                  {index + 1}
                </span>

                <span className="break-words text-sm font-medium text-gray-800">
                  {parameter.name || "Unnamed parameter"}
                </span>
              </div>

              <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {parameter.weightage ?? 0}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderOptions = (questionData) => {
    const answer =
      Array.isArray(questionData.answers) &&
        questionData.answers.length > 0
        ? questionData.answers[0]
        : null;

    if (!answer) return null;

    const options = Array.isArray(answer.answer_text)
      ? answer.answer_text
      : [];

    const correctArray = Array.isArray(answer.iscorrect)
      ? answer.iscorrect
      : [];

    if (!options.length) return null;

    const normalizedType = normalizeType(
      questionData.type
    );

    const isMultiple =
      normalizedType === "multiple_correct";

    const normalizedCorrect = correctArray.map(
      (correctAnswer) =>
        normalizeHtmlString(correctAnswer)
    );

    return (
      <div className="mt-3">
        <div className="mb-1 text-xs font-semibold text-gray-500">
          Options
        </div>

        <ul className="space-y-2">
          {options.map((optionHtml, index) => {
            const normalizedOption =
              normalizeHtmlString(optionHtml);

            const isCorrect =
              normalizedCorrect.includes(
                normalizedOption
              );

            return (
              <li
                key={index}
                className={`flex items-start gap-2 rounded-md px-2 py-1 ${isCorrect
                  ? "bg-green-50"
                  : "bg-gray-50"
                  }`}
              >
                <span
                  className={`mt-1 ${isCorrect
                    ? "text-green-600"
                    : "text-gray-400"
                    }`}
                >
                  {isMultiple ? (
                    isCorrect ? (
                      <FaCheckCircle size={14} />
                    ) : (
                      <FaRegCircle size={14} />
                    )
                  ) : isCorrect ? (
                    <FaCheckCircle size={14} />
                  ) : (
                    <FaRegCircle size={14} />
                  )}
                </span>

                <div className="flex-1 text-sm text-gray-800">
                  <HtmlRenderer html={optionHtml} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const renderMarksBlock = (
    questionData,
    isChild = false
  ) => {
    const questionMarks = questionData.marks;
    const questionWeightage =
      questionData.weightage;
    const negativeMarks =
      questionData.negative_marks;

    const hasMarks =
      questionMarks !== null &&
      questionMarks !== undefined &&
      questionMarks !== "";

    const hasWeightage =
      questionWeightage !== null &&
      questionWeightage !== undefined &&
      questionWeightage !== "";

    const hasNegativeMarks =
      negativeMarks !== null &&
      negativeMarks !== undefined &&
      negativeMarks !== "";

    if (
      !hasMarks &&
      !hasWeightage &&
      !hasNegativeMarks
    ) {
      return null;
    }

    return (
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-600">
        {hasMarks && (
          <span className="rounded-full border border-blue-100 bg-blue-50 px-2 py-1">
            {isChild ? "Sub Q" : "Question"} marks:{" "}
            <span className="font-semibold text-blue-700">
              {questionMarks}
            </span>
          </span>
        )}

        {hasWeightage && (
          <span className="rounded-full border border-purple-100 bg-purple-50 px-2 py-1">
            Weightage:{" "}
            <span className="font-semibold text-purple-700">
              {questionWeightage}
            </span>
          </span>
        )}

        {hasNegativeMarks && (
          <span className="rounded-full border border-red-100 bg-red-50 px-2 py-1">
            Negative:{" "}
            <span className="font-semibold text-red-700">
              {negativeMarks}
            </span>
          </span>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[250px] items-center justify-center p-6">
        <Spinner />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="flex flex-col gap-3 p-6">
        <h2 className="text-lg font-semibold text-red-600">
          Error
        </h2>

        <p className="text-sm text-gray-700">
          {error || "Question not found."}
        </p>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="w-fit rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900"
          >
            Close
          </button>
        )}
      </div>
    );
  }

  const {
    question_id,
    question_title,
    question_text,
    type,
    difficulty,
    marks,
    weightage,
    negative_marks,
    answers,
    child_questions = [],
    institute_details = [],
  } = question;

  const parentAnswer =
    Array.isArray(answers) && answers.length > 0
      ? answers[0]
      : null;

  const effectiveType = normalizeType(
    type && String(type).trim()
      ? type
      : parentAnswer &&
        Array.isArray(parentAnswer.answer_text) &&
        parentAnswer.answer_text.length > 0
        ? "MCQ"
        : ""
  );

  return (
    <div className="max-h-[80vh] overflow-y-auto p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold text-gray-800">
            Question Preview

            {effectiveType && (
              <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                {typeLabels[effectiveType] ||
                  effectiveType}
              </span>
            )}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            ID:{" "}
            <span className="font-semibold">
              {question_id}
            </span>
          </p>

          {difficulty && (
            <p className="mt-1 text-xs text-gray-500">
              Difficulty:{" "}
              <span className="font-semibold">
                {difficulty}
              </span>
            </p>
          )}
        </div>
      </div>

      {Array.isArray(institute_details) &&
        institute_details.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <FaUniversity />

            <span className="font-semibold">
              Institutes:
            </span>

            <span>
              {institute_details
                .map((institute) => institute.name)
                .filter(Boolean)
                .join(", ")}
            </span>
          </div>
        )}

      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        {question_title && (
          <div className="mb-2">
            <div className="mb-1 text-xs font-semibold text-gray-500">
              Question Title
            </div>

            <div className="text-sm text-gray-900">
              <HtmlRenderer html={question_title} />
            </div>
          </div>
        )}

        {question_text && (
          <div className="mb-3">
            <div className="mb-1 text-xs font-semibold text-gray-500">
              Question Text
            </div>

            <div className="text-sm text-gray-900">
              <HtmlRenderer html={question_text} />
            </div>
          </div>
        )}

        {effectiveType !== "grouped" &&
          renderMarksBlock(
            {
              marks,
              weightage,
              negative_marks,
            },
            false
          )}

        {effectiveType === "fill" && (
          <>
            <span
              style={{
                display: "inline-block",
                marginTop: "8px",
                padding: "4px 10px",
                borderRadius: "20px",
                backgroundColor: "#f3f4f6",
                color: "#6b7280",
                fontSize: "12px",
                fontWeight: 500,
                border: "1px solid #d1d5db",
              }}
            >
              Word Limit: {question?.word_limit ?? "N/A"}
            </span>
            {renderEvaluationParameters(question)}


          </>
        )}

        {effectiveType !== "fill" &&
          parentAnswer?.answer_explanation_text && (
            <div className="mt-3 border-t border-dashed border-gray-200 pt-3">
              <div className="mb-1 text-xs font-semibold text-gray-500">
                Explanation
              </div>

              <div className="text-sm text-gray-800">
                <HtmlRenderer
                  html={
                    parentAnswer.answer_explanation_text
                  }
                />
              </div>
            </div>
          )}

        {effectiveType !== "grouped" &&
          effectiveType !== "fill" &&
          parentAnswer &&
          Array.isArray(parentAnswer.answer_text) &&
          parentAnswer.answer_text.length > 0 &&
          renderOptions({
            ...question,
            type: effectiveType,
          })}
      </div>

      {effectiveType === "grouped" &&
        Array.isArray(child_questions) &&
        child_questions.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
              Sub-questions
            </h3>

            <div className="space-y-3">
              {child_questions.map(
                (child, index) => {
                  const childAnswer =
                    Array.isArray(child.answers) &&
                      child.answers.length > 0
                      ? child.answers[0]
                      : null;

                  const childType =
                    normalizeType(child.type);

                  return (
                    <div
                      key={
                        child.question_id ||
                        index
                      }
                      className="rounded-md border border-orange-200 bg-orange-50 p-3 shadow-sm"
                    >
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <MdOutlineSubdirectoryArrowRight className="text-orange-500" />

                          <span className="text-xs font-semibold text-orange-800">
                            Sub question{" "}
                            {index + 1}
                          </span>

                          {childType && (
                            <span className="rounded-full border border-orange-200 bg-white px-1.5 py-0.5 text-[10px] text-orange-700">
                              {typeLabels[
                                childType
                              ] || childType}
                            </span>
                          )}
                        </div>
                      </div>

                      {child.question_title && (
                        <div className="mt-2">
                          <div className="mb-1 text-xs font-semibold text-gray-500">
                            Question Title
                          </div>

                          <div className="text-sm text-gray-900">
                            <HtmlRenderer
                              html={
                                child.question_title
                              }
                            />
                          </div>
                        </div>
                      )}

                      {child.question_text && (
                        <div className="mt-2 text-sm text-gray-900">
                          <HtmlRenderer
                            html={
                              child.question_text
                            }
                          />
                        </div>
                      )}

                      {renderMarksBlock(
                        child,
                        true
                      )}

                      {childType === "fill" &&
                        renderEvaluationParameters(
                          child,
                          true
                        )}

                      {(childType === "MCQ" ||
                        childType ===
                        "multiple_correct") &&
                        renderOptions(child)}

                      {childType !== "fill" &&
                        childAnswer?.answer_explanation_text && (
                          <div className="mt-3 border-t border-dashed border-orange-200 pt-2">
                            <div className="mb-1 text-xs font-semibold text-gray-600">
                              Explanation
                            </div>

                            <div className="text-sm text-gray-800">
                              <HtmlRenderer
                                html={
                                  childAnswer.answer_explanation_text
                                }
                              />
                            </div>
                          </div>
                        )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        )}
    </div>
  );
};

export default QuestionPreviewContent;