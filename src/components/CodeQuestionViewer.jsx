import React, { useState } from 'react';

const CodeQuestionViewer = ({ questions = [], onConfirm }) => {
  const [selectedId, setSelectedId] = useState(null);

  const parseTestCases = (question) => {
    return Object.keys(question)
      .filter((key) => key.startsWith('test_case') && question[key])
      .map((key) => {
        try {
          // console.log()
          return JSON.parse(question[key]);
        } catch (e) {
          return { input: '', expected_output: '', explanation: 'Invalid JSON' };
        }
      });
  };

  return (
    <div className="space-y-6 max-h-[60vw] overflow-y-scroll">
      {questions.map((q) => {
        const isSelected = q.id === selectedId;
        const testCases = parseTestCases(q);

        return (
          <div
            key={q.id}
            className={`p-6 rounded-2xl shadow-md transition-all cursor-pointer border-2 ${isSelected
                ? 'bg-green-50 border-green-500'
                : 'bg-white border-slate-200 hover:border-black'
              }`}
            onClick={() => setSelectedId(q.id)}
          >
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-bold text-black">{q.question}</h2>
              <span className="text-sm font-semibold text-white bg-blue-600 px-3 py-1 rounded-full">
                {q.language}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">


              {testCases.map((test, i) => (
                <div
                  key={i}
                  className="border border-slate-300 rounded-xl p-3 bg-slate-100 text-sm text-black space-y-1"
                >
                  <div>
                    <span className="font-medium">Input:</span> {test.input}
                  </div>
                  <div>
                    <span className="font-medium">Expected:</span> {test.expected_output}
                  </div>
                  <div className="text-orange-500 text-xs">
                    Explanation: {test.explanation}
                  </div>
                </div>
              ))}
            </div>

            {isSelected && (
              <div className="text-right mt-6">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onConfirm && onConfirm(q);
                  }}
                  className="bg-green-600 text-white px-5 py-2 rounded-lg shadow hover:bg-green-700 transition"
                >
                  Save
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CodeQuestionViewer;
