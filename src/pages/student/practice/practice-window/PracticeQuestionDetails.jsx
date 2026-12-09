import HtmlRenderer from "../../../../components/HtmlRenderer";

export default function PracticeQuestionDetails({ questionDetails }) {
  return (
    <div className="flex flex-col bg-cyan-900 min-h-screen w-full py-2 rounded-lg">
      {/* Question Name: limit height, allow vertical scroll, keep good padding, wrap words */}
      <div
        className="text-white bg-cyan-950 mx-2 font-medium text-sm px-4 py-4
        max-h-[50vh] overflow-y-auto break-words rounded
        scrollbar-tech"
        // max-h-40 ~= 10rem (~160px); adjust as needed, 
        // overflow-y-auto enables only vertical scroll
      >
        <HtmlRenderer html={questionDetails.name} />
      </div>
      <p className="text-slate-200 font-regular mx-4 my-10 ">
        {questionDetails.details}
      </p>

      {questionDetails.testCases?.length > 0 && (
        <div className="mx-4 mb-10 bg-slate-100 rounded-lg p-4">
          <h3 className="text-black font-semibold text-lg mb-2">Example</h3>
          <div className="text-sm text-gray-800 space-y-2">
            {questionDetails.testCases.map((test, index) => (
              <div key={index}>
                <p>
                  <span className="font-semibold">Input:</span> {test.input}
                </p>
                <p>
                  <span className="font-semibold">Output:</span> {test.output}
                </p>
                {index !== questionDetails.testCases.length - 1 && (
                  <hr className="my-2 border-slate-300" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
