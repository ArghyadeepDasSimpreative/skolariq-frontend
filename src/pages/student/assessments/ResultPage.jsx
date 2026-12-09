// import { useNavigate, useParams } from "react-router-dom";
// import RootLayout from "../../../components/RootLayout";
// import { handleSeeStudentWiseResult } from "../../../api/result/resultApi";
// import { useEffect, useState } from "react";
// import { toast } from "react-toastify";
// import Button from "../../../components/Button";
// import Spinner from "../../../components/Spinner";
// import clsx from "clsx";
// import HtmlRenderer from "../../../components/HtmlRenderer";
// import * as XLSX from "xlsx";
// import { FaRegSadCry } from "react-icons/fa";

// // ─── tiny indicator pill ──────────────────────────────────────────────────────
// const INDICATOR_COLOR = {
//   "Good": { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
//   "Average": { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
//   "Needs Improvement": { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", dot: "bg-rose-500" },
// };

// function parseIndicatorLabel(value) {
//   if (!value) return { label: "N/A", detail: "" };
//   const colonIdx = value.indexOf(":");
//   if (colonIdx === -1) return { label: value.trim(), detail: "" };
//   return {
//     label: value.slice(0, colonIdx).trim(),
//     detail: value.slice(colonIdx + 1).trim(),
//   };
// }

// function IndicatorPill({ label }) {
//   const c = INDICATOR_COLOR[label] || { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200", dot: "bg-slate-400" };
//   return (
//     <span className={clsx("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border", c.bg, c.text, c.border)}>
//       <span className={clsx("w-1.5 h-1.5 rounded-full flex-shrink-0", c.dot)} />
//       {label}
//     </span>
//   );
// }

// // ─── violation metadata: human-readable labels, severity colors, icons ────────
// const VIOLATION_META = {
//   window_blur: { label: "Switched Away From Window", severity: "warn", icon: "M15 3h4a2 2 0 012 2v4M9 21H5a2 2 0 01-2-2v-4M21 3l-7 7M3 21l7-7" },
//   window_focus: { label: "Returned To Window", severity: "info", icon: "M9 3H5a2 2 0 00-2 2v4m6 12H5a2 2 0 01-2-2v-4M15 21h4a2 2 0 002-2v-4M15 3l7 7M3 21l7-7" },
//   tab_switch: { label: "Switched Tab / Left Page", severity: "high", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
//   tab_visible: { label: "Returned To Tab", severity: "info", icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" },
//   fullscreen_enter: { label: "Entered Fullscreen", severity: "info", icon: "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" },
//   fullscreen_exit: { label: "Exited Fullscreen", severity: "high", icon: "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" },
//   copy: { label: "Copied Content", severity: "high", icon: "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" },
//   cut: { label: "Cut Content", severity: "high", icon: "M9.75 9.75L14.25 14.25M14.25 9.75L9.75 14.25M7 6a2 2 0 100-4 2 2 0 000 4zM7 22a2 2 0 100-4 2 2 0 000 4zM7 6c0 4 6 7 6 7m0 0c0 3-6 5-6 9" },
//   paste: { label: "Pasted Content", severity: "high", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
//   camera_off: { label: "Camera Turned Off", severity: "high", icon: "M3 3l18 18M9.5 9.5a3 3 0 004.243 4.243M15 10.5V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h3.5M15 13.5l5.447 3.276A1 1 0 0022 15.882V8.118a1 1 0 00-1.553-.894L15 10.5" },
//   camera_on: { label: "Camera Turned On", severity: "info", icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
//   mic_off: { label: "Microphone Turned Off", severity: "high", icon: "M3 3l18 18M9 9v3a3 3 0 005.12 2.12M15 9.34V5a3 3 0 00-5.94-.6M5 10v2a7 7 0 0010.5 6.06M12 19v3m-4 0h8" },
//   mic_on: { label: "Microphone Turned On", severity: "info", icon: "M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v3m-4 0h8" },
// };

// const SEVERITY_STYLE = {
//   high: { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", iconColor: "text-rose-500" },
//   warn: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", iconColor: "text-amber-500" },
//   info: { bg: "bg-slate-50", text: "text-slate-600", border: "border-slate-200", iconColor: "text-slate-400" },
// };

// const CONTENT_VIOLATION_TYPES = new Set(["copy", "cut", "paste"]);

// function formatViolationTimestamp(ts) {
//   if (!ts) return "";
//   try {
//     const d = new Date(ts);
//     if (isNaN(d.getTime())) return String(ts);
//     return d.toLocaleString(undefined, {
//       month: "short",
//       day: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//     });
//   } catch (_) {
//     return String(ts);
//   }
// }

// function ViolationRow({ violation }) {
//   const type = violation.violation_type;
//   const meta = VIOLATION_META[type] || { label: type || "Unknown Violation", severity: "warn", icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" };
//   const style = SEVERITY_STYLE[meta.severity] || SEVERITY_STYLE.warn;
//   const hasContent = CONTENT_VIOLATION_TYPES.has(type) && violation.content;

//   return (
//     <div className={clsx("rounded-lg border px-3 py-2.5", style.bg, style.border)}>
//       <div className="flex items-start justify-between gap-3">
//         <div className="flex items-start gap-2 min-w-0">
//           <svg className={clsx("w-4 h-4 flex-shrink-0 mt-0.5", style.iconColor)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//             <path strokeLinecap="round" strokeLinejoin="round" d={meta.icon} />
//           </svg>
//           <div className="min-w-0">
//             <span className={clsx("text-sm font-semibold", style.text)}>{meta.label}</span>
//             {violation.section_name && (
//               <span className="ml-1.5 text-xs text-slate-400">· {violation.section_name}</span>
//             )}
//           </div>
//         </div>
//         {violation.timestamp && (
//           <span className="text-[11px] text-slate-400 whitespace-nowrap flex-shrink-0">
//             {formatViolationTimestamp(violation.timestamp)}
//           </span>
//         )}
//       </div>

//       {hasContent && (
//         <div className="mt-2 bg-white border border-slate-200 rounded-md px-3 py-2">
//           <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">
//             {type === "copy" ? "Copied Text" : type === "cut" ? "Cut Text" : "Pasted Text"}
//           </div>
//           <pre className="text-xs text-slate-700 whitespace-pre-wrap break-words font-mono leading-relaxed">
//             {String(violation.content)}
//           </pre>
//         </div>
//       )}
//     </div>
//   );
// }

// function ViolationsPanel({ violations }) {
//   const [open, setOpen] = useState(false);

//   if (!Array.isArray(violations) || violations.length === 0) return null;

//   const highCount = violations.filter((v) => (VIOLATION_META[v.violation_type]?.severity || "warn") === "high").length;

//   return (
//     <div className="mt-3 border border-rose-200 rounded-lg overflow-hidden bg-rose-50/40">
//       <button
//         onClick={() => setOpen((o) => !o)}
//         className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-rose-50 transition-colors text-left"
//       >
//         <div className="flex items-center gap-2">
//           <svg className="w-4 h-4 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//             <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
//           </svg>
//           <span className="text-sm font-semibold text-rose-700">
//             {violations.length} Violation{violations.length !== 1 ? "s" : ""} Detected
//           </span>
//           {highCount > 0 && (
//             <span className="bg-rose-100 text-rose-700 text-[11px] px-2 py-0.5 rounded-full font-semibold">
//               {highCount} high
//             </span>
//           )}
//         </div>
//         <svg className={clsx("w-4 h-4 text-rose-400 transition-transform", open && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//           <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
//         </svg>
//       </button>

//       {open && (
//         <div className="px-3 pb-3 space-y-2">
//           {violations.map((v, i) => (
//             <ViolationRow key={v.id ?? i} violation={v} />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── coding analysis panel ────────────────────────────────────────────────────
// function CodingAnalysisPanel({ analysis }) {
//   const [open, setOpen] = useState(false);
//   if (!analysis) return null;

//   const indicators = analysis.performance_indicators || {};
//   const feedback = analysis.feedback || {};

//   const indicatorKeys = [
//     ["execution_time", "Execution Time"],
//     ["memory_usage", "Memory Usage"],
//     ["algorithmic_complexity", "Algorithmic Complexity"],
//     ["code_readability", "Code Readability"],
//     ["modularity_reusability", "Modularity & Reusability"],
//     ["use_of_optimization_techniques", "Optimization"],
//     ["language_proficiency", "Language Proficiency"],
//     ["problem_solving_ability", "Problem Solving"],
//     ["understanding_of_data_structures_and_algorithms", "DSA Understanding"],
//     ["application_of_software_design_principles", "Design Principles"],
//     ["error_handling_practices", "Error Handling"],
//     ["code_correctness", "Code Correctness"],
//     ["test_case_coverage", "Test Coverage"],
//     ["accuracy", "Accuracy"],
//   ];

//   // summary counts
//   const counts = { Good: 0, Average: 0, "Needs Improvement": 0 };
//   indicatorKeys.forEach(([k]) => {
//     const { label } = parseIndicatorLabel(indicators[k]);
//     if (counts[label] !== undefined) counts[label]++;
//   });

//   return (
//     <div className="mt-5 border border-slate-200 rounded-xl overflow-hidden bg-white">
//       {/* header / toggle */}
//       <button
//         onClick={() => setOpen(o => !o)}
//         className="w-full flex items-center justify-between px-5 py-3.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
//       >
//         <div className="flex items-center gap-3">
//           <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//             <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
//           </svg>
//           <span className="text-sm font-semibold text-slate-700">Code Quality Analysis</span>
//           <div className="flex gap-1.5 ml-1">
//             {counts["Good"] > 0 && <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium">{counts["Good"]} Good</span>}
//             {counts["Average"] > 0 && <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">{counts["Average"]} Avg</span>}
//             {counts["Needs Improvement"] > 0 && <span className="bg-rose-100 text-rose-700 text-xs px-2 py-0.5 rounded-full font-medium">{counts["Needs Improvement"]} NI</span>}
//           </div>
//         </div>
//         <svg className={clsx("w-4 h-4 text-slate-400 transition-transform", open && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//           <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
//         </svg>
//       </button>

//       {open && (
//         <div className="p-5 space-y-5">
//           {/* performance indicators grid */}
//           <div>
//             <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Performance Indicators</p>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//               {indicatorKeys.map(([key, label]) => {
//                 const raw = indicators[key];
//                 const { label: lvl, detail } = parseIndicatorLabel(raw);
//                 return (
//                   <div key={key} className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 bg-slate-50">
//                     <div className="flex items-center justify-between gap-2">
//                       <span className="text-xs font-medium text-slate-600">{label}</span>
//                       <IndicatorPill label={lvl} />
//                     </div>
//                     {detail && <p className="text-xs text-slate-500 leading-relaxed">{detail}</p>}
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           {/* feedback */}
//           {(feedback.strengths_observed || feedback.areas_for_improvement || feedback.suggested_topics_for_revision) && (
//             <div className="space-y-3">
//               <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Feedback</p>
//               {feedback.strengths_observed && (
//                 <div className="flex gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
//                   <svg className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                   </svg>
//                   <div>
//                     <p className="text-xs font-semibold text-emerald-700 mb-0.5">Strengths</p>
//                     <p className="text-xs text-emerald-800 leading-relaxed">{feedback.strengths_observed}</p>
//                   </div>
//                 </div>
//               )}
//               {feedback.areas_for_improvement && (
//                 <div className="flex gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
//                   <svg className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
//                   </svg>
//                   <div>
//                     <p className="text-xs font-semibold text-amber-700 mb-0.5">Areas for Improvement</p>
//                     <p className="text-xs text-amber-800 leading-relaxed">{feedback.areas_for_improvement}</p>
//                   </div>
//                 </div>
//               )}
//               {feedback.suggested_topics_for_revision && (
//                 <div className="flex gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
//                   <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
//                   </svg>
//                   <div>
//                     <p className="text-xs font-semibold text-blue-700 mb-0.5">Suggested Topics</p>
//                     <p className="text-xs text-blue-800 leading-relaxed">{feedback.suggested_topics_for_revision}</p>
//                   </div>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── test case result row ──────────────────────────────────────────────────────
// function TestCaseRow({ tc, idx }) {
//   const [open, setOpen] = useState(false);
//   const passed = tc.passed;
//   return (
//     <div className={clsx("border rounded-lg overflow-hidden text-xs", passed ? "border-emerald-200" : "border-rose-200")}>
//       <button
//         onClick={() => setOpen(o => !o)}
//         className={clsx("w-full flex items-center justify-between px-3 py-2 font-medium", passed ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800")}
//       >
//         <span className="flex items-center gap-2">
//           {passed
//             ? <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
//             : <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
//           }
//           Test Case {idx + 1}
//         </span>
//         <svg className={clsx("w-3.5 h-3.5 transition-transform opacity-60", open && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//           <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
//         </svg>
//       </button>
//       {open && (
//         <div className="px-3 py-2.5 bg-white space-y-2 border-t border-slate-100">
//           {tc.input !== undefined && (
//             <div><span className="text-slate-500 font-medium">Input: </span><code className="text-slate-700 bg-slate-50 px-1.5 py-0.5 rounded">{String(tc.input)}</code></div>
//           )}
//           <div><span className="text-slate-500 font-medium">Expected: </span><code className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">{String(tc.expectedOutput ?? tc.expected_output ?? "")}</code></div>
//           <div><span className="text-slate-500 font-medium">Actual: </span><code className={clsx("px-1.5 py-0.5 rounded", passed ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50")}>{String(tc.actualOutput ?? tc.actual_output ?? "")}</code></div>
//           {tc.error && <div><span className="text-rose-500 font-medium">Error: </span><code className="text-rose-700">{tc.error}</code></div>}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── main component ───────────────────────────────────────────────────────────
// export default function ResultPage() {
//   const [loading, setLoading] = useState(true);
//   const [resultData, setResultData] = useState(null);
//   const [selectedSectionsToDisplay, setSelectedSectionsToDisplay] = useState(["All"]);
//   const [error, setError] = useState(null);

//   const navigate = useNavigate();
//   const { testId, scheduleId } = useParams();
//   const studentId = JSON.parse(localStorage.getItem("userData"))?.user_id;

//   useEffect(() => {
//     const fetchResultFromAPI = async () => {
//       try {
//         const response = await handleSeeStudentWiseResult(testId, scheduleId, studentId);
//         if (response.success && response.data) {
//           setResultData(response.data);
//         } else {
//           throw new Error(response.message || "Failed to load result");
//         }
//       } catch (err) {
//         setError(err.message || "Error fetching result");
//         setResultData(null);
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchResultFromAPI();
//   }, [testId, scheduleId, studentId]);

//   // Anti-copy protection
//   useEffect(() => {
//     const handleContextMenu = (e) => e.preventDefault();
//     const handleSelectStart = (e) => e.preventDefault();
//     const handleDragStart = (e) => e.preventDefault();
//     const handleKeyDown = (e) => {
//       if (
//         (e.ctrlKey && (e.key === "a" || e.key === "c" || e.key === "x" || e.key === "s" || e.key === "p" || e.key === "u")) ||
//         e.key === "F12" ||
//         (e.ctrlKey && e.shiftKey && e.key === "I")
//       ) {
//         e.preventDefault();
//         return false;
//       }
//     };
//     document.addEventListener("contextmenu", handleContextMenu);
//     document.addEventListener("selectstart", handleSelectStart);
//     document.addEventListener("dragstart", handleDragStart);
//     document.addEventListener("keydown", handleKeyDown);
//     (function () {
//       document.onkeydown = function (e) {
//         if (e.keyCode === 123 || (e.ctrlKey && e.shiftKey && e.keyCode === 73)) {
//           e.preventDefault();
//           return false;
//         }
//       };
//     })();
//     return () => {
//       document.removeEventListener("contextmenu", handleContextMenu);
//       document.removeEventListener("selectstart", handleSelectStart);
//       document.removeEventListener("dragstart", handleDragStart);
//       document.removeEventListener("keydown", handleKeyDown);
//     };
//   }, []);

//   const normalize = (s) =>
//     s?.toString()?.replace(/<[^>]*>/g, "")?.replace(/&nbsp;/g, " ")?.replace(/[\s\n\r\t]+/g, " ")?.trim()?.toLowerCase() || "";

//   const isOptionSelected = (option, givenArr) =>
//     Array.isArray(givenArr) && givenArr.some((g) => normalize(option) === normalize(String(g)));

//   const isCorrectOption = (option, correctArr) =>
//     Array.isArray(correctArr) && correctArr.some((c) => normalize(option) === normalize(String(c)));

//   const isEmptyAnswer = (val) => {
//     if (val == null) return true;
//     if (Array.isArray(val)) return val.length === 0;
//     return String(val).trim() === "";
//   };

//   // ── build analysis map from top-level coding_analysis (backward compatible) ──
//   const codingAnalysisMap = (() => {
//     const map = {};
//     try {
//       const evalArr =
//         resultData?.coding_analysis?.analysis_response?.response?.evaluation ||
//         resultData?.coding_analysis?.analysis_response?.evaluation ||
//         [];
//       evalArr.forEach((item) => {
//         if (item?.question_id != null) map[String(item.question_id)] = item;
//       });
//     } catch (_) { }
//     return map;
//   })();

//   if (loading) {
//     return (
//       <RootLayout title="My Result">
//         <div className="w-full flex justify-center items-center p-10">
//           <Spinner />
//         </div>
//       </RootLayout>
//     );
//   }

//   const handleSectionsToDisplayChange = (sectionName) => {
//     setSelectedSectionsToDisplay((prev) => {
//       let next = [...prev];
//       if (sectionName === "All") {
//         next = ["All"];
//       } else {
//         const isAllSelected = prev.includes("All");
//         const isSectionSelected = prev.includes(sectionName);
//         if (isAllSelected) next = [sectionName];
//         else if (isSectionSelected) next = prev.filter((s) => s !== sectionName);
//         else next = [...prev, sectionName];
//       }
//       if (next.length === 0) {
//         toast.error("At least one section must be selected.");
//         return ["All"];
//       }
//       return next;
//     });
//   };

//   if (!resultData) {
//     return (
//       <RootLayout title="My Result">
//         <div className="w-full flex flex-col justify-center items-center p-10 space-y-6">
//           <FaRegSadCry className="text-6xl text-slate-300" />
//           <h2 className="text-2xl font-semibold text-slate-700">No Result Found</h2>
//           <p className="text-sm text-slate-500 text-center max-w-md">{error}</p>
//           <Button label="Go back" onClick={() => navigate(-1)} />
//         </div>
//       </RootLayout>
//     );
//   }

//   const { exam_name, institute_name, name, phone_number, students_answers } = resultData;

//   const psychometricSection = students_answers.filter((s) => s.section_type === "psychometric");
//   const psychometricQuestionCount = psychometricSection.reduce(
//     (acc, section) => acc + (section.answers?.length || 0), 0
//   );
//   const psychometricAverageMarks =
//     psychometricQuestionCount > 0
//       ? (resultData.psychometric_marks / psychometricQuestionCount).toFixed(2)
//       : null;

//   const buildPsychometricRows = (section) => {
//     const allPsyAnswers = (section.answers || []).map((ans) => ({
//       section_name: section.section_name,
//       question_text: ans.question_text,
//       answer_given: ans.answer_given,
//       traits: ans.traits,
//       question_type: ans.question_type,
//       marks_obtained: ans.marks_obtained ?? 0,
//     }));
//     const mapQuestionType = (qt) => {
//       if (qt === "1" || qt === 1) return "Reverse";
//       if (qt === "2" || qt === 2) return "Forward";
//       return String(qt ?? "");
//     };
//     const traitStats = allPsyAnswers.reduce((acc, row) => {
//       const trait = row.traits || "Unknown";
//       if (!acc[trait]) acc[trait] = { sum: 0, count: 0 };
//       acc[trait].sum += row.marks_obtained;
//       acc[trait].count += 1;
//       return acc;
//     }, {});
//     const traitAverages = Object.entries(traitStats).reduce((acc, [trait, { sum, count }]) => {
//       acc[trait] = count > 0 ? sum / count : 0;
//       return acc;
//     }, {});
//     return allPsyAnswers.map((row, idx) => ({
//       "Serial No.": idx + 1,
//       Question: row.question_text,
//       Response: row.answer_given,
//       Trait: row.traits,
//       "Forward/Reverse": mapQuestionType(row.question_type),
//       Score: row.marks_obtained,
//       Average:
//         row.traits && traitAverages[row.traits] != null
//           ? Number(traitAverages[row.traits].toFixed(2))
//           : "",
//     }));
//   };

//   const handleExportPsychometric = (section) => {
//     const rows = buildPsychometricRows(section);
//     if (!rows.length) { toast.info("No psychometric answers to export"); return; }
//     const wb = XLSX.utils.book_new();
//     const ws = XLSX.utils.json_to_sheet(rows, {
//       header: ["Serial No.", "Question", "Response", "Trait", "Forward/Reverse", "Score", "Average"],
//     });
//     XLSX.utils.book_append_sheet(wb, ws, "Psychometrics");
//     XLSX.writeFile(wb, `psychometric_result_${testId}_${studentId}_${section.uuid}.xlsx`);
//   };

//   // ── summary marks ────────────────────────────────────────────────────────────
//   const summaryItems = [
//     { label: "Total", value: resultData.total_marks ?? "—", color: "text-slate-800" },
//     { label: "Non-Coding", value: resultData.non_coding_marks ?? "—", color: "text-blue-700" },
//     { label: "Coding", value: resultData.coding_marks ?? "—", color: "text-violet-700" },
//     ...(resultData.psychometric_marks != null
//       ? [{ label: "Psychometric", value: resultData.psychometric_marks, color: "text-teal-700" }]
//       : []),
//   ];

//   const noSelect = { userSelect: "none", WebkitUserSelect: "none", MozUserSelect: "none", msUserSelect: "none" };

//   return (
//     <RootLayout title="My Result">
//       <div
//         className="p-4 md:p-7 space-y-7 max-w-5xl mx-auto"
//         style={{ ...noSelect, pointerEvents: "auto" }}
//         onContextMenu={(e) => e.preventDefault()}
//         onMouseDown={(e) => e.preventDefault()}
//       >
//         {/* ── header card ─────────────────────────────────────────────────── */}
//         <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
//           <div className="px-6 py-5 border-b border-slate-100">
//             <h2 className="text-2xl font-bold text-slate-900 leading-snug" style={noSelect}>
//               {exam_name}
//             </h2>
//             <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500" style={noSelect}>
//               <span><span className="font-medium text-slate-700">Student:</span> {name}</span>
//               <span><span className="font-medium text-slate-700">Phone:</span> {phone_number}</span>
//             </div>
//           </div>

//           {/* marks summary strip */}
//           <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-100">
//             {summaryItems.map((item) => (
//               <div key={item.label} className="px-5 py-4 text-center" style={noSelect}>
//                 <div className={clsx("text-2xl font-bold tabular-nums", item.color)}>{item.value}</div>
//                 <div className="text-xs text-slate-400 mt-0.5 font-medium uppercase tracking-wide">{item.label}</div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* ── section filter tabs ─────────────────────────────────────────── */}
//         <div className="flex flex-wrap gap-2">
//           {[{ section_name: "All" }, ...students_answers].map((section, idx) => (
//             <button
//               key={idx}
//               className={clsx(
//                 "px-4 py-1.5 rounded-full text-sm font-medium border transition-all",
//                 selectedSectionsToDisplay.includes(section.section_name)
//                   ? "bg-slate-900 text-white border-slate-900"
//                   : "bg-white text-slate-600 border-slate-300 hover:border-slate-400 hover:text-slate-800"
//               )}
//               onClick={() => handleSectionsToDisplayChange(section.section_name)}
//             >
//               {section.section_name}
//             </button>
//           ))}
//         </div>

//         {/* ── sections ────────────────────────────────────────────────────── */}
//         {students_answers
//           .filter((section) => {
//             if (selectedSectionsToDisplay.length === 0) return true;
//             if (selectedSectionsToDisplay.includes("All")) return true;
//             return selectedSectionsToDisplay.includes(section.section_name);
//           })
//           .map((section, secIdx) => {
//             let sectionMarks = 0;
//             if (section.section_type === "non-coding") {
//               sectionMarks =
//                 section.answers?.reduce((sum, ans) => {
//                   if (ans.question_type === "grouped" && Array.isArray(ans.children)) {
//                     return sum + ans.children.reduce((cs, c) => cs + (c.marks_obtained ?? 0), 0);
//                   }
//                   return sum + (ans.marks_obtained ?? 0);
//                 }, 0) ?? 0;
//             } else {
//               sectionMarks = section.answers?.reduce((sum, ans) => sum + (ans.marks_obtained ?? 0), 0) ?? 0;
//             }

//             const isPsychometric = section.section_type === "psychometric";
//             const psychometricSectionAvg = isPsychometric && psychometricAverageMarks !== null ? psychometricAverageMarks : null;

//             let questionCounter = 0;

//             return (
//               <div key={secIdx} className="space-y-4" style={noSelect}>
//                 {/* section header */}
//                 <div className="flex items-center justify-between flex-wrap gap-3">
//                   <div className="flex items-center gap-3">
//                     <h3 className="text-xl font-bold text-slate-800">{section.section_name}</h3>
//                     <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-semibold uppercase tracking-wide">
//                       {section.section_type}
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-3 flex-wrap">
//                     <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2 shadow-sm">
//                       <span className="text-sm text-slate-500">Section Score</span>
//                       <span className="text-lg font-bold text-slate-900 tabular-nums">{sectionMarks}</span>
//                     </div>
//                     {isPsychometric && psychometricSectionAvg !== null && (
//                       <div className="flex items-center gap-2 bg-white border border-teal-200 rounded-lg px-4 py-2 shadow-sm">
//                         <span className="text-sm text-teal-600">Avg Psychometric</span>
//                         <span className="text-lg font-bold text-teal-700 tabular-nums">{psychometricSectionAvg}</span>
//                       </div>
//                     )}
//                     {isPsychometric && (
//                       <button
//                         onClick={() => handleExportPsychometric(section)}
//                         className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
//                       >
//                         <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//                           <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                         </svg>
//                         Export Excel
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* divider */}
//                 <div className="h-px bg-slate-200" />

//                 {/* questions */}
//                 {section.answers?.length > 0 ? (
//                   <div className="space-y-4">
//                     {section.answers.map((ans, qIdx) => {

//                       // ── psychometric ──────────────────────────────────────
//                       if (section.section_type === "psychometric") {
//                         questionCounter += 1;
//                         const traitsArray = Array.isArray(ans.traits)
//                           ? ans.traits
//                           : typeof ans.traits === "string"
//                             ? ans.traits.split(",").map((t) => t.trim())
//                             : [];
//                         const hasAnswer = !isEmptyAnswer(ans.answer_given);

//                         return (
//                           <div key={qIdx} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3" style={noSelect}>
//                             <div className="flex items-start justify-between gap-3">
//                               <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
//                                 <span className="text-slate-400 font-medium mr-1.5">Q{questionCounter}.</span>
//                                 <HtmlRenderer html={ans.question_text} />
//                               </div>
//                               <div className="flex-shrink-0 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-center min-w-[52px]">
//                                 <div className="text-base font-bold text-slate-800 tabular-nums">{ans.marks_obtained ?? 0}</div>
//                                 <div className="text-[10px] text-slate-400 uppercase tracking-wide">marks</div>
//                               </div>
//                             </div>

//                             <div className="text-sm text-slate-700">
//                               <span className="font-medium text-slate-500 mr-1.5">Response:</span>
//                               {hasAnswer
//                                 ? Array.isArray(ans.answer_given)
//                                   ? ans.answer_given.map((a, i) => <span key={i}><HtmlRenderer html={String(a)} /></span>)
//                                   : <HtmlRenderer html={String(ans.answer_given)} />
//                                 : <span className="italic text-slate-400">Not answered</span>
//                               }
//                             </div>

//                             {traitsArray.length > 0 && (
//                               <div className="flex flex-wrap gap-1.5">
//                                 {traitsArray.map((trait, i) => (
//                                   <span key={i} className="inline-block bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-0.5 rounded-full border border-blue-100">
//                                     {trait}
//                                   </span>
//                                 ))}
//                               </div>
//                             )}

//                             {/* NEW: violations for this question */}
//                             <ViolationsPanel violations={ans.violations} />
//                           </div>
//                         );
//                       }

//                       // ── grouped non-coding ────────────────────────────────
//                       if (section.section_type === "non-coding" && ans.group) {
//                         return (
//                           <div key={`group-${qIdx}`} className="space-y-3" style={noSelect}>
//                             {ans.children?.map((child, childIdx) => {
//                               questionCounter += 1;
//                               const options = child.options || [];
//                               const correct = child.correct_answer || [];
//                               const hasAnswer = !isEmptyAnswer(child.answer_given);
//                               const answerGiven = hasAnswer
//                                 ? Array.isArray(child.answer_given) ? child.answer_given : [child.answer_given]
//                                 : [];

//                               return (
//                                 <div key={childIdx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" style={noSelect}>
//                                   {/* parent context banner */}
//                                   <div className="bg-indigo-50 border-b border-indigo-100 px-5 py-3">
//                                     <div className="flex items-center gap-2 mb-1">
//                                       <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wide">Passage / Context</span>
//                                     </div>
//                                     <div className="text-sm text-indigo-900 leading-relaxed">
//                                       <HtmlRenderer html={ans.question_text} />
//                                     </div>
//                                   </div>

//                                   <div className="p-5 space-y-4">
//                                     <div className="flex items-start justify-between gap-3">
//                                       <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
//                                         <span className="text-slate-400 font-medium mr-1.5">Q{questionCounter}.</span>
//                                         <HtmlRenderer html={child.question_text} />
//                                       </div>
//                                       <div className={clsx(
//                                         "flex-shrink-0 rounded-lg px-3 py-1.5 text-center min-w-[52px] border",
//                                         child.marks_obtained > 0 ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"
//                                       )}>
//                                         <div className={clsx("text-base font-bold tabular-nums", child.marks_obtained > 0 ? "text-emerald-700" : "text-slate-500")}>
//                                           {child.marks_obtained ?? 0}
//                                         </div>
//                                         <div className="text-[10px] text-slate-400 uppercase tracking-wide">marks</div>
//                                       </div>
//                                     </div>

//                                     {/* options */}
//                                     <div className="flex flex-wrap gap-2">
//                                       {options.map((option, optIdx) => {
//                                         const selected = isOptionSelected(option, answerGiven);
//                                         const correctOption = isCorrectOption(option, correct);
//                                         return (
//                                           <span
//                                             key={optIdx}
//                                             className={clsx(
//                                               "px-3 py-1.5 rounded-lg border text-sm font-medium transition",
//                                               selected && correctOption && "bg-emerald-100 border-emerald-400 text-emerald-900",
//                                               selected && !correctOption && "bg-rose-100 border-rose-400 text-rose-900",
//                                               !selected && correctOption && "bg-emerald-50 border-emerald-200 text-emerald-700",
//                                               !selected && !correctOption && "bg-slate-50 border-slate-200 text-slate-600"
//                                             )}
//                                             style={noSelect}
//                                           >
//                                             <HtmlRenderer html={option} />
//                                           </span>
//                                         );
//                                       })}
//                                     </div>

//                                     {/* answer summary */}
//                                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
//                                       <div className="bg-emerald-50 rounded-lg px-3 py-2 border border-emerald-100">
//                                         <div className="text-xs text-emerald-500 font-semibold mb-1 uppercase tracking-wide">Correct Answer</div>
//                                         <div className="flex flex-wrap gap-1">
//                                           {correct.length
//                                             ? correct.map((c, i) => (
//                                               <span key={i} className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-medium">
//                                                 <HtmlRenderer html={String(c)} />
//                                               </span>
//                                             ))
//                                             : <span className="text-xs italic text-slate-400">Not set</span>
//                                           }
//                                         </div>
//                                       </div>
//                                       <div className="bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
//                                         <div className="text-xs text-slate-400 font-semibold mb-1 uppercase tracking-wide">Your Answer</div>
//                                         <div className="flex flex-wrap gap-1">
//                                           {hasAnswer
//                                             ? answerGiven.map((g, i) => {
//                                               const matching = correct.some((c) => normalize(String(g)) === normalize(String(c)));
//                                               return (
//                                                 <span key={i} className={clsx("px-2 py-0.5 rounded text-xs font-medium", matching ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
//                                                   <HtmlRenderer html={String(g)} />
//                                                 </span>
//                                               );
//                                             })
//                                             : <span className="text-xs italic text-slate-400">Not answered</span>
//                                           }
//                                         </div>
//                                       </div>
//                                     </div>

//                                     {/* explanation */}
//                                     {(child.answer_explanation_text || ans.answer_explanation_text) && (
//                                       <div className="bg-amber-50 border-l-3 border-amber-300 rounded-r-lg pl-4 pr-3 py-2.5 text-sm" style={{ borderLeftWidth: 3 }}>
//                                         <span className="font-semibold text-amber-700">Explanation: </span>
//                                         <HtmlRenderer html={child.answer_explanation_text || ans.answer_explanation_text} />
//                                       </div>
//                                     )}

//                                     {/* NEW: violations for this child question (and/or parent, if any) */}
//                                     <ViolationsPanel
//                                       violations={[
//                                         ...(Array.isArray(child.violations) ? child.violations : []),
//                                         ...(Array.isArray(ans.violations) ? ans.violations : []),
//                                       ]}
//                                     />
//                                   </div>
//                                 </div>
//                               );
//                             })}
//                           </div>
//                         );
//                       }

//                       // ── regular non-coding ────────────────────────────────
//                       if (section.section_type === "non-coding" && !ans.group) {
//                         questionCounter += 1;
//                         const options = ans.options || [];
//                         const correct = ans.correct_answer || [];
//                         const hasAnswer = !isEmptyAnswer(ans.answer_given);
//                         const answerGiven = hasAnswer
//                           ? Array.isArray(ans.answer_given) ? ans.answer_given : [ans.answer_given]
//                           : [];

//                         return (
//                           <div key={qIdx} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4" style={noSelect}>
//                             <div className="flex items-start justify-between gap-3">
//                               <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
//                                 <span className="text-slate-400 font-medium mr-1.5">Q{questionCounter}.</span>
//                                 <HtmlRenderer html={ans.question_text} />
//                               </div>
//                               <div className={clsx(
//                                 "flex-shrink-0 rounded-lg px-3 py-1.5 text-center min-w-[52px] border",
//                                 (ans.marks_obtained ?? 0) > 0
//                                   ? "bg-emerald-50 border-emerald-200"
//                                   : (ans.marks_obtained ?? 0) < 0
//                                     ? "bg-rose-50 border-rose-200"
//                                     : "bg-slate-50 border-slate-200"
//                               )}>
//                                 <div className={clsx(
//                                   "text-base font-bold tabular-nums",
//                                   (ans.marks_obtained ?? 0) > 0 ? "text-emerald-700" : (ans.marks_obtained ?? 0) < 0 ? "text-rose-600" : "text-slate-500"
//                                 )}>
//                                   {ans.marks_obtained ?? 0}
//                                 </div>
//                                 <div className="text-[10px] text-slate-400 uppercase tracking-wide">marks</div>
//                               </div>
//                             </div>

//                             {ans.answer_explanation_text && (
//                               <div className="bg-amber-50 border-l-3 border-amber-300 rounded-r-lg pl-4 pr-3 py-2.5 text-sm" style={{ borderLeftWidth: 3 }}>
//                                 <span className="font-semibold text-amber-700">Explanation: </span>
//                                 <HtmlRenderer html={ans.answer_explanation_text} />
//                               </div>
//                             )}

//                             <div className="flex flex-wrap gap-2">
//                               {options.map((option, i) => {
//                                 const selected = isOptionSelected(option, answerGiven);
//                                 const correctOption = isCorrectOption(option, correct);
//                                 return (
//                                   <span
//                                     key={i}
//                                     className={clsx(
//                                       "px-3 py-1.5 rounded-lg border text-sm font-medium transition",
//                                       selected && correctOption && "bg-emerald-100 border-emerald-400 text-emerald-900",
//                                       selected && !correctOption && "bg-rose-100 border-rose-400 text-rose-900",
//                                       !selected && correctOption && "bg-emerald-50 border-emerald-200 text-emerald-700",
//                                       !selected && !correctOption && "bg-slate-50 border-slate-200 text-slate-600"
//                                     )}
//                                     style={noSelect}
//                                   >
//                                     <HtmlRenderer html={option} />
//                                   </span>
//                                 );
//                               })}
//                             </div>

//                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
//                               <div className="bg-emerald-50 rounded-lg px-3 py-2 border border-emerald-100">
//                                 <div className="text-xs text-emerald-500 font-semibold mb-1 uppercase tracking-wide">Correct Answer</div>
//                                 <div className="flex flex-wrap gap-1">
//                                   {correct.length
//                                     ? correct.map((c, i) => (
//                                       <span key={i} className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-medium">
//                                         <HtmlRenderer html={String(c)} />
//                                       </span>
//                                     ))
//                                     : <span className="text-xs italic text-slate-400">Not set</span>
//                                   }
//                                 </div>
//                               </div>
//                               <div className="bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
//                                 <div className="text-xs text-slate-400 font-semibold mb-1 uppercase tracking-wide">Your Answer</div>
//                                 <div className="flex flex-wrap gap-1">
//                                   {hasAnswer
//                                     ? answerGiven.map((g, i) => {
//                                       const matching = correct.some((c) => normalize(String(g)) === normalize(String(c)));
//                                       return (
//                                         <span key={i} className={clsx("px-2 py-0.5 rounded text-xs font-medium", matching ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
//                                           <HtmlRenderer html={String(g)} />
//                                         </span>
//                                       );
//                                     })
//                                     : <span className="text-xs italic text-slate-400">Not answered</span>
//                                   }
//                                 </div>
//                               </div>
//                             </div>

//                             {/* NEW: violations for this question */}
//                             <ViolationsPanel violations={ans.violations} />
//                           </div>
//                         );
//                       }

//                       // ── coding ────────────────────────────────────────────
//                       if (section.section_type === "coding") {
//                         questionCounter += 1;
//                         const hasAnswer = !isEmptyAnswer(ans.answer_given);
//                         const testCasesResult = ans.test_cases_result || [];
//                         const passedCount = testCasesResult.filter((tc) => tc.passed).length;
//                         const totalCount = testCasesResult.length;

//                         // analysis: prefer per-question inline field, fall back to top-level map
//                         const inlineAnalysis = ans.analysis || null;
//                         const mappedAnalysis = codingAnalysisMap[String(ans.question_id)] || null;
//                         const resolvedAnalysis = inlineAnalysis || mappedAnalysis;

//                         return (
//                           <div key={qIdx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" style={noSelect}>
//                             {/* question header */}
//                             <div className="px-5 py-4 border-b border-slate-100">
//                               <div className="flex items-start justify-between gap-3 flex-wrap">
//                                 <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
//                                   <span className="text-slate-400 font-medium mr-1.5">Q{questionCounter}.</span>
//                                   <HtmlRenderer html={ans.question_text} />
//                                 </div>
//                                 <div className="flex items-center gap-2 flex-shrink-0">
//                                   {/* test case badge */}
//                                   {totalCount > 0 && (
//                                     <div className={clsx(
//                                       "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-semibold",
//                                       passedCount === totalCount
//                                         ? "bg-emerald-50 border-emerald-200 text-emerald-700"
//                                         : passedCount > 0
//                                           ? "bg-amber-50 border-amber-200 text-amber-700"
//                                           : "bg-rose-50 border-rose-200 text-rose-700"
//                                     )}>
//                                       <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//                                         <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
//                                       </svg>
//                                       {passedCount}/{totalCount} passed
//                                     </div>
//                                   )}
//                                   {/* marks */}
//                                   <div className={clsx(
//                                     "rounded-lg px-3 py-1.5 text-center min-w-[52px] border",
//                                     (ans.marks_obtained ?? 0) > 0 ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"
//                                   )}>
//                                     <div className={clsx("text-base font-bold tabular-nums", (ans.marks_obtained ?? 0) > 0 ? "text-emerald-700" : "text-slate-500")}>
//                                       {ans.marks_obtained ?? 0}
//                                     </div>
//                                     <div className="text-[10px] text-slate-400 uppercase tracking-wide">marks</div>
//                                   </div>
//                                 </div>
//                               </div>

//                               {/* meta row */}
//                               <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
//                                 {ans.time_spent !== undefined && ans.time_spent !== null && (
//                                   <span className="flex items-center gap-1">
//                                     <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//                                       <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
//                                     </svg>
//                                     {Math.floor(ans.time_spent / 60)}m {ans.time_spent % 60}s
//                                   </span>
//                                 )}
//                                 {ans.language && (
//                                   <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-medium">
//                                     {ans.language}
//                                   </span>
//                                 )}
//                               </div>
//                             </div>

//                             <div className="p-5 space-y-4">
//                               {/* submitted code */}
//                               {hasAnswer ? (
//                                 <div>
//                                   <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Submitted Code</div>
//                                   <div className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs overflow-x-auto font-mono leading-relaxed" style={noSelect}>
//                                     <pre>{ans.answer_given}</pre>
//                                   </div>
//                                 </div>
//                               ) : (
//                                 <div className="text-sm italic text-slate-400 bg-slate-50 rounded-lg px-4 py-3 border border-slate-100">
//                                   Not answered
//                                 </div>
//                               )}

//                               {/* test case results */}
//                               {testCasesResult.length > 0 && (
//                                 <div>
//                                   <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Test Cases</div>
//                                   <div className="space-y-1.5">
//                                     {testCasesResult.map((tc, tcIdx) => (
//                                       <TestCaseRow key={tcIdx} tc={tc} idx={tcIdx} />
//                                     ))}
//                                   </div>
//                                 </div>
//                               )}

//                               {/* NEW: violations for this question */}
//                               <ViolationsPanel violations={ans.violations} />

//                               {/* code quality analysis */}
//                               <CodingAnalysisPanel analysis={resolvedAnalysis} />
//                             </div>
//                           </div>
//                         );
//                       }

//                       return null;
//                     })}
//                   </div>
//                 ) : (
//                   <div className="flex justify-center py-10 text-slate-400 text-sm" style={noSelect}>
//                     No answers found
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//       </div>
//     </RootLayout>
//   );
// }

import { useNavigate, useParams } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import { handleSeeStudentWiseResult } from "../../../api/result/resultApi";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Button from "../../../components/Button";
import Spinner from "../../../components/Spinner";
import clsx from "clsx";
import HtmlRenderer from "../../../components/HtmlRenderer";
import * as XLSX from "xlsx";
import { FaRegSadCry } from "react-icons/fa";

// ─── tiny indicator pill ──────────────────────────────────────────────────────
const INDICATOR_COLOR = {
  Good: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  Average: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  "Needs Improvement": {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    dot: "bg-rose-500",
  },
};

function parseIndicatorLabel(value) {
  if (!value) return { label: "N/A", detail: "" };

  const colonIdx = value.indexOf(":");

  if (colonIdx === -1) {
    return {
      label: value.trim(),
      detail: "",
    };
  }

  return {
    label: value.slice(0, colonIdx).trim(),
    detail: value.slice(colonIdx + 1).trim(),
  };
}

function IndicatorPill({ label }) {
  const c =
    INDICATOR_COLOR[label] || {
      bg: "bg-slate-50",
      text: "text-slate-600",
      border: "border-slate-200",
      dot: "bg-slate-400",
    };

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border",
        c.bg,
        c.text,
        c.border
      )}
    >
      <span
        className={clsx(
          "w-1.5 h-1.5 rounded-full flex-shrink-0",
          c.dot
        )}
      />

      {label}
    </span>
  );
}

// ─── question-type display label mapping ──────────────────────────────────────
const QUESTION_TYPE_DISPLAY_LABEL = {
  fill: "Subjective",
};

function getDisplayQuestionType(questionType) {
  if (!questionType) return questionType;

  const key = String(questionType).toLowerCase();

  return (
    QUESTION_TYPE_DISPLAY_LABEL[key] ||
    questionType
  );
}

// ─── subjective evaluation panel ──────────────────────────────────────────────
function SubjectiveEvaluationPanel({
  criteria,
  overallRemarks,
}) {
  const [open, setOpen] = useState(true);

  const hasCriteria =
    Array.isArray(criteria) &&
    criteria.length > 0;

  const hasRemarks =
    overallRemarks &&
    String(overallRemarks).trim() !== "";

  if (!hasCriteria && !hasRemarks) {
    return null;
  }

  return (
    <div className="border border-indigo-200 rounded-lg overflow-hidden bg-indigo-50/40">
      <button
        type="button"
        onClick={() =>
          setOpen((previous) => !previous)
        }
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-indigo-50 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <svg
            className="w-3.5 h-3.5 text-indigo-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>

          <span className="text-xs font-semibold text-indigo-700">
            Evaluation Breakdown
          </span>

          {hasCriteria && (
            <span className="text-[10px] font-semibold text-indigo-500 bg-indigo-100 px-1.5 py-0.5 rounded-full">
              {criteria.length}
            </span>
          )}
        </div>

        <svg
          className={clsx(
            "w-3.5 h-3.5 text-indigo-400 transition-transform",
            open && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="px-3 pb-3">
          {hasCriteria && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {criteria.map((criterion, index) => {
                return (
                  <div
                    key={index}
                    className="bg-white border border-slate-200 rounded-md px-2.5 py-2 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-700 leading-snug min-w-0 break-words">
                        {criterion.criterion}
                      </span>
                    </div>

                    {criterion.remarks && (
                      <p className="text-[10px] text-slate-500 leading-snug mt-1.5 break-words">
                        {criterion.remarks}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {hasRemarks && (
            <div
              className={clsx(
                "bg-white border border-indigo-100 rounded-md px-2.5 py-2",
                hasCriteria && "mt-2"
              )}
            >
              <div className="text-[9px] font-semibold text-indigo-400 uppercase tracking-wide mb-0.5">
                Overall Remarks
              </div>

              <p className="text-[11px] text-slate-600 leading-relaxed">
                {overallRemarks}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── violation metadata ───────────────────────────────────────────────────────
const VIOLATION_META = {
  window_blur: {
    label: "Switched Away From Window",
    severity: "warn",
    icon: "M15 3h4a2 2 0 012 2v4M9 21H5a2 2 0 01-2-2v-4M21 3l-7 7M3 21l7-7",
  },

  window_focus: {
    label: "Returned To Window",
    severity: "info",
    icon: "M9 3H5a2 2 0 00-2 2v4m6 12H5a2 2 0 01-2-2v-4M15 21h4a2 2 0 002-2v-4M15 3l7 7M3 21l7-7",
  },

  tab_switch: {
    label: "Switched Tab / Left Page",
    severity: "high",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  },

  tab_visible: {
    label: "Returned To Tab",
    severity: "info",
    icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
  },

  fullscreen_enter: {
    label: "Entered Fullscreen",
    severity: "info",
    icon: "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4",
  },

  fullscreen_exit: {
    label: "Exited Fullscreen",
    severity: "high",
    icon: "M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4",
  },

  copy: {
    label: "Copied Content",
    severity: "high",
    icon: "M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z",
  },

  cut: {
    label: "Cut Content",
    severity: "high",
    icon: "M9.75 9.75L14.25 14.25M14.25 9.75L9.75 14.25M7 6a2 2 0 100-4 2 2 0 000 4zM7 22a2 2 0 100-4 2 2 0 000 4zM7 6c0 4 6 7 6 7m0 0c0 3-6 5-6 9",
  },

  paste: {
    label: "Pasted Content",
    severity: "high",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  },

  camera_off: {
    label: "Camera Turned Off",
    severity: "high",
    icon: "M3 3l18 18M9.5 9.5a3 3 0 004.243 4.243M15 10.5V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h3.5M15 13.5l5.447 3.276A1 1 0 0022 15.882V8.118a1 1 0 00-1.553-.894L15 10.5",
  },

  camera_on: {
    label: "Camera Turned On",
    severity: "info",
    icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
  },

  mic_off: {
    label: "Microphone Turned Off",
    severity: "high",
    icon: "M3 3l18 18M9 9v3a3 3 0 005.12 2.12M15 9.34V5a3 3 0 00-5.94-.6M5 10v2a7 7 0 0010.5 6.06M12 19v3m-4 0h8",
  },

  mic_on: {
    label: "Microphone Turned On",
    severity: "info",
    icon: "M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v3m-4 0h8",
  },
};

const SEVERITY_STYLE = {
  high: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    iconColor: "text-rose-500",
  },

  warn: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    iconColor: "text-amber-500",
  },

  info: {
    bg: "bg-slate-50",
    text: "text-slate-600",
    border: "border-slate-200",
    iconColor: "text-slate-400",
  },
};

const CONTENT_VIOLATION_TYPES =
  new Set(["copy", "cut", "paste"]);

function formatViolationTimestamp(ts) {
  if (!ts) return "";

  try {
    const d = new Date(ts);

    if (isNaN(d.getTime())) {
      return String(ts);
    }

    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch (_) {
    return String(ts);
  }
}

function ViolationRow({ violation }) {
  const type =
    violation.violation_type;

  const meta =
    VIOLATION_META[type] || {
      label:
        type ||
        "Unknown Violation",
      severity: "warn",
      icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
    };

  const style =
    SEVERITY_STYLE[
    meta.severity
    ] ||
    SEVERITY_STYLE.warn;

  const hasContent =
    CONTENT_VIOLATION_TYPES.has(
      type
    ) &&
    violation.content;

  return (
    <div
      className={clsx(
        "rounded-lg border px-3 py-2.5",
        style.bg,
        style.border
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 min-w-0">
          <svg
            className={clsx(
              "w-4 h-4 flex-shrink-0 mt-0.5",
              style.iconColor
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d={meta.icon}
            />
          </svg>

          <div className="min-w-0">
            <span
              className={clsx(
                "text-sm font-semibold",
                style.text
              )}
            >
              {meta.label}
            </span>

            {violation.section_name && (
              <span className="ml-1.5 text-xs text-slate-400">
                ·{" "}
                {
                  violation.section_name
                }
              </span>
            )}
          </div>
        </div>

        {violation.timestamp && (
          <span className="text-[11px] text-slate-400 whitespace-nowrap flex-shrink-0">
            {formatViolationTimestamp(
              violation.timestamp
            )}
          </span>
        )}
      </div>

      {hasContent && (
        <div className="mt-2 bg-white border border-slate-200 rounded-md px-3 py-2">
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">
            {type === "copy"
              ? "Copied Text"
              : type === "cut"
                ? "Cut Text"
                : "Pasted Text"}
          </div>

          <pre className="text-xs text-slate-700 whitespace-pre-wrap break-words font-mono leading-relaxed">
            {String(
              violation.content
            )}
          </pre>
        </div>
      )}
    </div>
  );
}

function ViolationsPanel({
  violations,
}) {
  const [open, setOpen] =
    useState(false);

  if (
    !Array.isArray(violations) ||
    violations.length === 0
  ) {
    return null;
  }

  const highCount =
    violations.filter(
      (violation) =>
        (VIOLATION_META[
          violation.violation_type
        ]?.severity ||
          "warn") === "high"
    ).length;

  return (
    <div className="mt-3 border border-rose-200 rounded-lg overflow-hidden bg-rose-50/40">
      <button
        type="button"
        onClick={() =>
          setOpen((previous) => !previous)
        }
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-rose-50 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-rose-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>

          <span className="text-sm font-semibold text-rose-700">
            {violations.length}{" "}
            Violation
            {violations.length !== 1
              ? "s"
              : ""}{" "}
            Detected
          </span>

          {highCount > 0 && (
            <span className="bg-rose-100 text-rose-700 text-[11px] px-2 py-0.5 rounded-full font-semibold">
              {highCount} high
            </span>
          )}
        </div>

        <svg
          className={clsx(
            "w-4 h-4 text-rose-400 transition-transform",
            open && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-2">
          {violations.map(
            (
              violation,
              index
            ) => (
              <ViolationRow
                key={
                  violation.id ??
                  index
                }
                violation={
                  violation
                }
              />
            )
          )}
        </div>
      )}
    </div>
  );
}

// ─── coding analysis panel ────────────────────────────────────────────────────
function CodingAnalysisPanel({
  analysis,
}) {
  const [open, setOpen] =
    useState(false);

  if (!analysis) {
    return null;
  }

  const indicators =
    analysis.performance_indicators ||
    {};

  const feedback =
    analysis.feedback || {};

  const indicatorKeys = [
    [
      "execution_time",
      "Execution Time",
    ],
    [
      "memory_usage",
      "Memory Usage",
    ],
    [
      "algorithmic_complexity",
      "Algorithmic Complexity",
    ],
    [
      "code_readability",
      "Code Readability",
    ],
    [
      "modularity_reusability",
      "Modularity & Reusability",
    ],
    [
      "use_of_optimization_techniques",
      "Optimization",
    ],
    [
      "language_proficiency",
      "Language Proficiency",
    ],
    [
      "problem_solving_ability",
      "Problem Solving",
    ],
    [
      "understanding_of_data_structures_and_algorithms",
      "DSA Understanding",
    ],
    [
      "application_of_software_design_principles",
      "Design Principles",
    ],
    [
      "error_handling_practices",
      "Error Handling",
    ],
    [
      "code_correctness",
      "Code Correctness",
    ],
    [
      "test_case_coverage",
      "Test Coverage",
    ],
    [
      "accuracy",
      "Accuracy",
    ],
  ];

  const counts = {
    Good: 0,
    Average: 0,
    "Needs Improvement": 0,
  };

  indicatorKeys.forEach(
    ([key]) => {
      const { label } =
        parseIndicatorLabel(
          indicators[key]
        );

      if (
        counts[label] !==
        undefined
      ) {
        counts[label]++;
      }
    }
  );

  return (
    <div className="mt-5 border border-slate-200 rounded-xl overflow-hidden bg-white">
      <button
        type="button"
        onClick={() =>
          setOpen(
            (previous) =>
              !previous
          )
        }
        className="w-full flex items-center justify-between px-5 py-3.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <svg
            className="w-4 h-4 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>

          <span className="text-sm font-semibold text-slate-700">
            Code Quality
            Analysis
          </span>

          <div className="flex gap-1.5 ml-1">
            {counts.Good > 0 && (
              <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium">
                {
                  counts.Good
                }{" "}
                Good
              </span>
            )}

            {counts.Average >
              0 && (
                <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">
                  {
                    counts.Average
                  }{" "}
                  Avg
                </span>
              )}

            {counts[
              "Needs Improvement"
            ] > 0 && (
                <span className="bg-rose-100 text-rose-700 text-xs px-2 py-0.5 rounded-full font-medium">
                  {
                    counts[
                    "Needs Improvement"
                    ]
                  }{" "}
                  NI
                </span>
              )}
          </div>
        </div>

        <svg
          className={clsx(
            "w-4 h-4 text-slate-400 transition-transform",
            open && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="p-5 space-y-5">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Performance Indicators
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {indicatorKeys.map(
                ([key, label]) => {
                  const raw =
                    indicators[
                    key
                    ];

                  const {
                    label: level,
                    detail,
                  } =
                    parseIndicatorLabel(
                      raw
                    );

                  return (
                    <div
                      key={key}
                      className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-600">
                          {
                            label
                          }
                        </span>

                        <IndicatorPill
                          label={
                            level
                          }
                        />
                      </div>

                      {detail && (
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {
                            detail
                          }
                        </p>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {(feedback.strengths_observed ||
            feedback.areas_for_improvement ||
            feedback.suggested_topics_for_revision) && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Feedback
                </p>

                {feedback.strengths_observed && (
                  <div className="flex gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                    <svg
                      className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>

                    <div>
                      <p className="text-xs font-semibold text-emerald-700 mb-0.5">
                        Strengths
                      </p>

                      <p className="text-xs text-emerald-800 leading-relaxed">
                        {
                          feedback.strengths_observed
                        }
                      </p>
                    </div>
                  </div>
                )}

                {feedback.areas_for_improvement && (
                  <div className="flex gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
                    <svg
                      className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>

                    <div>
                      <p className="text-xs font-semibold text-amber-700 mb-0.5">
                        Areas for
                        Improvement
                      </p>

                      <p className="text-xs text-amber-800 leading-relaxed">
                        {
                          feedback.areas_for_improvement
                        }
                      </p>
                    </div>
                  </div>
                )}

                {feedback.suggested_topics_for_revision && (
                  <div className="flex gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
                    <svg
                      className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>

                    <div>
                      <p className="text-xs font-semibold text-blue-700 mb-0.5">
                        Suggested
                        Topics
                      </p>

                      <p className="text-xs text-blue-800 leading-relaxed">
                        {
                          feedback.suggested_topics_for_revision
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
        </div>
      )}
    </div>
  );
}

// ─── test case result row ─────────────────────────────────────────────────────
function TestCaseRow({
  tc,
  idx,
}) {
  const [open, setOpen] =
    useState(false);

  const passed = tc.passed;

  return (
    <div
      className={clsx(
        "border rounded-lg overflow-hidden text-xs",
        passed
          ? "border-emerald-200"
          : "border-rose-200"
      )}
    >
      <button
        type="button"
        onClick={() =>
          setOpen(
            (previous) =>
              !previous
          )
        }
        className={clsx(
          "w-full flex items-center justify-between px-3 py-2 font-medium",
          passed
            ? "bg-emerald-50 text-emerald-800"
            : "bg-rose-50 text-rose-800"
        )}
      >
        <span className="flex items-center gap-2">
          {passed ? (
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : (
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}

          Test Case {idx + 1}
        </span>

        <svg
          className={clsx(
            "w-3.5 h-3.5 transition-transform opacity-60",
            open && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="px-3 py-2.5 bg-white space-y-2 border-t border-slate-100">
          {tc.input !==
            undefined && (
              <div>
                <span className="text-slate-500 font-medium">
                  Input:{" "}
                </span>

                <code className="text-slate-700 bg-slate-50 px-1.5 py-0.5 rounded">
                  {String(
                    tc.input
                  )}
                </code>
              </div>
            )}

          <div>
            <span className="text-slate-500 font-medium">
              Expected:{" "}
            </span>

            <code className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
              {String(
                tc.expectedOutput ??
                tc.expected_output ??
                ""
              )}
            </code>
          </div>

          <div>
            <span className="text-slate-500 font-medium">
              Actual:{" "}
            </span>

            <code
              className={clsx(
                "px-1.5 py-0.5 rounded",
                passed
                  ? "text-emerald-700 bg-emerald-50"
                  : "text-rose-700 bg-rose-50"
              )}
            >
              {String(
                tc.actualOutput ??
                tc.actual_output ??
                ""
              )}
            </code>
          </div>

          {tc.error && (
            <div>
              <span className="text-rose-500 font-medium">
                Error:{" "}
              </span>

              <code className="text-rose-700">
                {tc.error}
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── main component ───────────────────────────────────────────────────────────
export default function ResultPage() {
  const [loading, setLoading] =
    useState(true);

  const [
    resultData,
    setResultData,
  ] = useState(null);

  const [
    selectedSectionsToDisplay,
    setSelectedSectionsToDisplay,
  ] = useState(["All"]);

  const [error, setError] =
    useState(null);

  const navigate =
    useNavigate();

  const {
    testId,
    scheduleId,
  } = useParams();

  const studentId =
    JSON.parse(
      localStorage.getItem(
        "userData"
      )
    )?.user_id;

  useEffect(() => {
    const fetchResultFromAPI =
      async () => {
        try {
          const response =
            await handleSeeStudentWiseResult(
              testId,
              scheduleId,
              studentId
            );

          if (
            response.success &&
            response.data
          ) {
            setResultData(
              response.data
            );
          } else {
            throw new Error(
              response.message ||
              "Failed to load result"
            );
          }
        } catch (err) {
          setError(
            err.message ||
            "Error fetching result"
          );

          setResultData(null);
        } finally {
          setLoading(false);
        }
      };

    fetchResultFromAPI();
  }, [
    testId,
    scheduleId,
    studentId,
  ]);

  useEffect(() => {
    const handleContextMenu = (
      event
    ) =>
      event.preventDefault();

    const handleSelectStart = (
      event
    ) =>
      event.preventDefault();

    const handleDragStart = (
      event
    ) =>
      event.preventDefault();

    const handleKeyDown = (
      event
    ) => {
      if (
        (event.ctrlKey &&
          (event.key === "a" ||
            event.key === "c" ||
            event.key === "x" ||
            event.key === "s" ||
            event.key === "p" ||
            event.key === "u")) ||
        event.key === "F12" ||
        (event.ctrlKey &&
          event.shiftKey &&
          event.key === "I")
      ) {
        event.preventDefault();
        return false;
      }
    };

    document.addEventListener(
      "contextmenu",
      handleContextMenu
    );

    document.addEventListener(
      "selectstart",
      handleSelectStart
    );

    document.addEventListener(
      "dragstart",
      handleDragStart
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    document.onkeydown =
      function (event) {
        if (
          event.keyCode === 123 ||
          (event.ctrlKey &&
            event.shiftKey &&
            event.keyCode === 73)
        ) {
          event.preventDefault();
          return false;
        }
      };

    return () => {
      document.removeEventListener(
        "contextmenu",
        handleContextMenu
      );

      document.removeEventListener(
        "selectstart",
        handleSelectStart
      );

      document.removeEventListener(
        "dragstart",
        handleDragStart
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  const normalize = (value) =>
    value
      ?.toString()
      ?.replace(
        /<[^>]*>/g,
        ""
      )
      ?.replace(
        /&nbsp;/g,
        " "
      )
      ?.replace(
        /[\s\n\r\t]+/g,
        " "
      )
      ?.trim()
      ?.toLowerCase() ||
    "";

  const isOptionSelected = (
    option,
    givenArr
  ) =>
    Array.isArray(
      givenArr
    ) &&
    givenArr.some(
      (given) =>
        normalize(option) ===
        normalize(
          String(given)
        )
    );

  const isCorrectOption = (
    option,
    correctArr
  ) =>
    Array.isArray(
      correctArr
    ) &&
    correctArr.some(
      (correct) =>
        normalize(option) ===
        normalize(
          String(correct)
        )
    );

  const isEmptyAnswer = (
    value
  ) => {
    if (value == null) {
      return true;
    }

    if (
      Array.isArray(value)
    ) {
      return (
        value.length === 0
      );
    }

    return (
      String(value).trim() ===
      ""
    );
  };

  const codingAnalysisMap =
    (() => {
      const map = {};

      try {
        const evaluationArray =
          resultData
            ?.coding_analysis
            ?.analysis_response
            ?.response
            ?.evaluation ||
          resultData
            ?.coding_analysis
            ?.analysis_response
            ?.evaluation ||
          [];

        evaluationArray.forEach(
          (item) => {
            if (
              item?.question_id !=
              null
            ) {
              map[
                String(
                  item.question_id
                )
              ] = item;
            }
          }
        );
      } catch (_) { }

      return map;
    })();

  if (loading) {
    return (
      <RootLayout title="My Result">
        <div className="w-full flex justify-center items-center p-10">
          <Spinner />
        </div>
      </RootLayout>
    );
  }

  const handleSectionsToDisplayChange =
    (sectionName) => {
      setSelectedSectionsToDisplay(
        (previous) => {
          let next = [
            ...previous,
          ];

          if (
            sectionName ===
            "All"
          ) {
            next = ["All"];
          } else {
            const isAllSelected =
              previous.includes(
                "All"
              );

            const isSectionSelected =
              previous.includes(
                sectionName
              );

            if (
              isAllSelected
            ) {
              next = [
                sectionName,
              ];
            } else if (
              isSectionSelected
            ) {
              next =
                previous.filter(
                  (name) =>
                    name !==
                    sectionName
                );
            } else {
              next = [
                ...previous,
                sectionName,
              ];
            }
          }

          if (
            next.length === 0
          ) {
            toast.error(
              "At least one section must be selected."
            );

            return ["All"];
          }

          return next;
        }
      );
    };

  if (!resultData) {
    return (
      <RootLayout title="My Result">
        <div className="w-full flex flex-col justify-center items-center p-10 space-y-6">
          <FaRegSadCry className="text-6xl text-slate-300" />

          <h2 className="text-2xl font-semibold text-slate-700">
            No Result Found
          </h2>

          <p className="text-sm text-slate-500 text-center max-w-md">
            {error}
          </p>

          <Button
            label="Go back"
            onClick={() =>
              navigate(-1)
            }
          />
        </div>
      </RootLayout>
    );
  }

  const {
    exam_name,
    name,
    phone_number,
    students_answers,
  } = resultData;

  const psychometricSection =
    students_answers.filter(
      (section) =>
        section.section_type ===
        "psychometric"
    );

  const psychometricQuestionCount =
    psychometricSection.reduce(
      (accumulator, section) =>
        accumulator +
        (section.answers
          ?.length || 0),
      0
    );

  const psychometricAverageMarks =
    psychometricQuestionCount >
      0
      ? (
        resultData.psychometric_marks /
        psychometricQuestionCount
      ).toFixed(2)
      : null;

  const buildPsychometricRows = (
    section
  ) => {
    const allPsyAnswers =
      (section.answers || []).map(
        (answer) => ({
          section_name:
            section.section_name,
          question_text:
            answer.question_text,
          answer_given:
            answer.answer_given,
          traits:
            answer.traits,
          question_type:
            answer.question_type,
          marks_obtained:
            answer.marks_obtained ??
            0,
        })
      );

    const mapQuestionType = (
      questionType
    ) => {
      if (
        questionType === "1" ||
        questionType === 1
      ) {
        return "Reverse";
      }

      if (
        questionType === "2" ||
        questionType === 2
      ) {
        return "Forward";
      }

      return String(
        questionType ?? ""
      );
    };

    const traitStats =
      allPsyAnswers.reduce(
        (
          accumulator,
          row
        ) => {
          const trait =
            row.traits ||
            "Unknown";

          if (
            !accumulator[
            trait
            ]
          ) {
            accumulator[
              trait
            ] = {
              sum: 0,
              count: 0,
            };
          }

          accumulator[
            trait
          ].sum +=
            row.marks_obtained;

          accumulator[
            trait
          ].count += 1;

          return accumulator;
        },
        {}
      );

    const traitAverages =
      Object.entries(
        traitStats
      ).reduce(
        (
          accumulator,
          [
            trait,
            {
              sum,
              count,
            },
          ]
        ) => {
          accumulator[
            trait
          ] =
            count > 0
              ? sum / count
              : 0;

          return accumulator;
        },
        {}
      );

    return allPsyAnswers.map(
      (row, index) => ({
        "Serial No.":
          index + 1,

        Question:
          row.question_text,

        Response:
          row.answer_given,

        Trait:
          row.traits,

        "Forward/Reverse":
          mapQuestionType(
            row.question_type
          ),

        Score:
          row.marks_obtained,

        Average:
          row.traits &&
            traitAverages[
            row.traits
            ] != null
            ? Number(
              traitAverages[
                row.traits
              ].toFixed(2)
            )
            : "",
      })
    );
  };

  const handleExportPsychometric =
    (section) => {
      const rows =
        buildPsychometricRows(
          section
        );

      if (!rows.length) {
        toast.info(
          "No psychometric answers to export"
        );
        return;
      }

      const workbook =
        XLSX.utils.book_new();

      const worksheet =
        XLSX.utils.json_to_sheet(
          rows,
          {
            header: [
              "Serial No.",
              "Question",
              "Response",
              "Trait",
              "Forward/Reverse",
              "Score",
              "Average",
            ],
          }
        );

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Psychometrics"
      );

      XLSX.writeFile(
        workbook,
        `psychometric_result_${testId}_${studentId}_${section.uuid}.xlsx`
      );
    };

  const summaryItems = [
    {
      label: "Total",
      value:
        resultData.total_marks ??
        "—",
      color:
        "text-slate-800",
    },

    {
      label:
        "Non-Coding",
      value:
        resultData.non_coding_marks ??
        "—",
      color:
        "text-blue-700",
    },

    {
      label: "Coding",
      value:
        resultData.coding_marks ??
        "—",
      color:
        "text-violet-700",
    },

    ...(resultData.psychometric_marks !=
      null
      ? [
        {
          label:
            "Psychometric",
          value:
            resultData.psychometric_marks,
          color:
            "text-teal-700",
        },
      ]
      : []),
  ];

  const noSelect = {
    userSelect: "none",
    WebkitUserSelect:
      "none",
    MozUserSelect: "none",
    msUserSelect: "none",
  };

  return (
    <RootLayout title="My Result">
      <div
        className="p-4 md:p-7 space-y-7 max-w-5xl mx-auto"
        style={{
          ...noSelect,
          pointerEvents:
            "auto",
        }}
        onContextMenu={(event) =>
          event.preventDefault()
        }
        onMouseDown={(event) =>
          event.preventDefault()
        }
      >
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h2
              className="text-2xl font-bold text-slate-900 leading-snug"
              style={
                noSelect
              }
            >
              {exam_name}
            </h2>

            <div
              className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500"
              style={
                noSelect
              }
            >
              <span>
                <span className="font-medium text-slate-700">
                  Student:
                </span>{" "}
                {name}
              </span>

              <span>
                <span className="font-medium text-slate-700">
                  Phone:
                </span>{" "}
                {
                  phone_number
                }
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-100">
            {summaryItems.map(
              (item) => (
                <div
                  key={
                    item.label
                  }
                  className="px-5 py-4 text-center"
                  style={
                    noSelect
                  }
                >
                  <div
                    className={clsx(
                      "text-2xl font-bold tabular-nums",
                      item.color
                    )}
                  >
                    {
                      item.value
                    }
                  </div>

                  <div className="text-xs text-slate-400 mt-0.5 font-medium uppercase tracking-wide">
                    {
                      item.label
                    }
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {
              section_name:
                "All",
            },
            ...students_answers,
          ].map(
            (
              section,
              index
            ) => (
              <button
                key={
                  index
                }
                type="button"
                className={clsx(
                  "px-4 py-1.5 rounded-full text-sm font-medium border transition-all",

                  selectedSectionsToDisplay.includes(
                    section.section_name
                  )
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-300 hover:border-slate-400 hover:text-slate-800"
                )}
                onClick={() =>
                  handleSectionsToDisplayChange(
                    section.section_name
                  )
                }
              >
                {
                  section.section_name
                }
              </button>
            )
          )}
        </div>

        {students_answers
          .filter(
            (section) => {
              if (
                selectedSectionsToDisplay.length ===
                0
              ) {
                return true;
              }

              if (
                selectedSectionsToDisplay.includes(
                  "All"
                )
              ) {
                return true;
              }

              return selectedSectionsToDisplay.includes(
                section.section_name
              );
            }
          )
          .map(
            (
              section,
              secIdx
            ) => {
              let sectionMarks =
                0;

              if (
                section.section_type ===
                "non-coding"
              ) {
                sectionMarks =
                  section.answers?.reduce(
                    (
                      sum,
                      answer
                    ) => {
                      if (
                        answer.question_type ===
                        "grouped" &&
                        Array.isArray(
                          answer.children
                        )
                      ) {
                        return (
                          sum +
                          answer.children.reduce(
                            (
                              childSum,
                              child
                            ) =>
                              childSum +
                              (child.marks_obtained ??
                                0),
                            0
                          )
                        );
                      }

                      return (
                        sum +
                        (answer.marks_obtained ??
                          0)
                      );
                    },
                    0
                  ) ?? 0;
              } else {
                sectionMarks =
                  section.answers?.reduce(
                    (
                      sum,
                      answer
                    ) =>
                      sum +
                      (answer.marks_obtained ??
                        0),
                    0
                  ) ?? 0;
              }

              const isPsychometric =
                section.section_type ===
                "psychometric";

              const psychometricSectionAvg =
                isPsychometric &&
                  psychometricAverageMarks !==
                  null
                  ? psychometricAverageMarks
                  : null;

              let questionCounter =
                0;

              return (
                <div
                  key={
                    secIdx
                  }
                  className="space-y-4"
                  style={
                    noSelect
                  }
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-slate-800">
                        {
                          section.section_name
                        }
                      </h3>

                      <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-semibold uppercase tracking-wide">
                        {
                          section.section_type
                        }
                      </span>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2 shadow-sm">
                        <span className="text-sm text-slate-500">
                          Section
                          Score
                        </span>

                        <span className="text-lg font-bold text-slate-900 tabular-nums">
                          {
                            sectionMarks
                          }
                        </span>
                      </div>

                      {isPsychometric &&
                        psychometricSectionAvg !==
                        null && (
                          <div className="flex items-center gap-2 bg-white border border-teal-200 rounded-lg px-4 py-2 shadow-sm">
                            <span className="text-sm text-teal-600">
                              Avg
                              Psychometric
                            </span>

                            <span className="text-lg font-bold text-teal-700 tabular-nums">
                              {
                                psychometricSectionAvg
                              }
                            </span>
                          </div>
                        )}

                      {isPsychometric && (
                        <button
                          type="button"
                          onClick={() =>
                            handleExportPsychometric(
                              section
                            )
                          }
                          className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={
                              2
                            }
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>

                          Export
                          Excel
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="h-px bg-slate-200" />

                  {section.answers
                    ?.length >
                    0 ? (
                    <div className="space-y-4">
                      {section.answers.map(
                        (
                          ans,
                          qIdx
                        ) => {
                          if (
                            section.section_type ===
                            "psychometric"
                          ) {
                            questionCounter +=
                              1;

                            const traitsArray =
                              Array.isArray(
                                ans.traits
                              )
                                ? ans.traits
                                : typeof ans.traits ===
                                  "string"
                                  ? ans.traits
                                    .split(
                                      ","
                                    )
                                    .map(
                                      (
                                        trait
                                      ) =>
                                        trait.trim()
                                    )
                                  : [];

                            const hasAnswer =
                              !isEmptyAnswer(
                                ans.answer_given
                              );

                            return (
                              <div
                                key={
                                  qIdx
                                }
                                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3"
                                style={
                                  noSelect
                                }
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
                                    <span className="text-slate-400 font-medium mr-1.5">
                                      Q
                                      {
                                        questionCounter
                                      }
                                      .
                                    </span>

                                    <HtmlRenderer
                                      html={
                                        ans.question_text
                                      }
                                    />
                                  </div>

                                  <div className="flex-shrink-0 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-center min-w-[52px]">
                                    <div className="text-base font-bold text-slate-800 tabular-nums">
                                      {ans.marks_obtained ??
                                        0}
                                    </div>

                                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">
                                      marks
                                    </div>
                                  </div>
                                </div>

                                <div className="text-sm text-slate-700">
                                  <span className="font-medium text-slate-500 mr-1.5">
                                    Response:
                                  </span>

                                  {hasAnswer ? (
                                    Array.isArray(
                                      ans.answer_given
                                    ) ? (
                                      ans.answer_given.map(
                                        (
                                          answer,
                                          index
                                        ) => (
                                          <span
                                            key={
                                              index
                                            }
                                          >
                                            <HtmlRenderer
                                              html={String(
                                                answer
                                              )}
                                            />
                                          </span>
                                        )
                                      )
                                    ) : (
                                      <HtmlRenderer
                                        html={String(
                                          ans.answer_given
                                        )}
                                      />
                                    )
                                  ) : (
                                    <span className="italic text-slate-400">
                                      Not
                                      answered
                                    </span>
                                  )}
                                </div>

                                {traitsArray.length >
                                  0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                      {traitsArray.map(
                                        (
                                          trait,
                                          index
                                        ) => (
                                          <span
                                            key={
                                              index
                                            }
                                            className="inline-block bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-0.5 rounded-full border border-blue-100"
                                          >
                                            {
                                              trait
                                            }
                                          </span>
                                        )
                                      )}
                                    </div>
                                  )}

                                <ViolationsPanel
                                  violations={
                                    ans.violations
                                  }
                                />
                              </div>
                            );
                          }

                          if (
                            section.section_type ===
                            "non-coding" &&
                            ans.group
                          ) {
                            return (
                              <div
                                key={`group-${qIdx}`}
                                className="space-y-3"
                                style={
                                  noSelect
                                }
                              >
                                {ans.children?.map(
                                  (
                                    child,
                                    childIdx
                                  ) => {
                                    questionCounter +=
                                      1;

                                    const isChildSubjective =
                                      String(
                                        child.question_type
                                      ).toLowerCase() ===
                                      "fill";

                                    const options =
                                      child.options ||
                                      [];

                                    const correct =
                                      child.correct_answer ||
                                      [];

                                    const hasAnswer =
                                      !isEmptyAnswer(
                                        child.answer_given
                                      );

                                    const answerGiven =
                                      hasAnswer
                                        ? Array.isArray(
                                          child.answer_given
                                        )
                                          ? child.answer_given
                                          : [
                                            child.answer_given,
                                          ]
                                        : [];

                                    return (
                                      <div
                                        key={
                                          childIdx
                                        }
                                        className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm"
                                        style={
                                          noSelect
                                        }
                                      >
                                        <div className="bg-indigo-50 border-b border-indigo-100 px-5 py-3">
                                          <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wide">
                                              Passage
                                              /
                                              Context
                                            </span>
                                          </div>

                                          <div className="text-sm text-indigo-900 leading-relaxed">
                                            <HtmlRenderer
                                              html={
                                                ans.question_text
                                              }
                                            />
                                          </div>
                                        </div>

                                        <div className="p-5 space-y-4">
                                          <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
                                              <span className="text-slate-400 font-medium mr-1.5">
                                                Q
                                                {
                                                  questionCounter
                                                }
                                                .
                                              </span>

                                              <HtmlRenderer
                                                html={
                                                  child.question_text
                                                }
                                              />

                                              {isChildSubjective && (
                                                <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                                                  {getDisplayQuestionType(
                                                    child.question_type
                                                  )}
                                                </span>
                                              )}
                                            </div>

                                            <div
                                              className={clsx(
                                                "flex-shrink-0 rounded-lg px-3 py-1.5 text-center min-w-[52px] border",

                                                child.marks_obtained >
                                                  0
                                                  ? "bg-emerald-50 border-emerald-200"
                                                  : "bg-slate-50 border-slate-200"
                                              )}
                                            >
                                              <div
                                                className={clsx(
                                                  "text-base font-bold tabular-nums",

                                                  child.marks_obtained >
                                                    0
                                                    ? "text-emerald-700"
                                                    : "text-slate-500"
                                                )}
                                              >
                                                {child.marks_obtained ??
                                                  0}
                                              </div>

                                              <div className="text-[10px] text-slate-400 uppercase tracking-wide">
                                                marks
                                              </div>
                                            </div>
                                          </div>

                                          {isChildSubjective ? (
                                            <>
                                              <div className="bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100 text-sm text-slate-700">
                                                <div className="text-xs text-slate-400 font-semibold mb-1 uppercase tracking-wide">
                                                  Your
                                                  Answer
                                                </div>

                                                {hasAnswer ? (
                                                  Array.isArray(
                                                    child.answer_given
                                                  ) ? (
                                                    child.answer_given.map(
                                                      (
                                                        answer,
                                                        index
                                                      ) => (
                                                        <div
                                                          key={
                                                            index
                                                          }
                                                          className="whitespace-pre-wrap"
                                                        >
                                                          <HtmlRenderer
                                                            html={String(
                                                              answer
                                                            )}
                                                          />
                                                        </div>
                                                      )
                                                    )
                                                  ) : (
                                                    <div className="whitespace-pre-wrap">
                                                      <HtmlRenderer
                                                        html={String(
                                                          child.answer_given
                                                        )}
                                                      />
                                                    </div>
                                                  )
                                                ) : (
                                                  <span className="text-xs italic text-slate-400">
                                                    Not
                                                    answered
                                                  </span>
                                                )}
                                              </div>

                                              <SubjectiveEvaluationPanel
                                                criteria={
                                                  child.evaluation_criteria
                                                }
                                                overallRemarks={
                                                  child.overall_remarks
                                                }
                                              />
                                            </>
                                          ) : (
                                            <>
                                              <div className="flex flex-wrap gap-2">
                                                {options.map(
                                                  (
                                                    option,
                                                    optionIndex
                                                  ) => {
                                                    const selected =
                                                      isOptionSelected(
                                                        option,
                                                        answerGiven
                                                      );

                                                    const correctOption =
                                                      isCorrectOption(
                                                        option,
                                                        correct
                                                      );

                                                    return (
                                                      <span
                                                        key={
                                                          optionIndex
                                                        }
                                                        className={clsx(
                                                          "px-3 py-1.5 rounded-lg border text-sm font-medium transition",

                                                          selected &&
                                                          correctOption &&
                                                          "bg-emerald-100 border-emerald-400 text-emerald-900",

                                                          selected &&
                                                          !correctOption &&
                                                          "bg-rose-100 border-rose-400 text-rose-900",

                                                          !selected &&
                                                          correctOption &&
                                                          "bg-emerald-50 border-emerald-200 text-emerald-700",

                                                          !selected &&
                                                          !correctOption &&
                                                          "bg-slate-50 border-slate-200 text-slate-600"
                                                        )}
                                                        style={
                                                          noSelect
                                                        }
                                                      >
                                                        <HtmlRenderer
                                                          html={
                                                            option
                                                          }
                                                        />
                                                      </span>
                                                    );
                                                  }
                                                )}
                                              </div>

                                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                                <div className="bg-emerald-50 rounded-lg px-3 py-2 border border-emerald-100">
                                                  <div className="text-xs text-emerald-500 font-semibold mb-1 uppercase tracking-wide">
                                                    Correct
                                                    Answer
                                                  </div>

                                                  <div className="flex flex-wrap gap-1">
                                                    {correct.length ? (
                                                      correct.map(
                                                        (
                                                          correctAnswer,
                                                          index
                                                        ) => (
                                                          <span
                                                            key={
                                                              index
                                                            }
                                                            className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-medium"
                                                          >
                                                            <HtmlRenderer
                                                              html={String(
                                                                correctAnswer
                                                              )}
                                                            />
                                                          </span>
                                                        )
                                                      )
                                                    ) : (
                                                      <span className="text-xs italic text-slate-400">
                                                        Not
                                                        set
                                                      </span>
                                                    )}
                                                  </div>
                                                </div>

                                                <div className="bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                                                  <div className="text-xs text-slate-400 font-semibold mb-1 uppercase tracking-wide">
                                                    Your
                                                    Answer
                                                  </div>

                                                  <div className="flex flex-wrap gap-1">
                                                    {hasAnswer ? (
                                                      answerGiven.map(
                                                        (
                                                          given,
                                                          index
                                                        ) => {
                                                          const matching =
                                                            correct.some(
                                                              (
                                                                correctAnswer
                                                              ) =>
                                                                normalize(
                                                                  String(
                                                                    given
                                                                  )
                                                                ) ===
                                                                normalize(
                                                                  String(
                                                                    correctAnswer
                                                                  )
                                                                )
                                                            );

                                                          return (
                                                            <span
                                                              key={
                                                                index
                                                              }
                                                              className={clsx(
                                                                "px-2 py-0.5 rounded text-xs font-medium",

                                                                matching
                                                                  ? "bg-emerald-100 text-emerald-800"
                                                                  : "bg-rose-100 text-rose-800"
                                                              )}
                                                            >
                                                              <HtmlRenderer
                                                                html={String(
                                                                  given
                                                                )}
                                                              />
                                                            </span>
                                                          );
                                                        }
                                                      )
                                                    ) : (
                                                      <span className="text-xs italic text-slate-400">
                                                        Not
                                                        answered
                                                      </span>
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
                                            </>
                                          )}

                                          {!isChildSubjective &&
                                            (child.answer_explanation_text ||
                                              ans.answer_explanation_text) && (
                                              <div
                                                className="bg-amber-50 border-l-3 border-amber-300 rounded-r-lg pl-4 pr-3 py-2.5 text-sm"
                                                style={{
                                                  borderLeftWidth:
                                                    3,
                                                }}
                                              >
                                                <span className="font-semibold text-amber-700">
                                                  Explanation:{" "}
                                                </span>

                                                <HtmlRenderer
                                                  html={
                                                    child.answer_explanation_text ||
                                                    ans.answer_explanation_text
                                                  }
                                                />
                                              </div>
                                            )}

                                          <ViolationsPanel
                                            violations={[
                                              ...(Array.isArray(
                                                child.violations
                                              )
                                                ? child.violations
                                                : []),

                                              ...(Array.isArray(
                                                ans.violations
                                              )
                                                ? ans.violations
                                                : []),
                                            ]}
                                          />
                                        </div>
                                      </div>
                                    );
                                  }
                                )}
                              </div>
                            );
                          }

                          if (
                            section.section_type ===
                            "non-coding" &&
                            !ans.group
                          ) {
                            questionCounter +=
                              1;

                            const isSubjective =
                              String(
                                ans.question_type
                              ).toLowerCase() ===
                              "fill";

                            const options =
                              ans.options ||
                              [];

                            const correct =
                              ans.correct_answer ||
                              [];

                            const hasAnswer =
                              !isEmptyAnswer(
                                ans.answer_given
                              );

                            const answerGiven =
                              hasAnswer
                                ? Array.isArray(
                                  ans.answer_given
                                )
                                  ? ans.answer_given
                                  : [
                                    ans.answer_given,
                                  ]
                                : [];

                            return (
                              <div
                                key={
                                  qIdx
                                }
                                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4"
                                style={
                                  noSelect
                                }
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
                                    <span className="text-slate-400 font-medium mr-1.5">
                                      Q
                                      {
                                        questionCounter
                                      }
                                      .
                                    </span>

                                    <HtmlRenderer
                                      html={
                                        ans.question_text
                                      }
                                    />

                                    {isSubjective && (
                                      <span className="ml-2 text-[10px] font-semibold uppercase tracking-wide bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                                        {getDisplayQuestionType(
                                          ans.question_type
                                        )}
                                      </span>
                                    )}
                                  </div>

                                  <div
                                    className={clsx(
                                      "flex-shrink-0 rounded-lg px-3 py-1.5 text-center min-w-[52px] border",

                                      (ans.marks_obtained ??
                                        0) >
                                        0
                                        ? "bg-emerald-50 border-emerald-200"
                                        : (ans.marks_obtained ??
                                          0) <
                                          0
                                          ? "bg-rose-50 border-rose-200"
                                          : "bg-slate-50 border-slate-200"
                                    )}
                                  >
                                    <div
                                      className={clsx(
                                        "text-base font-bold tabular-nums",

                                        (ans.marks_obtained ??
                                          0) >
                                          0
                                          ? "text-emerald-700"
                                          : (ans.marks_obtained ??
                                            0) <
                                            0
                                            ? "text-rose-600"
                                            : "text-slate-500"
                                      )}
                                    >
                                      {ans.marks_obtained ??
                                        0}
                                    </div>

                                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">
                                      marks
                                    </div>
                                  </div>
                                </div>

                                {!isSubjective &&
                                  ans.answer_explanation_text && (
                                    <div
                                      className="bg-amber-50 border-l-3 border-amber-300 rounded-r-lg pl-4 pr-3 py-2.5 text-sm"
                                      style={{
                                        borderLeftWidth:
                                          3,
                                      }}
                                    >
                                      <span className="font-semibold text-amber-700">
                                        Explanation:{" "}
                                      </span>

                                      <HtmlRenderer
                                        html={
                                          ans.answer_explanation_text
                                        }
                                      />
                                    </div>
                                  )}

                                {isSubjective ? (
                                  <>
                                    <div className="bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100 text-sm text-slate-700">
                                      <div className="text-xs text-slate-400 font-semibold mb-1 uppercase tracking-wide">
                                        Your
                                        Answer
                                      </div>

                                      {hasAnswer ? (
                                        answerGiven.map(
                                          (
                                            given,
                                            index
                                          ) => (
                                            <div
                                              key={
                                                index
                                              }
                                              className="whitespace-pre-wrap"
                                            >
                                              <HtmlRenderer
                                                html={String(
                                                  given
                                                )}
                                              />
                                            </div>
                                          )
                                        )
                                      ) : (
                                        <span className="text-xs italic text-slate-400">
                                          Not
                                          answered
                                        </span>
                                      )}
                                    </div>

                                    <SubjectiveEvaluationPanel
                                      criteria={
                                        ans.evaluation_criteria
                                      }
                                      overallRemarks={
                                        ans.overall_remarks
                                      }
                                    />
                                  </>
                                ) : (
                                  <>
                                    <div className="flex flex-wrap gap-2">
                                      {options.map(
                                        (
                                          option,
                                          index
                                        ) => {
                                          const selected =
                                            isOptionSelected(
                                              option,
                                              answerGiven
                                            );

                                          const correctOption =
                                            isCorrectOption(
                                              option,
                                              correct
                                            );

                                          return (
                                            <span
                                              key={
                                                index
                                              }
                                              className={clsx(
                                                "px-3 py-1.5 rounded-lg border text-sm font-medium transition",

                                                selected &&
                                                correctOption &&
                                                "bg-emerald-100 border-emerald-400 text-emerald-900",

                                                selected &&
                                                !correctOption &&
                                                "bg-rose-100 border-rose-400 text-rose-900",

                                                !selected &&
                                                correctOption &&
                                                "bg-emerald-50 border-emerald-200 text-emerald-700",

                                                !selected &&
                                                !correctOption &&
                                                "bg-slate-50 border-slate-200 text-slate-600"
                                              )}
                                              style={
                                                noSelect
                                              }
                                            >
                                              <HtmlRenderer
                                                html={
                                                  option
                                                }
                                              />
                                            </span>
                                          );
                                        }
                                      )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                      <div className="bg-emerald-50 rounded-lg px-3 py-2 border border-emerald-100">
                                        <div className="text-xs text-emerald-500 font-semibold mb-1 uppercase tracking-wide">
                                          Correct
                                          Answer
                                        </div>

                                        <div className="flex flex-wrap gap-1">
                                          {correct.length ? (
                                            correct.map(
                                              (
                                                correctAnswer,
                                                index
                                              ) => (
                                                <span
                                                  key={
                                                    index
                                                  }
                                                  className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-medium"
                                                >
                                                  <HtmlRenderer
                                                    html={String(
                                                      correctAnswer
                                                    )}
                                                  />
                                                </span>
                                              )
                                            )
                                          ) : (
                                            <span className="text-xs italic text-slate-400">
                                              Not
                                              set
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      <div className="bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                                        <div className="text-xs text-slate-400 font-semibold mb-1 uppercase tracking-wide">
                                          Your
                                          Answer
                                        </div>

                                        <div className="flex flex-wrap gap-1">
                                          {hasAnswer ? (
                                            answerGiven.map(
                                              (
                                                given,
                                                index
                                              ) => {
                                                const matching =
                                                  correct.some(
                                                    (
                                                      correctAnswer
                                                    ) =>
                                                      normalize(
                                                        String(
                                                          given
                                                        )
                                                      ) ===
                                                      normalize(
                                                        String(
                                                          correctAnswer
                                                        )
                                                      )
                                                  );

                                                return (
                                                  <span
                                                    key={
                                                      index
                                                    }
                                                    className={clsx(
                                                      "px-2 py-0.5 rounded text-xs font-medium",

                                                      matching
                                                        ? "bg-emerald-100 text-emerald-800"
                                                        : "bg-rose-100 text-rose-800"
                                                    )}
                                                  >
                                                    <HtmlRenderer
                                                      html={String(
                                                        given
                                                      )}
                                                    />
                                                  </span>
                                                );
                                              }
                                            )
                                          ) : (
                                            <span className="text-xs italic text-slate-400">
                                              Not
                                              answered
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}

                                <ViolationsPanel
                                  violations={
                                    ans.violations
                                  }
                                />
                              </div>
                            );
                          }

                          if (
                            section.section_type ===
                            "coding"
                          ) {
                            questionCounter +=
                              1;

                            const hasAnswer =
                              !isEmptyAnswer(
                                ans.answer_given
                              );

                            const testCasesResult =
                              ans.test_cases_result ||
                              [];

                            const passedCount =
                              testCasesResult.filter(
                                (
                                  testCase
                                ) =>
                                  testCase.passed
                              ).length;

                            const totalCount =
                              testCasesResult.length;

                            const inlineAnalysis =
                              ans.analysis ||
                              null;

                            const mappedAnalysis =
                              codingAnalysisMap[
                              String(
                                ans.question_id
                              )
                              ] ||
                              null;

                            const resolvedAnalysis =
                              inlineAnalysis ||
                              mappedAnalysis;

                            return (
                              <div
                                key={
                                  qIdx
                                }
                                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm"
                                style={
                                  noSelect
                                }
                              >
                                <div className="px-5 py-4 border-b border-slate-100">
                                  <div className="flex items-start justify-between gap-3 flex-wrap">
                                    <div className="flex-1 text-slate-800 font-semibold text-base leading-snug">
                                      <span className="text-slate-400 font-medium mr-1.5">
                                        Q
                                        {
                                          questionCounter
                                        }
                                        .
                                      </span>

                                      <HtmlRenderer
                                        html={
                                          ans.question_text
                                        }
                                      />
                                    </div>

                                    <div className="flex items-center gap-2 flex-shrink-0">
                                      {totalCount >
                                        0 && (
                                          <div
                                            className={clsx(
                                              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-semibold",

                                              passedCount ===
                                                totalCount
                                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                : passedCount >
                                                  0
                                                  ? "bg-amber-50 border-amber-200 text-amber-700"
                                                  : "bg-rose-50 border-rose-200 text-rose-700"
                                            )}
                                          >
                                            <svg
                                              className="w-3.5 h-3.5"
                                              fill="none"
                                              viewBox="0 0 24 24"
                                              stroke="currentColor"
                                              strokeWidth={
                                                2
                                              }
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                              />
                                            </svg>

                                            {
                                              passedCount
                                            }
                                            /
                                            {
                                              totalCount
                                            }{" "}
                                            passed
                                          </div>
                                        )}

                                      <div
                                        className={clsx(
                                          "rounded-lg px-3 py-1.5 text-center min-w-[52px] border",

                                          (ans.marks_obtained ??
                                            0) >
                                            0
                                            ? "bg-emerald-50 border-emerald-200"
                                            : "bg-slate-50 border-slate-200"
                                        )}
                                      >
                                        <div
                                          className={clsx(
                                            "text-base font-bold tabular-nums",

                                            (ans.marks_obtained ??
                                              0) >
                                              0
                                              ? "text-emerald-700"
                                              : "text-slate-500"
                                          )}
                                        >
                                          {ans.marks_obtained ??
                                            0}
                                        </div>

                                        <div className="text-[10px] text-slate-400 uppercase tracking-wide">
                                          marks
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                                    {ans.time_spent !==
                                      undefined &&
                                      ans.time_spent !==
                                      null && (
                                        <span className="flex items-center gap-1">
                                          <svg
                                            className="w-3.5 h-3.5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={
                                              2
                                            }
                                          >
                                            <circle
                                              cx="12"
                                              cy="12"
                                              r="10"
                                            />

                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              d="M12 6v6l4 2"
                                            />
                                          </svg>

                                          {Math.floor(
                                            ans.time_spent /
                                            60
                                          )}
                                          m{" "}
                                          {ans.time_spent %
                                            60}
                                          s
                                        </span>
                                      )}

                                    {ans.language && (
                                      <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-medium">
                                        {
                                          ans.language
                                        }
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="p-5 space-y-4">
                                  {hasAnswer ? (
                                    <div>
                                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                                        Submitted
                                        Code
                                      </div>

                                      <div
                                        className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs overflow-x-auto font-mono leading-relaxed"
                                        style={
                                          noSelect
                                        }
                                      >
                                        <pre>
                                          {
                                            ans.answer_given
                                          }
                                        </pre>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-sm italic text-slate-400 bg-slate-50 rounded-lg px-4 py-3 border border-slate-100">
                                      Not
                                      answered
                                    </div>
                                  )}

                                  {testCasesResult.length >
                                    0 && (
                                      <div>
                                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                                          Test
                                          Cases
                                        </div>

                                        <div className="space-y-1.5">
                                          {testCasesResult.map(
                                            (
                                              testCase,
                                              testCaseIndex
                                            ) => (
                                              <TestCaseRow
                                                key={
                                                  testCaseIndex
                                                }
                                                tc={
                                                  testCase
                                                }
                                                idx={
                                                  testCaseIndex
                                                }
                                              />
                                            )
                                          )}
                                        </div>
                                      </div>
                                    )}

                                  <ViolationsPanel
                                    violations={
                                      ans.violations
                                    }
                                  />

                                  <CodingAnalysisPanel
                                    analysis={
                                      resolvedAnalysis
                                    }
                                  />
                                </div>
                              </div>
                            );
                          }

                          return null;
                        }
                      )}
                    </div>
                  ) : (
                    <div
                      className="flex justify-center py-10 text-slate-400 text-sm"
                      style={
                        noSelect
                      }
                    >
                      No answers
                      found
                    </div>
                  )}
                </div>
              );
            }
          )}
      </div>
    </RootLayout>
  );
}