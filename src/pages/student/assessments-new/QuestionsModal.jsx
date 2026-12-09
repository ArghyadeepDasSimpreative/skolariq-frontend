import React from "react";
import { createPortal } from "react-dom";
import { IoCloseSharp } from "react-icons/io5";
import parse from "html-react-parser";
import HtmlRenderer from "../../../components/HtmlRenderer";

export default function QuestionsModal({ questions, isOpen, handleClose, sectionType }) {
  if (!isOpen) return null;

  const renderCodingTable = () => (
    <table className="w-full border-collapse text-left text-sm">
      <thead className="bg-gray-800 text-white">
        <tr>
          <th className="p-3 border border-gray-700">#</th>
          <th className="p-3 border border-gray-700">Question</th>
          <th className="p-3 border border-gray-700">Language</th>
          <th className="p-3 border border-gray-700">Difficulty</th>
          <th className="p-3 border border-gray-700">Marks</th>
        </tr>
      </thead>
      <tbody>
        {questions.map((q, index) => (
          <tr key={q.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
            <td className="p-3 border border-gray-300">{index + 1}</td>
            <td className="p-3 border border-gray-300">
              <HtmlRenderer html={q.question_text} />
            </td>
            <td className="p-3 border border-gray-300">{q.language}</td>
            <td className="p-3 border border-gray-300 capitalize">{q.difficulty}</td>
            <td className="p-3 border border-gray-300">{q.marks}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderNonCodingTable = () => (
    <table className="w-full border-collapse text-left text-sm">
      <thead className="bg-gray-800 text-white">
        <tr>
          <th className="p-3 border border-gray-700">#</th>
          <th className="p-3 border border-gray-700">Parent Question</th>
          <th className="p-3 border border-gray-700">Question</th>
          <th className="p-3 border border-gray-700">Difficulty</th>
          <th className="p-3 border border-gray-700">Marks</th>
          <th className="p-3 border border-gray-700">Options</th>
        </tr>
      </thead>
      <tbody className="max-h-[60vh] overflow-y-auto">
        {questions.map((q, index) => {
          const parentText = q.parent_question_text || null;
          const isGrouped = !!parentText;
          const displayType = isGrouped
            ? `Grouped (${q.type})`
            : q.type;

          const answers = JSON.parse(q.answers?.[0]?.answer_text || "[]");

          return (
            <tr key={q.question_id} className={index % 2 === 0 ? "bg-white" : "bg-gray-100"}>
              <td className="p-3 border border-gray-300">{index + 1}</td>
              <td className="p-3 border border-gray-300">
                {parentText ? (
                  <HtmlRenderer html={parentText} />
                ) : (
                  <span className="text-slate-500">N/A</span>
                )}
              </td>
              <td className="p-3 border border-gray-300">
                <HtmlRenderer html={q.question_text} />
              </td>
              <td className="p-3 border border-gray-300 capitalize">{q.difficulty}</td>
              <td className="p-3 border border-gray-300">{q.marks}</td>
              <td className="p-3 border border-gray-300">
                <ul className="list-disc pl-5 space-y-1">
                  {answers.map((ans, i) => (
                    <li key={i}>
                      <HtmlRenderer html={ans} />
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  return createPortal(
    <div className="fixed inset-0 z-50 bg-slate-300 bg-opacity-50 flex justify-center items-center p-4">
      <div className="relative w-full max-w-6xl max-h-[90vh] flex flex-col bg-white rounded-xl shadow-2xl overflow-hidden">
        
        {/* Fixed Header with Close Button */}
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10 flex justify-between items-center">
          <h2 className="text-2xl font-semibold text-gray-800">
            {sectionType === "coding" ? "Coding Questions" : "Questions"}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 text-xl text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 flex items-center justify-center w-10 h-10"
            title="Close modal"
          >
            <IoCloseSharp />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="overflow-x-auto">
            {sectionType === "coding" ? renderCodingTable() : renderNonCodingTable()}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
