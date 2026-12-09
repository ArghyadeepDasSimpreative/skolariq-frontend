// import {
//   getAllStudentResult,
//   adminPublishResult,
//   adminUnpublishResult,
//   adminPublishResultAsync,
//   adminGetAsyncResultJobStatus,
//   adminUnpublishResultAsync,
//   adminGetAsyncUnpublishJobStatus,
// } from "../../../api/exam/examApi";
// import Spinner from "../../../components/Spinner";
// import Pagination from "../../../components/Pagination";
// import { useState, useEffect, useRef } from "react";
// import {
//   FiEye,
//   FiUploadCloud,
//   FiUsers,
//   FiXCircle,
//   FiClock,
//   FiCheckCircle,
//   FiAlertCircle,
//   FiLoader,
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

// const STATUS_META = {
//   notPublished: {
//     label: "Not published",
//     color: "#fff",
//     bg: "#9ca3af",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   inQueue: {
//     label: "In queue",
//     color: "#fff",
//     bg: "#f59e0b",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   running: {
//     label: "Running",
//     color: "#fff",
//     bg: "#3b82f6",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   processing: {
//     label: "Processing",
//     color: "#fff",
//     bg: "#6366f1",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   completed: {
//     label: "Completed",
//     color: "#fff",
//     bg: "#10b981",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   failed: {
//     label: "Failed",
//     color: "#fff",
//     bg: "#ef4444",
//     dot: "rgba(255,255,255,0.7)",
//   },
// };

// const JobStatusBadge = ({ status }) => {
//   const meta = STATUS_META[status] || STATUS_META.notPublished;
//   return (
//     <span
//       style={{
//         display: "inline-flex",
//         alignItems: "center",
//         gap: 5,
//         padding: "2px 9px",
//         borderRadius: 20,
//         background: meta.bg,
//         color: meta.color,
//         fontSize: 12,
//         fontWeight: 500,
//         letterSpacing: 0.1,
//       }}
//     >
//       <span
//         style={{
//           width: 7,
//           height: 7,
//           borderRadius: "50%",
//           background: meta.dot,
//           display: "inline-block",
//           flexShrink: 0,
//         }}
//       />
//       {meta.label}
//     </span>
//   );
// };

// const AllResultsPageAdmin = () => {
//   const [results, setResults] = useState([]);
//   const [pagination, setPagination] = useState({
//     page: 1,
//     total: 0,
//     limit: ITEMS_PER_PAGE,
//     pages: 1,
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const [showModal, setShowModal] = useState(false);
//   const [modalSchedule, setModalSchedule] = useState(null);

//   const [publishingId, setPublishingId] = useState(null);
//   const [publishingMode, setPublishingMode] = useState("publish"); // "publish" | "unpublish"

//   const [showJobStatusModal, setShowJobStatusModal] = useState(false);
//   const [jobStatusJobId, setJobStatusJobId] = useState(null);
//   const [jobStatusType, setJobStatusType] = useState("publish"); // "publish" | "unpublish"
//   const [jobStatusData, setJobStatusData] = useState(null);
//   const [jobStatusError, setJobStatusError] = useState(null);
//   const jobCompletedRef = useRef(false);

//   const navigate = useNavigate();

//   const fetchResults = async (page = 1) => {
//     try {
//       setLoading(true);
//       const response = await getAllStudentResult({
//         page,
//         limit: ITEMS_PER_PAGE,
//       });
//       if (response.success) {
//         setResults(response.data || []);
//         setPagination(
//           response.pagination
//             ? response.pagination
//             : { page, total: 0, limit: ITEMS_PER_PAGE, pages: 1 }
//         );
//       } else throw new Error(response.message || "Failed to fetch results");
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchResults(1);
//   }, []);

//   const handlePageChange = (page) => fetchResults(page);

//   const swalConfirm = ({ title, html, confirmText }) =>
//     Swal.fire({
//       icon: "warning",
//       title,
//       html,
//       showCancelButton: true,
//       confirmButtonText: confirmText,
//       cancelButtonText: "Cancel",
//       confirmButtonColor: "#3b82f6",
//     });

//   // Sync publish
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
//       const resp = await adminPublishResult({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Published!",
//           text: "Results processed and published successfully.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Publish Failed",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Publish Failed",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   // Async publish
//   const handlePublishAsync = async (row) => {
//     const result = await swalConfirm({
//       title: "Publish Results (async)",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will start a background job to process and publish results asynchronously.
//       </div>`,
//       confirmText: "Start background job",
//     });
//     if (!result.isConfirmed) return;

//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("publish");
//     try {
//       const resp = await adminPublishResultAsync({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Job started",
//           text: "Result publishing job has been queued. You can track its progress using the status button.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Job failed to start",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Job failed to start",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   // Sync unpublish
//   const handleUnpublishLegacy = async (row) => {
//     const result = await swalConfirm({
//       title: "Unpublish Results",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will remove all processed result data for this schedule. This action cannot be undone.
//       </div>`,
//       confirmText: "Yes, unpublish",
//     });
//     if (!result.isConfirmed) return;

//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("unpublish");
//     try {
//       const resp = await adminUnpublishResult({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Unpublished!",
//           text: "Results have been unpublished and all result data deleted.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Unpublish Failed",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Unpublish Failed",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   // Async unpublish
//   const handleUnpublishAsync = async (row) => {
//     const result = await swalConfirm({
//       title: "Unpublish Results (async)",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will start a background job to unpublish results and delete result data in batches.
//       </div>`,
//       confirmText: "Start unpublish job",
//     });
//     if (!result.isConfirmed) return;

//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("unpublish");
//     try {
//       const resp = await adminUnpublishResultAsync({
//         schedule_id: row.schedule_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Unpublish job started",
//           text: "Result unpublish job has been queued. You can track its progress using the status button.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Unpublish job failed to start",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Unpublish job failed to start",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   const handleView = (schedule_id, parent_test_id) =>
//     navigate(
//       `/admin/results/test?schedule_id=${schedule_id}&test_id=${parent_test_id}`
//     );

//   const handleShowStudents = (row) => {
//     setModalSchedule(row);
//     setShowModal(true);
//   };

//   const handleOpenJobStatusModal = (jobId, type) => {
//     if (!jobId) return;
//     jobCompletedRef.current = false;
//     setJobStatusType(type); // "publish" | "unpublish"
//     setJobStatusJobId(jobId);
//     setJobStatusData(null);
//     setJobStatusError(null);
//     setShowJobStatusModal(true);
//   };

//   // Poll job status
//   useEffect(() => {
//     if (!showJobStatusModal || !jobStatusJobId) return;

//     let intervalId;
//     let cancelled = false;

//     const fetchJobStatus = async () => {
//       try {
//         if (cancelled) return;

//         const resp =
//           jobStatusType === "publish"
//             ? await adminGetAsyncResultJobStatus(jobStatusJobId)
//             : await adminGetAsyncUnpublishJobStatus(jobStatusJobId);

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
//         if (!cancelled) {
//           setJobStatusError(err?.message || "Failed to fetch job status");
//         }
//       }
//     };

//     fetchJobStatus();
//     intervalId = setInterval(fetchJobStatus, 3000);

//     return () => {
//       cancelled = true;
//       clearInterval(intervalId);
//     };
//   }, [showJobStatusModal, jobStatusJobId, jobStatusType]);

//   const handleCloseJobStatusModal = () => {
//     setShowJobStatusModal(false);
//     setJobStatusJobId(null);
//     setJobStatusError(null);
//     if (jobCompletedRef.current) {
//       fetchResults(pagination.page);
//     }
//     setJobStatusData(null);
//     jobCompletedRef.current = false;
//   };

//   if (loading)
//     return (
//       <RootLayout title="Results">
//         <div className="flex items-center justify-center h-64">
//           <Spinner />
//         </div>
//       </RootLayout>
//     );

//   if (error)
//     return (
//       <RootLayout title="Results">
//         <div className="text-red-500 text-center mt-8 text-sm">{error}</div>
//       </RootLayout>
//     );

//   return (
//     <RootLayout
//       title="Results"
//       description="View and manage all student results"
//     >
//       {/* Publish/Unpublish overlay */}
//       {publishingId && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center"
//           style={{ background: "rgba(0,0,0,0.35)" }}
//         >
//           <div className="bg-white rounded-2xl px-10 py-8 flex flex-col items-center shadow-2xl">
//             <Spinner />
//             <p className="mt-4 text-gray-700 font-medium text-base">
//               {publishingMode === "unpublish"
//                 ? "Unpublishing results…"
//                 : "Publishing results…"}
//             </p>
//             <p className="mt-1 text-gray-400 text-sm">
//               Please wait, do not close this page
//             </p>
//           </div>
//         </div>
//       )}

//       {/* Schedule students modal */}
//       <ModalComponent isOpen={showModal} onClose={() => setShowModal(false)}>
//         <ScheduleStudents examData={modalSchedule} />
//       </ModalComponent>

//       {/* Job status modal */}
//       <ModalComponent
//         isOpen={showJobStatusModal}
//         onClose={handleCloseJobStatusModal}
//       >
//         <div style={{ padding: "24px 28px", minWidth: 340, maxWidth: 420 }}>
//           <div
//             style={{
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//               marginBottom: 20,
//             }}
//           >
//             <h2
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 margin: 0,
//                 color: "#111827",
//               }}
//             >
//               {jobStatusType === "publish"
//                 ? "Publish job status"
//                 : "Unpublish job status"}
//             </h2>
//             {jobStatusData && <JobStatusBadge status={jobStatusData.status} />}
//           </div>

//           {jobStatusError && (
//             <div
//               style={{
//                 background: "#fef2f2",
//                 border: "1px solid #fecaca",
//                 borderRadius: 8,
//                 padding: "10px 14px",
//                 color: "#991b1b",
//                 fontSize: 13,
//                 marginBottom: 16,
//               }}
//             >
//               {jobStatusError}
//             </div>
//           )}

//           {!jobStatusData && !jobStatusError && (
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: 10,
//                 color: "#6b7280",
//                 fontSize: 14,
//                 padding: "24px 0",
//               }}
//             >
//               <Spinner />
//               <span>Loading job status…</span>
//             </div>
//           )}

//           {jobStatusData && (
//             <>
//               {(jobStatusData.status === "running" ||
//                 jobStatusData.status === "processing" ||
//                 jobStatusData.status === "inQueue") && (
//                 <div style={{ marginBottom: 20 }}>
//                   <div
//                     style={{
//                       height: 4,
//                       borderRadius: 4,
//                       background: "#e5e7eb",
//                       overflow: "hidden",
//                     }}
//                   >
//                     <div
//                       style={{
//                         height: "100%",
//                         background:
//                           jobStatusData.status === "inQueue"
//                             ? "#f59e0b"
//                             : "#3b82f6",
//                         borderRadius: 4,
//                         width:
//                           jobStatusData.status === "inQueue" ? "20%" : "65%",
//                         animation: "pulse-bar 1.5s ease-in-out infinite",
//                       }}
//                     />
//                   </div>
//                   <p
//                     style={{
//                       fontSize: 12,
//                       color: "#6b7280",
//                       marginTop: 6,
//                       margin: "6px 0 0",
//                     }}
//                   >
//                     {jobStatusData.status === "inQueue"
//                       ? "Waiting in queue…"
//                       : jobStatusType === "publish"
//                       ? "Processing publish job in background…"
//                       : "Processing unpublish job in background…"}
//                   </p>
//                 </div>
//               )}

//               {jobStatusData.status === "completed" && (
//                 <div
//                   style={{
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 8,
//                     background: "#d1fae5",
//                     borderRadius: 8,
//                     padding: "10px 14px",
//                     marginBottom: 20,
//                   }}
//                 >
//                   <FiCheckCircle size={16} color="#059669" />
//                   <span
//                     style={{
//                       fontSize: 13,
//                       color: "#065f46",
//                       fontWeight: 500,
//                     }}
//                   >
//                     {jobStatusType === "publish"
//                       ? "Results published successfully. The list will refresh when you close this."
//                       : "Results unpublished successfully. The list will refresh when you close this."}
//                   </span>
//                 </div>
//               )}

//               {jobStatusData.status === "failed" && (
//                 <div
//                   style={{
//                     background: "#fef2f2",
//                     border: "1px solid #fecaca",
//                     borderRadius: 8,
//                     padding: "10px 14px",
//                     marginBottom: 20,
//                   }}
//                 >
//                   <div
//                     style={{
//                       display: "flex",
//                       alignItems: "center",
//                       gap: 8,
//                       marginBottom: jobStatusData.error_message ? 6 : 0,
//                     }}
//                   >
//                     <FiAlertCircle size={16} color="#dc2626" />
//                     <span
//                       style={{
//                         fontSize: 13,
//                         color: "#991b1b",
//                         fontWeight: 500,
//                       }}
//                     >
//                       Job failed
//                     </span>
//                   </div>
//                   {jobStatusData.error_message && (
//                     <p
//                       style={{
//                         fontSize: 13,
//                         color: "#7f1d1d",
//                         margin: 0,
//                       }}
//                     >
//                       {jobStatusData.error_message}
//                     </p>
//                   )}
//                 </div>
//               )}

//               <div
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "1fr 1fr",
//                   gap: "10px 16px",
//                 }}
//               >
//                 {[
//                   { label: "Schedule ID", value: jobStatusData.schedule_id },
//                   { label: "Attempts", value: jobStatusData.attempts },
//                   {
//                     label: "Started",
//                     value: formatUtcDateTime(jobStatusData.started_at),
//                   },
//                   {
//                     label: "Completed",
//                     value: formatUtcDateTime(jobStatusData.completed_at),
//                   },
//                 ].map(({ label, value }) => (
//                   <div key={label}>
//                     <p
//                       style={{
//                         fontSize: 11,
//                         color: "#9ca3af",
//                         margin: "0 0 2px",
//                         textTransform: "uppercase",
//                         letterSpacing: 0.5,
//                       }}
//                     >
//                       {label}
//                     </p>
//                     <p
//                       style={{
//                         fontSize: 13,
//                         color: "#111827",
//                         margin: 0,
//                         fontWeight: 500,
//                       }}
//                     >
//                       {value ?? "—"}
//                     </p>
//                   </div>
//                 ))}
//               </div>

//               {(jobStatusData.status === "running" ||
//                 jobStatusData.status === "processing" ||
//                 jobStatusData.status === "inQueue") && (
//                 <p
//                   style={{
//                     fontSize: 12,
//                     color: "#9ca3af",
//                     marginTop: 18,
//                     marginBottom: 0,
//                   }}
//                 >
//                   Auto-refreshing every 3 seconds
//                 </p>
//               )}
//             </>
//           )}
//         </div>
//         <style>{`
//           @keyframes pulse-bar {
//             0%   { opacity: 1; }
//             50%  { opacity: 0.6; }
//             100% { opacity: 1; }
//           }
//         `}</style>
//       </ModalComponent>

//       {/* Page header */}
//       <div className="mb-6">
//         <h1 className="text-xl font-semibold text-gray-800">Student Results</h1>
//         <p className="text-sm text-gray-500 mt-0.5">
//           Manage and publish exam results for all schedules
//         </p>
//       </div>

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
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Schedule
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Test
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Rule
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Start
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     End
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Result
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Status
//                   </th>
//                   <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Students
//                   </th>
//                   <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-50">
//                 {results.map((row) => {
//                   const isActive =
//                     typeof row.is_active === "boolean"
//                       ? row.is_active
//                       : row.is_active === 1;
//                   const rowKey =
//                     row.schedule_id != null
//                       ? `${row.schedule_id}_${row.parent_test_id}`
//                       : row.parent_test_id;
//                   const jobId = row.job_id;
//                   const unpublishJobId = row.unpublish_job_id;

//                   return (
//                     <tr
//                       key={rowKey}
//                       className={`transition-colors ${
//                         isActive ? "hover:bg-gray-50" : "opacity-60"
//                       }`}
//                     >
//                       <td className="px-4 py-3 text-gray-500 font-mono text-xs">
//                         {row.schedule_id}
//                       </td>
//                       <td
//                         className="px-4 py-3 text-gray-800 font-medium max-w-[180px] truncate"
//                         title={row.test_name}
//                       >
//                         {row.test_name || "—"}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500">
//                         {row.result_rule || "—"}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
//                         {formatUtcDateTime(row.start_date)}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
//                         {formatUtcDateTime(row.end_date)}
//                       </td>

//                       {/* Result published badge */}
//                       <td className="px-4 py-3">
//                         {row.result_published ? (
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

//                       {/* Active/Inactive badge */}
//                       <td className="px-4 py-3">
//                         {isActive ? (
//                           <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">
//                             Active
//                           </span>
//                         ) : (
//                           <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-400 text-white">
//                             Inactive
//                           </span>
//                         )}
//                       </td>

//                       {/* Students */}
//                       <td className="px-4 py-3 text-center">
//                         <button
//                           onClick={() => handleShowStudents(row)}
//                           title="View students"
//                           className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors cursor-pointer"
//                         >
//                           <FiUsers size={15} />
//                         </button>
//                       </td>

//                       {/* Actions */}
//                       <td className="px-4 py-3">
//                         <div className="flex items-center justify-center gap-1.5">
//                           {row.result_published ? (
//                             <>
//                               {/* View results */}
//                               <button
//                                 title="View results"
//                                 disabled={!isActive || !!publishingId}
//                                 onClick={() =>
//                                   isActive &&
//                                   handleView(
//                                     row.schedule_id,
//                                     row.parent_test_id
//                                   )
//                                 }
//                                 className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
//                                   isActive
//                                     ? "bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
//                                     : "bg-gray-200 text-gray-400 cursor-not-allowed"
//                                 }`}
//                               >
//                                 <FiEye size={15} />
//                               </button>

//                               {/* Sync unpublish */}
//                               <button
//                                 title="Unpublish results (sync)"
//                                 disabled={!isActive || !!publishingId}
//                                 onClick={() =>
//                                   isActive && handleUnpublishLegacy(row)
//                                 }
//                                 className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
//                                   isActive
//                                     ? "bg-red-500 hover:bg-red-600 text-white cursor-pointer"
//                                     : "bg-gray-200 text-gray-400 cursor-not-allowed"
//                                 }`}
//                               >
//                                 <FiXCircle size={15} />
//                               </button>

//                               {/* Async unpublish */}
//                               <button
//                                 title="Unpublish in background (async)"
//                                 disabled={!isActive || !!publishingId}
//                                 onClick={() =>
//                                   isActive && handleUnpublishAsync(row)
//                                 }
//                                 className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
//                                   isActive
//                                     ? "bg-orange-500 hover:bg-orange-600 text-white cursor-pointer"
//                                     : "bg-gray-200 text-gray-400 cursor-not-allowed"
//                                 }`}
//                               >
//                                 <FiClock size={15} />
//                               </button>

//                               {/* Unpublish job status monitor */}
//                               {unpublishJobId && (
//                                 <button
//                                   title="View unpublish job status"
//                                   onClick={() =>
//                                     handleOpenJobStatusModal(
//                                       unpublishJobId,
//                                       "unpublish"
//                                     )
//                                   }
//                                   className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-500 hover:bg-slate-600 text-white transition-colors cursor-pointer"
//                                 >
//                                   <FiLoader size={15} />
//                                 </button>
//                               )}
//                             </>
//                           ) : (
//                             <>
//                               {/* Sync publish */}
//                               <button
//                                 title="Publish now (sync)"
//                                 disabled={!isActive || !!publishingId}
//                                 onClick={() =>
//                                   isActive && handlePublishLegacy(row)
//                                 }
//                                 className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
//                                   isActive
//                                     ? "bg-teal-500 hover:bg-teal-600 text-white cursor-pointer"
//                                     : "bg-gray-200 text-gray-400 cursor-not-allowed"
//                                 }`}
//                               >
//                                 <FiUploadCloud size={15} />
//                               </button>

//                               {/* Async publish */}
//                               <button
//                                 title="Publish in background (async)"
//                                 disabled={!isActive || !!publishingId}
//                                 onClick={() =>
//                                   isActive && handlePublishAsync(row)
//                                 }
//                                 className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
//                                   isActive
//                                     ? "bg-indigo-500 hover:bg-indigo-600 text-white cursor-pointer"
//                                     : "bg-gray-200 text-gray-400 cursor-not-allowed"
//                                 }`}
//                               >
//                                 <FiClock size={15} />
//                               </button>

//                               {/* Publish job status monitor */}
//                               {jobId && (
//                                 <button
//                                   title="View publish job status"
//                                   onClick={() =>
//                                     handleOpenJobStatusModal(
//                                       jobId,
//                                       "publish"
//                                     )
//                                   }
//                                   className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-500 hover:bg-slate-600 text-white transition-colors cursor-pointer"
//                                 >
//                                   <FiLoader size={15} />
//                                 </button>
//                               )}
//                             </>
//                           )}
//                         </div>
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

// import {
//   getAllStudentResult,
//   adminPublishResult,
//   adminUnpublishResult,
//   adminPublishResultAsyncV3,
//   adminGetAsyncResultJobStatus,
//   adminUnpublishResultAsync,
//   adminGetAsyncUnpublishJobStatus,
// } from "../../../api/exam/examApi";
// import Spinner from "../../../components/Spinner";
// import Pagination from "../../../components/Pagination";
// import { useState, useEffect, useRef } from "react";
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

// const STATUS_META = {
//   notPublished: {
//     label: "Not published",
//     color: "#fff",
//     bg: "#9ca3af",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   inQueue: {
//     label: "In queue",
//     color: "#fff",
//     bg: "#f59e0b",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   running: {
//     label: "Running",
//     color: "#fff",
//     bg: "#3b82f6",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   processing: {
//     label: "Processing",
//     color: "#fff",
//     bg: "#6366f1",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   completed: {
//     label: "Completed",
//     color: "#fff",
//     bg: "#10b981",
//     dot: "rgba(255,255,255,0.7)",
//   },
//   failed: {
//     label: "Failed",
//     color: "#fff",
//     bg: "#ef4444",
//     dot: "rgba(255,255,255,0.7)",
//   },
// };

// const JobStatusBadge = ({ status }) => {
//   const meta = STATUS_META[status] || STATUS_META.notPublished;
//   return (
//     <span
//       style={{
//         display: "inline-flex",
//         alignItems: "center",
//         gap: 5,
//         padding: "2px 9px",
//         borderRadius: 20,
//         background: meta.bg,
//         color: meta.color,
//         fontSize: 12,
//         fontWeight: 500,
//         letterSpacing: 0.1,
//       }}
//     >
//       <span
//         style={{
//           width: 7,
//           height: 7,
//           borderRadius: "50%",
//           background: meta.dot,
//           display: "inline-block",
//           flexShrink: 0,
//         }}
//       />
//       {meta.label}
//     </span>
//   );
// };

// const AllResultsPageAdmin = () => {
//   const [results, setResults] = useState([]);
//   const [pagination, setPagination] = useState({
//     page: 1,
//     total: 0,
//     limit: ITEMS_PER_PAGE,
//     pages: 1,
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const [showModal, setShowModal] = useState(false);
//   const [modalSchedule, setModalSchedule] = useState(null);

//   const [publishingId, setPublishingId] = useState(null);
//   const [publishingMode, setPublishingMode] = useState("publish"); // "publish" | "unpublish"

//   const [showJobStatusModal, setShowJobStatusModal] = useState(false);
//   const [jobStatusJobId, setJobStatusJobId] = useState(null);
//   const [jobStatusType, setJobStatusType] = useState("publish"); // "publish" | "unpublish"
//   const [jobStatusData, setJobStatusData] = useState(null);
//   const [jobStatusError, setJobStatusError] = useState(null);
//   const jobCompletedRef = useRef(false);

//   const [openMenuRowKey, setOpenMenuRowKey] = useState(null);

//   const navigate = useNavigate();

//   const fetchResults = async (page = 1) => {
//     try {
//       setLoading(true);
//       const response = await getAllStudentResult({
//         page,
//         limit: ITEMS_PER_PAGE,
//       });
//       if (response.success) {
//         setResults(response.data || []);
//         setPagination(
//           response.pagination
//             ? response.pagination
//             : { page, total: 0, limit: ITEMS_PER_PAGE, pages: 1 }
//         );
//       } else throw new Error(response.message || "Failed to fetch results");
//     } catch (err) {
//       setError(err.message || "Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchResults(1);
//   }, []);

//   // Replace your formatUtcDateTime function with this
//   const formatUtcToIst = (utcDateString) => {
//     if (!utcDateString) return null;

//     // Parse the UTC date
//     const dateUTC = new Date(utcDateString);

//     // Convert to IST by adding 5 hours and 30 minutes
//     const dateIST = new Date(dateUTC.getTime());
//     dateIST.setHours(dateIST.getHours() + 5);
//     dateIST.setMinutes(dateIST.getMinutes() + 30);

//     // Format the date (customize format as needed)
//     const options = {
//       year: 'numeric',
//       month: 'short',
//       day: '2-digit',
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true
//     };

//     return dateIST.toLocaleString('en-IN', options);
//   };

//   const handlePageChange = (page) => fetchResults(page);

//   const swalConfirm = ({ title, html, confirmText }) =>
//     Swal.fire({
//       icon: "warning",
//       title,
//       html,
//       showCancelButton: true,
//       confirmButtonText: confirmText,
//       cancelButtonText: "Cancel",
//       confirmButtonColor: "#3b82f6",
//     });

//   // Sync publish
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
//       const resp = await adminPublishResult({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Published!",
//           text: "Results processed and published successfully.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Publish Failed",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Publish Failed",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   // Async publish (always allowed; cumulative publishing is handled on backend)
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
//       const resp = await adminPublishResultAsyncV3({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Job started",
//           text: "Result publishing job has been queued. You can track its progress using the status option.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Job failed to start",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Job failed to start",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   // Sync unpublish
//   const handleUnpublishLegacy = async (row) => {
//     const result = await swalConfirm({
//       title: "Unpublish Results",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will remove all processed result data for this schedule. This action cannot be undone.
//       </div>`,
//       confirmText: "Yes, unpublish",
//     });
//     if (!result.isConfirmed) return;

//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("unpublish");
//     try {
//       const resp = await adminUnpublishResult({
//         schedule_id: row.schedule_id,
//         test_id: row.parent_test_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Unpublished!",
//           text: "Results have been unpublished and all result data deleted.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Unpublish Failed",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Unpublish Failed",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   // Async unpublish
//   const handleUnpublishAsync = async (row) => {
//     const result = await swalConfirm({
//       title: "Unpublish Results (async)",
//       html: `<div style="text-align:left;font-size:14px;line-height:1.7">
//         <b>Test:</b> ${row.test_name || "—"}<br/>
//         <b>Schedule ID:</b> ${row.schedule_id}<br/><br/>
//         This will start a background job to unpublish results and delete result data in batches.
//       </div>`,
//       confirmText: "Start unpublish job",
//     });
//     if (!result.isConfirmed) return;

//     setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
//     setPublishingMode("unpublish");
//     try {
//       const resp = await adminUnpublishResultAsync({
//         schedule_id: row.schedule_id,
//       });
//       if (resp.success) {
//         await Swal.fire({
//           icon: "success",
//           title: "Unpublish job started",
//           text: "Result unpublish job has been queued. You can track its progress using the status option.",
//         });
//         fetchResults(pagination.page);
//       } else {
//         await Swal.fire({
//           icon: "error",
//           title: "Unpublish job failed to start",
//           text: resp.message || "Something went wrong.",
//         });
//       }
//     } catch (err) {
//       await Swal.fire({
//         icon: "error",
//         title: "Unpublish job failed to start",
//         text: err?.message || "Something went wrong.",
//       });
//     } finally {
//       setPublishingId(null);
//     }
//   };

//   const handleView = (schedule_id, parent_test_id) =>
//     navigate(
//       `/admin/results/test?schedule_id=${schedule_id}&test_id=${parent_test_id}`
//     );

//   const handleShowStudents = (row) => {
//     setModalSchedule(row);
//     setShowModal(true);
//   };

//   const handleOpenJobStatusModal = (jobId, type) => {
//     if (!jobId) return;
//     jobCompletedRef.current = false;
//     setJobStatusType(type); // "publish" | "unpublish"
//     setJobStatusJobId(jobId);
//     setJobStatusData(null);
//     setJobStatusError(null);
//     setShowJobStatusModal(true);
//   };

//   // Poll job status
//   useEffect(() => {
//     if (!showJobStatusModal || !jobStatusJobId) return;

//     let intervalId;
//     let cancelled = false;

//     const fetchJobStatus = async () => {
//       try {
//         if (cancelled) return;

//         const resp =
//           jobStatusType === "publish"
//             ? await adminGetAsyncResultJobStatus(jobStatusJobId)
//             : await adminGetAsyncUnpublishJobStatus(jobStatusJobId);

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
//         if (!cancelled) {
//           setJobStatusError(err?.message || "Failed to fetch job status");
//         }
//       }
//     };

//     fetchJobStatus();
//     intervalId = setInterval(fetchJobStatus, 3000);

//     return () => {
//       cancelled = true;
//       clearInterval(intervalId);
//     };
//   }, [showJobStatusModal, jobStatusJobId, jobStatusType]);

//   const handleCloseJobStatusModal = () => {
//     setShowJobStatusModal(false);
//     setJobStatusJobId(null);
//     setJobStatusError(null);
//     if (jobCompletedRef.current) {
//       fetchResults(pagination.page);
//     }
//     setJobStatusData(null);
//     jobCompletedRef.current = false;
//   };

//   const toggleRowMenu = (rowKey) => {
//     setOpenMenuRowKey((prev) => (prev === rowKey ? null : rowKey));
//   };

//   const closeMenus = () => setOpenMenuRowKey(null);

//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       // crude global close; fine for this table
//       if (!e.target.closest?.("[data-row-action-menu]")) {
//         closeMenus();
//       }
//     };
//     window.addEventListener("click", handleClickOutside);
//     return () => window.removeEventListener("click", handleClickOutside);
//   }, []);

//   if (loading)
//     return (
//       <RootLayout title="Results">
//         <div className="flex items-center justify-center h-64">
//           <Spinner />
//         </div>
//       </RootLayout>
//     );

//   if (error)
//     return (
//       <RootLayout title="Results">
//         <div className="text-red-500 text-center mt-8 text-sm">{error}</div>
//       </RootLayout>
//     );

//   return (
//     <RootLayout
//       title="Results"
//       description="View and manage all student results"
//     >
//       {/* Publish/Unpublish overlay */}
//       {publishingId && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center"
//           style={{ background: "rgba(0,0,0,0.35)" }}
//         >
//           <div className="bg-white rounded-2xl px-10 py-8 flex flex-col items-center shadow-2xl">
//             <Spinner />
//             <p className="mt-4 text-gray-700 font-medium text-base">
//               {publishingMode === "unpublish"
//                 ? "Unpublishing results…"
//                 : "Publishing results…"}
//             </p>
//             <p className="mt-1 text-gray-400 text-sm">
//               Please wait, do not close this page
//             </p>
//           </div>
//         </div>
//       )}

//       {/* Schedule students modal */}
//       <ModalComponent isOpen={showModal} onClose={() => setShowModal(false)}>
//         <ScheduleStudents examData={modalSchedule} />
//       </ModalComponent>

//       {/* Job status modal */}
//       <ModalComponent
//         isOpen={showJobStatusModal}
//         onClose={handleCloseJobStatusModal}
//       >
//         <div style={{ padding: "24px 28px", minWidth: 340, maxWidth: 420 }}>
//           <div
//             style={{
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//               marginBottom: 20,
//             }}
//           >
//             <h2
//               style={{
//                 fontSize: 16,
//                 fontWeight: 600,
//                 margin: 0,
//                 color: "#111827",
//               }}
//             >
//               {jobStatusType === "publish"
//                 ? "Publish job status"
//                 : "Unpublish job status"}
//             </h2>
//             {jobStatusData && <JobStatusBadge status={jobStatusData.status} />}
//           </div>

//           {jobStatusError && (
//             <div
//               style={{
//                 background: "#fef2f2",
//                 border: "1px solid #fecaca",
//                 borderRadius: 8,
//                 padding: "10px 14px",
//                 color: "#991b1b",
//                 fontSize: 13,
//                 marginBottom: 16,
//               }}
//             >
//               {jobStatusError}
//             </div>
//           )}

//           {!jobStatusData && !jobStatusError && (
//             <div
//               style={{
//                 display: "flex",
//                 alignItems: "center",
//                 gap: 10,
//                 color: "#6b7280",
//                 fontSize: 14,
//                 padding: "24px 0",
//               }}
//             >
//               <Spinner />
//               <span>Loading job status…</span>
//             </div>
//           )}

//           {jobStatusData && (
//             <>
//               {(jobStatusData.status === "running" ||
//                 jobStatusData.status === "processing" ||
//                 jobStatusData.status === "inQueue") && (
//                   <div style={{ marginBottom: 20 }}>
//                     <div
//                       style={{
//                         height: 4,
//                         borderRadius: 4,
//                         background: "#e5e7eb",
//                         overflow: "hidden",
//                       }}
//                     >
//                       <div
//                         style={{
//                           height: "100%",
//                           background:
//                             jobStatusData.status === "inQueue"
//                               ? "#f59e0b"
//                               : "#3b82f6",
//                           borderRadius: 4,
//                           width:
//                             jobStatusData.status === "inQueue" ? "20%" : "65%",
//                           animation: "pulse-bar 1.5s ease-in-out infinite",
//                         }}
//                       />
//                     </div>
//                     <p
//                       style={{
//                         fontSize: 12,
//                         color: "#6b7280",
//                         marginTop: 6,
//                         margin: "6px 0 0",
//                       }}
//                     >
//                       {jobStatusData.status === "inQueue"
//                         ? "Waiting in queue…"
//                         : jobStatusType === "publish"
//                           ? "Processing publish job in background…"
//                           : "Processing unpublish job in background…"}
//                     </p>
//                   </div>
//                 )}

//               {jobStatusData.status === "completed" && (
//                 <>
//                   <div
//                     style={{
//                       display: "flex",
//                       alignItems: "center",
//                       gap: 8,
//                       background: "#d1fae5",
//                       borderRadius: 8,
//                       padding: "10px 14px",
//                       marginBottom: jobStatusData.error_message ? 12 : 20,
//                     }}
//                   >
//                     <FiCheckCircle size={16} color="#059669" />
//                     <span
//                       style={{
//                         fontSize: 13,
//                         color: "#065f46",
//                         fontWeight: 500,
//                       }}
//                     >
//                       {jobStatusType === "publish"
//                         ? "Results published successfully. The list will refresh when you close this."
//                         : "Results unpublished successfully. The list will refresh when you close this."}
//                     </span>
//                   </div>

//                   {/* Warning message for success state */}
//                   {jobStatusData.error_message && (
//                     <div
//                       style={{
//                         display: "flex",
//                         alignItems: "flex-start",
//                         gap: 8,
//                         background: "#fff3cd",
//                         border: "1px solid #ffecb5",
//                         borderRadius: 8,
//                         padding: "10px 14px",
//                         marginBottom: 20,
//                       }}
//                     >
//                       <FiAlertCircle
//                         size={16}
//                         color="#b45309"
//                         style={{ marginTop: 1, flexShrink: 0 }}
//                       />
//                       <div>
//                         <span
//                           style={{
//                             fontSize: 13,
//                             color: "#92400e",
//                             fontWeight: 500,
//                             display: "block",
//                             marginBottom: 4,
//                           }}
//                         >
//                           Warning
//                         </span>
//                         <p
//                           style={{
//                             fontSize: 13,
//                             color: "#78350f",
//                             margin: 0,
//                           }}
//                         >
//                           {jobStatusData.error_message}
//                         </p>
//                       </div>
//                     </div>
//                   )}
//                 </>
//               )}

//               {jobStatusData.status === "failed" && (
//                 <div
//                   style={{
//                     background: "#fef2f2",
//                     border: "1px solid #fecaca",
//                     borderRadius: 8,
//                     padding: "10px 14px",
//                     marginBottom: 20,
//                   }}
//                 >
//                   <div
//                     style={{
//                       display: "flex",
//                       alignItems: "center",
//                       gap: 8,
//                       marginBottom: jobStatusData.error_message ? 6 : 0,
//                     }}
//                   >
//                     <FiAlertCircle size={16} color="#dc2626" />
//                     <span
//                       style={{
//                         fontSize: 13,
//                         color: "#991b1b",
//                         fontWeight: 500,
//                       }}
//                     >
//                       Job failed
//                     </span>
//                   </div>
//                   {jobStatusData.error_message && (
//                     <p
//                       style={{
//                         fontSize: 13,
//                         color: "#7f1d1d",
//                         margin: 0,
//                       }}
//                     >
//                       {jobStatusData.error_message}
//                     </p>
//                   )}
//                 </div>
//               )}

//               <div
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "1fr 1fr",
//                   gap: "10px 16px",
//                 }}
//               >
//                 {[
//                   { label: "Schedule ID", value: jobStatusData.schedule_id },
//                   { label: "Attempts", value: jobStatusData.attempts },
//                   {
//                     label: "Started",
//                     value: formatUtcToIst(jobStatusData.started_at),
//                   },
//                   {
//                     label: "Completed",
//                     value: formatUtcToIst(jobStatusData.completed_at),
//                   },
//                 ].map(({ label, value }) => (
//                   <div key={label}>
//                     <p
//                       style={{
//                         fontSize: 11,
//                         color: "#9ca3af",
//                         margin: "0 0 2px",
//                         textTransform: "uppercase",
//                         letterSpacing: 0.5,
//                       }}
//                     >
//                       {label}
//                     </p>
//                     <p
//                       style={{
//                         fontSize: 13,
//                         color: "#111827",
//                         margin: 0,
//                         fontWeight: 500,
//                       }}
//                     >
//                       {value ?? "—"}
//                     </p>
//                   </div>
//                 ))}
//               </div>

//               {(jobStatusData.status === "running" ||
//                 jobStatusData.status === "processing" ||
//                 jobStatusData.status === "inQueue") && (
//                   <p
//                     style={{
//                       fontSize: 12,
//                       color: "#9ca3af",
//                       marginTop: 18,
//                       marginBottom: 0,
//                     }}
//                   >
//                     Auto-refreshing every 3 seconds
//                   </p>
//                 )}
//             </>
//           )}
//         </div>
//         <style>{`
//     @keyframes pulse-bar {
//       0%   { opacity: 1; }
//       50%  { opacity: 0.6; }
//       100% { opacity: 1; }
//     }
//   `}</style>
//       </ModalComponent>

//       {/* Page header */}
//       <div className="mb-6">
//         <h1 className="text-xl font-semibold text-gray-800">Student Results</h1>
//         <p className="text-sm text-gray-500 mt-0.5">
//           Manage and publish exam results for all schedules
//         </p>
//       </div>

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
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Schedule
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Test
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Rule
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Start
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     End
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Result
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Status
//                   </th>
//                   <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Students
//                   </th>
//                   <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-50">
//                 {results.map((row) => {
//                   const isActive =
//                     typeof row.is_active === "boolean"
//                       ? row.is_active
//                       : row.is_active === 1;
//                   const rowKey =
//                     row.schedule_id != null
//                       ? `${row.schedule_id}_${row.parent_test_id}`
//                       : row.parent_test_id;
//                   const jobId = row.job_id;
//                   const unpublishJobId = row.unpublish_job_id;

//                   const resultPublished = !!row.result_published;

//                   const disabled = !isActive || !!publishingId;

//                   return (
//                     <tr
//                       key={rowKey}
//                       className={`transition-colors ${isActive ? "hover:bg-gray-50" : "opacity-60"
//                         }`}
//                     >
//                       <td className="px-4 py-3 text-gray-500 font-mono text-xs">
//                         {row.schedule_id}
//                       </td>
//                       <td
//                         className="px-4 py-3 text-gray-800 font-medium max-w-[180px] truncate"
//                         title={row.test_name}
//                       >
//                         {row.test_name || "—"}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500">
//                         {row.result_rule || "—"}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
//                         {formatUtcDateTime(row.start_date)}
//                       </td>
//                       <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
//                         {formatUtcDateTime(row.end_date)}
//                       </td>

//                       {/* Result published badge */}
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

//                       {/* Active/Inactive badge */}
//                       <td className="px-4 py-3">
//                         {isActive ? (
//                           <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">
//                             Active
//                           </span>
//                         ) : (
//                           <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-400 text-white">
//                             Inactive
//                           </span>
//                         )}
//                       </td>

//                       {/* Students */}
//                       <td className="px-4 py-3 text-center">
//                         <button
//                           onClick={() => handleShowStudents(row)}
//                           title="View students"
//                           className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors cursor-pointer"
//                         >
//                           <FiUsers size={15} />
//                         </button>
//                       </td>

//                       {/* Actions via three-dot menu */}
//                       <td className="px-4 py-3 text-center">
//                         <div
//                           className="relative inline-block text-left"
//                           data-row-action-menu
//                         >
//                           <button
//                             type="button"
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               if (!disabled) toggleRowMenu(rowKey);
//                             }}
//                             disabled={disabled}
//                             className={`inline-flex items-center justify-center w-8 h-8 rounded-full border text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors ${disabled
//                               ? "border-gray-200 bg-gray-100 cursor-not-allowed opacity-50"
//                               : "border-gray-200 cursor-pointer"
//                               }`}
//                             title="More actions"
//                           >
//                             <FiMoreVertical size={15} />
//                           </button>

//                           {openMenuRowKey === rowKey && (
//                             <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-xl shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-20">
//                               <div className="py-1">
//                                 {/* View results */}
//                                 <button
//                                   onClick={() => {
//                                     closeMenus();
//                                     if (!resultPublished) return;
//                                     handleView(
//                                       row.schedule_id,
//                                       row.parent_test_id
//                                     );
//                                   }}
//                                   disabled={!resultPublished}
//                                   className={`w-full flex items-center px-3 py-2 text-sm ${resultPublished
//                                     ? "text-gray-700 hover:bg-gray-100"
//                                     : "text-gray-300 cursor-not-allowed"
//                                     }`}
//                                 >
//                                   <FiEye
//                                     size={14}
//                                     className="mr-2 text-blue-500"
//                                   />
//                                   <span>View results</span>
//                                 </button>

//                                 {/* Divider */}
//                                 <div className="border-t border-gray-100 my-1" />

//                                 {/* Sync publish */}
//                                 <button
//                                   onClick={() => {
//                                     closeMenus();
//                                     handlePublishLegacy(row);
//                                   }}
//                                   disabled={disabled}
//                                   className={`w-full flex items-center px-3 py-2 text-sm ${disabled
//                                     ? "text-gray-300 cursor-not-allowed"
//                                     : "text-gray-700 hover:bg-gray-50"
//                                     }`}
//                                 >
//                                   <FiUploadCloud
//                                     size={14}
//                                     className="mr-2 text-teal-500"
//                                   />
//                                   <span>Publish now (sync)</span>
//                                 </button>

//                                 {/* Async publish - always available for cumulative publish */}
//                                 <button
//                                   onClick={() => {
//                                     closeMenus();
//                                     handlePublishAsync(row);
//                                   }}
//                                   disabled={disabled}
//                                   className={`w-full flex items-center px-3 py-2 text-sm ${disabled
//                                     ? "text-gray-300 cursor-not-allowed"
//                                     : "text-gray-700 hover:bg-gray-50"
//                                     }`}
//                                 >
//                                   <FiClock
//                                     size={14}
//                                     className="mr-2 text-indigo-500"
//                                   />
//                                   <span>Publish in background (async)</span>
//                                 </button>

//                                 {/* Publish job status monitor */}
//                                 {jobId && (
//                                   <button
//                                     onClick={() => {
//                                       closeMenus();
//                                       handleOpenJobStatusModal(jobId, "publish");
//                                     }}
//                                     className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
//                                   >
//                                     <FiLoader
//                                       size={14}
//                                       className="mr-2 text-slate-500"
//                                     />
//                                     <span>View publish job status</span>
//                                   </button>
//                                 )}

//                                 {/* Divider */}
//                                 <div className="border-t border-gray-100 my-1" />

//                                 {/* Sync unpublish (only meaningful if already published) */}
//                                 <button
//                                   onClick={() => {
//                                     closeMenus();
//                                     if (!resultPublished) return;
//                                     handleUnpublishLegacy(row);
//                                   }}
//                                   disabled={disabled || !resultPublished}
//                                   className={`w-full flex items-center px-3 py-2 text-sm ${disabled || !resultPublished
//                                     ? "text-gray-300 cursor-not-allowed"
//                                     : "text-gray-700 hover:bg-gray-50"
//                                     }`}
//                                 >
//                                   <FiXCircle
//                                     size={14}
//                                     className="mr-2 text-red-500"
//                                   />
//                                   <span>Unpublish (sync)</span>
//                                 </button>

//                                 {/* Async unpublish */}
//                                 <button
//                                   onClick={() => {
//                                     closeMenus();
//                                     if (!resultPublished) return;
//                                     handleUnpublishAsync(row);
//                                   }}
//                                   disabled={disabled || !resultPublished}
//                                   className={`w-full flex items-center px-3 py-2 text-sm ${disabled || !resultPublished
//                                     ? "text-gray-300 cursor-not-allowed"
//                                     : "text-gray-700 hover:bg-gray-50"
//                                     }`}
//                                 >
//                                   <FiClock
//                                     size={14}
//                                     className="mr-2 text-orange-500"
//                                   />
//                                   <span>Unpublish in background</span>
//                                 </button>

//                                 {/* Unpublish job status monitor */}
//                                 {unpublishJobId && (
//                                   <button
//                                     onClick={() => {
//                                       closeMenus();
//                                       handleOpenJobStatusModal(
//                                         unpublishJobId,
//                                         "unpublish"
//                                       );
//                                     }}
//                                     className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
//                                   >
//                                     <FiLoader
//                                       size={14}
//                                       className="mr-2 text-slate-500"
//                                     />
//                                     <span>View unpublish job status</span>
//                                   </button>
//                                 )}
//                               </div>
//                             </div>
//                           )}
//                         </div>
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
import { useState, useEffect, useRef } from "react";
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
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import ModalComponent from "../../../components/Modal";
import Swal from "sweetalert2";
import ScheduleStudents from "./ScheduleStudents";

const ITEMS_PER_PAGE = 20;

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
  notPublished: { label: "Not published", color: "#fff", bg: "#9ca3af", dot: "rgba(255,255,255,0.7)" },
  inQueue:      { label: "In queue",      color: "#fff", bg: "#f59e0b", dot: "rgba(255,255,255,0.7)" },
  running:      { label: "Running",       color: "#fff", bg: "#3b82f6", dot: "rgba(255,255,255,0.7)" },
  processing:   { label: "Processing",    color: "#fff", bg: "#6366f1", dot: "rgba(255,255,255,0.7)" },
  completed:    { label: "Completed",     color: "#fff", bg: "#10b981", dot: "rgba(255,255,255,0.7)" },
  failed:       { label: "Failed",        color: "#fff", bg: "#ef4444", dot: "rgba(255,255,255,0.7)" },
};

const JobStatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || STATUS_META.notPublished;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "2px 9px", borderRadius: 20, background: meta.bg,
      color: meta.color, fontSize: 12, fontWeight: 500, letterSpacing: 0.1,
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: meta.dot, display: "inline-block", flexShrink: 0 }} />
      {meta.label}
    </span>
  );
};

/* ─── Student progress pill ─────────────────────────────────────────── */
const StudentProgressPill = ({ total, published }) => {
  const safeTotal = Number(total) || 0;
  const safePub = Number(published) || 0;
  const pct = safeTotal > 0 ? Math.round((safePub / safeTotal) * 100) : 0;
  const allDone = safeTotal > 0 && safePub >= safeTotal;
  return (
    <div style={{ minWidth: 110 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: allDone ? "#059669" : "#374151" }}>
          {safePub}<span style={{ fontWeight: 400, color: "#9ca3af" }}>/{safeTotal}</span>
        </span>
        <span style={{
          fontSize: 11, fontWeight: 600,
          color: allDone ? "#059669" : "#6b7280",
          background: allDone ? "#d1fae5" : "#f3f4f6",
          borderRadius: 10, padding: "1px 6px",
        }}>{pct}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`, borderRadius: 4,
          background: allDone
            ? "linear-gradient(90deg,#10b981,#059669)"
            : "linear-gradient(90deg,#6366f1,#8b5cf6)",
          transition: "width 0.4s ease",
        }} />
      </div>
      <p style={{ fontSize: 10, color: "#9ca3af", margin: "3px 0 0", lineHeight: 1 }}>published / total</p>
    </div>
  );
};

/* ─── Action menu CSS (injected once via <style> inside component) ───── */
const ACTION_MENU_CSS = `
  .arm-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1.5px solid #e5e7eb;
    background: #fff;
    color: #6b7280;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    outline: none;
  }
  .arm-trigger:hover:not(:disabled) {
    background: #f5f3ff;
    border-color: #c4b5fd;
    color: #7c3aed;
  }
  .arm-trigger:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .arm-dropdown {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    z-index: 30;
    width: 232px;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    box-shadow:
      0 2px 4px rgba(0,0,0,0.04),
      0 8px 20px rgba(0,0,0,0.10);
    overflow: hidden;
    animation: arm-pop 0.13s cubic-bezier(0.16,1,0.3,1);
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
    color: #b0b7c3;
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
  .arm-item:hover:not(.arm-item--disabled) {
    background: #f8f7ff;
  }
  .arm-item--disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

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
    color: #1f2937;
    line-height: 1.25;
  }
  .arm-item-sub {
    font-size: 11px;
    font-weight: 400;
    color: #9ca3af;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .arm-item--disabled .arm-item-title { color: #9ca3af; }
  .arm-item--disabled .arm-item-sub   { color: #c5ccd6; }

  .arm-divider {
    height: 1px;
    background: #f1f3f7;
    margin: 4px 0;
  }
`;

/* icon palette per action */
const ICON_PALETTE = {
  view:            { bg: "#eff6ff", color: "#3b82f6" },
  publishSync:     { bg: "#f0fdf4", color: "#16a34a" },
  publishAsync:    { bg: "#eef2ff", color: "#6366f1" },
  publishStatus:   { bg: "#f8fafc", color: "#64748b" },
  unpublishSync:   { bg: "#fff1f2", color: "#e11d48" },
  unpublishAsync:  { bg: "#fff7ed", color: "#ea580c" },
  unpublishStatus: { bg: "#f8fafc", color: "#64748b" },
};

/* single menu item */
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

/* ─── Row action dropdown (the redesigned popup) ─────────────────────── */
const RowActionMenu = ({
  isOpen, onToggle, onClose, disabled,
  resultPublished, jobId, unpublishJobId,
  onView, onPublishLegacy, onPublishAsync,
  onUnpublishLegacy, onUnpublishAsync,
  onJobStatus, onUnpublishJobStatus,
}) => (
  <div style={{ position: "relative", display: "inline-block" }} data-row-action-menu>
    {/* inject CSS once (harmless if repeated — identical content) */}
    <style>{ACTION_MENU_CSS}</style>

    <button
      type="button"
      className="arm-trigger"
      disabled={disabled}
      onClick={(e) => { e.stopPropagation(); if (!disabled) onToggle(); }}
      title="More actions"
    >
      <FiMoreVertical size={15} />
    </button>

    {isOpen && (
      <div className="arm-dropdown">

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
            title="Publish job status"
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
            title="Unpublish job status"
            subtitle={`Track job #${unpublishJobId}`}
            disabled={false}
            onClick={() => { onClose(); onUnpublishJobStatus(); }}
          />
        )}

        <div style={{ height: 6 }} />
      </div>
    )}
  </div>
);

/* ─── Job status modal content (unchanged logic, unchanged layout) ───── */
const JobStatusModalContent = ({ jobStatusType, jobStatusData, jobStatusError }) => (
  <div style={{ padding: "24px 28px", minWidth: 340, maxWidth: 420 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "#111827" }}>
        {jobStatusType === "publish" ? "Publish job status" : "Unpublish job status"}
      </h2>
      {jobStatusData && <JobStatusBadge status={jobStatusData.status} />}
    </div>

    {jobStatusError && (
      <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", color: "#991b1b", fontSize: 13, marginBottom: 16 }}>
        {jobStatusError}
      </div>
    )}

    {!jobStatusData && !jobStatusError && (
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#6b7280", fontSize: 14, padding: "24px 0" }}>
        <Spinner /><span>Loading job status…</span>
      </div>
    )}

    {jobStatusData && (
      <>
        {["running", "processing", "inQueue"].includes(jobStatusData.status) && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ height: 4, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 4,
                background: jobStatusData.status === "inQueue" ? "#f59e0b" : "#3b82f6",
                width: jobStatusData.status === "inQueue" ? "20%" : "65%",
                animation: "pulse-bar 1.5s ease-in-out infinite",
              }} />
            </div>
            <p style={{ fontSize: 12, color: "#6b7280", marginTop: 6, margin: "6px 0 0" }}>
              {jobStatusData.status === "inQueue" ? "Waiting in queue…"
                : jobStatusType === "publish" ? "Processing publish job in background…"
                : "Processing unpublish job in background…"}
            </p>
          </div>
        )}

        {jobStatusData.status === "completed" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#d1fae5", borderRadius: 8, padding: "10px 14px", marginBottom: jobStatusData.error_message ? 12 : 20 }}>
              <FiCheckCircle size={16} color="#059669" />
              <span style={{ fontSize: 13, color: "#065f46", fontWeight: 500 }}>
                {jobStatusType === "publish"
                  ? "Results published successfully. The list will refresh when you close this."
                  : "Results unpublished successfully. The list will refresh when you close this."}
              </span>
            </div>
            {jobStatusData.error_message && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, background: "#fff3cd", border: "1px solid #ffecb5", borderRadius: 8, padding: "10px 14px", marginBottom: 20 }}>
                <FiAlertCircle size={16} color="#b45309" style={{ marginTop: 1, flexShrink: 0 }} />
                <div>
                  <span style={{ fontSize: 13, color: "#92400e", fontWeight: 500, display: "block", marginBottom: 4 }}>Warning</span>
                  <p style={{ fontSize: 13, color: "#78350f", margin: 0 }}>{jobStatusData.error_message}</p>
                </div>
              </div>
            )}
          </>
        )}

        {jobStatusData.status === "failed" && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: jobStatusData.error_message ? 6 : 0 }}>
              <FiAlertCircle size={16} color="#dc2626" />
              <span style={{ fontSize: 13, color: "#991b1b", fontWeight: 500 }}>Job failed</span>
            </div>
            {jobStatusData.error_message && (
              <p style={{ fontSize: 13, color: "#7f1d1d", margin: 0 }}>{jobStatusData.error_message}</p>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px" }}>
          {[
            { label: "Schedule ID", value: jobStatusData.schedule_id },
            { label: "Attempts",    value: jobStatusData.attempts },
            { label: "Started",     value: formatUtcToIst(jobStatusData.started_at) },
            { label: "Completed",   value: formatUtcToIst(jobStatusData.completed_at) },
          ].map(({ label, value }) => (
            <div key={label}>
              <p style={{ fontSize: 11, color: "#9ca3af", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
              <p style={{ fontSize: 13, color: "#111827", margin: 0, fontWeight: 500 }}>{value ?? "—"}</p>
            </div>
          ))}
        </div>

        {["running", "processing", "inQueue"].includes(jobStatusData.status) && (
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 18, marginBottom: 0 }}>Auto-refreshing every 3 seconds</p>
        )}
      </>
    )}

    <style>{`
      @keyframes pulse-bar {
        0%   { opacity: 1; }
        50%  { opacity: 0.6; }
        100% { opacity: 1; }
      }
    `}</style>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Main page
═══════════════════════════════════════════════════════════════════════ */
const AllResultsPageAdmin = () => {
  const [results, setResults]       = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, limit: ITEMS_PER_PAGE, pages: 1 });
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const [showModal, setShowModal]         = useState(false);
  const [modalSchedule, setModalSchedule] = useState(null);

  const [publishingId, setPublishingId]     = useState(null);
  const [publishingMode, setPublishingMode] = useState("publish");

  const [showJobStatusModal, setShowJobStatusModal] = useState(false);
  const [jobStatusJobId, setJobStatusJobId]         = useState(null);
  const [jobStatusType, setJobStatusType]           = useState("publish");
  const [jobStatusData, setJobStatusData]           = useState(null);
  const [jobStatusError, setJobStatusError]         = useState(null);
  const jobCompletedRef = useRef(false);

  const [openMenuRowKey, setOpenMenuRowKey] = useState(null);
  const navigate = useNavigate();

  /* ── data fetching ──────────────────────────────────────────────────── */
  const fetchResults = async (page = 1) => {
    try {
      setLoading(true);
      const response = await getAllStudentResult({ page, limit: ITEMS_PER_PAGE });
      if (response.success) {
        setResults(response.data || []);
        setPagination(response.pagination
          ? response.pagination
          : { page, total: 0, limit: ITEMS_PER_PAGE, pages: 1 });
      } else throw new Error(response.message || "Failed to fetch results");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResults(1); }, []);

  const handlePageChange = (page) => fetchResults(page);

  /* ── swal helper ────────────────────────────────────────────────────── */
  const swalConfirm = ({ title, html, confirmText, confirmColor = "#3b82f6" }) =>
    Swal.fire({
      icon: "warning", title, html,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: "Cancel",
      confirmButtonColor: confirmColor,
    });

  /* ── action handlers (logic unchanged) ─────────────────────────────── */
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
        fetchResults(pagination.page);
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
        fetchResults(pagination.page);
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
      confirmColor: "#ef4444",
    });
    if (!result.isConfirmed) return;
    setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
    setPublishingMode("unpublish");
    try {
      const resp = await adminUnpublishResult({ schedule_id: row.schedule_id, test_id: row.parent_test_id });
      if (resp.success) {
        await Swal.fire({ icon: "success", title: "Unpublished!", text: "Results have been unpublished and all result data deleted." });
        fetchResults(pagination.page);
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
      confirmColor: "#ef4444",
    });
    if (!result.isConfirmed) return;
    setPublishingId(`${row.schedule_id}_${row.parent_test_id}`);
    setPublishingMode("unpublish");
    try {
      const resp = await adminUnpublishResultAsync({ schedule_id: row.schedule_id });
      if (resp.success) {
        await Swal.fire({ icon: "success", title: "Unpublish job started", text: "Result unpublish job has been queued. You can track its progress using the status option." });
        fetchResults(pagination.page);
      } else {
        await Swal.fire({ icon: "error", title: "Unpublish job failed to start", text: resp.message || "Something went wrong." });
      }
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Unpublish job failed to start", text: err?.message || "Something went wrong." });
    } finally { setPublishingId(null); }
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
        const resp = jobStatusType === "publish"
          ? await adminGetAsyncResultJobStatus(jobStatusJobId)
          : await adminGetAsyncUnpublishJobStatus(jobStatusJobId);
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
    if (jobCompletedRef.current) fetchResults(pagination.page);
    setJobStatusData(null);
    jobCompletedRef.current = false;
  };

  const toggleRowMenu = (rowKey) => setOpenMenuRowKey((prev) => (prev === rowKey ? null : rowKey));
  const closeMenus    = ()       => setOpenMenuRowKey(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest?.("[data-row-action-menu]")) closeMenus();
    };
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  /* ── early returns ──────────────────────────────────────────────────── */
  if (loading) return (
    <RootLayout title="Results">
      <div className="flex items-center justify-center h-64"><Spinner /></div>
    </RootLayout>
  );

  if (error) return (
    <RootLayout title="Results">
      <div className="text-red-500 text-center mt-8 text-sm">{error}</div>
    </RootLayout>
  );

  /* ── render ─────────────────────────────────────────────────────────── */
  return (
    <RootLayout title="Results" description="View and manage all student results">

      {/* Publishing overlay */}
      {publishingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.35)" }}>
          <div className="bg-white rounded-2xl px-10 py-8 flex flex-col items-center shadow-2xl">
            <Spinner />
            <p className="mt-4 text-gray-700 font-medium text-base">
              {publishingMode === "unpublish" ? "Unpublishing results…" : "Publishing results…"}
            </p>
            <p className="mt-1 text-gray-400 text-sm">Please wait, do not close this page</p>
          </div>
        </div>
      )}

      {/* Schedule students modal */}
      <ModalComponent isOpen={showModal} onClose={() => setShowModal(false)}>
        <ScheduleStudents examData={modalSchedule} />
      </ModalComponent>

      {/* Job status modal */}
      <ModalComponent isOpen={showJobStatusModal} onClose={handleCloseJobStatusModal}>
        <JobStatusModalContent
          jobStatusType={jobStatusType}
          jobStatusData={jobStatusData}
          jobStatusError={jobStatusError}
        />
      </ModalComponent>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-800">Student Results</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage and publish exam results for all schedules</p>
      </div>

      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <FiEye size={36} className="mb-3 opacity-30" />
          <p className="text-sm">No results found.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Schedule</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Test</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Rule</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Start</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">End</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Result</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Published</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">Students</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {results.map((row) => {
                  const isActive = typeof row.is_active === "boolean" ? row.is_active : row.is_active === 1;
                  const rowKey = row.schedule_id != null
                    ? `${row.schedule_id}_${row.parent_test_id}`
                    : row.parent_test_id;
                  const jobId          = row.job_id;
                  const unpublishJobId = row.unpublish_job_id;
                  const resultPublished = !!row.result_published;
                  const disabled = !isActive || !!publishingId;

                  return (
                    <tr key={rowKey}
                      className={`transition-colors ${isActive ? "hover:bg-gray-50" : "opacity-60"}`}>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{row.schedule_id}</td>
                      <td className="px-4 py-3 text-gray-800 font-medium max-w-[180px] truncate" title={row.test_name}>
                        {row.test_name || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{row.result_rule || "—"}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatUtcDateTime(row.start_date)}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatUtcDateTime(row.end_date)}</td>

                      {/* Result badge */}
                      <td className="px-4 py-3">
                        {resultPublished ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-white inline-block opacity-80" />
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-400 text-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-white inline-block opacity-80" />
                            Pending
                          </span>
                        )}
                      </td>

                      {/* Active / Inactive */}
                      <td className="px-4 py-3">
                        {isActive ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">Active</span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-400 text-white">Inactive</span>
                        )}
                      </td>

                      {/* Student progress */}
                      <td className="px-4 py-3">
                        <StudentProgressPill
                          total={row.student_count}
                          published={row.published_student_count}
                        />
                      </td>

                      {/* Students button */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleShowStudents(row)}
                          title="View students"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors cursor-pointer"
                        >
                          <FiUsers size={15} />
                        </button>
                      </td>

                      {/* ── Redesigned action menu ── */}
                      <td className="px-4 py-3 text-center">
                        <RowActionMenu
                          isOpen={openMenuRowKey === rowKey}
                          onToggle={() => toggleRowMenu(rowKey)}
                          onClose={closeMenus}
                          disabled={disabled}
                          resultPublished={resultPublished}
                          jobId={jobId}
                          unpublishJobId={unpublishJobId}
                          onView={() => handleView(row.schedule_id, row.parent_test_id)}
                          onPublishLegacy={() => handlePublishLegacy(row)}
                          onPublishAsync={() => handlePublishAsync(row)}
                          onUnpublishLegacy={() => handleUnpublishLegacy(row)}
                          onUnpublishAsync={() => handleUnpublishAsync(row)}
                          onJobStatus={() => handleOpenJobStatusModal(jobId, "publish")}
                          onUnpublishJobStatus={() => handleOpenJobStatusModal(unpublishJobId, "unpublish")}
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
              currentPage={pagination.page}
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