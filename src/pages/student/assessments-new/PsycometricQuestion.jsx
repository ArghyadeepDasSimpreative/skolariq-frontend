import { useState, useEffect } from "react";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

const staticOptions = [
  { id: 1, label: "Very Inaccurate" },
  { id: 2, label: "Moderately Inaccurate" },
  { id: 3, label: "Neutral" },
  { id: 4, label: "Moderately Accurate" },
  { id: 5, label: "Very Accurate" },
];

export default function PsycometricQuestion({
  questionDetails,
  setAnswer,
  answerState,
  index,
}) {

  const { id, question_text } = questionDetails;

  const savedAnswer = (() => {
    if (!Array.isArray(answerState)) return [];
    for (const section of answerState) {
      const found = section.answers?.find((ans) => ans.question_id === id);
      if (found) {
        return Array.isArray(found.answer_given)
          ? found.answer_given
          : [found.answer_given];
      }
    }
    return [];
  })();

  const [selectedAnswer, setSelectedAnswer] = useState(savedAnswer);

  useEffect(() => {
    scrollToTop();
    setSelectedAnswer(savedAnswer);
  }, [id]);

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
}
