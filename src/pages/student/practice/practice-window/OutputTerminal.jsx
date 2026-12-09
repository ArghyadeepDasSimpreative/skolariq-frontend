import React from 'react';

export default function OutputTerminal({ output = '', loading = false }) {
  console.log("OutputTerminal rendered with output:", output);
  return (
    <div className="bg-black text-green-300 font-mono p-4 rounded-md max-h-64 overflow-y-auto shadow-inner w-full min-h-[300px]">
      <div className="text-sm break-words whitespace-pre-wrap">
        {loading ? (
          <span className="text-yellow-400">...please wait</span>
        ) : (
          output
            .toString()
            .split('\n')
            .map((line, index) => <div key={index}>{line}</div>)
        )}
      </div>
    </div>
  );
}
