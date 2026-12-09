// import { useState, useEffect, useRef } from 'react';
// import HtmlRenderer from '../../../components/HtmlRenderer';
// import { scrollToTop } from '../../../utils/scroll';

// const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

// export default function NonCodingQuestion({
//   questionDetails = {},
//   parentQuestionText,
//   setAnswer,
//   answerState,
//   index,
// }) {
//   const containerRef = useRef(null);

//   const {
//     question_id = null,
//     question_text = '',
//     type = '',
//     answers = [],
//     parent_id = 0,
//     order,
//   } = questionDetails;

//   // Keep scroll behavior (unchanged)
//   useEffect(() => {
//     scrollToTop();
//   }, [questionDetails?.question_id]);

//   const parsedOptions =
//     Array.isArray(answers) && answers.length > 0
//       ? (() => {
//           try {
//             const rawOptions = JSON.parse(answers[0].answer_text) || [];
//             return rawOptions.map((option) =>
//               typeof option === 'string'
//                 ? option.replace(/[\n\r]+/g, ' ').replace(/\s+/g, ' ').trim()
//                 : option
//             );
//           } catch {
//             return [];
//           }
//         })()
//       : [];

//   const savedAnswer = (() => {
//     if (!Array.isArray(answerState)) return [];
//     for (const section of answerState) {
//       const found = section.answers?.find((ans) => ans.question_id === question_id);
//       if (found) return found.answer_given || [];
//     }
//     return [];
//   })();

//   const [selectedAnswer, setSelectedAnswer] = useState([]);

//   useEffect(() => {
//     const initialAnswer =
//       savedAnswer.length > 0 ? savedAnswer : type === 'fill' ? [''] : [];
//     setSelectedAnswer(initialAnswer);
//   }, [question_id, type]); // eslint-disable-line react-hooks/exhaustive-deps

//   const handleMCQChange = (optionIndex) => {
//     const answer = [parsedOptions[optionIndex]];
//     setSelectedAnswer(answer);
//     setAnswer({ question_id, answer_given: answer, parent_id, order });
//   };

//   const handleMultipleChange = (optionIndex) => {
//     const option = parsedOptions[optionIndex];
//     const updated = selectedAnswer.includes(option)
//       ? selectedAnswer.filter((ans) => ans !== option)
//       : [...selectedAnswer, option];

//     setSelectedAnswer(updated);
//     setAnswer({ question_id, answer_given: updated, parent_id, order });
//   };

//   const handleFillChange = (e) => {
//     const val = e.target.value;
//     setSelectedAnswer([val]);
//     setAnswer({ question_id, answer_given: [val], parent_id, order });
//   };

//   const isSingleSelect = type === 'MCQ' || type === 'static';
//   const isMultiSelect = type === 'multiple_correct';
//   const isOptionSelected = (option) => selectedAnswer.includes(option);

//   return (
//     <div
//       ref={containerRef}
//       className="bg-white px-6 py-4 border-b border-gray-200"
//     >
//       <h2 className="text-2xl font-semibold py-4 mb-6 border-b border-gray-200">
//         Question {index + 1}
//       </h2>

//       {parentQuestionText && (
//         <div className="mb-6 py-4 px-6 rounded-lg bg-gray-50 border border-gray-200">
//           <HtmlRenderer html={parentQuestionText} />
//         </div>
//       )}

//       {/* Question text: optionally block copy/right-click only here */}
//       <div
//         className="mb-8 select-none"
//         onCopy={(e) => e.preventDefault()}
//         onContextMenu={(e) => e.preventDefault()}
//       >
//         <HtmlRenderer html={question_text} />
//       </div>

//       {isSingleSelect && parsedOptions.length > 0 && (
//         <div className="space-y-3">
//           {parsedOptions.map((option, idx) => {
//             const selected = isOptionSelected(option);
//             return (
//               <label
//                 key={`${question_id}-option-${idx}`}
//                 className={`flex items-center space-x-3 p-4 rounded-xl cursor-pointer border-2 ${
//                   selected
//                     ? 'bg-green-50 border-green-400 shadow-md'
//                     : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
//                 }`}
//               >
//                 <input
//                   type="radio"
//                   name={`mcq-${question_id}`}
//                   checked={selected}
//                   onChange={() => handleMCQChange(idx)}
//                   className="h-5 w-5"
//                 />
//                 <div className="flex items-center flex-1">
//                   <span className="font-bold text-xl mr-3">
//                     {optionLabels[idx]}.
//                   </span>
//                   <div className="flex-1 break-words">
//                     <HtmlRenderer html={option} />
//                   </div>
//                 </div>
//               </label>
//             );
//           })}
//         </div>
//       )}

//       {isMultiSelect && parsedOptions.length > 0 && (
//         <div className="space-y-3">
//           {parsedOptions.map((option, idx) => {
//             const selected = isOptionSelected(option);
//             return (
//               <label
//                 key={`${question_id}-option-${idx}`}
//                 className={`flex items-center space-x-3 p-4 rounded-xl cursor-pointer border-2 ${
//                   selected
//                     ? 'bg-green-50 border-green-400 shadow-md'
//                     : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
//                 }`}
//               >
//                 <input
//                   type="checkbox"
//                   checked={selected}
//                   onChange={() => handleMultipleChange(idx)}
//                   className="h-5 w-5"
//                 />
//                 <div className="flex items-center flex-1">
//                   <span className="font-bold text-xl mr-3">
//                     {optionLabels[idx]}.
//                   </span>
//                   <div className="flex-1 break-words">
//                     <HtmlRenderer html={option} />
//                   </div>
//                 </div>
//               </label>
//             );
//           })}
//         </div>
//       )}

//       {type === 'fill' && (
//         <div className="mt-6">
//           <textarea
//             rows={4}
//             value={selectedAnswer[0] || ''}
//             onChange={handleFillChange}
//             placeholder="Type your answer here..."
//             className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none resize-vertical"
//           />
//         </div>
//       )}
//     </div>
//   );
// }

import { useState, useEffect, useRef, useMemo } from 'react';
import HtmlRenderer from '../../../components/HtmlRenderer';
import { scrollToTop } from '../../../utils/scroll';

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export default function NonCodingQuestion({
  questionDetails = {},
  parentQuestionText,
  setAnswer,
  answerState,
  index,
}) {
  const containerRef = useRef(null);

  const {
    question_id = null,
    question_text = '',
    type = '',
    answers = [],
    parent_id = 0,
    order,
  } = questionDetails;

  useEffect(() => {
    scrollToTop();
  }, [question_id]);

  const parsedOptions = useMemo(() => {
    if (!Array.isArray(answers) || answers.length === 0) return [];

    try {
      const rawOptions = JSON.parse(answers[0]?.answer_text) || [];

      return rawOptions.map((option) =>
        typeof option === 'string'
          ? option.replace(/[\n\r]+/g, ' ').replace(/\s+/g, ' ').trim()
          : option
      );
    } catch {
      return [];
    }
  }, [answers]);

  const savedAnswer = useMemo(() => {
    if (!Array.isArray(answerState)) return [];

    for (const section of answerState) {
      const found = section.answers?.find(
        (ans) => ans.question_id === question_id
      );

      if (found) return found.answer_given || [];
    }

    return [];
  }, [answerState, question_id]);

  const [selectedAnswer, setSelectedAnswer] = useState([]);

  useEffect(() => {
    const initialAnswer =
      savedAnswer.length > 0 ? savedAnswer : type === 'fill' ? [''] : [];

    setSelectedAnswer(initialAnswer);
  }, [question_id, type, savedAnswer]);

  const handleMCQChange = (optionIndex) => {
    const answer = [parsedOptions[optionIndex]];

    setSelectedAnswer(answer);

    setAnswer({
      question_id,
      answer_given: answer,
      parent_id,
      order,
    });
  };

  const handleMultipleChange = (optionIndex) => {
    const option = parsedOptions[optionIndex];

    const updated = selectedAnswer.includes(option)
      ? selectedAnswer.filter((ans) => ans !== option)
      : [...selectedAnswer, option];

    setSelectedAnswer(updated);

    setAnswer({
      question_id,
      answer_given: updated,
      parent_id,
      order,
    });
  };

  const handleFillChange = (e) => {
    const val = e.target.value;

    setSelectedAnswer([val]);

    setAnswer({
      question_id,
      answer_given: [val],
      parent_id,
      order,
    });
  };

  const isSingleSelect = type === 'MCQ' || type === 'static';
  const isMultiSelect = type === 'multiple_correct';

  const isOptionSelected = (option) => selectedAnswer.includes(option);

  return (
    <div
      ref={containerRef}
      className="bg-white px-6 py-4 border-b border-gray-200"
    >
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
                    ? 'bg-green-50 border-green-400 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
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
                  <span className="font-bold text-xl mr-3">
                    {optionLabels[idx]}.
                  </span>

                  <div className="flex-1 break-words">
                    <HtmlRenderer html={option} />
                  </div>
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
                    ? 'bg-green-50 border-green-400 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => handleMultipleChange(idx)}
                  className="h-5 w-5"
                />

                <div className="flex items-center flex-1">
                  <span className="font-bold text-xl mr-3">
                    {optionLabels[idx]}.
                  </span>

                  <div className="flex-1 break-words">
                    <HtmlRenderer html={option} />
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {type === 'fill' && (
        <div className="mt-6">
          <textarea
            rows={4}
            value={selectedAnswer[0] || ''}
            onChange={handleFillChange}
            placeholder="Type your answer here..."
            className="w-full border border-gray-300 rounded-lg p-4 focus:outline-none resize-vertical"
          />
        </div>
      )}
    </div>
  );
}