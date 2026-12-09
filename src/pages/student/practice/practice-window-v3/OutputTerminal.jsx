import React from "react";

export default function OutputTerminal({ output = "", loading = false, isError = false }) {
  return (
    <div className="w-full h-full bg-black border border-gray-800 rounded-xl shadow-inner flex flex-col overflow-hidden">
      <div className={`px-4 py-2 border-b flex items-center justify-between flex-shrink-0 transition-colors ${
        isError ? "border-red-900/60 bg-red-950/20" : "border-gray-800"
      }`}>
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-gray-400">Output</span>
          {isError && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30">
              Error
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500/80" />
          <span className="w-2 h-2 rounded-full bg-amber-400/80" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
        </div>
      </div>
      <div className={`flex-1 min-h-0 p-4 text-[13px] font-mono overflow-y-auto whitespace-pre-wrap break-words scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent transition-colors ${
        isError ? "bg-red-950/10 text-red-400" : "text-green-400"
      }`}>
        {loading ? (
          <span className="text-amber-300 animate-pulse">...please wait</span>
        ) : output ? (
          output
            .toString()
            .split("\n")
            .map((line, index) => <div key={index}>{line || "\u00A0"}</div>)
        ) : (
          <span className="text-slate-500">
            Output will appear here after you run your code.
          </span>
        )}
      </div>
    </div>
  );
}