// import {
//   getAllStudentResult,
//   adminPublishResult,
//   adminUnpublishResult,
//   adminPublishResultAsyncV3,
//   adminGetAsyncResultJobStatus,
//   adminUnpublishResultAsync,
//   adminGetAsyncUnpublishJobStatus,
//   calculateAverageAsync,
//   getAverageCalculationJobStatus,
// } from "../../../api/exam/examApi";
// import Spinner from "../../../components/Spinner";
// import Pagination from "../../../components/Pagination";
// import { useState, useEffect, useRef, useCallback } from "react";
// import ReactDOM from "react-dom";
// import {
//   FiEye,
//   FiUploadCloud,
//   FiUsers,
//   FiXCircle,
//   FiClock,
//   FiCheckCircle,
//   FiAlertCircle,
//   FiLoader,
//   FiMoreVertical,
//   FiBarChart2,
// } from "react-icons/fi";
// import { useNavigate } from "react-router-dom";
// import RootLayout from "../../../components/RootLayout";
// import ModalComponent from "../../../components/Modal";
// import Swal from "sweetalert2";
// import ScheduleStudents from "./ScheduleStudents";

// const ITEMS_PER_PAGE = 20;

// const formatUtcDateTime = (value) => {
//   if (!value) return "—";
//   const d = new Date(value);
//   if (isNaN(d.getTime())) return "—";
//   return d.toLocaleString("en-GB", {
//     timeZone: "UTC",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// };

// const formatUtcToIst = (utcDateString) => {
//   if (!utcDateString) return null;
//   const dateUTC = new Date(utcDateString);
//   const dateIST = new Date(dateUTC.getTime());
//   dateIST.setHours(dateIST.getHours() + 5);
//   dateIST.setMinutes(dateIST.getMinutes() + 30);
//   return dateIST.toLocaleString("en-IN", {
//     year: "numeric",
//     month: "short",
//     day: "2-digit",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// const STATUS_META = {
//   notPublished: { label: "Not published", color: "#fff", bg: "#9ca3af", dot: "rgba(255,255,255,0.7)" },
//   inQueue: { label: "In queue", color: "#fff", bg: "#f59e0b", dot: "rgba(255,255,255,0.7)" },
//   running: { label: "Running", color: "#fff", bg: "#3b82f6", dot: "rgba(255,255,255,0.7)" },
//   processing: { label: "Processing", color: "#fff", bg: "#6366f1", dot: "rgba(255,255,255,0.7)" },
//   completed: { label: "Completed", color: "#fff", bg: "#10b981", dot: "rgba(255,255,255,0.7)" },
//   failed: { label: "Failed", color: "#fff", bg: "#ef4444", dot: "rgba(255,255,255,0.7)" },
// };

// const JobStatusBadge = ({ status }) => {
//   const meta = STATUS_META[status] || STATUS_META.notPublished;
//   return (
//     <span style={{
//       display: "inline-flex", alignItems: "center", gap: 5,
//       padding: "2px 9px", borderRadius: 20, background: meta.bg,
//       color: meta.color, fontSize: 12, fontWeight: 500, letterSpacing: 0.1,
//     }}>
//       <span style={{ width: 7, height: 7, borderRadius: "50%", background: meta.dot, display: "inline-block", flexShrink: 0 }} />
//       {meta.label}
//     </span>
//   );
// };

// const StudentProgressPill = ({ total, published }) => {
//   const safeTotal = Number(total) || 0;
//   const safePub = Number(published) || 0;
//   const pct = safeTotal > 0 ? Math.round((safePub / safeTotal) * 100) : 0;
//   const allDone = safeTotal > 0 && safePub >= safeTotal;
//   return (
//     <div style={{ minWidth: 110 }}>
//       <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, gap: 6 }}>
//         <span style={{ fontSize: 12, fontWeight: 600, color: allDone ? "#059669" : "#374151" }}>
//           {safePub}<span style={{ fontWeight: 400, color: "#9ca3af" }}>/{safeTotal}</span>
//         </span>
//         <span style={{
//           fontSize: 11, fontWeight: 600,
//           color: allDone ? "#059669" : "#6b7280",
//           background: allDone ? "#d1fae5" : "#f3f4f6",
//           borderRadius: 10, padding: "1px 6px",
//         }}>{pct}%</span>
//       </div>
//       <div style={{ height: 5, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
//         <div style={{
//           height: "100%", width: `${pct}%`, borderRadius: 4,
//           background: allDone
//             ? "linear-gradient(90deg,#10b981,#059669)"
//             : "linear-gradient(90deg,#6366f1,#8b5cf6)",
//           transition: "width 0.4s ease",
//         }} />
//       </div>
//       <p style={{ fontSize: 10, color: "#9ca3af", margin: "3px 0 0", lineHeight: 1 }}>published / total</p>
//     </div>
//   );
// };

// /* ─── Shared icon palette ────────────────────────────────────────────── */
// const ICON_PALETTE = {
//   view: { bg: "#eff6ff", color: "#3b82f6" },
//   publishSync: { bg: "#f0fdf4", color: "#16a34a" },
//   publishAsync: { bg: "#eef2ff", color: "#6366f1" },
//   publishStatus: { bg: "#f8fafc", color: "#64748b" },
//   unpublishSync: { bg: "#fff1f2", color: "#e11d48" },
//   unpublishAsync: { bg: "#fff7ed", color: "#ea580c" },
//   unpublishStatus: { bg: "#f8fafc", color: "#64748b" },
//   calcAvg: { bg: "#f0fdfa", color: "#0d9488" },
//   calcAvgStatus: { bg: "#f8fafc", color: "#64748b" },
// };

// /* ─── Inline CSS for the menu items (no positioning rules here) ──────── */
// const ACTION_MENU_CSS = `
//   .arm-trigger {
//     display: inline-flex;
//     align-items: center;
//     justify-content: center;
//     width: 32px;
//     height: 32px;
//     border-radius: 8px;
//     border: 1.5px solid #e5e7eb;
//     background: #fff;
//     color: #6b7280;
//     cursor: pointer;
//     transition: background 0.15s, border-color 0.15s, color 0.15s;
//     outline: none;
//   }
//   .arm-trigger:hover:not(:disabled) {
//     background: #f5f3ff;
//     border-color: #c4b5fd;
//     color: #7c3aed;
//   }
//   .arm-trigger:disabled {
//     opacity: 0.4;
//     cursor: not-allowed;
//   }

//   @keyframes arm-pop {
//     from { opacity: 0; transform: translateY(-5px) scale(0.97); }
//     to   { opacity: 1; transform: translateY(0)   scale(1); }
//   }

//   .arm-section-label {
//     padding: 10px 14px 4px;
//     font-size: 10px;
//     font-weight: 700;
//     letter-spacing: 0.8px;
//     text-transform: uppercase;
//     color: #b0b7c3;
//     user-select: none;
//   }

//   .arm-item {
//     display: flex;
//     align-items: center;
//     gap: 10px;
//     width: 100%;
//     padding: 7px 12px;
//     background: transparent;
//     border: none;
//     cursor: pointer;
//     text-align: left;
//     transition: background 0.1s;
//     text-decoration: none;
//   }
//   .arm-item:hover:not(.arm-item--disabled) { background: #f8f7ff; }
//   .arm-item--disabled { cursor: not-allowed; opacity: 0.45; }

//   .arm-item-icon {
//     flex-shrink: 0;
//     width: 30px;
//     height: 30px;
//     border-radius: 8px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//   }

//   .arm-item-body {
//     display: flex;
//     flex-direction: column;
//     gap: 1px;
//     min-width: 0;
//   }
//   .arm-item-title {
//     font-size: 13px;
//     font-weight: 500;
//     color: #1f2937;
//     line-height: 1.25;
//   }
//   .arm-item-sub {
//     font-size: 11px;
//     font-weight: 400;
//     color: #9ca3af;
//     line-height: 1.3;
//     white-space: nowrap;
//     overflow: hidden;
//     text-overflow: ellipsis;
//   }
//   .arm-item--disabled .arm-item-title { color: #9ca3af; }
//   .arm-item--disabled .arm-item-sub   { color: #c5ccd6; }

//   .arm-divider {
//     height: 1px;
//     background: #f1f3f7;
//     margin: 4px 0;
//   }
// `;

// const ArmItem = ({ icon, palette, title, subtitle, onClick, disabled }) => (
//   <button
//     type="button"
//     className={`arm-item${disabled ? " arm-item--disabled" : ""}`}
//     onClick={disabled ? undefined : onClick}
//     disabled={disabled}
//   >
//     <span className="arm-item-icon" style={{ background: palette.bg }}>
//       <span style={{ color: palette.color, display: "flex", alignItems: "center" }}>{icon}</span>
//     </span>
//     <span className="arm-item-body">
//       <span className="arm-item-title">{title}</span>
//       {subtitle && <span className="arm-item-sub">{subtitle}</span>}
//     </span>
//   </button>
// );

// /* ─── Portal dropdown — renders into document.body ───────────────────── */
// // Positions itself to the LEFT of anchorEl using fixed coords.
// const PortalActionMenu = ({ anchorEl, onClose, children }) => {
//   const menuRef = useRef(null);
//   const [style, setStyle] = useState({ opacity: 0, pointerEvents: "none" });

//   const calcPosition = useCallback(() => {
//     if (!anchorEl || !menuRef.current) return;
//     const btnRect = anchorEl.getBoundingClientRect();
//     const menuRect = menuRef.current.getBoundingClientRect();

//     // Left of the button, vertically centred on it
//     const top = btnRect.top + btnRect.height / 2 - menuRect.height / 2;
//     const left = btnRect.left - menuRect.width - 8; // 8px gap

//     // Clamp so it never goes off-screen
//     const clampedTop = Math.max(8, Math.min(top, window.innerHeight - menuRect.height - 8));
//     const clampedLeft = Math.max(8, left);

//     setStyle({
//       position: "fixed",
//       top: clampedTop,
//       left: clampedLeft,
//       zIndex: 9999,
//       opacity: 1,
//       pointerEvents: "auto",
//     });
//   }, [anchorEl]);

//   // Measure after first paint
//   useEffect(() => {
//     const id = requestAnimationFrame(calcPosition);
//     return () => cancelAnimationFrame(id);
//   }, [calcPosition]);

//   // Close on outside click
//   useEffect(() => {
//     const handleMouseDown = (e) => {
//       if (
//         menuRef.current && !menuRef.current.contains(e.target) &&
//         anchorEl && !anchorEl.contains(e.target)
//       ) onClose();
//     };
//     document.addEventListener("mousedown", handleMouseDown);
//     return () => document.removeEventListener("mousedown", handleMouseDown);
//   }, [onClose, anchorEl]);

//   // Close on scroll / resize (position would be stale)
//   useEffect(() => {
//     const close = () => onClose();
//     window.addEventListener("scroll", close, true);
//     window.addEventListener("resize", close);
//     return () => {
//       window.removeEventListener("scroll", close, true);
//       window.removeEventListener("resize", close);
//     };
//   }, [onClose]);

//   return ReactDOM.createPortal(
//     <div
//       ref={menuRef}
//       style={{
//         ...style,
//         width: 232,
//         background: "#ffffff",
//         border: "1px solid #e5e7eb",
//         borderRadius: 14,
//         boxShadow: "0 2px 4px rgba(0,0,0,0.04), 0 8px 20px rgba(0,0,0,0.10)",
//         overflow: "hidden",
//         animation: "arm-pop 0.13s cubic-bezier(0.16,1,0.3,1)",
//       }}
//     >
//       <style>{ACTION_MENU_CSS}</style>
//       {children}
//     </div>,
//     document.body
//   );
// };

// /* ─── Row action dropdown ─────────────────────────────────────────────── */
// const RowActionMenu = ({
//   isOpen, anchorEl, onToggle, onClose, disabled,
//   resultPublished, jobId, unpublishJobId, calcAvgJobId,
//   onView, onPublishLegacy, onPublishAsync,
//   onUnpublishLegacy, onUnpublishAsync,
//   onJobStatus, onUnpublishJobStatus,
//   onCalcAvgAsync, onCalcAvgJobStatus,
// }) => (
//   <div style={{ position: "relative", display: "inline-block" }}>
//     <style>{ACTION_MENU_CSS}</style>

//     <button
//       type="button"
//       className="arm-trigger"
//       disabled={disabled}
//       onClick={(e) => { e.stopPropagation(); if (!disabled) onToggle(e.currentTarget); }}
//       title="More actions"
//     >
//       <FiMoreVertical size={15} />
//     </button>

//     {isOpen && anchorEl && (
//       <PortalActionMenu anchorEl={anchorEl} onClose={onClose}>

//         {/* ── VIEW ── */}
//         <div className="arm-section-label">View</div>
//         <ArmItem
//           icon={<FiEye size={14} />}
//           palette={ICON_PALETTE.view}
//           title="View results"
//           subtitle={resultPublished ? "Open detailed result list" : "Results not published yet"}
//           disabled={!resultPublished}
//           onClick={() => { onClose(); onView(); }}
//         />

//         <div className="arm-divider" />

//         {/* ── PUBLISH ── */}
//         <div className="arm-section-label">Publish</div>
//         <ArmItem
//           icon={<FiUploadCloud size={14} />}
//           palette={ICON_PALETTE.publishSync}
//           title="Publish now"
//           subtitle="Sync — waits for completion"
//           disabled={disabled}
//           onClick={() => { onClose(); onPublishLegacy(); }}
//         />
//         <ArmItem
//           icon={<FiClock size={14} />}
//           palette={ICON_PALETTE.publishAsync}
//           title="Publish in background"
//           subtitle="Async — queues a job, skips published"
//           disabled={disabled}
//           onClick={() => { onClose(); onPublishAsync(); }}
//         />
//         {jobId && (
//           <ArmItem
//             icon={<FiLoader size={14} />}
//             palette={ICON_PALETTE.publishStatus}
//             title="See progress"
//             subtitle={`Track job #${jobId}`}
//             disabled={false}
//             onClick={() => { onClose(); onJobStatus(); }}
//           />
//         )}

//         <div className="arm-divider" />

//         {/* ── UNPUBLISH ── */}
//         <div className="arm-section-label">Unpublish</div>
//         <ArmItem
//           icon={<FiXCircle size={14} />}
//           palette={ICON_PALETTE.unpublishSync}
//           title="Unpublish now"
//           subtitle={resultPublished ? "Sync — removes all result data" : "Nothing published yet"}
//           disabled={disabled || !resultPublished}
//           onClick={() => { onClose(); onUnpublishLegacy(); }}
//         />
//         <ArmItem
//           icon={<FiClock size={14} />}
//           palette={ICON_PALETTE.unpublishAsync}
//           title="Unpublish in background"
//           subtitle={resultPublished ? "Async — batched deletion job" : "Nothing published yet"}
//           disabled={disabled || !resultPublished}
//           onClick={() => { onClose(); onUnpublishAsync(); }}
//         />
//         {unpublishJobId && (
//           <ArmItem
//             icon={<FiLoader size={14} />}
//             palette={ICON_PALETTE.unpublishStatus}
//             title="See progress"
//             subtitle={`Track job #${unpublishJobId}`}
//             disabled={false}
//             onClick={() => { onClose(); onUnpublishJobStatus(); }}
//           />
//         )}

//         <div className="arm-divider" />

//         {/* ── ANALYTICS ── */}
//         <div className="arm-section-label">Analytics</div>
//         <ArmItem
//           icon={<FiBarChart2 size={14} />}
//           palette={ICON_PALETTE.calcAvg}
//           title="Calculate section averages"
//           subtitle={resultPublished ? "Async — queues avg calculation job" : "Publish results first"}
//           disabled={disabled || !resultPublished}
//           onClick={() => { onClose(); onCalcAvgAsync(); }}
//         />
//         {calcAvgJobId && (
//           <ArmItem
//             icon={<FiLoader size={14} />}
//             palette={ICON_PALETTE.calcAvgStatus}
//             title="See progress"
//             subtitle={`Track job #${calcAvgJobId}`}
//             disabled={false}
//             onClick={() => { onClose(); onCalcAvgJobStatus(); }}
//           />
//         )}

//         <div style={{ height: 6 }} />
//       </PortalActionMenu>
//     )}
//   </div>
// );

// /* ─── Job status modal content ───────────────────────────────────────── */
// const JobStatusModalContent = ({ jobStatusType, jobStatusData, jobStatusError }) => {
//   const isCalcAvg = jobStatusType === "calcAvg";
//   const isPublish = jobStatusType === "publish";
//   const isRunning = ["running", "processing", "inQueue"].includes(jobStatusData?.status);
//   const isComplete = jobStatusData?.status === "completed";
//   const isFailed = jobStatusData?.status === "failed";

//   const title = isCalcAvg
//     ? "Section avg calculation"
//     : isPublish
//       ? "Publish job progress"
//       : "Unpublish job progress";

//   const completedMsg = isCalcAvg
//     ? "Section averages calculated successfully. The list will refresh when you close this."
//     : isPublish
//       ? "Results published successfully. The list will refresh when you close this."
//       : "Results unpublished successfully. The list will refresh when you close this.";

//   const processingMsg = isCalcAvg
//     ? "Calculating section averages in background…"
//     : isPublish
//       ? "Publishing results in background…"
//       : "Unpublishing results in background…";

//   const publishedCount = Number(jobStatusData?.published_student_count) || 0;
//   const totalCount = Number(jobStatusData?.total_student_count) || 0;
//   const showStudentProg = isPublish && (isRunning || isComplete) && jobStatusData != null;
//   const studentPct = totalCount > 0 ? Math.min(100, Math.round((publishedCount / totalCount) * 100)) : 0;
//   const allStudentsDone = totalCount > 0 && publishedCount >= totalCount;

//   const barColor = jobStatusData?.status === "inQueue"
//     ? "#f59e0b"
//     : isCalcAvg
//       ? "#0d9488"
//       : "#6366f1";

//   return (
//     <div style={{ padding: "28px 28px 24px", minWidth: 380, maxWidth: 460 }}>

//       <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, gap: 12 }}>
//         <div>
//           <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px", color: "#111827" }}>{title}</h2>
//           {jobStatusData?.schedule_id && (
//             <p style={{ fontSize: 12, color: "#9ca3af", margin: 0 }}>
//               Schedule #{jobStatusData.schedule_id}
//               {jobStatusData?.id ? ` · Job #${jobStatusData.id}` : ""}
//             </p>
//           )}
//         </div>
//         {jobStatusData && <JobStatusBadge status={jobStatusData.status} />}
//       </div>

//       {jobStatusError && (
//         <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", color: "#991b1b", fontSize: 13, marginBottom: 18 }}>
//           {jobStatusError}
//         </div>
//       )}

//       {!jobStatusData && !jobStatusError && (
//         <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#6b7280", fontSize: 14, padding: "28px 0" }}>
//           <Spinner /><span>Loading job status…</span>
//         </div>
//       )}

//       {jobStatusData && (
//         <>
//           {showStudentProg && (
//             <div style={{
//               background: allStudentsDone ? "#f0fdf4" : "#f8f7ff",
//               border: `1px solid ${allStudentsDone ? "#bbf7d0" : "#e0d9ff"}`,
//               borderRadius: 12, padding: "14px 16px", marginBottom: 18,
//             }}>
//               <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
//                 <span style={{ fontSize: 12, fontWeight: 600, color: allStudentsDone ? "#065f46" : "#4c3b9e", textTransform: "uppercase", letterSpacing: 0.5 }}>
//                   Students published
//                 </span>
//                 <span style={{
//                   fontSize: 13, fontWeight: 700,
//                   color: allStudentsDone ? "#059669" : "#6366f1",
//                   background: allStudentsDone ? "#d1fae5" : "#ede9fe",
//                   borderRadius: 20, padding: "2px 10px",
//                 }}>
//                   {totalCount > 0 ? `${studentPct}%` : "—"}
//                 </span>
//               </div>
//               <div style={{ height: 10, borderRadius: 6, background: "#e5e7eb", overflow: "hidden", marginBottom: 8 }}>
//                 <div style={{
//                   height: "100%",
//                   width: totalCount > 0 ? `${studentPct}%` : (isRunning ? "8%" : "0%"),
//                   borderRadius: 6,
//                   background: allStudentsDone
//                     ? "linear-gradient(90deg,#10b981,#059669)"
//                     : "linear-gradient(90deg,#6366f1,#8b5cf6)",
//                   transition: "width 0.5s ease",
//                   ...(isRunning && !allStudentsDone && totalCount === 0
//                     ? { animation: "indeterminate-bar 1.6s ease-in-out infinite" }
//                     : {}),
//                 }} />
//               </div>
//               <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
//                 <span style={{ fontSize: 12, color: "#6b7280" }}>
//                   <span style={{ fontWeight: 700, color: allStudentsDone ? "#059669" : "#374151", fontSize: 14 }}>
//                     {publishedCount}
//                   </span>
//                   {totalCount > 0
//                     ? <span style={{ color: "#9ca3af" }}> / {totalCount} students</span>
//                     : <span style={{ color: "#9ca3af" }}> students published so far</span>}
//                 </span>
//                 {allStudentsDone && (
//                   <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#059669", fontWeight: 600 }}>
//                     <FiCheckCircle size={13} /> All done
//                   </span>
//                 )}
//                 {isRunning && !allStudentsDone && (
//                   <span style={{ fontSize: 11, color: "#9ca3af" }}>updating every 3s</span>
//                 )}
//               </div>
//             </div>
//           )}

//           {isRunning && !showStudentProg && (
//             <div style={{ marginBottom: 18 }}>
//               <div style={{ height: 6, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
//                 <div style={{
//                   height: "100%", borderRadius: 4,
//                   background: barColor,
//                   width: jobStatusData.status === "inQueue" ? "20%" : "60%",
//                   animation: "pulse-bar 1.5s ease-in-out infinite",
//                 }} />
//               </div>
//               <p style={{ fontSize: 12, color: "#6b7280", margin: "7px 0 0" }}>
//                 {jobStatusData.status === "inQueue" ? "Waiting in queue…" : processingMsg}
//               </p>
//             </div>
//           )}

//           {isComplete && (
//             <>
//               <div style={{
//                 display: "flex", alignItems: "center", gap: 8,
//                 background: "#d1fae5", borderRadius: 10, padding: "10px 14px",
//                 marginBottom: jobStatusData.error_message ? 12 : 18,
//               }}>
//                 <FiCheckCircle size={16} color="#059669" />
//                 <span style={{ fontSize: 13, color: "#065f46", fontWeight: 500 }}>{completedMsg}</span>
//               </div>
//               {jobStatusData.error_message && (
//                 <div style={{
//                   display: "flex", alignItems: "flex-start", gap: 8,
//                   background: "#fff3cd", border: "1px solid #ffecb5",
//                   borderRadius: 10, padding: "10px 14px", marginBottom: 18,
//                 }}>
//                   <FiAlertCircle size={16} color="#b45309" style={{ marginTop: 1, flexShrink: 0 }} />
//                   <div>
//                     <span style={{ fontSize: 13, color: "#92400e", fontWeight: 600, display: "block", marginBottom: 3 }}>Warning</span>
//                     <p style={{ fontSize: 13, color: "#78350f", margin: 0 }}>{jobStatusData.error_message}</p>
//                   </div>
//                 </div>
//               )}
//             </>
//           )}

//           {isFailed && (
//             <div style={{
//               background: "#fef2f2", border: "1px solid #fecaca",
//               borderRadius: 10, padding: "10px 14px", marginBottom: 18,
//             }}>
//               <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: jobStatusData.error_message ? 6 : 0 }}>
//                 <FiAlertCircle size={16} color="#dc2626" />
//                 <span style={{ fontSize: 13, color: "#991b1b", fontWeight: 600 }}>Job failed</span>
//               </div>
//               {jobStatusData.error_message && (
//                 <p style={{ fontSize: 13, color: "#7f1d1d", margin: 0 }}>{jobStatusData.error_message}</p>
//               )}
//             </div>
//           )}

//           <div style={{
//             display: "grid", gridTemplateColumns: "1fr 1fr",
//             gap: "10px 16px",
//             background: "#f9fafb", borderRadius: 10,
//             padding: "14px 16px",
//           }}>
//             {[
//               { label: "Schedule ID", value: jobStatusData.schedule_id },
//               { label: "Attempts", value: jobStatusData.attempts },
//               { label: "Started", value: formatUtcToIst(jobStatusData.started_at) },
//               { label: "Completed", value: formatUtcToIst(jobStatusData.completed_at) },
//             ].map(({ label, value }) => (
//               <div key={label}>
//                 <p style={{ fontSize: 10, color: "#9ca3af", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 600 }}>{label}</p>
//                 <p style={{ fontSize: 13, color: "#111827", margin: 0, fontWeight: 500 }}>{value ?? "—"}</p>
//               </div>
//             ))}
//           </div>

//           {isRunning && (
//             <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 14, marginBottom: 0, textAlign: "center" }}>
//               Auto-refreshing every 3 seconds
//             </p>
//           )}
//         </>
//       )}

//       <style>{`
//         @keyframes pulse-bar {
//           0%   { opacity: 1; }
//           50%  { opacity: 0.55; }
//           100% { opacity: 1; }
//         }
//         @keyframes indeterminate-bar {
//           0%   { transform: translateX(-100%); width: 40%; }
//           100% { transform: translateX(350%);  width: 40%; }
//         }
//       `}</style>
//     </div>
//   );
// };

// /* ═══════════════════════════════════════════════════════════════════════
//    Main page
// ═══════════════════════════════════════════════════════════════════════ */
// const AllResultsPageAdmin = () => {
//   const [results, setResults] = useState([]);
//   const [pagination, setPagination] = useState({ page: 1, total: 0, limit: ITEMS_PER_PAGE, pages: 1 });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const [showModal, setShowModal] = useState(false);
//   const [modalSchedule, setModalSchedule] = useState(null);

//   const [publishingId, setPublishingId] = useState(null);
//   const [publishingMode, setPublishingMode] = useState("publish");

//   const [showJobStatusModal, setShowJobStatusModal] = useState(false);
//   const [jobStatusJobId, setJobStatusJobId] = useState(null);
//   const [jobStatusType, setJobStatusType] = useState("publish");
//   const [jobStatusData, setJobStatusData] = useState(null);
//   const [jobStatusError, setJobStatusError] = useState(null);
//   const jobCompletedRef = useRef(false);

//   // openMenu stores { rowKey, anchorEl } | null
//   const [openMenu, setOpenMenu] = useState(null);

//   const navigate = useNavigate();

//   /* ── data fetching ──────────────────────────────────────────────────── */
//   const fetchResults = async (page = 1) => {
//     try {
//       setLoading(true);
//       const response = await getAllStudentResult({ page, limit: ITEMS_PER_PAGE });
//       if (response.success) {
//         setResults(response.data || []);
//         setPagination(response.pagination
//           ? response.pagination
//           : { page, total: 0, limit: ITEMS_PER_PAGE, pages: 1 });
//       } else throw new Error(response.message || "Failed to fetch results");
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { fetchResults(1); }, []);

//   const handlePageChange = (page) => fetchResults(page);

//   const closeMenu = useCallback(() => setOpenMenu(null), []);

//   const toggleRowMenu = (rowKey, anchorEl) => {
//     setOpenMenu((prev) =>
//       prev?.rowKey === rowKey ? null : { rowKey, anchorEl }
//     );
//   };

//   /* ── swal helper ────────────────────────────────────────────────────── */
//   const swalConfirm = ({ title, html, confirmText, confirmColor = "#3b82f6" }) =>
//     Swal.fire({
//       icon: "warning", title, html,
//       showCancelButton: true,
//       confirmButtonText: confirmText,
//       cancelButtonText: "Cancel",
//       confirmButtonColor: confirmColor,
//     });

//   /* ── action handlers (all logic unchanged) ──────────────────────────── */
//   const handlePublishLegacy = async (row) => {
//     const result = await swalConfirm({
//       title: "Publish Results",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will process and publish all results in a single synchronous request.
//       </div>`,
//       confirmText: "Publish now",
//     });
//     if (!result.isConfirmed) return;
//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("publish");
//     try {
//       const resp = await adminPublishResult({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
//       if (resp.success) {
//         await Swal.fire({ icon: "success", title: "Published!", text: "Results processed and published successfully." });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({ icon: "error", title: "Publish Failed", text: resp.message || "Something went wrong." });
//       }
//     } catch (err) {
//       await Swal.fire({ icon: "error", title: "Publish Failed", text: err?.message || "Something went wrong." });
//     } finally { setPublishingId(null); }
//   };

//   const handlePublishAsync = async (row) => {
//     const result = await swalConfirm({
//       title: "Publish Results (async)",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will start a background job to process and publish results asynchronously. Already published students will be skipped.
//       </div>`,
//       confirmText: "Start background job",
//     });
//     if (!result.isConfirmed) return;
//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("publish");
//     try {
//       const resp = await adminPublishResultAsyncV3({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
//       if (resp.success) {
//         await Swal.fire({ icon: "success", title: "Job started", text: "Result publishing job has been queued. You can track its progress using the status option." });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({ icon: "error", title: "Job failed to start", text: resp.message || "Something went wrong." });
//       }
//     } catch (err) {
//       await Swal.fire({ icon: "error", title: "Job failed to start", text: err?.message || "Something went wrong." });
//     } finally { setPublishingId(null); }
//   };

//   const handleUnpublishLegacy = async (row) => {
//     const result = await swalConfirm({
//       title: "Unpublish Results",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will remove all processed result data for this schedule. This action cannot be undone.
//       </div>`,
//       confirmText: "Yes, unpublish",
//       confirmColor: "#ef4444",
//     });
//     if (!result.isConfirmed) return;
//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("unpublish");
//     try {
//       const resp = await adminUnpublishResult({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
//       if (resp.success) {
//         await Swal.fire({ icon: "success", title: "Unpublished!", text: "Results have been unpublished and all result data deleted." });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({ icon: "error", title: "Unpublish Failed", text: resp.message || "Something went wrong." });
//       }
//     } catch (err) {
//       await Swal.fire({ icon: "error", title: "Unpublish Failed", text: err?.message || "Something went wrong." });
//     } finally { setPublishingId(null); }
//   };

//   const handleUnpublishAsync = async (row) => {
//     const result = await swalConfirm({
//       title: "Unpublish Results (async)",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will start a background job to unpublish results and delete result data in batches.
//       </div>`,
//       confirmText: "Start unpublish job",
//       confirmColor: "#ef4444",
//     });
//     if (!result.isConfirmed) return;
//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("unpublish");
//     try {
//       const resp = await adminUnpublishResultAsync({ schedule_id: row.schedule_id });
//       if (resp.success) {
//         await Swal.fire({ icon: "success", title: "Unpublish job started", text: "Result unpublish job has been queued. You can track its progress using the status option." });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({ icon: "error", title: "Unpublish job failed to start", text: resp.message || "Something went wrong." });
//       }
//     } catch (err) {
//       await Swal.fire({ icon: "error", title: "Unpublish job failed to start", text: err?.message || "Something went wrong." });
//     } finally { setPublishingId(null); }
//   };

//   const handleCalcAvgAsync = async (row) => {
//     const result = await swalConfirm({
//       title: "Calculate Section Averages",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will queue a background job to calculate section-wise average marks for all published students. Psychometric sections will be skipped automatically.
//       </div>`,
//       confirmText: "Start calculation job",
//       confirmColor: "#0d9488",
//     });
//     if (!result.isConfirmed) return;
//     try {
//       const resp = await calculateAverageAsync({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Calculation job queued",
//           text: "Section average calculation has been queued. Use the status option to track progress.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({ icon: "error", title: "Failed to queue job", text: resp.message || "Something went wrong." });
//       }
//     } catch (err) {
//       await Swal.fire({ icon: "error", title: "Failed to queue job", text: err?.message || "Something went wrong." });
//     }
//   };

//   const handleView = (schedule_id, parent_test_id) =>
//     navigate(`/admin/results/test?schedule_id=${schedule_id}&test_id=${parent_test_id}`);

//   const handleShowStudents = (row) => { setModalSchedule(row); setShowModal(true); };

//   const handleOpenJobStatusModal = (jobId, type) => {
//     if (!jobId) return;
//     jobCompletedRef.current = false;
//     setJobStatusType(type);
//     setJobStatusJobId(jobId);
//     setJobStatusData(null);
//     setJobStatusError(null);
//     setShowJobStatusModal(true);
//   };

//   /* ── poll job status ────────────────────────────────────────────────── */
//   useEffect(() => {
//     if (!showJobStatusModal || !jobStatusJobId) return;
//     let intervalId, cancelled = false;

//     const fetchJobStatus = async () => {
//       try {
//         if (cancelled) return;
//         let resp;
//         if (jobStatusType === "publish") {
//           resp = await adminGetAsyncResultJobStatus(jobStatusJobId);
//         } else if (jobStatusType === "unpublish") {
//           resp = await adminGetAsyncUnpublishJobStatus(jobStatusJobId);
//         } else if (jobStatusType === "calcAvg") {
//           resp = await getAverageCalculationJobStatus(jobStatusJobId);
//         }
//         if (!cancelled) {
//           if (resp.success) {
//             setJobStatusData(resp.data);
//             if (resp.data?.status === "completed") {
//               jobCompletedRef.current = true;
//               clearInterval(intervalId);
//             }
//           } else {
//             setJobStatusError(resp.message || "Failed to fetch job status");
//           }
//         }
//       } catch (err) {
//         if (!cancelled) setJobStatusError(err?.message || "Failed to fetch job status");
//       }
//     };

//     fetchJobStatus();
//     intervalId = setInterval(fetchJobStatus, 3000);
//     return () => { cancelled = true; clearInterval(intervalId); };
//   }, [showJobStatusModal, jobStatusJobId, jobStatusType]);

//   const handleCloseJobStatusModal = () => {
//     setShowJobStatusModal(false);
//     setJobStatusJobId(null);
//     setJobStatusError(null);
//     if (jobCompletedRef.current) fetchResults(pagination.page);
//     setJobStatusData(null);
//     jobCompletedRef.current = false;
//   };

//   /* ── early returns ──────────────────────────────────────────────────── */
//   if (loading) return (
//     <RootLayout title="Results">
//       <div className="flex items-center justify-center h-64"><Spinner /></div>
//     </RootLayout>
//   );

//   if (error) return (
//     <RootLayout title="Results">
//       <div className="text-red-500 text-center mt-8 text-sm">{error}</div>
//     </RootLayout>
//   );

//   /* ── render ─────────────────────────────────────────────────────────── */
//   return (
//     <RootLayout title="Results" description="View and manage all student results">

//       {publishingId && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center"
//           style={{ background: "rgba(0,0,0,0.35)" }}>
//           <div className="bg-white rounded-2xl px-10 py-8 flex flex-col items-center shadow-2xl">
//             <Spinner />
//             <p className="mt-4 text-gray-700 font-medium text-base">
//               {publishingMode === "unpublish" ? "Unpublishing results…" : "Publishing results…"}
//             </p>
//             <p className="mt-1 text-gray-400 text-sm">Please wait, do not close this page</p>
//           </div>
//         </div>
//       )}

//       <ModalComponent isOpen={showModal} onClose={() => setShowModal(false)}>
//         <ScheduleStudents examData={modalSchedule} />
//       </ModalComponent>

//       <ModalComponent isOpen={showJobStatusModal} onClose={handleCloseJobStatusModal}>
//         <JobStatusModalContent
//           jobStatusType={jobStatusType}
//           jobStatusData={jobStatusData}
//           jobStatusError={jobStatusError}
//         />
//       </ModalComponent>

//       {/* <div className="mb-6">
//         <h1 className="text-xl font-semibold text-gray-800">Student Results</h1>
//         <p className="text-sm text-gray-500 mt-0.5">Manage and publish exam results for all schedules</p>
//       </div> */}

//       {results.length === 0 ? (
//         <div className="flex flex-col items-center justify-center py-20 text-gray-400">
//           <FiEye size={36} className="mb-3 opacity-30" />
//           <p className="text-sm">No results found.</p>
//         </div>
//       ) : (
//         <>
//           <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
//             <table className="min-w-full text-sm">
//               <thead>
//                 <tr className="border-b border-gray-100">
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Schedule</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Test</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Mode</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Start</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">End</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Result</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Published</th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Publish Attempt Count</th>
//                   <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">Students</th>
//                   <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-50">
//                 {results.map((row) => {
//                   const isActive = typeof row.is_active === "boolean" ? row.is_active : row.is_active === 1;
//                   const rowKey = row.schedule_id != null
//                     ? `${row.schedule_id}_${row.parent_test_id}`
//                     : row.parent_test_id;
//                   const jobId = row.job_id;
//                   const unpublishJobId = row.unpublish_job_id;
//                   const calcAvgJobId = row.calc_avg_job_id;
//                   const resultPublished = !!row.result_published;
//                   const disabled = !isActive || !!publishingId;

//                   return (
//                     <tr
//                       key={rowKey}
//                       className={`transition-colors ${isActive ? "hover:bg-gray-50" : "opacity-60"}`}
//                     >
//                       <td className="px-4 py-3 text-gray-500 font-mono text-xs">{row.schedule_id}</td>
//                       <td className="px-4 py-3 text-gray-800 font-medium max-w-[180px] truncate" title={row.test_name}>
//                         {row.test_name || "—"}
//                       </td>
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         {row.is_mock_test ? (
//                           <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-pink-500 text-white">
//                             Mock Test
//                           </span>
//                         ) : (
//                           <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-700 text-white">
//                             Normal Test
//                           </span>
//                         )}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatUtcDateTime(row.start_date)}</td>
//                       <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatUtcDateTime(row.end_date)}</td>

//                       <td className="px-4 py-3">
//                         {resultPublished ? (
//                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-white">
//                             <span className="w-1.5 h-1.5 rounded-full bg-white inline-block opacity-80" />
//                             Published
//                           </span>
//                         ) : (
//                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-400 text-white">
//                             <span className="w-1.5 h-1.5 rounded-full bg-white inline-block opacity-80" />
//                             Pending
//                           </span>
//                         )}
//                       </td>

//                       <td className="px-4 py-3">
//                         {isActive ? (
//                           <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">Active</span>
//                         ) : (
//                           <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-400 text-white">Inactive</span>
//                         )}
//                       </td>

//                       <td className="px-4 py-3">
//                         <StudentProgressPill
//                           total={row.student_count}
//                           published={row.published_student_count}
//                         />
//                       </td>
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <span className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
//                           {row.completed_publish_job_count}
//                         </span>
//                       </td>

//                       <td className="px-4 py-3 text-center">
//                         <button
//                           onClick={() => handleShowStudents(row)}
//                           title="View students"
//                           className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors cursor-pointer"
//                         >
//                           <FiUsers size={15} />
//                         </button>
//                       </td>

//                       <td className="px-4 py-3 text-center">
//                         <RowActionMenu
//                           isOpen={openMenu?.rowKey === rowKey}
//                           anchorEl={openMenu?.rowKey === rowKey ? openMenu.anchorEl : null}
//                           onToggle={(el) => toggleRowMenu(rowKey, el)}
//                           onClose={closeMenu}
//                           disabled={disabled}
//                           resultPublished={resultPublished}
//                           jobId={jobId}
//                           unpublishJobId={unpublishJobId}
//                           calcAvgJobId={calcAvgJobId}
//                           onView={() => handleView(row.schedule_id, row.parent_test_id)}
//                           onPublishLegacy={() => handlePublishLegacy(row)}
//                           onPublishAsync={() => handlePublishAsync(row)}
//                           onUnpublishLegacy={() => handleUnpublishLegacy(row)}
//                           onUnpublishAsync={() => handleUnpublishAsync(row)}
//                           onJobStatus={() => handleOpenJobStatusModal(jobId, "publish")}
//                           onUnpublishJobStatus={() => handleOpenJobStatusModal(unpublishJobId, "unpublish")}
//                           onCalcAvgAsync={() => handleCalcAvgAsync(row)}
//                           onCalcAvgJobStatus={() => handleOpenJobStatusModal(calcAvgJobId, "calcAvg")}
//                         />
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>

//           <div className="mt-4">
//             <Pagination
//               currentPage={pagination.page}
//               totalItems={pagination.total}
//               itemsPerPage={pagination.limit}
//               onPageChange={handlePageChange}
//             />
//           </div>
//         </>
//       )}
//     </RootLayout>
//   );
// };

// export default AllResultsPageAdmin;

import {
  getAllStudentResult,
  adminPublishResult,
  adminUnpublishResult,
  adminPublishResultAsyncV3,
  adminGetAsyncResultJobStatus,
  adminUnpublishResultAsync,
  adminGetAsyncUnpublishJobStatus,
  calculateAverageAsync,
  getAverageCalculationJobStatus,
} from "../../../api/exam/examApi";
import Spinner from "../../../components/Spinner";
import Pagination from "../../../components/Pagination";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import ReactDOM from "react-dom";
import {
  FiEye,
  FiUploadCloud,
  FiUsers,
  FiXCircle,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiLoader,
  FiMoreVertical,
  FiBarChart2,
} from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import ModalComponent from "../../../components/Modal";
import Swal from "sweetalert2";
import ScheduleStudents from "./ScheduleStudents";

const ITEMS_PER_PAGE = 20;

/* ─── Theme: blue (light/dark), orange, black, white (+ neutral grays) ── */
const THEME = {
  blueDark: "#1e3a8a",
  blue: "#2563eb",
  blueLight: "#dbeafe",
  blueSoft: "#eff6ff",
  orange: "#ea580c",
  orangeDark: "#c2410c",
  orangeSoft: "#fff7ed",
  orangeBorder: "#fed7aa",
  black: "#111111",
  white: "#ffffff",
  border: "#e5e7eb",
  muted: "#6b7280",
  faint: "#9ca3af",
  track: "#e5e7eb",
};

const formatUtcDateTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    timeZone: "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatUtcToIst = (utcDateString) => {
  if (!utcDateString) return null;
  const dateUTC = new Date(utcDateString);
  const dateIST = new Date(dateUTC.getTime());
  dateIST.setHours(dateIST.getHours() + 5);
  dateIST.setMinutes(dateIST.getMinutes() + 30);
  return dateIST.toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const STATUS_META = {
  notPublished: { label: "Not published", color: THEME.black, bg: "#f3f4f6", border: THEME.border, dot: THEME.faint },
  inQueue: { label: "In queue", color: THEME.orangeDark, bg: THEME.orangeSoft, border: THEME.orangeBorder, dot: THEME.orange },
  running: { label: "Running", color: THEME.white, bg: THEME.blue, border: THEME.blue, dot: "rgba(255,255,255,0.75)" },
  processing: { label: "Processing", color: THEME.blueDark, bg: THEME.blueLight, border: "#bfdbfe", dot: THEME.blue },
  completed: { label: "Completed", color: THEME.white, bg: THEME.blueDark, border: THEME.blueDark, dot: "rgba(255,255,255,0.75)" },
  failed: { label: "Failed", color: THEME.white, bg: THEME.orange, border: THEME.orange, dot: "rgba(255,255,255,0.75)" },
};

const JobStatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.notPublished;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "2px 9px",
        borderRadius: 20,
        background: meta.bg,
        border: `1px solid ${meta.border}`,
        color: meta.color,
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: 0.1,
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: meta.dot, display: "inline-block", flexShrink: 0 }} />
      {meta.label}
    </span>
  );
};

const StudentProgressPill = ({ total, published }) => {
  const safeTotal = Number(total) || 0;
  const safePub = Number(published) || 0;
  const pct = safeTotal > 0 ? Math.round((safePub / safeTotal) * 100) : 0;
  const allDone = safeTotal > 0 && safePub >= safeTotal;
  return (
    <div style={{ minWidth: 110 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: allDone ? THEME.blueDark : THEME.black }}>
          {safePub}
          <span style={{ fontWeight: 400, color: THEME.faint }}>/{safeTotal}</span>
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: allDone ? THEME.blueDark : THEME.muted,
            background: allDone ? THEME.blueLight : "#f3f4f6",
            borderRadius: 10,
            padding: "1px 6px",
          }}
        >
          {pct}%
        </span>
      </div>
      <div style={{ height: 5, borderRadius: 4, background: THEME.track, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: 4,
            background: allDone ? THEME.blueDark : THEME.blue,
            transition: "width 0.4s ease",
          }}
        />
      </div>
      <p style={{ fontSize: 10, color: THEME.faint, margin: "3px 0 0", lineHeight: 1 }}>published / total</p>
    </div>
  );
};

/* ─── Shared icon palette ────────────────────────────────────────────── */
const ICON_PALETTE = {
  view: { bg: THEME.blueSoft, color: THEME.blue },
  publishSync: { bg: THEME.blueLight, color: THEME.blueDark },
  publishAsync: { bg: THEME.blueSoft, color: THEME.blue },
  publishStatus: { bg: "#f3f4f6", color: THEME.muted },
  unpublishSync: { bg: THEME.orangeSoft, color: THEME.orangeDark },
  unpublishAsync: { bg: THEME.orangeSoft, color: THEME.orange },
  unpublishStatus: { bg: "#f3f4f6", color: THEME.muted },
  calcAvg: { bg: THEME.blueLight, color: THEME.blueDark },
  calcAvgStatus: { bg: "#f3f4f6", color: THEME.muted },
};

/* ─── Inline CSS for the menu items (no positioning rules here) ──────── */
const ACTION_MENU_CSS = `
  .arm-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1.5px solid ${THEME.border};
    background: ${THEME.white};
    color: ${THEME.muted};
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    outline: none;
  }
  .arm-trigger:hover:not(:disabled) {
    background: ${THEME.blueSoft};
    border-color: ${THEME.blue};
    color: ${THEME.blue};
  }
  .arm-trigger:focus-visible {
    border-color: ${THEME.blue};
    box-shadow: 0 0 0 3px ${THEME.blueLight};
  }
  .arm-trigger:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @keyframes arm-pop {
    from { opacity: 0; transform: translateY(-5px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0)   scale(1); }
  }

  .arm-section-label {
    padding: 10px 14px 4px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: ${THEME.faint};
    user-select: none;
  }

  .arm-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 7px 12px;
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    transition: background 0.1s;
    text-decoration: none;
  }
  .arm-item:hover:not(.arm-item--disabled) { background: ${THEME.blueSoft}; }
  .arm-item--disabled { cursor: not-allowed; opacity: 0.45; }

  .arm-item-icon {
    flex-shrink: 0;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .arm-item-body {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .arm-item-title {
    font-size: 13px;
    font-weight: 500;
    color: ${THEME.black};
    line-height: 1.25;
  }
  .arm-item-sub {
    font-size: 11px;
    font-weight: 400;
    color: ${THEME.faint};
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .arm-item--disabled .arm-item-title { color: ${THEME.faint}; }
  .arm-item--disabled .arm-item-sub   { color: #c5ccd6; }

  .arm-divider {
    height: 1px;
    background: #f1f3f7;
    margin: 4px 0;
  }
`;

const ArmItem = ({ icon, palette, title, subtitle, onClick, disabled }) => (
  <button
    type="button"
    className={`arm-item${disabled ? " arm-item--disabled" : ""}`}
    onClick={disabled ? undefined : onClick}
    disabled={disabled}
  >
    <span className="arm-item-icon" style={{ background: palette.bg }}>
      <span style={{ color: palette.color, display: "flex", alignItems: "center" }}>{icon}</span>
    </span>
    <span className="arm-item-body">
      <span className="arm-item-title">{title}</span>
      {subtitle && <span className="arm-item-sub">{subtitle}</span>}
    </span>
  </button>
);

/* ─── Portal dropdown — renders into document.body ───────────────────── */
// Positions itself to the LEFT of anchorEl using fixed coords.
const PortalActionMenu = ({ anchorEl, onClose, children }) => {
  const menuRef = useRef(null);
  const [style, setStyle] = useState({ opacity: 0, pointerEvents: "none" });

  const calcPosition = useCallback(() => {
    if (!anchorEl || !menuRef.current) return;
    const btnRect = anchorEl.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();

    // Left of the button, vertically centred on it
    const top = btnRect.top + btnRect.height / 2 - menuRect.height / 2;
    const left = btnRect.left - menuRect.width - 8; // 8px gap

    // Clamp so it never goes off-screen
    const clampedTop = Math.max(8, Math.min(top, window.innerHeight - menuRect.height - 8));
    const clampedLeft = Math.max(8, left);

    setStyle({
      position: "fixed",
      top: clampedTop,
      left: clampedLeft,
      zIndex: 9999,
      opacity: 1,
      pointerEvents: "auto",
    });
  }, [anchorEl]);

  // Measure after first paint
  useEffect(() => {
    const id = requestAnimationFrame(calcPosition);
    return () => cancelAnimationFrame(id);
  }, [calcPosition]);

  // Close on outside click
  useEffect(() => {
    const handleMouseDown = (e) => {
      if (
        menuRef.current && !menuRef.current.contains(e.target) &&
        anchorEl && !anchorEl.contains(e.target)
      ) onClose();
    };
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [onClose, anchorEl]);

  // Close on scroll / resize (position would be stale)
  useEffect(() => {
    const close = () => onClose();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [onClose]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return ReactDOM.createPortal(
    <div
      ref={menuRef}
      style={{
        ...style,
        width: 232,
        background: THEME.white,
        border: `1px solid ${THEME.border}`,
        borderRadius: 14,
        boxShadow: "0 2px 4px rgba(0,0,0,0.04), 0 8px 20px rgba(0,0,0,0.10)",
        overflow: "hidden",
        animation: "arm-pop 0.13s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      <style>{ACTION_MENU_CSS}</style>
      {children}
    </div>,
    document.body
  );
};

/* ─── Row action dropdown ─────────────────────────────────────────────── */
const RowActionMenu = ({
  isOpen, anchorEl, onToggle, onClose, disabled,
  resultPublished, jobId, unpublishJobId, calcAvgJobId,
  onView, onPublishLegacy, onPublishAsync,
  onUnpublishLegacy, onUnpublishAsync,
  onJobStatus, onUnpublishJobStatus,
  onCalcAvgAsync, onCalcAvgJobStatus,
}) => (
  <div style={{ position: "relative", display: "inline-block" }}>
    <style>{ACTION_MENU_CSS}</style>

    <button
      type="button"
      className="arm-trigger"
      disabled={disabled}
      onClick={(e) => { e.stopPropagation(); if (!disabled) onToggle(e.currentTarget); }}
      title="More actions"
    >
      <FiMoreVertical size={15} />
    </button>

    {isOpen && anchorEl && (
      <PortalActionMenu anchorEl={anchorEl} onClose={onClose}>

        {/* ── VIEW ── */}
        <div className="arm-section-label">View</div>
        <ArmItem
          icon={<FiEye size={14} />}
          palette={ICON_PALETTE.view}
          title="View results"
          subtitle={resultPublished ? "Open detailed result list" : "Results not published yet"}
          disabled={!resultPublished}
          onClick={() => { onClose(); onView(); }}
        />

        <div className="arm-divider" />

        {/* ── PUBLISH ── */}
        <div className="arm-section-label">Publish</div>
        <ArmItem
          icon={<FiUploadCloud size={14} />}
          palette={ICON_PALETTE.publishSync}
          title="Publish now"
          subtitle="Sync — waits for completion"
          disabled={disabled}
          onClick={() => { onClose(); onPublishLegacy(); }}
        />
        <ArmItem
          icon={<FiClock size={14} />}
          palette={ICON_PALETTE.publishAsync}
          title="Publish in background"
          subtitle="Async — queues a job, skips published"
          disabled={disabled}
          onClick={() => { onClose(); onPublishAsync(); }}
        />
        {jobId && (
          <ArmItem
            icon={<FiLoader size={14} />}
            palette={ICON_PALETTE.publishStatus}
            title="See progress"
            subtitle={`Track job #${jobId}`}
            disabled={false}
            onClick={() => { onClose(); onJobStatus(); }}
          />
        )}

        <div className="arm-divider" />

        {/* ── UNPUBLISH ── */}
        <div className="arm-section-label">Unpublish</div>
        <ArmItem
          icon={<FiXCircle size={14} />}
          palette={ICON_PALETTE.unpublishSync}
          title="Unpublish now"
          subtitle={resultPublished ? "Sync — removes all result data" : "Nothing published yet"}
          disabled={disabled || !resultPublished}
          onClick={() => { onClose(); onUnpublishLegacy(); }}
        />
        <ArmItem
          icon={<FiClock size={14} />}
          palette={ICON_PALETTE.unpublishAsync}
          title="Unpublish in background"
          subtitle={resultPublished ? "Async — batched deletion job" : "Nothing published yet"}
          disabled={disabled || !resultPublished}
          onClick={() => { onClose(); onUnpublishAsync(); }}
        />
        {unpublishJobId && (
          <ArmItem
            icon={<FiLoader size={14} />}
            palette={ICON_PALETTE.unpublishStatus}
            title="See progress"
            subtitle={`Track job #${unpublishJobId}`}
            disabled={false}
            onClick={() => { onClose(); onUnpublishJobStatus(); }}
          />
        )}

        <div className="arm-divider" />

        {/* ── ANALYTICS ── */}
        <div className="arm-section-label">Analytics</div>
        <ArmItem
          icon={<FiBarChart2 size={14} />}
          palette={ICON_PALETTE.calcAvg}
          title="Calculate section averages"
          subtitle={resultPublished ? "Async — queues avg calculation job" : "Publish results first"}
          disabled={disabled || !resultPublished}
          onClick={() => { onClose(); onCalcAvgAsync(); }}
        />
        {calcAvgJobId && (
          <ArmItem
            icon={<FiLoader size={14} />}
            palette={ICON_PALETTE.calcAvgStatus}
            title="See progress"
            subtitle={`Track job #${calcAvgJobId}`}
            disabled={false}
            onClick={() => { onClose(); onCalcAvgJobStatus(); }}
          />
        )}

        <div style={{ height: 6 }} />
      </PortalActionMenu>
    )}
  </div>
);

/* ─── Job status modal content ───────────────────────────────────────── */
const JobStatusModalContent = ({ jobStatusType, jobStatusData, jobStatusError }) => {
  const isCalcAvg = jobStatusType === "calcAvg";
  const isPublish = jobStatusType === "publish";
  const isRunning = ["running", "processing", "inQueue"].includes(jobStatusData?.status);
  const isComplete = jobStatusData?.status === "completed";
  const isFailed = jobStatusData?.status === "failed";

  const title = isCalcAvg
    ? "Section avg calculation"
    : isPublish
      ? "Publish job progress"
      : "Unpublish job progress";

  const completedMsg = isCalcAvg
    ? "Section averages calculated successfully. The list will refresh when you close this."
    : isPublish
      ? "Results published successfully. The list will refresh when you close this."
      : "Results unpublished successfully. The list will refresh when you close this.";

  const processingMsg = isCalcAvg
    ? "Calculating section averages in background…"
    : isPublish
      ? "Publishing results in background…"
      : "Unpublishing results in background…";

  const publishedCount = Number(jobStatusData?.published_student_count) || 0;
  const totalCount = Number(jobStatusData?.total_student_count) || 0;
  const showStudentProg = isPublish && (isRunning || isComplete) && jobStatusData != null;
  const studentPct = totalCount > 0 ? Math.min(100, Math.round((publishedCount / totalCount) * 100)) : 0;
  const allStudentsDone = totalCount > 0 && publishedCount >= totalCount;

  const barColor = jobStatusData?.status === "inQueue" ? THEME.orange : THEME.blue;

  return (
    <div style={{ padding: "28px 28px 24px", minWidth: 380, maxWidth: 460 }}>

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 4px", color: THEME.black }}>{title}</h2>
          {jobStatusData?.schedule_id && (
            <p style={{ fontSize: 12, color: THEME.faint, margin: 0 }}>
              Schedule #{jobStatusData.schedule_id}
              {jobStatusData?.id ? ` · Job #${jobStatusData.id}` : ""}
            </p>
          )}
        </div>
        {jobStatusData && <JobStatusBadge status={jobStatusData.status} />}
      </div>

      {jobStatusError && (
        <div style={{ background: THEME.orangeSoft, border: `1px solid ${THEME.orangeBorder}`, borderRadius: 10, padding: "10px 14px", color: THEME.orangeDark, fontSize: 13, marginBottom: 18 }}>
          {jobStatusError}
        </div>
      )}

      {!jobStatusData && !jobStatusError && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: THEME.muted, fontSize: 14, padding: "28px 0" }}>
          <Spinner /><span>Loading job status…</span>
        </div>
      )}

      {jobStatusData && (
        <>
          {showStudentProg && (
            <div
              style={{
                background: allStudentsDone ? THEME.blueLight : THEME.blueSoft,
                border: `1px solid ${allStudentsDone ? "#93c5fd" : "#bfdbfe"}`,
                borderRadius: 12,
                padding: "14px 16px",
                marginBottom: 18,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: THEME.blueDark, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Students published
                </span>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: THEME.white,
                    background: allStudentsDone ? THEME.blueDark : THEME.blue,
                    borderRadius: 20,
                    padding: "2px 10px",
                  }}
                >
                  {totalCount > 0 ? `${studentPct}%` : "—"}
                </span>
              </div>
              <div style={{ height: 10, borderRadius: 6, background: THEME.white, overflow: "hidden", marginBottom: 8 }}>
                <div
                  style={{
                    height: "100%",
                    width: totalCount > 0 ? `${studentPct}%` : (isRunning ? "8%" : "0%"),
                    borderRadius: 6,
                    background: allStudentsDone ? THEME.blueDark : THEME.blue,
                    transition: "width 0.5s ease",
                    ...(isRunning && !allStudentsDone && totalCount === 0
                      ? { animation: "indeterminate-bar 1.6s ease-in-out infinite" }
                      : {}),
                  }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: THEME.muted }}>
                  <span style={{ fontWeight: 700, color: THEME.black, fontSize: 14 }}>
                    {publishedCount}
                  </span>
                  {totalCount > 0
                    ? <span style={{ color: THEME.faint }}> / {totalCount} students</span>
                    : <span style={{ color: THEME.faint }}> students published so far</span>}
                </span>
                {allStudentsDone && (
                  <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: THEME.blueDark, fontWeight: 600 }}>
                    <FiCheckCircle size={13} /> All done
                  </span>
                )}
                {isRunning && !allStudentsDone && (
                  <span style={{ fontSize: 11, color: THEME.faint }}>updating every 3s</span>
                )}
              </div>
            </div>
          )}

          {isRunning && !showStudentProg && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ height: 6, borderRadius: 4, background: THEME.track, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    borderRadius: 4,
                    background: barColor,
                    width: jobStatusData.status === "inQueue" ? "20%" : "60%",
                    animation: "pulse-bar 1.5s ease-in-out infinite",
                  }}
                />
              </div>
              <p style={{ fontSize: 12, color: THEME.muted, margin: "7px 0 0" }}>
                {jobStatusData.status === "inQueue" ? "Waiting in queue…" : processingMsg}
              </p>
            </div>
          )}

          {isComplete && (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: THEME.blueLight,
                  borderRadius: 10,
                  padding: "10px 14px",
                  marginBottom: jobStatusData.error_message ? 12 : 18,
                }}
              >
                <FiCheckCircle size={16} color={THEME.blueDark} />
                <span style={{ fontSize: 13, color: THEME.blueDark, fontWeight: 500 }}>{completedMsg}</span>
              </div>
              {jobStatusData.error_message && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 8,
                    background: THEME.orangeSoft,
                    border: `1px solid ${THEME.orangeBorder}`,
                    borderRadius: 10,
                    padding: "10px 14px",
                    marginBottom: 18,
                  }}
                >
                  <FiAlertCircle size={16} color={THEME.orange} style={{ marginTop: 1, flexShrink: 0 }} />
                  <div>
                    <span style={{ fontSize: 13, color: THEME.orangeDark, fontWeight: 600, display: "block", marginBottom: 3 }}>Warning</span>
                    <p style={{ fontSize: 13, color: THEME.orangeDark, margin: 0 }}>{jobStatusData.error_message}</p>
                  </div>
                </div>
              )}
            </>
          )}

          {isFailed && (
            <div
              style={{
                background: THEME.orangeSoft,
                border: `1px solid ${THEME.orangeBorder}`,
                borderRadius: 10,
                padding: "10px 14px",
                marginBottom: 18,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: jobStatusData.error_message ? 6 : 0 }}>
                <FiAlertCircle size={16} color={THEME.orange} />
                <span style={{ fontSize: 13, color: THEME.orangeDark, fontWeight: 600 }}>Job failed</span>
              </div>
              {jobStatusData.error_message && (
                <p style={{ fontSize: 13, color: THEME.orangeDark, margin: 0 }}>{jobStatusData.error_message}</p>
              )}
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px 16px",
              background: "#f9fafb",
              borderRadius: 10,
              padding: "14px 16px",
            }}
          >
            {[
              { label: "Schedule ID", value: jobStatusData.schedule_id },
              { label: "Attempts", value: jobStatusData.attempts },
              { label: "Started", value: formatUtcToIst(jobStatusData.started_at) },
              { label: "Completed", value: formatUtcToIst(jobStatusData.completed_at) },
            ].map(({ label, value }) => (
              <div key={label}>
                <p style={{ fontSize: 10, color: THEME.faint, margin: "0 0 2px", textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 600 }}>{label}</p>
                <p style={{ fontSize: 13, color: THEME.black, margin: 0, fontWeight: 500 }}>{value ?? "—"}</p>
              </div>
            ))}
          </div>

          {isRunning && (
            <p style={{ fontSize: 11, color: THEME.faint, marginTop: 14, marginBottom: 0, textAlign: "center" }}>
              Auto-refreshing every 3 seconds
            </p>
          )}
        </>
      )}

      <style>{`
        @keyframes pulse-bar {
          0%   { opacity: 1; }
          50%  { opacity: 0.55; }
          100% { opacity: 1; }
        }
        @keyframes indeterminate-bar {
          0%   { transform: translateX(-100%); width: 40%; }
          100% { transform: translateX(350%);  width: 40%; }
        }
      `}</style>
    </div>
  );
};

/* ─── Shared table header cell classes ───────────────────────────────── */
const TH = "px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide";

/* ═══════════════════════════════════════════════════════════════════════
   Main page
═══════════════════════════════════════════════════════════════════════ */
const AllResultsPageAdmin = () => {
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, limit: ITEMS_PER_PAGE, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [modalSchedule, setModalSchedule] = useState(null);

  const [publishingId, setPublishingId] = useState(null);
  const [publishingMode, setPublishingMode] = useState("publish");

  const [showJobStatusModal, setShowJobStatusModal] = useState(false);
  const [jobStatusJobId, setJobStatusJobId] = useState(null);
  const [jobStatusType, setJobStatusType] = useState("publish");
  const [jobStatusData, setJobStatusData] = useState(null);
  const [jobStatusError, setJobStatusError] = useState(null);
  const jobCompletedRef = useRef(false);

  // openMenu stores { rowKey, anchorEl } | null
  const [openMenu, setOpenMenu] = useState(null);

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Guards against out-of-order responses when pages are switched quickly
  const requestIdRef = useRef(0);

  /* ── page <-> URL sync ──────────────────────────────────────────────── */
  const rawPageParam = searchParams.get("page");
  const currentPage = useMemo(() => {
    const parsed = parseInt(rawPageParam, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  }, [rawPageParam]);

  const updatePageParam = useCallback(
    (page, { replace = false } = {}) => {
      const next = new URLSearchParams(searchParams);
      next.set("page", String(page));
      setSearchParams(next, { replace });
    },
    [searchParams, setSearchParams]
  );

  // Normalise junk values like ?page=abc / ?page=-2 / ?page=0 to ?page=1
  useEffect(() => {
    if (rawPageParam !== null && String(currentPage) !== rawPageParam) {
      updatePageParam(currentPage, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawPageParam, currentPage]);

  /* ── data fetching ──────────────────────────────────────────────────── */
  const fetchResults = useCallback(async (page = 1) => {
    const requestId = ++requestIdRef.current;
    try {
      setLoading(true);
      setError(null);
      const response = await getAllStudentResult({ page, limit: ITEMS_PER_PAGE });
      if (requestId !== requestIdRef.current) return; // stale response
      if (response.success) {
        const data = response.data || [];
        const pg = response.pagination
          ? response.pagination
          : { page, total: 0, limit: ITEMS_PER_PAGE, pages: 1 };
        setResults(data);
        setPagination(pg);

        // Requested page is beyond the last page -> jump to the last page
        const lastPage = Number(pg.pages) || 1;
        if (data.length === 0 && page > lastPage && lastPage >= 1) {
          const next = new URLSearchParams(window.location.search);
          next.set("page", String(lastPage));
          setSearchParams(next, { replace: true });
        }
      } else {
        throw new Error(response.message || "Failed to fetch results");
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err.message || "Something went wrong");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setHasLoadedOnce(true);
      }
    }
  }, [setSearchParams]);

  // Loads whichever page the URL points to (initial load, refresh, back/forward, link share)
  useEffect(() => {
    fetchResults(currentPage);
  }, [currentPage, fetchResults]);

  const refreshCurrentPage = () => fetchResults(currentPage);

  const handlePageChange = (page) => {
    if (page === currentPage) return;
    setOpenMenu(null);
    updatePageParam(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeMenu = useCallback(() => setOpenMenu(null), []);

  const toggleRowMenu = (rowKey, anchorEl) => {
    setOpenMenu((prev) =>
      prev?.rowKey === rowKey ? null : { rowKey, anchorEl }
    );
  };

  /* ── swal helper ────────────────────────────────────────────────────── */
  const swalConfirm = ({ title, html, confirmText, confirmColor = THEME.blue }) =>
    Swal.fire({
      icon: "warning", title, html,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: "Cancel",
      confirmButtonColor: confirmColor,
      cancelButtonColor: THEME.black,
    });

  /* ── action handlers (all logic unchanged) ──────────────────────────── */
  const handlePublishLegacy = async (row) => {
    const result = await swalConfirm({
      title: "Publish Results",
      html: `<div style="text-align:left;font-size:14px;line-height:1.7">
        <b>Test:</b> ${row.test_name || "—"}<br/>
        <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
        This will process and publish all results in a single synchronous request.
      </div>`,
      confirmText: "Publish now",
    });
    if (!result.isConfirmed) return;
    setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
    setPublishingMode("publish");
    try {
      const resp = await adminPublishResult({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
      if (resp.success) {
        await Swal.fire({ icon: "success", title: "Published!", text: "Results processed and published successfully." });
        refreshCurrentPage();
      } else {
        await Swal.fire({ icon: "error", title: "Publish Failed", text: resp.message || "Something went wrong." });
      }
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Publish Failed", text: err?.message || "Something went wrong." });
    } finally { setPublishingId(null); }
  };

  const handlePublishAsync = async (row) => {
    const result = await swalConfirm({
      title: "Publish Results (async)",
      html: `<div style="text-align:left;font-size:14px;line-height:1.7">
        <b>Test:</b> ${row.test_name || "—"}<br/>
        <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
        This will start a background job to process and publish results asynchronously. Already published students will be skipped.
      </div>`,
      confirmText: "Start background job",
    });
    if (!result.isConfirmed) return;
    setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
    setPublishingMode("publish");
    try {
      const resp = await adminPublishResultAsyncV3({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
      if (resp.success) {
        await Swal.fire({ icon: "success", title: "Job started", text: "Result publishing job has been queued. You can track its progress using the status option." });
        refreshCurrentPage();
      } else {
        await Swal.fire({ icon: "error", title: "Job failed to start", text: resp.message || "Something went wrong." });
      }
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Job failed to start", text: err?.message || "Something went wrong." });
    } finally { setPublishingId(null); }
  };

  const handleUnpublishLegacy = async (row) => {
    const result = await swalConfirm({
      title: "Unpublish Results",
      html: `<div style="text-align:left;font-size:14px;line-height:1.7">
        <b>Test:</b> ${row.test_name || "—"}<br/>
        <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
        This will remove all processed result data for this schedule. This action cannot be undone.
      </div>`,
      confirmText: "Yes, unpublish",
      confirmColor: THEME.orange,
    });
    if (!result.isConfirmed) return;
    setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
    setPublishingMode("unpublish");
    try {
      const resp = await adminUnpublishResult({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
      if (resp.success) {
        await Swal.fire({ icon: "success", title: "Unpublished!", text: "Results have been unpublished and all result data deleted." });
        refreshCurrentPage();
      } else {
        await Swal.fire({ icon: "error", title: "Unpublish Failed", text: resp.message || "Something went wrong." });
      }
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Unpublish Failed", text: err?.message || "Something went wrong." });
    } finally { setPublishingId(null); }
  };

  const handleUnpublishAsync = async (row) => {
    const result = await swalConfirm({
      title: "Unpublish Results (async)",
      html: `<div style="text-align:left;font-size:14px;line-height:1.7">
        <b>Test:</b> ${row.test_name || "—"}<br/>
        <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
        This will start a background job to unpublish results and delete result data in batches.
      </div>`,
      confirmText: "Start unpublish job",
      confirmColor: THEME.orange,
    });
    if (!result.isConfirmed) return;
    setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
    setPublishingMode("unpublish");
    try {
      const resp = await adminUnpublishResultAsync({ schedule_id: row.schedule_id });
      if (resp.success) {
        await Swal.fire({ icon: "success", title: "Unpublish job started", text: "Result unpublish job has been queued. You can track its progress using the status option." });
        refreshCurrentPage();
      } else {
        await Swal.fire({ icon: "error", title: "Unpublish job failed to start", text: resp.message || "Something went wrong." });
      }
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Unpublish job failed to start", text: err?.message || "Something went wrong." });
    } finally { setPublishingId(null); }
  };

  const handleCalcAvgAsync = async (row) => {
    const result = await swalConfirm({
      title: "Calculate Section Averages",
      html: `<div style="text-align:left;font-size:14px;line-height:1.7">
        <b>Test:</b> ${row.test_name || "—"}<br/>
        <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
        This will queue a background job to calculate section-wise average marks for all published students. Psychometric sections will be skipped automatically.
      </div>`,
      confirmText: "Start calculation job",
      confirmColor: THEME.blueDark,
    });
    if (!result.isConfirmed) return;
    try {
      const resp = await calculateAverageAsync({
        schedule_id: row.schedule_id,
        test_id: row.parent_test_id,
      });
      if (resp.success) {
        await Swal.fire({
          icon: "success",
          title: "Calculation job queued",
          text: "Section average calculation has been queued. Use the status option to track progress.",
        });
        refreshCurrentPage();
      } else {
        await Swal.fire({ icon: "error", title: "Failed to queue job", text: resp.message || "Something went wrong." });
      }
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Failed to queue job", text: err?.message || "Something went wrong." });
    }
  };

  const handleView = (schedule_id, parent_test_id) =>
    navigate(`/admin/results/test?schedule_id=${schedule_id}&test_id=${parent_test_id}`);

  const handleShowStudents = (row) => { setModalSchedule(row); setShowModal(true); };

  const handleOpenJobStatusModal = (jobId, type) => {
    if (!jobId) return;
    jobCompletedRef.current = false;
    setJobStatusType(type);
    setJobStatusJobId(jobId);
    setJobStatusData(null);
    setJobStatusError(null);
    setShowJobStatusModal(true);
  };

  /* ── poll job status ────────────────────────────────────────────────── */
  useEffect(() => {
    if (!showJobStatusModal || !jobStatusJobId) return;
    let intervalId, cancelled = false;

    const fetchJobStatus = async () => {
      try {
        if (cancelled) return;
        let resp;
        if (jobStatusType === "publish") {
          resp = await adminGetAsyncResultJobStatus(jobStatusJobId);
        } else if (jobStatusType === "unpublish") {
          resp = await adminGetAsyncUnpublishJobStatus(jobStatusJobId);
        } else if (jobStatusType === "calcAvg") {
          resp = await getAverageCalculationJobStatus(jobStatusJobId);
        }
        if (!cancelled) {
          if (resp.success) {
            setJobStatusData(resp.data);
            if (resp.data?.status === "completed") {
              jobCompletedRef.current = true;
              clearInterval(intervalId);
            }
          } else {
            setJobStatusError(resp.message || "Failed to fetch job status");
          }
        }
      } catch (err) {
        if (!cancelled) setJobStatusError(err?.message || "Failed to fetch job status");
      }
    };

    fetchJobStatus();
    intervalId = setInterval(fetchJobStatus, 3000);
    return () => { cancelled = true; clearInterval(intervalId); };
  }, [showJobStatusModal, jobStatusJobId, jobStatusType]);

  const handleCloseJobStatusModal = () => {
    setShowJobStatusModal(false);
    setJobStatusJobId(null);
    setJobStatusError(null);
    if (jobCompletedRef.current) refreshCurrentPage();
    setJobStatusData(null);
    jobCompletedRef.current = false;
  };

  /* ── early returns ──────────────────────────────────────────────────── */
  // Full-page spinner only for the very first load; later page switches keep the table visible
  if (loading && !hasLoadedOnce) return (
    <RootLayout title="Results">
      <div className="flex items-center justify-center h-64"><Spinner /></div>
    </RootLayout>
  );

  if (error && results.length === 0) return (
    <RootLayout title="Results">
      <div className="flex flex-col items-center justify-center mt-12 gap-4">
        <div
          className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm"
          style={{ background: THEME.orangeSoft, border: `1px solid ${THEME.orangeBorder}`, color: THEME.orangeDark }}
        >
          <FiAlertCircle size={16} />
          <span>{error}</span>
        </div>
        <button
          type="button"
          onClick={refreshCurrentPage}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer transition-colors"
          style={{ background: THEME.blue }}
        >
          Try again
        </button>
      </div>
    </RootLayout>
  );

  const totalItems = Number(pagination.total) || 0;
  const rangeStart = results.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0;
  const rangeEnd = results.length > 0 ? rangeStart + results.length - 1 : 0;

  /* ── render ─────────────────────────────────────────────────────────── */
  return (
    <RootLayout title="Results" description="View and manage all student results">

      {publishingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.45)" }}>
          <div className="bg-white rounded-2xl px-10 py-8 flex flex-col items-center shadow-2xl">
            <Spinner />
            <p className="mt-4 font-medium text-base" style={{ color: THEME.black }}>
              {publishingMode === "unpublish" ? "Unpublishing results…" : "Publishing results…"}
            </p>
            <p className="mt-1 text-sm" style={{ color: THEME.faint }}>Please wait, do not close this page</p>
          </div>
        </div>
      )}

      <ModalComponent isOpen={showModal} onClose={() => setShowModal(false)}>
        <ScheduleStudents examData={modalSchedule} />
      </ModalComponent>

      <ModalComponent isOpen={showJobStatusModal} onClose={handleCloseJobStatusModal}>
        <JobStatusModalContent
          jobStatusType={jobStatusType}
          jobStatusData={jobStatusData}
          jobStatusError={jobStatusError}
        />
      </ModalComponent>

      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20" style={{ color: THEME.faint }}>
          <FiEye size={36} className="mb-3 opacity-30" />
          <p className="text-sm">No results found.</p>
        </div>
      ) : (
        <>
          {/* Summary bar */}
          <div className="flex items-center justify-between mb-3 px-1">
            <p className="text-sm" style={{ color: THEME.muted }}>
              {totalItems > 0 ? (
                <>
                  Showing{" "}
                  <span className="font-semibold" style={{ color: THEME.black }}>{rangeStart}–{rangeEnd}</span>
                  {" "}of{" "}
                  <span className="font-semibold" style={{ color: THEME.black }}>{totalItems}</span> schedules
                </>
              ) : (
                <>Page <span className="font-semibold" style={{ color: THEME.black }}>{currentPage}</span></>
              )}
            </p>
            {loading && (
              <span className="flex items-center gap-2 text-xs font-medium" style={{ color: THEME.blue }}>
                <FiLoader size={13} className="animate-spin" /> Loading page {currentPage}…
              </span>
            )}
          </div>

          <div
            className="overflow-x-auto rounded-xl bg-white shadow-sm transition-opacity duration-200"
            style={{
              border: `1px solid ${THEME.border}`,
              opacity: loading ? 0.55 : 1,
              pointerEvents: loading ? "none" : "auto",
            }}
          >
            <table className="min-w-full text-sm">
              <thead>
                <tr style={{ background: THEME.blueSoft, borderBottom: `2px solid ${THEME.blue}` }}>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Schedule</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Test</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Mode</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Start</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>End</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Result</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Status</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Published</th>
                  <th className={`${TH} text-left`} style={{ color: THEME.blueDark }}>Publish Attempt Count</th>
                  <th className={`${TH} text-center`} style={{ color: THEME.blueDark }}>Students</th>
                  <th className={`${TH} text-center`} style={{ color: THEME.blueDark }}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {results.map((row) => {
                  const isActive = typeof row.is_active === "boolean" ? row.is_active : row.is_active === 1;
                  const rowKey = row.schedule_id != null
                    ? `${row.schedule_id}_${row.parent_test_id}`
                    : row.parent_test_id;
                  const jobId = row.job_id;
                  const unpublishJobId = row.unpublish_job_id;
                  const calcAvgJobId = row.calc_avg_job_id;
                  const resultPublished = !!row.result_published;
                  const disabled = !isActive || !!publishingId;

                  return (
                    <tr
                      key={rowKey}
                      className={`transition-colors ${isActive ? "hover:bg-blue-50/50" : "opacity-60"}`}
                    >
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: THEME.muted }}>{row.schedule_id}</td>
                      <td
                        className="px-4 py-3 font-medium max-w-[180px] truncate"
                        style={{ color: THEME.black }}
                        title={row.test_name}
                      >
                        {row.test_name || "—"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.is_mock_test ? (
                          <span
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white"
                            style={{ background: THEME.orange }}
                          >
                            Mock Test
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-white"
                            style={{ background: THEME.black }}
                          >
                            Normal Test
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap" style={{ color: THEME.muted }}>{formatUtcDateTime(row.start_date)}</td>
                      <td className="px-4 py-3 whitespace-nowrap" style={{ color: THEME.muted }}>{formatUtcDateTime(row.end_date)}</td>

                      <td className="px-4 py-3">
                        {resultPublished ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                            style={{ background: THEME.blueDark }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-white inline-block opacity-80" />
                            Published
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{
                              background: THEME.orangeSoft,
                              color: THEME.orangeDark,
                              border: `1px solid ${THEME.orangeBorder}`,
                            }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: THEME.orange }} />
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {isActive ? (
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{ background: THEME.blueLight, color: THEME.blueDark }}
                          >
                            Active
                          </span>
                        ) : (
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-semibold"
                            style={{ background: "#f3f4f6", color: THEME.muted, border: `1px solid ${THEME.border}` }}
                          >
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <StudentProgressPill
                          total={row.student_count}
                          published={row.published_student_count}
                        />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full"
                          style={{ background: THEME.blueSoft, color: THEME.blue, border: "1px solid #bfdbfe" }}
                        >
                          {row.completed_publish_job_count}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleShowStudents(row)}
                          title="View students"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white transition-colors cursor-pointer hover:opacity-90"
                          style={{ background: THEME.blue }}
                        >
                          <FiUsers size={15} />
                        </button>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <RowActionMenu
                          isOpen={openMenu?.rowKey === rowKey}
                          anchorEl={openMenu?.rowKey === rowKey ? openMenu.anchorEl : null}
                          onToggle={(el) => toggleRowMenu(rowKey, el)}
                          onClose={closeMenu}
                          disabled={disabled}
                          resultPublished={resultPublished}
                          jobId={jobId}
                          unpublishJobId={unpublishJobId}
                          calcAvgJobId={calcAvgJobId}
                          onView={() => handleView(row.schedule_id, row.parent_test_id)}
                          onPublishLegacy={() => handlePublishLegacy(row)}
                          onPublishAsync={() => handlePublishAsync(row)}
                          onUnpublishLegacy={() => handleUnpublishLegacy(row)}
                          onUnpublishAsync={() => handleUnpublishAsync(row)}
                          onJobStatus={() => handleOpenJobStatusModal(jobId, "publish")}
                          onUnpublishJobStatus={() => handleOpenJobStatusModal(unpublishJobId, "unpublish")}
                          onCalcAvgAsync={() => handleCalcAvgAsync(row)}
                          onCalcAvgJobStatus={() => handleOpenJobStatusModal(calcAvgJobId, "calcAvg")}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
    </RootLayout>
  );
};

export default AllResultsPageAdmin;