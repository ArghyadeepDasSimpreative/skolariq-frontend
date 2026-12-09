import HtmlRenderer from "../../../../components/HtmlRenderer";
import { capitalizeFirstLetter } from "../../../../utils/string";

export default function PracticeQuestionDetails({ questionDetails }) {
  return (
    <div className="flex flex-col bg-gradient-to-b from-slate-900 to-black border border-gray-800 rounded-xl w-full h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest text-gray-400">
          Problem
        </div>
        {/* {questionDetails.difficulty && (
          <span className="text-[10px] px-2 py-1 rounded-full border border-amber-500/50 text-amber-300 bg-amber-500/10">
            {capitalizeFirstLetter(questionDetails.difficulty)}
          </span>
        )} */}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        <div className="text-sm text-slate-100 leading-relaxed break-words">
          <HtmlRenderer html={questionDetails.name} />
        </div>

        {questionDetails.details && (
          <p className="text-xs text-slate-300 leading-relaxed">
            {questionDetails.details}
          </p>
        )}

        {questionDetails.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {questionDetails.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {questionDetails.testCases?.length > 0 && (
          <div className="mt-3 bg-[#050816] border border-slate-700 rounded-lg p-3">
            <h3 className="text-xs font-semibold text-slate-100 mb-2">
              Example Test Cases
            </h3>
            <div className="text-xs text-slate-200 space-y-3">
              {questionDetails.testCases.map((test, index) => (
                <div key={index}>
                  <p className="font-mono">
                    <span className="font-semibold text-emerald-400">
                      Input:
                    </span>{" "}
                    {test.input}
                  </p>
                  <p className="font-mono">
                    <span className="font-semibold text-sky-400">
                      Expected:
                    </span>{" "}
                    {test.expected_output}
                  </p>
                  {index !== questionDetails.testCases.length - 1 && (
                    <hr className="my-2 border-slate-700/70" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
