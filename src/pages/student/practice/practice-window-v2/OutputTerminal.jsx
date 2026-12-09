import React from "react";

export default function OutputTerminal({ output = "", loading = false }) {
  return (
    <div className="w-full h-[60vh] bg-black border border-gray-800 rounded-xl shadow-inner flex flex-col">
      <div className="px-4 py-2 border-b border-gray-800 flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-gray-400">
          Output
        </span>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500/80" />
          <span className="w-2 h-2 rounded-full bg-amber-400/80" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
        </div>
      </div>
      <div className="flex-1 min-h-0 p-4 text-[13px] font-mono text-green-400 overflow-y-auto whitespace-pre-wrap break-words scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {loading ? (
          <span className="text-amber-300">...please wait</span>
        ) : output ? (
          output
            .toString()
            .split("\n")
            .map((line, index) => <div key={index}>{line}</div>)
        ) : (
          <span className="text-slate-500">
            Output will appear here after you run your code.
          </span>
        )}
      </div>
    </div>
  );
}
