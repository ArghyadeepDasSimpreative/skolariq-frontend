// import { useState, useEffect, useCallback } from "react";
// import {
//   getScheduleStudentsWithResultStatus,
//   adminPublishResultForParticularStudents,
//   getViolationHistory,
//   getScheduleReassignementHistoryForStudent
// } from "../../../api/exam/examApi";
// import Swal from "sweetalert2";
// import {
//   FiSearch,
//   FiUser,
//   FiXCircle,
//   FiSend,
//   FiCheckCircle,
//   FiAlertCircle,
//   FiClock,
//   FiChevronLeft,
//   FiChevronRight,
//   FiRotateCcw,
// } from "react-icons/fi";
// import { FaCheckCircle, FaPauseCircle } from "react-icons/fa";
// import { RxCross2 } from "react-icons/rx";
// import { MdOutlineCheckBox, MdOutlineCheckBoxOutlineBlank } from "react-icons/md";

// const ATTEMPT_CONFIG = {
//   not_started: {
//     label: "Not started",
//     pill: "bg-slate-100 text-slate-500",
//     dot: "bg-slate-400",
//     Icon: FiXCircle,
//   },
//   ongoing: {
//     label: "Ongoing",
//     pill: "bg-blue-50 text-blue-600",
//     dot: "bg-blue-500",
//     Icon: FiClock,
//   },
//   in_progress: {
//     label: "In progress",
//     pill: "bg-blue-50 text-blue-600",
//     dot: "bg-blue-500",
//     Icon: FiClock,
//   },
//   terminated: {
//     label: "Terminated",
//     pill: "bg-amber-50 text-amber-700",
//     dot: "bg-amber-500",
//     Icon: FaPauseCircle,
//   },
//   completed: {
//     label: "Completed",
//     pill: "bg-emerald-50 text-emerald-700",
//     dot: "bg-emerald-500",
//     Icon: FaCheckCircle,
//   },
// };

// const RESULT_CONFIG = {
//   published: {
//     label: "Published",
//     pill: "bg-emerald-50 text-emerald-700",
//     Icon: FiCheckCircle,
//   },
//   pending: {
//     label: "Not published",
//     pill: "bg-rose-50 text-rose-600",
//     Icon: FiXCircle,
//   },
//   na: {
//     label: "N/A",
//     pill: "bg-slate-100 text-slate-400",
//     Icon: FiXCircle,
//   },
// };

// const getResultConfig = (student) => {
//   if (!student.participation_rows || student.participation_rows === 0)
//     return RESULT_CONFIG.na;
//   return student.result_published ? RESULT_CONFIG.published : RESULT_CONFIG.pending;
// };

// const getAttemptConfig = (status) =>
//   ATTEMPT_CONFIG[status] || ATTEMPT_CONFIG.not_started;

// const CLIPBOARD_VIOLATION_TYPES = new Set(["copy", "cut", "paste"]);

// const VIOLATION_TYPE_COLORS = {
//   copy:  { bg: "#dbeafe", text: "#1e40af", label: "COPY"  },
//   cut:   { bg: "#fef3c7", text: "#92400e", label: "CUT"   },
//   paste: { bg: "#fce7f3", text: "#9d174d", label: "PASTE" },
// };

// /* ─── Clipboard content terminal modal ──────────────────────────────────── */
// function ClipboardContentModal({ violation, onClose }) {
//   if (!violation) return null;

//   const typeColor = VIOLATION_TYPE_COLORS[violation.violation_type] || {
//     bg: "#f1f5f9", text: "#475569", label: (violation.violation_type || "").toUpperCase(),
//   };

//   const lines = (violation.content || "").split("\n");
//   const timestamp = violation.timestamp
//     ? new Date(violation.timestamp).toLocaleString()
//     : null;

//   return (
//     <div
//       className="fixed inset-0 z-[60] flex items-center justify-center"
//       style={{ backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
//       onClick={onClose}
//     >
//       <div
//         className="w-full flex flex-col"
//         style={{
//           maxWidth: "640px",
//           maxHeight: "80vh",
//           background: "#0d1117",
//           border: "0.5px solid #30363d",
//           borderRadius: "12px",
//           overflow: "hidden",
//           boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
//         }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Terminal title bar */}
//         <div
//           style={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "space-between",
//             padding: "10px 16px",
//             borderBottom: "0.5px solid #30363d",
//             background: "#161b22",
//             flexShrink: 0,
//           }}
//         >
//           <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//             <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f56", display: "inline-block" }} />
//             <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffbd2e", display: "inline-block" }} />
//             <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#27c93f", display: "inline-block" }} />
//             <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#8b949e", marginLeft: "8px" }}>
//               clipboard_content
//             </span>
//             <span
//               style={{
//                 fontSize: "10px",
//                 fontWeight: 600,
//                 padding: "2px 8px",
//                 borderRadius: "4px",
//                 background: typeColor.bg,
//                 color: typeColor.text,
//                 letterSpacing: "0.5px",
//               }}
//             >
//               {typeColor.label}
//             </span>
//           </div>
//           {timestamp && (
//             <span
//               style={{
//                 fontSize: "10px",
//                 color: "#6e7681",
//                 background: "#21262d",
//                 padding: "2px 8px",
//                 borderRadius: "4px",
//                 border: "0.5px solid #30363d",
//                 fontFamily: "var(--font-mono)",
//               }}
//             >
//               {timestamp}
//             </span>
//           )}
//         </div>

//         {/* Section info bar */}
//         {(violation.section_name || violation.section_type) && (
//           <div
//             style={{
//               padding: "6px 16px",
//               background: "#0d1117",
//               borderBottom: "0.5px solid #21262d",
//               display: "flex",
//               alignItems: "center",
//               gap: "12px",
//               flexShrink: 0,
//             }}
//           >
//             {violation.section_name && (
//               <span style={{ fontSize: "10px", color: "#8b949e" }}>
//                 Section:{" "}
//                 <span style={{ color: "#e6edf3", fontWeight: 500 }}>
//                   {violation.section_name}
//                 </span>
//               </span>
//             )}
//             {violation.section_type && (
//               <span style={{ fontSize: "10px", color: "#8b949e" }}>
//                 Type:{" "}
//                 <span style={{ color: "#e6edf3" }}>{violation.section_type}</span>
//               </span>
//             )}
//           </div>
//         )}

//         {/* Content area */}
//         <div
//           style={{
//             flex: 1,
//             overflowY: "auto",
//             padding: "16px",
//             fontFamily: "var(--font-mono)",
//             fontSize: "13px",
//             color: "#e6edf3",
//             lineHeight: "1.7",
//             minHeight: "120px",
//           }}
//         >
//           {violation.content && violation.content.trim() ? (
//             lines.map((line, i) => (
//               <div key={i} style={{ display: "flex", gap: "16px" }}>
//                 <span
//                   style={{
//                     color: "#3d444d",
//                     userSelect: "none",
//                     minWidth: "28px",
//                     textAlign: "right",
//                     flexShrink: 0,
//                     fontSize: "11px",
//                     paddingTop: "1px",
//                   }}
//                 >
//                   {i + 1}
//                 </span>
//                 <span style={{ color: "#e6edf3", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
//                   {line || "\u00A0"}
//                 </span>
//               </div>
//             ))
//           ) : (
//             <span style={{ color: "#484f58", fontStyle: "italic" }}>
//               No content captured for this clipboard event.
//             </span>
//           )}
//         </div>

//         {/* Footer */}
//         <div
//           style={{
//             padding: "8px 16px 12px",
//             borderTop: "0.5px solid #30363d",
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "space-between",
//             background: "#161b22",
//             flexShrink: 0,
//           }}
//         >
//           <span style={{ fontSize: "10px", color: "#484f58", fontFamily: "var(--font-mono)" }}>
//             {lines.length} line{lines.length !== 1 ? "s" : ""}
//             {" · "}
//             {(violation.content || "").length} chars
//           </span>
//           <button
//             onClick={onClose}
//             style={{
//               fontSize: "11px",
//               padding: "4px 14px",
//               background: "transparent",
//               border: "0.5px solid #30363d",
//               color: "#8b949e",
//               borderRadius: "6px",
//               cursor: "pointer",
//             }}
//           >
//             Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ─── Skeleton ───────────────────────────────────────────────────────────── */
// function Skeleton() {
//   return (
//     <div className="animate-pulse space-y-px">
//       {Array.from({ length: 7 }).map((_, i) => (
//         <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-slate-50">
//           <div className="w-4 h-4 rounded bg-slate-200 flex-shrink-0" />
//           <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0" />
//           <div className="flex-1 space-y-1.5">
//             <div className="h-2.5 w-32 bg-slate-200 rounded" />
//             <div className="h-2 w-20 bg-slate-200 rounded" />
//           </div>
//           <div className="h-5 w-40 bg-slate-200 rounded-full" />
//           <div className="h-5 w-24 bg-slate-200 rounded-full" />
//           <div className="h-6 w-20 bg-slate-200 rounded-lg" />
//         </div>
//       ))}
//     </div>
//   );
// }

// /* ─── Publish bar ────────────────────────────────────────────────────────── */
// function PublishBar({ selected, allStudents, onPublish, publishing }) {
//   const names = selected.map((id) => {
//     const s = allStudents.find((st) => String(st.student_id) === String(id));
//     return s ? `${s.first_name} ${s.last_name}` : `ID ${id}`;
//   });

//   return (
//     <div
//       className={`transition-all duration-300 overflow-hidden flex-shrink-0 ${
//         selected.length > 0 ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
//       }`}
//     >
//       <div className="mx-4 mb-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 flex items-center justify-between gap-4">
//         <div className="flex-1 min-w-0 flex items-center gap-3 flex-wrap">
//           <span className="text-[11px] font-semibold text-blue-800 whitespace-nowrap">
//             {selected.length} selected
//           </span>
//           <div className="flex flex-wrap gap-1">
//             {names.slice(0, 5).map((name, i) => (
//               <span
//                 key={i}
//                 className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-blue-200 text-[10px] font-medium text-blue-700"
//               >
//                 <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
//                 {name}
//               </span>
//             ))}
//             {names.length > 5 && (
//               <span className="text-[10px] text-blue-500 font-medium self-center">
//                 +{names.length - 5} more
//               </span>
//             )}
//           </div>
//         </div>
//         <button
//           onClick={onPublish}
//           disabled={publishing}
//           className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
//         >
//           {publishing ? (
//             <>
//               <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
//               </svg>
//               Publishing…
//             </>
//           ) : (
//             <>
//               <FiSend className="w-3 h-3" />
//               Publish results
//             </>
//           )}
//         </button>
//       </div>
//     </div>
//   );
// }

// /* ─── Violation modal ────────────────────────────────────────────────────── */
// function ViolationModal({ studentId, scheduleId, onClose }) {
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [data, setData] = useState(null);
//   // ✅ tracks which violation to show in the clipboard viewer
//   const [clipboardViolation, setClipboardViolation] = useState(null);

//   const fetch = useCallback(async () => {
//     if (!studentId || !scheduleId) {
//       setError("Missing studentId or scheduleId");
//       setLoading(false);
//       return;
//     }
//     try {
//       setLoading(true);
//       setError(null);
//       const res = await getViolationHistory({
//         student_id: studentId,
//         schedule_id: scheduleId,
//       });
//       if (res.success) setData(res.data);
//       else setError(res.message || "Failed to fetch violation history");
//     } catch {
//       setError("Network error. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }, [studentId, scheduleId]);

//   useEffect(() => {
//     fetch();
//   }, [fetch]);

//   const statusLabel =
//     ["Not started", "Terminated", "Completed"][data?.participation_status] ??
//     "Unknown";

//   return (
//     <>
//       {/* ✅ Clipboard content terminal — rendered above the violation modal */}
//       {clipboardViolation && (
//         <ClipboardContentModal
//           violation={clipboardViolation}
//           onClose={() => setClipboardViolation(null)}
//         />
//       )}

//       <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//         <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col border border-slate-200">
//           {/* header */}
//           <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 flex-shrink-0">
//             <div>
//               <h2 className="text-sm font-semibold text-slate-900">
//                 Violation history
//               </h2>
//               <p className="text-[11px] text-slate-400 mt-0.5">
//                 Student {studentId} · Schedule {scheduleId}
//               </p>
//             </div>
//             <button
//               onClick={onClose}
//               className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition-colors cursor-pointer"
//             >
//               <RxCross2 className="w-4 h-4" />
//             </button>
//           </div>

//           {/* body */}
//           <div className="p-5 overflow-y-auto flex-1">
//             {loading && <Skeleton />}

//             {!loading && error && (
//               <div className="py-10 flex flex-col items-center text-sm text-rose-700">
//                 <FiAlertCircle className="w-8 h-8 text-rose-400 mb-2" />
//                 <div className="font-semibold mb-1">Could not load data</div>
//                 <div className="mb-3 text-center max-w-xs text-slate-500 text-xs">
//                   {error}
//                 </div>
//                 <button
//                   onClick={fetch}
//                   className="px-4 py-1.5 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
//                 >
//                   Retry
//                 </button>
//               </div>
//             )}

//             {!loading && !error && data && (() => {
//               const { student, violations = [] } = data;
//               return (
//                 <div className="space-y-4">
//                   {/* student card */}
//                   <div className="flex items-center gap-3 border border-slate-200 rounded-xl p-3 bg-slate-50">
//                     <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
//                       <FiUser className="w-5 h-5" />
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <div className="text-sm font-semibold text-slate-900">
//                         {student?.first_name} {student?.last_name}
//                       </div>
//                       <div className="text-xs text-slate-500">{student?.email}</div>
//                       <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-slate-400">
//                         {student?.phone_number && (
//                           <span>
//                             Phone:{" "}
//                             <b className="text-slate-600">{student.phone_number}</b>
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                     <div className="text-right flex-shrink-0">
//                       <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-0.5">
//                         Status
//                       </div>
//                       <div className="text-xs font-semibold text-slate-700">
//                         {statusLabel}
//                       </div>
//                     </div>
//                   </div>

//                   {/* violations table */}
//                   <div className="border border-slate-200 rounded-xl overflow-hidden">
//                     {violations.length === 0 ? (
//                       <div className="py-10 text-center text-sm text-slate-400">
//                         No violations recorded.
//                       </div>
//                     ) : (
//                       <div className="overflow-x-auto max-h-72">
//                         <table className="w-full text-left text-xs text-slate-700">
//                           <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
//                             <tr>
//                               {/* ✅ Added "Content" column header */}
//                               {["Time", "Violation", "Section", "Details", "Content"].map(
//                                 (h) => (
//                                   <th
//                                     key={h}
//                                     className="px-3 py-2.5 font-semibold text-[11px] text-slate-500 uppercase tracking-wide"
//                                   >
//                                     {h}
//                                   </th>
//                                 )
//                               )}
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {violations.map((v) => {
//                               const isClipboard = CLIPBOARD_VIOLATION_TYPES.has(v.violation_type);
//                               const hasContent = isClipboard && v.content && v.content.trim();
//                               const typeColor = VIOLATION_TYPE_COLORS[v.violation_type];

//                               return (
//                                 <tr
//                                   key={v.id}
//                                   className="border-t border-slate-100 hover:bg-slate-50/70"
//                                 >
//                                   <td className="px-3 py-2 whitespace-nowrap text-[11px] text-slate-400">
//                                     {v.timestamp
//                                       ? new Date(v.timestamp).toLocaleString()
//                                       : "—"}
//                                   </td>
//                                   <td className="px-3 py-2">
//                                     <div className="font-medium text-slate-800 text-[11px]">
//                                       {v.violation_message}
//                                     </div>
//                                     <div className="flex items-center gap-1.5 mt-0.5">
//                                       {/* ✅ Colored type badge for clipboard violations */}
//                                       {typeColor ? (
//                                         <span
//                                           className="text-[9px] font-bold px-1.5 py-0.5 rounded"
//                                           style={{
//                                             background: typeColor.bg,
//                                             color: typeColor.text,
//                                             letterSpacing: "0.4px",
//                                           }}
//                                         >
//                                           {typeColor.label}
//                                         </span>
//                                       ) : (
//                                         <span className="text-[10px] text-slate-400">
//                                           {v.violation_type}
//                                         </span>
//                                       )}
//                                     </div>
//                                   </td>
//                                   <td className="px-3 py-2 text-[11px]">
//                                     {v.section_name || "—"}
//                                     {v.section_type && (
//                                       <span className="block text-[10px] text-slate-400">
//                                         {v.section_type}
//                                       </span>
//                                     )}
//                                   </td>
//                                   <td className="px-3 py-2 text-[11px] text-slate-500 max-w-[120px] truncate">
//                                     {!isClipboard ? (v.content || "—") : "—"}
//                                   </td>
//                                   {/* ✅ Content viewer button cell */}
//                                   <td className="px-3 py-2">
//                                     {hasContent ? (
//                                       <button
//                                         onClick={() => setClipboardViolation(v)}
//                                         className="text-[10px] px-2 py-1 rounded-md font-medium transition-colors cursor-pointer"
//                                         style={{
//                                           background: "#0d1117",
//                                           color: "#e6edf3",
//                                           border: "0.5px solid #30363d",
//                                           fontFamily: "var(--font-mono)",
//                                           whiteSpace: "nowrap",
//                                         }}
//                                       >
//                                         View content
//                                       </button>
//                                     ) : (
//                                       <span className="text-[10px] text-slate-300">—</span>
//                                     )}
//                                   </td>
//                                 </tr>
//                               );
//                             })}
//                           </tbody>
//                         </table>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               );
//             })()}
//           </div>

//           {/* footer */}
//           <div className="px-5 py-3 border-t border-slate-100 flex justify-end flex-shrink-0">
//             <button
//               onClick={onClose}
//               className="px-4 py-1.5 text-xs border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 font-medium transition-colors cursor-pointer"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// /* ─── Swal helpers ───────────────────────────────────────────────────────── */
// function buildPublishDetailHtml(d) {
//   const rows = [
//     { key: "published",         icon: "✓", color: "#10b981", label: "published successfully"   },
//     { key: "already_published", icon: "⊘", color: "#f59e0b", label: "already published"         },
//     { key: "not_assigned",      icon: "—", color: "#6b7280", label: "not assigned to schedule"  },
//     { key: "not_found",         icon: "?", color: "#ef4444", label: "student not found"          },
//     { key: "errors",            icon: "✕", color: "#ef4444", label: "failed with errors"         },
//   ];
//   const active = rows.filter((r) => d[r.key]?.length > 0);
//   return `<div style="font-size:12px;text-align:left;margin-top:8px;display:flex;flex-direction:column;gap:6px">
//     ${active
//       .map(
//         (r) =>
//           `<div style="display:flex;align-items:center;gap:6px">
//             <span style="color:${r.color};font-size:15px;width:16px;text-align:center">${r.icon}</span>
//             <span style="color:#374151"><b>${d[r.key].length}</b> ${r.label}</span>
//           </div>`
//       )
//       .join("")}
//   </div>`;
// }

// /* ═══════════════════════════════════════════════════════════════════════════
//    Main component
// ═══════════════════════════════════════════════════════════════════════════ */
// export default function ScheduleStudents({ examData }) {
//   const [students, setStudents] = useState([]);
//   const [pagination, setPagination] = useState(null);
//   const [scheduleResultStatus, setScheduleResultStatus] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const [searchTerm, setSearchTerm] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const [attemptFilter, setAttemptFilter] = useState("all");
//   const [resultFilter, setResultFilter] = useState("all");
//   const limit = 10;

//   const [violationStudent, setViolationStudent] = useState(null);
//   const [selectedIds, setSelectedIds] = useState(new Set());
//   const [publishing, setPublishing] = useState(false);

//   const scheduleId = examData?.schedule_id;
//   const examId = examData?.parent_test_id;
//   const examName = examData?.test_name || "Scheduled students";

//   const fetchData = useCallback(
//     async (page = 1) => {
//       if (!scheduleId) {
//         setError("Missing scheduleId from examData prop");
//         setLoading(false);
//         return;
//       }
//       try {
//         setLoading(true);
//         setError(null);

//         const filters = {};
//         if (attemptFilter !== "all") filters.exam_status = attemptFilter;
//         if (resultFilter !== "all") {
//           filters.result = resultFilter === "pending" ? "unpublished" : resultFilter;
//         }

//         const response = await getScheduleStudentsWithResultStatus(
//           scheduleId,
//           page,
//           limit,
//           filters
//         );

//         if (response.success) {
//           setStudents(response.data || []);
//           setPagination(response.pagination || null);
//           setScheduleResultStatus(response.schedule_result_status || null);
//         } else {
//           setError(response.message || "Failed to fetch data");
//         }
//       } catch (err) {
//         setError("Network error. Please try again.");
//         console.error(err);
//       } finally {
//         setLoading(false);
//       }
//     },
//     [scheduleId, limit, attemptFilter, resultFilter]
//   );

//   useEffect(() => {
//     fetchData(currentPage);
//   }, [fetchData, currentPage]);

//   useEffect(() => {
//     if (currentPage !== 1) {
//       setCurrentPage(1);
//     } else {
//       fetchData(1);
//     }
//   }, [attemptFilter, resultFilter]);

//   const filteredStudents = students.filter((s) => {
//     const q = searchTerm.trim().toLowerCase();
//     return (
//       !q ||
//       `${s.first_name} ${s.last_name}`.toLowerCase().includes(q) ||
//       (s.email || "").toLowerCase().includes(q)
//     );
//   });

//   const handleResetFilters = () => {
//     setSearchTerm("");
//     setAttemptFilter("all");
//     setResultFilter("all");
//     setCurrentPage(1);
//     setSelectedIds(new Set());
//   };

//   const hasActiveFilters = searchTerm || attemptFilter !== "all" || resultFilter !== "all";

//   const MAX_SELECT = 10;

//   const toggleStudent = (id) => {
//     const key = String(id);
//     setSelectedIds((prev) => {
//       const next = new Set(prev);
//       if (next.has(key)) {
//         next.delete(key);
//       } else {
//         if (next.size >= MAX_SELECT) {
//           Swal.fire({
//             icon: "warning",
//             title: "Limit reached",
//             text: `You can select up to ${MAX_SELECT} students at a time.`,
//             confirmButtonColor: "#2563eb",
//           });
//           return prev;
//         }
//         next.add(key);
//       }
//       return next;
//     });
//   };

//   const isPageAllSelected = () =>
//     filteredStudents.length > 0 &&
//     filteredStudents.every((s) => selectedIds.has(String(s.student_id)));

//   const togglePageAll = () => {
//     if (isPageAllSelected()) {
//       setSelectedIds((prev) => {
//         const next = new Set(prev);
//         filteredStudents.forEach((s) => next.delete(String(s.student_id)));
//         return next;
//       });
//     } else {
//       setSelectedIds((prev) => {
//         const next = new Set(prev);
//         let warned = false;
//         for (const s of filteredStudents) {
//           if (next.size >= MAX_SELECT) {
//             if (!warned) {
//               warned = true;
//               Swal.fire({
//                 icon: "warning",
//                 title: "Limit reached",
//                 text: `You can select up to ${MAX_SELECT} students at a time.`,
//                 confirmButtonColor: "#2563eb",
//               });
//             }
//             break;
//           }
//           next.add(String(s.student_id));
//         }
//         return next;
//       });
//     }
//   };

//   const handlePublish = async () => {
//     const ids = Array.from(selectedIds);
//     if (!ids.length) return;

//     const names = ids.map((id) => {
//       const s = students.find((st) => String(st.student_id) === id);
//       return s ? `${s.first_name} ${s.last_name}` : `ID ${id}`;
//     });

//     const confirm = await Swal.fire({
//       title: `Publish results for ${ids.length} student${ids.length > 1 ? "s" : ""}?`,
//       html: `<div style="text-align:left;font-size:13px;color:#475569;margin-top:8px">
//         <div style="margin-bottom:8px;color:#64748b;font-size:12px">The following students will have their results published:</div>
//         <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:4px">
//           ${names
//             .map(
//               (n) =>
//                 `<li style="display:flex;align-items:center;gap:6px">
//                   <span style="width:6px;height:6px;border-radius:50%;background:#3b82f6;display:inline-block;flex-shrink:0"></span>
//                   <span>${n}</span>
//                 </li>`
//             )
//             .join("")}
//         </ul>
//         <div style="margin-top:12px;padding:8px 10px;background:#fef3c7;border:1px solid #fde68a;border-radius:8px;font-size:11px;color:#92400e">
//           ⚠️ This action cannot be undone. Published results will be visible to students.
//         </div>
//       </div>`,
//       icon: "question",
//       showCancelButton: true,
//       confirmButtonText: "Yes, publish",
//       cancelButtonText: "Cancel",
//       confirmButtonColor: "#2563eb",
//       reverseButtons: true,
//     });

//     if (!confirm.isConfirmed) return;

//     setPublishing(true);
//     try {
//       const response = await adminPublishResultForParticularStudents({
//         test_id: examId,
//         schedule_id: scheduleId,
//         student_ids: ids,
//       });

//       if (response.success || response.data?.published?.length > 0) {
//         const d = response.data || {};
//         const publishedCount = d.published?.length || 0;

//         await Swal.fire({
//           icon: publishedCount > 0 ? "success" : "info",
//           title: publishedCount > 0 ? "Results published!" : "Nothing to publish",
//           html: buildPublishDetailHtml(d),
//           confirmButtonColor: "#2563eb",
//           confirmButtonText: "Done",
//         });

//         setSelectedIds(new Set());
//         fetchData(currentPage);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Publishing failed",
//           text: response.message || "Something went wrong.",
//           confirmButtonColor: "#2563eb",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Unexpected error",
//         text: err.message || "Something went wrong. Please try again.",
//         confirmButtonColor: "#2563eb",
//       });
//     } finally {
//       setPublishing(false);
//     }
//   };

//   const handlePageChange = (newPage) => {
//     setCurrentPage(newPage);
//     setSelectedIds(new Set());
//   };

//   const schedulePublished = scheduleResultStatus?.result_published ?? false;
//   const totalStudents = pagination?.total ?? 0;
//   const totalPages = pagination?.pages ?? 1;
//   const hasPrev = currentPage > 1;
//   const hasNext = currentPage < totalPages;

//   const completedCount = students.filter((s) => s.attempt_status === "completed").length;
//   const terminatedCount = students.filter((s) => s.attempt_status === "terminated").length;
//   const publishedCount = students.filter((s) => s.result_published).length;

//   return (
//     <>
//       <style>{`
//         .ss-swal .swal2-popup  { border-radius: 16px !important; font-family: inherit !important; }
//         .ss-swal .swal2-title  { font-size: 15px !important; font-weight: 600 !important; color: #0f172a !important; }
//         .ss-swal .swal2-confirm,
//         .ss-swal .swal2-cancel { border-radius: 8px !important; font-size: 13px !important; font-weight: 600 !important; }
//       `}</style>

//       <div
//         className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full"
//         style={{ minHeight: "60vh", maxHeight: "80vh" }}
//       >
//         {/* ════ HEADER ════ */}
//         <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-slate-100">
//           <div className="flex items-start justify-between gap-3 mb-2.5">
//             <div className="min-w-0">
//               {/* ✅ title attribute on the h1 for full name on hover */}
//               <h1
//                 className="text-sm font-semibold text-slate-900 leading-snug truncate cursor-default"
//                 title={examName}
//                 style={{ maxWidth: "420px" }}
//               >
//                 {examName}
//               </h1>
//               <div className="flex flex-wrap items-center gap-2 mt-1">
//                 <span className="text-[11px] text-slate-400">
//                   Schedule{" "}
//                   <span className="font-medium text-slate-600">{scheduleId}</span>
//                 </span>
//                 <span className="text-slate-300 text-[11px]">·</span>
//                 <span className="text-[11px] text-slate-400">
//                   <span className="font-medium text-slate-600">{totalStudents}</span>{" "}
//                   students
//                 </span>
//                 <span className="text-slate-300 text-[11px]">·</span>
//                 {schedulePublished ? (
//                   <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
//                     <FiCheckCircle className="w-2.5 h-2.5" />
//                     Results published
//                   </span>
//                 ) : (
//                   <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
//                     <FiAlertCircle className="w-2.5 h-2.5" />
//                     Results pending
//                   </span>
//                 )}
//               </div>
//             </div>

//             {selectedIds.size > 0 && (
//               <button
//                 onClick={() => setSelectedIds(new Set())}
//                 className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
//               >
//                 <RxCross2 className="w-3 h-3" />
//                 Clear {selectedIds.size} selected
//               </button>
//             )}
//           </div>

//           {/* filter row — unchanged */}
//           <div className="flex flex-wrap items-center gap-2">
//             <div className="relative">
//               <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
//               <input
//                 type="text"
//                 placeholder="Search name or email…"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-48 pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
//               />
//             </div>

//             <div className="flex items-center gap-1.5">
//               <span className="text-[10px] text-slate-400 font-medium">Attempt:</span>
//               <select
//                 value={attemptFilter}
//                 onChange={(e) => setAttemptFilter(e.target.value)}
//                 className="border border-slate-200 rounded-lg bg-slate-50 text-[11px] text-slate-700 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition cursor-pointer"
//               >
//                 <option value="all">All</option>
//                 <option value="not_started">Not started</option>
//                 <option value="ongoing">Ongoing</option>
//                 <option value="terminated">Terminated</option>
//                 <option value="completed">Completed</option>
//               </select>
//             </div>

//             <div className="flex items-center gap-1.5">
//               <span className="text-[10px] text-slate-400 font-medium">Result:</span>
//               <select
//                 value={resultFilter}
//                 onChange={(e) => setResultFilter(e.target.value)}
//                 className="border border-slate-200 rounded-lg bg-slate-50 text-[11px] text-slate-700 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition cursor-pointer"
//               >
//                 <option value="all">All</option>
//                 <option value="published">Published</option>
//                 <option value="pending">Not published</option>
//                 <option value="na">N/A</option>
//               </select>
//             </div>

//             {hasActiveFilters && (
//               <button
//                 onClick={handleResetFilters}
//                 className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-slate-600 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors cursor-pointer"
//               >
//                 <FiRotateCcw className="w-3 h-3" />
//                 Reset
//               </button>
//             )}

//             {selectedIds.size > 0 && (
//               <span className="ml-auto text-[11px] text-blue-600 font-semibold">
//                 {selectedIds.size}/{MAX_SELECT} selected
//               </span>
//             )}
//           </div>
//         </div>

//         {/* ════ PUBLISH BAR ════ */}
//         <PublishBar
//           selected={Array.from(selectedIds)}
//           allStudents={students}
//           onPublish={handlePublish}
//           publishing={publishing}
//         />

//         {/* ════ TABLE BODY ════ */}
//         <div className="flex-1 overflow-y-auto min-h-0">
//           {loading ? (
//             <Skeleton />
//           ) : error ? (
//             <div className="flex items-center justify-center h-full">
//               <div className="text-center p-6 max-w-xs border border-rose-100 rounded-xl bg-rose-50">
//                 <FiAlertCircle className="w-7 h-7 text-rose-400 mx-auto mb-2" />
//                 <h3 className="text-sm font-semibold text-rose-800 mb-1">Failed to load</h3>
//                 <p className="text-xs text-rose-600 mb-3">{error}</p>
//                 <button
//                   onClick={() => fetchData(currentPage)}
//                   className="px-4 py-1.5 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
//                 >
//                   Retry
//                 </button>
//               </div>
//             </div>
//           ) : filteredStudents.length === 0 ? (
//             <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2 py-16">
//               <FiUser className="w-8 h-8 text-slate-300" />
//               <div className="text-sm font-medium text-slate-600">
//                 {searchTerm || attemptFilter !== "all" || resultFilter !== "all"
//                   ? "No matching students"
//                   : "No students scheduled"}
//               </div>
//               <div className="text-xs text-slate-400">
//                 {searchTerm || attemptFilter !== "all" || resultFilter !== "all"
//                   ? "Try adjusting your filters."
//                   : "No students are assigned to this schedule."}
//               </div>
//             </div>
//           ) : (
//             <table className="w-full text-left text-xs text-slate-700 border-collapse">
//               <thead className="bg-slate-50/80 border-b border-slate-200 sticky top-0 z-10">
//                 <tr>
//                   <th className="pl-4 pr-2 py-2.5 w-8">
//                     <button
//                       onClick={togglePageAll}
//                       className="text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
//                     >
//                       {isPageAllSelected() ? (
//                         <MdOutlineCheckBox className="w-4 h-4 text-blue-600" />
//                       ) : (
//                         <MdOutlineCheckBoxOutlineBlank className="w-4 h-4" />
//                       )}
//                     </button>
//                   </th>
//                   <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Student</th>
//                   <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Email</th>
//                   <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Attempt</th>
//                   <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Result</th>
//                   <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide text-right pr-4">Actions</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {filteredStudents.map((student) => {
//                   const isSelected = selectedIds.has(String(student.student_id));
//                   const attemptCfg = getAttemptConfig(student.attempt_status);
//                   const resultCfg = getResultConfig(student);

//                   return (
//                     <tr
//                       key={student.student_id}
//                       onClick={() => toggleStudent(student.student_id)}
//                       className={`border-b border-slate-100 cursor-pointer transition-colors ${
//                         isSelected ? "bg-blue-50/60" : "hover:bg-slate-50/80"
//                       }`}
//                     >
//                       <td className="pl-4 pr-2 py-3" onClick={(e) => e.stopPropagation()}>
//                         <button
//                           onClick={() => toggleStudent(student.student_id)}
//                           className="text-slate-300 hover:text-blue-600 transition-colors cursor-pointer"
//                         >
//                           {isSelected ? (
//                             <MdOutlineCheckBox className="w-4 h-4 text-blue-600" />
//                           ) : (
//                             <MdOutlineCheckBoxOutlineBlank className="w-4 h-4" />
//                           )}
//                         </button>
//                       </td>

//                       <td className="px-3 py-3 whitespace-nowrap">
//                         <div className="flex items-center gap-2.5">
//                           <div
//                             className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0 ${
//                               isSelected ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
//                             }`}
//                           >
//                             {(student.first_name?.[0] || "").toUpperCase()}
//                             {(student.last_name?.[0] || "").toUpperCase()}
//                           </div>
//                           <div>
//                             <div className="text-xs font-medium text-slate-900">
//                               {student.first_name} {student.last_name}
//                             </div>
//                             <div className="text-[10px] text-slate-400">ID: {student.student_id}</div>
//                           </div>
//                         </div>
//                       </td>

//                       <td className="px-3 py-3">
//                         <span className="text-[11px] text-slate-500 truncate max-w-[160px] block">
//                           {student.email || "—"}
//                         </span>
//                       </td>

//                       <td className="px-3 py-3">
//                         <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${attemptCfg.pill}`}>
//                           <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${attemptCfg.dot}`} />
//                           {attemptCfg.label}
//                         </span>
//                       </td>

//                       <td className="px-3 py-3">
//                         <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${resultCfg.pill}`}>
//                           <resultCfg.Icon className="w-2.5 h-2.5 flex-shrink-0" />
//                           {resultCfg.label}
//                         </span>
//                       </td>

//                       <td className="px-3 py-3 text-right pr-4" onClick={(e) => e.stopPropagation()}>
//                         <button
//                           onClick={() =>
//                             setViolationStudent({ id: student.student_id, scheduleId })
//                           }
//                           className="text-[11px] px-2.5 py-1 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
//                         >
//                           Violations
//                         </button>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           )}
//         </div>

//         {/* ════ FOOTER ════ */}
//         {!loading && !error && pagination && (
//           <div className="flex-shrink-0 border-t border-slate-100 bg-slate-50/60 px-5 py-2.5 flex items-center justify-between gap-4">
//             <div className="flex items-center gap-4 flex-wrap">
//               <span className="text-[11px] text-slate-500">
//                 Page <span className="font-medium text-slate-700">{currentPage}</span> of{" "}
//                 <span className="font-medium text-slate-700">{totalPages}</span>
//                 <span className="text-slate-400 mx-1">·</span>
//                 <span className="font-medium text-slate-700">{totalStudents}</span> total
//               </span>
//               <div className="flex items-center gap-3 text-[10px] text-slate-400">
//                 <span className="flex items-center gap-1">
//                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
//                   {completedCount} completed
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
//                   {terminatedCount} terminated
//                 </span>
//                 <span className="flex items-center gap-1">
//                   <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
//                   {publishedCount} results published
//                 </span>
//               </div>
//             </div>

//             <div className="flex items-center gap-1.5 flex-shrink-0">
//               <button
//                 className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-[11px] text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
//                 onClick={() => handlePageChange(currentPage - 1)}
//                 disabled={!hasPrev}
//               >
//                 <FiChevronLeft className="w-3 h-3" />
//                 Prev
//               </button>

//               {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
//                 const pg =
//                   totalPages <= 5
//                     ? i + 1
//                     : currentPage <= 3
//                     ? i + 1
//                     : currentPage >= totalPages - 2
//                     ? totalPages - 4 + i
//                     : currentPage - 2 + i;
//                 return (
//                   <button
//                     key={pg}
//                     onClick={() => handlePageChange(pg)}
//                     className={`w-7 h-7 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
//                       pg === currentPage
//                         ? "bg-blue-600 text-white border border-blue-600"
//                         : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
//                     }`}
//                   >
//                     {pg}
//                   </button>
//                 );
//               })}

//               <button
//                 className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-[11px] text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
//                 onClick={() => handlePageChange(currentPage + 1)}
//                 disabled={!hasNext}
//               >
//                 Next
//                 <FiChevronRight className="w-3 h-3" />
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* ── Violation modal ── */}
//       {violationStudent && (
//         <ViolationModal
//           studentId={violationStudent.id}
//           scheduleId={violationStudent.scheduleId}
//           onClose={() => setViolationStudent(null)}
//         />
//       )}
//     </>
//   );
// }

import { useState, useEffect, useCallback } from "react";
import {
  getScheduleStudentsWithResultStatus,
  adminPublishResultForParticularStudents,
  getViolationHistory,
  getScheduleReassignementHistoryForStudent
} from "../../../api/exam/examApi";
import Swal from "sweetalert2";
import {
  FiSearch,
  FiUser,
  FiXCircle,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiClock,
  FiChevronLeft,
  FiChevronRight,
  FiRotateCcw,
} from "react-icons/fi";
import { FaCheckCircle, FaPauseCircle } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import { MdOutlineCheckBox, MdOutlineCheckBoxOutlineBlank } from "react-icons/md";

const ATTEMPT_CONFIG = {
  not_started: {
    label: "Not started",
    pill: "bg-slate-100 text-slate-500",
    dot: "bg-slate-400",
    Icon: FiXCircle,
  },
  ongoing: {
    label: "Ongoing",
    pill: "bg-blue-50 text-blue-600",
    dot: "bg-blue-500",
    Icon: FiClock,
  },
  in_progress: {
    label: "In progress",
    pill: "bg-blue-50 text-blue-600",
    dot: "bg-blue-500",
    Icon: FiClock,
  },
  terminated: {
    label: "Terminated",
    pill: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
    Icon: FaPauseCircle,
  },
  completed: {
    label: "Completed",
    pill: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    Icon: FaCheckCircle,
  },
};

const RESULT_CONFIG = {
  published: {
    label: "Published",
    pill: "bg-emerald-50 text-emerald-700",
    Icon: FiCheckCircle,
  },
  pending: {
    label: "Not published",
    pill: "bg-rose-50 text-rose-600",
    Icon: FiXCircle,
  },
  na: {
    label: "N/A",
    pill: "bg-slate-100 text-slate-400",
    Icon: FiXCircle,
  },
};

const PARTICIPATION_STATUS_LABEL = {
  0: "Not started",
  1: "Terminated",
  2: "Completed",
};

const getResultConfig = (student) => {
  if (!student.participation_rows || student.participation_rows === 0)
    return RESULT_CONFIG.na;
  return student.result_published ? RESULT_CONFIG.published : RESULT_CONFIG.pending;
};

const getAttemptConfig = (status) =>
  ATTEMPT_CONFIG[status] || ATTEMPT_CONFIG.not_started;

const CLIPBOARD_VIOLATION_TYPES = new Set(["copy", "cut", "paste"]);

const VIOLATION_TYPE_COLORS = {
  copy:  { bg: "#dbeafe", text: "#1e40af", label: "COPY"  },
  cut:   { bg: "#fef3c7", text: "#92400e", label: "CUT"   },
  paste: { bg: "#fce7f3", text: "#9d174d", label: "PASTE" },
};

/* ─── Clipboard content terminal modal ──────────────────────────────────── */
function ClipboardContentModal({ violation, onClose }) {
  if (!violation) return null;

  const typeColor = VIOLATION_TYPE_COLORS[violation.violation_type] || {
    bg: "#f1f5f9", text: "#475569", label: (violation.violation_type || "").toUpperCase(),
  };

  const lines = (violation.content || "").split("\n");
  const timestamp = violation.timestamp
    ? new Date(violation.timestamp).toLocaleString()
    : null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="w-full flex flex-col"
        style={{
          maxWidth: "640px",
          maxHeight: "80vh",
          background: "#0d1117",
          border: "0.5px solid #30363d",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal title bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 16px",
            borderBottom: "0.5px solid #30363d",
            background: "#161b22",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f56", display: "inline-block" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffbd2e", display: "inline-block" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#27c93f", display: "inline-block" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#8b949e", marginLeft: "8px" }}>
              clipboard_content
            </span>
            <span
              style={{
                fontSize: "10px",
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: "4px",
                background: typeColor.bg,
                color: typeColor.text,
                letterSpacing: "0.5px",
              }}
            >
              {typeColor.label}
            </span>
          </div>
          {timestamp && (
            <span
              style={{
                fontSize: "10px",
                color: "#6e7681",
                background: "#21262d",
                padding: "2px 8px",
                borderRadius: "4px",
                border: "0.5px solid #30363d",
                fontFamily: "var(--font-mono)",
              }}
            >
              {timestamp}
            </span>
          )}
        </div>

        {/* Section info bar */}
        {(violation.section_name || violation.section_type) && (
          <div
            style={{
              padding: "6px 16px",
              background: "#0d1117",
              borderBottom: "0.5px solid #21262d",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexShrink: 0,
            }}
          >
            {violation.section_name && (
              <span style={{ fontSize: "10px", color: "#8b949e" }}>
                Section:{" "}
                <span style={{ color: "#e6edf3", fontWeight: 500 }}>
                  {violation.section_name}
                </span>
              </span>
            )}
            {violation.section_type && (
              <span style={{ fontSize: "10px", color: "#8b949e" }}>
                Type:{" "}
                <span style={{ color: "#e6edf3" }}>{violation.section_type}</span>
              </span>
            )}
          </div>
        )}

        {/* Content area */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "16px",
            fontFamily: "var(--font-mono)",
            fontSize: "13px",
            color: "#e6edf3",
            lineHeight: "1.7",
            minHeight: "120px",
          }}
        >
          {violation.content && violation.content.trim() ? (
            lines.map((line, i) => (
              <div key={i} style={{ display: "flex", gap: "16px" }}>
                <span
                  style={{
                    color: "#3d444d",
                    userSelect: "none",
                    minWidth: "28px",
                    textAlign: "right",
                    flexShrink: 0,
                    fontSize: "11px",
                    paddingTop: "1px",
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ color: "#e6edf3", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                  {line || "\u00A0"}
                </span>
              </div>
            ))
          ) : (
            <span style={{ color: "#484f58", fontStyle: "italic" }}>
              No content captured for this clipboard event.
            </span>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "8px 16px 12px",
            borderTop: "0.5px solid #30363d",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#161b22",
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: "10px", color: "#484f58", fontFamily: "var(--font-mono)" }}>
            {lines.length} line{lines.length !== 1 ? "s" : ""}
            {" · "}
            {(violation.content || "").length} chars
          </span>
          <button
            onClick={onClose}
            style={{
              fontSize: "11px",
              padding: "4px 14px",
              background: "transparent",
              border: "0.5px solid #30363d",
              color: "#8b949e",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Skeleton ───────────────────────────────────────────────────────────── */
function Skeleton() {
  return (
    <div className="animate-pulse space-y-px">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-slate-50">
          <div className="w-4 h-4 rounded bg-slate-200 flex-shrink-0" />
          <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2.5 w-32 bg-slate-200 rounded" />
            <div className="h-2 w-20 bg-slate-200 rounded" />
          </div>
          <div className="h-5 w-40 bg-slate-200 rounded-full" />
          <div className="h-5 w-24 bg-slate-200 rounded-full" />
          <div className="h-6 w-20 bg-slate-200 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/* ─── Publish bar ────────────────────────────────────────────────────────── */
function PublishBar({ selected, allStudents, onPublish, publishing }) {
  const names = selected.map((id) => {
    const s = allStudents.find((st) => String(st.student_id) === String(id));
    return s ? `${s.first_name} ${s.last_name}` : `ID ${id}`;
  });

  return (
    <div
      className={`transition-all duration-300 overflow-hidden flex-shrink-0 ${
        selected.length > 0 ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
      }`}
    >
      <div className="mx-4 mb-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0 flex items-center gap-3 flex-wrap">
          <span className="text-[11px] font-semibold text-blue-800 whitespace-nowrap">
            {selected.length} selected
          </span>
          <div className="flex flex-wrap gap-1">
            {names.slice(0, 5).map((name, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-blue-200 text-[10px] font-medium text-blue-700"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                {name}
              </span>
            ))}
            {names.length > 5 && (
              <span className="text-[10px] text-blue-500 font-medium self-center">
                +{names.length - 5} more
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onPublish}
          disabled={publishing}
          className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {publishing ? (
            <>
              <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Publishing…
            </>
          ) : (
            <>
              <FiSend className="w-3 h-3" />
              Publish results
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ─── Reassignment History Modal ─────────────────────────────────────────── */
function ReassignmentHistoryModal({ studentId, scheduleId, onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const fetchHistory = useCallback(async () => {
    if (!studentId || !scheduleId) {
      setError("Missing studentId or scheduleId");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await getScheduleReassignementHistoryForStudent(studentId, scheduleId);
      if (res.success) {
        setData(res);
      } else {
        setError(res.message || "Failed to fetch reassignment history");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [studentId, scheduleId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const history = data?.data || [];
  const student = history[0]?.student || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[82vh] flex flex-col border border-slate-200">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 flex-shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Reassignment history
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Student {studentId} · Schedule {scheduleId}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition-colors cursor-pointer"
          >
            <RxCross2 className="w-4 h-4" />
          </button>
        </div>

        {/* body */}
        <div className="p-5 overflow-y-auto flex-1">
          {loading && (
            <div className="animate-pulse space-y-px">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-2 py-3 border-b border-slate-50">
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2.5 w-40 bg-slate-200 rounded" />
                    <div className="h-2 w-24 bg-slate-200 rounded" />
                  </div>
                  <div className="h-5 w-24 bg-slate-200 rounded-full" />
                  <div className="h-5 w-20 bg-slate-200 rounded-full" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="py-10 flex flex-col items-center text-sm text-rose-700">
              <FiAlertCircle className="w-8 h-8 text-rose-400 mb-2" />
              <div className="font-semibold mb-1">Could not load data</div>
              <div className="mb-3 text-center max-w-xs text-slate-500 text-xs">{error}</div>
              <button
                onClick={fetchHistory}
                className="px-4 py-1.5 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && (
            <div className="space-y-4">
              {/* student summary card */}
              {student && (
                <div className="flex items-center gap-3 border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
                    <FiUser className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {student.first_name} {student.last_name}
                    </div>
                    <div className="text-xs text-slate-500">{student.email}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-0.5">
                      Total reassignments
                    </div>
                    <div className="text-sm font-bold text-slate-700">{history.length}</div>
                  </div>
                </div>
              )}

              {/* history table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                {history.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-400">
                    No reassignment history found for this student on this schedule.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                        <tr>
                          {["#", "Reassigned At", "Exam", "Schedule Window", "Status at Reassignment"].map((h) => (
                            <th
                              key={h}
                              className="px-3 py-2.5 font-semibold text-[10px] text-slate-500 uppercase tracking-wide whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((row, idx) => {
                          const statusLabel =
                            PARTICIPATION_STATUS_LABEL[row.participation_status] ?? `Code ${row.participation_status}`;

                          const statusPill =
                            row.participation_status === 2
                              ? "bg-emerald-50 text-emerald-700"
                              : row.participation_status === 1
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-500";

                          const createdAt = row.created_at || row.createdAt;
                          const scheduleStart = row.schedule?.start_date;
                          const scheduleEnd = row.schedule?.end_date;

                          return (
                            <tr
                              key={row.id ?? idx}
                              className="border-t border-slate-100 hover:bg-slate-50/70"
                            >
                              {/* # */}
                              <td className="px-3 py-2.5 text-[11px] text-slate-400 font-medium">
                                {idx + 1}
                              </td>

                              {/* Reassigned At */}
                              <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-slate-600">
                                {createdAt
                                  ? new Date(createdAt).toLocaleString()
                                  : "—"}
                              </td>

                              {/* Exam */}
                              <td className="px-3 py-2.5 text-[11px]">
                                <div className="font-medium text-slate-800 max-w-[140px] truncate">
                                  {row.exam?.name || "—"}
                                </div>
                                {row.exam?.test_id && (
                                  <div className="text-[10px] text-slate-400">
                                    ID: {row.exam.test_id}
                                  </div>
                                )}
                              </td>

                              {/* Schedule Window */}
                              <td className="px-3 py-2.5 text-[11px] text-slate-500 whitespace-nowrap">
                                {scheduleStart && scheduleEnd ? (
                                  <div className="flex flex-col gap-0.5">
                                    <span>{new Date(scheduleStart).toLocaleDateString()}</span>
                                    <span className="text-[10px] text-slate-400">
                                      → {new Date(scheduleEnd).toLocaleDateString()}
                                    </span>
                                  </div>
                                ) : (
                                  "—"
                                )}
                              </td>

                              {/* Status at Reassignment */}
                              <td className="px-3 py-2.5">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${statusPill}`}
                                >
                                  {statusLabel}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="px-5 py-3 border-t border-slate-100 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Violation modal ────────────────────────────────────────────────────── */
function ViolationModal({ studentId, scheduleId, onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [clipboardViolation, setClipboardViolation] = useState(null);

  const fetch = useCallback(async () => {
    if (!studentId || !scheduleId) {
      setError("Missing studentId or scheduleId");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await getViolationHistory({
        student_id: studentId,
        schedule_id: scheduleId,
      });
      if (res.success) setData(res.data);
      else setError(res.message || "Failed to fetch violation history");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [studentId, scheduleId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const statusLabel =
    ["Not started", "Terminated", "Completed"][data?.participation_status] ??
    "Unknown";

  return (
    <>
      {clipboardViolation && (
        <ClipboardContentModal
          violation={clipboardViolation}
          onClose={() => setClipboardViolation(null)}
        />
      )}

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col border border-slate-200">
          {/* header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 flex-shrink-0">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Violation history
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Student {studentId} · Schedule {scheduleId}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition-colors cursor-pointer"
            >
              <RxCross2 className="w-4 h-4" />
            </button>
          </div>

          {/* body */}
          <div className="p-5 overflow-y-auto flex-1">
            {loading && <Skeleton />}

            {!loading && error && (
              <div className="py-10 flex flex-col items-center text-sm text-rose-700">
                <FiAlertCircle className="w-8 h-8 text-rose-400 mb-2" />
                <div className="font-semibold mb-1">Could not load data</div>
                <div className="mb-3 text-center max-w-xs text-slate-500 text-xs">
                  {error}
                </div>
                <button
                  onClick={fetch}
                  className="px-4 py-1.5 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && data && (() => {
              const { student, violations = [] } = data;
              return (
                <div className="space-y-4">
                  {/* student card */}
                  <div className="flex items-center gap-3 border border-slate-200 rounded-xl p-3 bg-slate-50">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
                      <FiUser className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-900">
                        {student?.first_name} {student?.last_name}
                      </div>
                      <div className="text-xs text-slate-500">{student?.email}</div>
                      <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-slate-400">
                        {student?.phone_number && (
                          <span>
                            Phone:{" "}
                            <b className="text-slate-600">{student.phone_number}</b>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wide mb-0.5">
                        Status
                      </div>
                      <div className="text-xs font-semibold text-slate-700">
                        {statusLabel}
                      </div>
                    </div>
                  </div>

                  {/* violations table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    {violations.length === 0 ? (
                      <div className="py-10 text-center text-sm text-slate-400">
                        No violations recorded.
                      </div>
                    ) : (
                      <div className="overflow-x-auto max-h-72">
                        <table className="w-full text-left text-xs text-slate-700">
                          <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                            <tr>
                              {["Time", "Violation", "Section", "Details", "Content"].map(
                                (h) => (
                                  <th
                                    key={h}
                                    className="px-3 py-2.5 font-semibold text-[11px] text-slate-500 uppercase tracking-wide"
                                  >
                                    {h}
                                  </th>
                                )
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {violations.map((v) => {
                              const isClipboard = CLIPBOARD_VIOLATION_TYPES.has(v.violation_type);
                              const hasContent = isClipboard && v.content && v.content.trim();
                              const typeColor = VIOLATION_TYPE_COLORS[v.violation_type];

                              return (
                                <tr
                                  key={v.id}
                                  className="border-t border-slate-100 hover:bg-slate-50/70"
                                >
                                  <td className="px-3 py-2 whitespace-nowrap text-[11px] text-slate-400">
                                    {v.timestamp
                                      ? new Date(v.timestamp).toLocaleString()
                                      : "—"}
                                  </td>
                                  <td className="px-3 py-2">
                                    <div className="font-medium text-slate-800 text-[11px]">
                                      {v.violation_message}
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      {typeColor ? (
                                        <span
                                          className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                                          style={{
                                            background: typeColor.bg,
                                            color: typeColor.text,
                                            letterSpacing: "0.4px",
                                          }}
                                        >
                                          {typeColor.label}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-slate-400">
                                          {v.violation_type}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-3 py-2 text-[11px]">
                                    {v.section_name || "—"}
                                    {v.section_type && (
                                      <span className="block text-[10px] text-slate-400">
                                        {v.section_type}
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-[11px] text-slate-500 max-w-[120px] truncate">
                                    {!isClipboard ? (v.content || "—") : "—"}
                                  </td>
                                  <td className="px-3 py-2">
                                    {hasContent ? (
                                      <button
                                        onClick={() => setClipboardViolation(v)}
                                        className="text-[10px] px-2 py-1 rounded-md font-medium transition-colors cursor-pointer"
                                        style={{
                                          background: "#0d1117",
                                          color: "#e6edf3",
                                          border: "0.5px solid #30363d",
                                          fontFamily: "var(--font-mono)",
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        View content
                                      </button>
                                    ) : (
                                      <span className="text-[10px] text-slate-300">—</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* footer */}
          <div className="px-5 py-3 border-t border-slate-100 flex justify-end flex-shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 font-medium transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Swal helpers ───────────────────────────────────────────────────────── */
function buildPublishDetailHtml(d) {
  const rows = [
    { key: "published",         icon: "✓", color: "#10b981", label: "published successfully"   },
    { key: "already_published", icon: "⊘", color: "#f59e0b", label: "already published"         },
    { key: "not_assigned",      icon: "—", color: "#6b7280", label: "not assigned to schedule"  },
    { key: "not_found",         icon: "?", color: "#ef4444", label: "student not found"          },
    { key: "errors",            icon: "✕", color: "#ef4444", label: "failed with errors"         },
  ];
  const active = rows.filter((r) => d[r.key]?.length > 0);
  return `<div style="font-size:12px;text-align:left;margin-top:8px;display:flex;flex-direction:column;gap:6px">
    ${active
      .map(
        (r) =>
          `<div style="display:flex;align-items:center;gap:6px">
            <span style="color:${r.color};font-size:15px;width:16px;text-align:center">${r.icon}</span>
            <span style="color:#374151"><b>${d[r.key].length}</b> ${r.label}</span>
          </div>`
      )
      .join("")}
  </div>`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main component
═══════════════════════════════════════════════════════════════════════════ */
export default function ScheduleStudents({ examData }) {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [scheduleResultStatus, setScheduleResultStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [attemptFilter, setAttemptFilter] = useState("all");
  const [resultFilter, setResultFilter] = useState("all");
  const limit = 10;

  const [violationStudent, setViolationStudent] = useState(null);
  // ── NEW: reassignment history modal state ──────────────────────────────
  const [reassignmentStudent, setReassignmentStudent] = useState(null);
  // ──────────────────────────────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [publishing, setPublishing] = useState(false);

  const scheduleId = examData?.schedule_id;
  const examId = examData?.parent_test_id;
  const examName = examData?.test_name || "Scheduled students";

  const fetchData = useCallback(
    async (page = 1) => {
      if (!scheduleId) {
        setError("Missing scheduleId from examData prop");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);

        const filters = {};
        if (attemptFilter !== "all") filters.exam_status = attemptFilter;
        if (resultFilter !== "all") {
          filters.result = resultFilter === "pending" ? "unpublished" : resultFilter;
        }

        const response = await getScheduleStudentsWithResultStatus(
          scheduleId,
          page,
          limit,
          filters
        );

        if (response.success) {
          setStudents(response.data || []);
          setPagination(response.pagination || null);
          setScheduleResultStatus(response.schedule_result_status || null);
        } else {
          setError(response.message || "Failed to fetch data");
        }
      } catch (err) {
        setError("Network error. Please try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [scheduleId, limit, attemptFilter, resultFilter]
  );

  useEffect(() => {
    fetchData(currentPage);
  }, [fetchData, currentPage]);

  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    } else {
      fetchData(1);
    }
  }, [attemptFilter, resultFilter]);

  const filteredStudents = students.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    return (
      !q ||
      `${s.first_name} ${s.last_name}`.toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q)
    );
  });

  const handleResetFilters = () => {
    setSearchTerm("");
    setAttemptFilter("all");
    setResultFilter("all");
    setCurrentPage(1);
    setSelectedIds(new Set());
  };

  const hasActiveFilters = searchTerm || attemptFilter !== "all" || resultFilter !== "all";

  const MAX_SELECT = 10;

  const toggleStudent = (id) => {
    const key = String(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        if (next.size >= MAX_SELECT) {
          Swal.fire({
            icon: "warning",
            title: "Limit reached",
            text: `You can select up to ${MAX_SELECT} students at a time.`,
            confirmButtonColor: "#2563eb",
          });
          return prev;
        }
        next.add(key);
      }
      return next;
    });
  };

  const isPageAllSelected = () =>
    filteredStudents.length > 0 &&
    filteredStudents.every((s) => selectedIds.has(String(s.student_id)));

  const togglePageAll = () => {
    if (isPageAllSelected()) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filteredStudents.forEach((s) => next.delete(String(s.student_id)));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        let warned = false;
        for (const s of filteredStudents) {
          if (next.size >= MAX_SELECT) {
            if (!warned) {
              warned = true;
              Swal.fire({
                icon: "warning",
                title: "Limit reached",
                text: `You can select up to ${MAX_SELECT} students at a time.`,
                confirmButtonColor: "#2563eb",
              });
            }
            break;
          }
          next.add(String(s.student_id));
        }
        return next;
      });
    }
  };

  const handlePublish = async () => {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;

    const names = ids.map((id) => {
      const s = students.find((st) => String(st.student_id) === id);
      return s ? `${s.first_name} ${s.last_name}` : `ID ${id}`;
    });

    const confirm = await Swal.fire({
      title: `Publish results for ${ids.length} student${ids.length > 1 ? "s" : ""}?`,
      html: `<div style="text-align:left;font-size:13px;color:#475569;margin-top:8px">
        <div style="margin-bottom:8px;color:#64748b;font-size:12px">The following students will have their results published:</div>
        <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:4px">
          ${names
            .map(
              (n) =>
                `<li style="display:flex;align-items:center;gap:6px">
                  <span style="width:6px;height:6px;border-radius:50%;background:#3b82f6;display:inline-block;flex-shrink:0"></span>
                  <span>${n}</span>
                </li>`
            )
            .join("")}
        </ul>
        <div style="margin-top:12px;padding:8px 10px;background:#fef3c7;border:1px solid #fde68a;border-radius:8px;font-size:11px;color:#92400e">
          ⚠️ This action cannot be undone. Published results will be visible to students.
        </div>
      </div>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, publish",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#2563eb",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    setPublishing(true);
    try {
      const response = await adminPublishResultForParticularStudents({
        test_id: examId,
        schedule_id: scheduleId,
        student_ids: ids,
      });

      if (response.success || response.data?.published?.length > 0) {
        const d = response.data || {};
        const publishedCount = d.published?.length || 0;

        await Swal.fire({
          icon: publishedCount > 0 ? "success" : "info",
          title: publishedCount > 0 ? "Results published!" : "Nothing to publish",
          html: buildPublishDetailHtml(d),
          confirmButtonColor: "#2563eb",
          confirmButtonText: "Done",
        });

        setSelectedIds(new Set());
        fetchData(currentPage);
      } else {
        await Swal.fire({
          icon: "error",
          title: "Publishing failed",
          text: response.message || "Something went wrong.",
          confirmButtonColor: "#2563eb",
        });
      }
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "Unexpected error",
        text: err.message || "Something went wrong. Please try again.",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setPublishing(false);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    setSelectedIds(new Set());
  };

  const schedulePublished = scheduleResultStatus?.result_published ?? false;
  const totalStudents = pagination?.total ?? 0;
  const totalPages = pagination?.pages ?? 1;
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  const completedCount = students.filter((s) => s.attempt_status === "completed").length;
  const terminatedCount = students.filter((s) => s.attempt_status === "terminated").length;
  const publishedCount = students.filter((s) => s.result_published).length;

  return (
    <>
      <style>{`
        .ss-swal .swal2-popup  { border-radius: 16px !important; font-family: inherit !important; }
        .ss-swal .swal2-title  { font-size: 15px !important; font-weight: 600 !important; color: #0f172a !important; }
        .ss-swal .swal2-confirm,
        .ss-swal .swal2-cancel { border-radius: 8px !important; font-size: 13px !important; font-weight: 600 !important; }
      `}</style>

      <div
        className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden w-full"
        style={{ minHeight: "60vh", maxHeight: "80vh" }}
      >
        {/* ════ HEADER ════ */}
        <div className="flex-shrink-0 px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <div className="min-w-0">
              <h1
                className="text-sm font-semibold text-slate-900 leading-snug truncate cursor-default"
                title={examName}
                style={{ maxWidth: "420px" }}
              >
                {examName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-[11px] text-slate-400">
                  Schedule{" "}
                  <span className="font-medium text-slate-600">{scheduleId}</span>
                </span>
                <span className="text-slate-300 text-[11px]">·</span>
                <span className="text-[11px] text-slate-400">
                  <span className="font-medium text-slate-600">{totalStudents}</span>{" "}
                  students
                </span>
                <span className="text-slate-300 text-[11px]">·</span>
                {schedulePublished ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                    <FiCheckCircle className="w-2.5 h-2.5" />
                    Results published
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
                    <FiAlertCircle className="w-2.5 h-2.5" />
                    Results pending
                  </span>
                )}
              </div>
            </div>

            {selectedIds.size > 0 && (
              <button
                onClick={() => setSelectedIds(new Set())}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RxCross2 className="w-3 h-3" />
                Clear {selectedIds.size} selected
              </button>
            )}
          </div>

          {/* filter row */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search name or email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-medium">Attempt:</span>
              <select
                value={attemptFilter}
                onChange={(e) => setAttemptFilter(e.target.value)}
                className="border border-slate-200 rounded-lg bg-slate-50 text-[11px] text-slate-700 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition cursor-pointer"
              >
                <option value="all">All</option>
                <option value="not_started">Not started</option>
                <option value="ongoing">Ongoing</option>
                <option value="terminated">Terminated</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-medium">Result:</span>
              <select
                value={resultFilter}
                onChange={(e) => setResultFilter(e.target.value)}
                className="border border-slate-200 rounded-lg bg-slate-50 text-[11px] text-slate-700 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition cursor-pointer"
              >
                <option value="all">All</option>
                <option value="published">Published</option>
                <option value="pending">Not published</option>
                <option value="na">N/A</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-slate-600 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <FiRotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}

            {selectedIds.size > 0 && (
              <span className="ml-auto text-[11px] text-blue-600 font-semibold">
                {selectedIds.size}/{MAX_SELECT} selected
              </span>
            )}
          </div>
        </div>

        {/* ════ PUBLISH BAR ════ */}
        <PublishBar
          selected={Array.from(selectedIds)}
          allStudents={students}
          onPublish={handlePublish}
          publishing={publishing}
        />

        {/* ════ TABLE BODY ════ */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <Skeleton />
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center p-6 max-w-xs border border-rose-100 rounded-xl bg-rose-50">
                <FiAlertCircle className="w-7 h-7 text-rose-400 mx-auto mb-2" />
                <h3 className="text-sm font-semibold text-rose-800 mb-1">Failed to load</h3>
                <p className="text-xs text-rose-600 mb-3">{error}</p>
                <button
                  onClick={() => fetchData(currentPage)}
                  className="px-4 py-1.5 text-xs bg-rose-600 text-white rounded-lg hover:bg-rose-700 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2 py-16">
              <FiUser className="w-8 h-8 text-slate-300" />
              <div className="text-sm font-medium text-slate-600">
                {searchTerm || attemptFilter !== "all" || resultFilter !== "all"
                  ? "No matching students"
                  : "No students scheduled"}
              </div>
              <div className="text-xs text-slate-400">
                {searchTerm || attemptFilter !== "all" || resultFilter !== "all"
                  ? "Try adjusting your filters."
                  : "No students are assigned to this schedule."}
              </div>
            </div>
          ) : (
            <table className="w-full text-left text-xs text-slate-700 border-collapse">
              <thead className="bg-slate-50/80 border-b border-slate-200 sticky top-0 z-10">
                <tr>
                  <th className="pl-4 pr-2 py-2.5 w-8">
                    <button
                      onClick={togglePageAll}
                      className="text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      {isPageAllSelected() ? (
                        <MdOutlineCheckBox className="w-4 h-4 text-blue-600" />
                      ) : (
                        <MdOutlineCheckBoxOutlineBlank className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Student</th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Email</th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Attempt</th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Result</th>
                  <th className="px-3 py-2.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide text-right pr-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => {
                  const isSelected = selectedIds.has(String(student.student_id));
                  const attemptCfg = getAttemptConfig(student.attempt_status);
                  const resultCfg = getResultConfig(student);

                  return (
                    <tr
                      key={student.student_id}
                      onClick={() => toggleStudent(student.student_id)}
                      className={`border-b border-slate-100 cursor-pointer transition-colors ${
                        isSelected ? "bg-blue-50/60" : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="pl-4 pr-2 py-3" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => toggleStudent(student.student_id)}
                          className="text-slate-300 hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          {isSelected ? (
                            <MdOutlineCheckBox className="w-4 h-4 text-blue-600" />
                          ) : (
                            <MdOutlineCheckBoxOutlineBlank className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0 ${
                              isSelected ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {(student.first_name?.[0] || "").toUpperCase()}
                            {(student.last_name?.[0] || "").toUpperCase()}
                          </div>
                          <div>
                            <div className="text-xs font-medium text-slate-900">
                              {student.first_name} {student.last_name}
                            </div>
                            <div className="text-[10px] text-slate-400">ID: {student.student_id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <span className="text-[11px] text-slate-500 truncate max-w-[160px] block">
                          {student.email || "—"}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${attemptCfg.pill}`}>
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${attemptCfg.dot}`} />
                          {attemptCfg.label}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${resultCfg.pill}`}>
                          <resultCfg.Icon className="w-2.5 h-2.5 flex-shrink-0" />
                          {resultCfg.label}
                        </span>
                      </td>

                      {/* ── Actions cell — unchanged Violations + new Reassignments button ── */}
                      <td className="px-3 py-3 text-right pr-4" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              setViolationStudent({ id: student.student_id, scheduleId })
                            }
                            className="text-[11px] px-2.5 py-1 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
                          >
                            Violations
                          </button>
                          {/* ── NEW button ── */}
                          <button
                            onClick={() =>
                              setReassignmentStudent({ id: student.student_id, scheduleId })
                            }
                            className="text-[11px] px-2.5 py-1 border border-violet-200 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Reassignments
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ════ FOOTER ════ */}
        {!loading && !error && pagination && (
          <div className="flex-shrink-0 border-t border-slate-100 bg-slate-50/60 px-5 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-[11px] text-slate-500">
                Page <span className="font-medium text-slate-700">{currentPage}</span> of{" "}
                <span className="font-medium text-slate-700">{totalPages}</span>
                <span className="text-slate-400 mx-1">·</span>
                <span className="font-medium text-slate-700">{totalStudents}</span> total
              </span>
              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {completedCount} completed
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {terminatedCount} terminated
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  {publishedCount} results published
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-[11px] text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!hasPrev}
              >
                <FiChevronLeft className="w-3 h-3" />
                Prev
              </button>

              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pg =
                  totalPages <= 5
                    ? i + 1
                    : currentPage <= 3
                    ? i + 1
                    : currentPage >= totalPages - 2
                    ? totalPages - 4 + i
                    : currentPage - 2 + i;
                return (
                  <button
                    key={pg}
                    onClick={() => handlePageChange(pg)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      pg === currentPage
                        ? "bg-blue-600 text-white border border-blue-600"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {pg}
                  </button>
                );
              })}

              <button
                className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-[11px] text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!hasNext}
              >
                Next
                <FiChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Violation modal ── */}
      {violationStudent && (
        <ViolationModal
          studentId={violationStudent.id}
          scheduleId={violationStudent.scheduleId}
          onClose={() => setViolationStudent(null)}
        />
      )}

      {/* ── NEW: Reassignment history modal ── */}
      {reassignmentStudent && (
        <ReassignmentHistoryModal
          studentId={reassignmentStudent.id}
          scheduleId={reassignmentStudent.scheduleId}
          onClose={() => setReassignmentStudent(null)}
        />
      )}
    </>
  );
}