
// import { useState } from "react";
// import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
// import { motion, AnimatePresence } from "framer-motion";
// import { UTCDateTimeFormat } from "../utils/UTCDateTimeFormat";
// import HtmlRenderer from "./HtmlRenderer";

// const fadeIn = {
//   hidden: { opacity: 0, y: 8 },
//   visible: (i = 0) => ({
//     opacity: 1,
//     y: 0,
//     transition: { delay: i * 0.05, duration: 0.28, ease: "easeOut" },
//   }),
// };

// const overlayVariants = {
//   hidden: { opacity: 0 },
//   visible: { opacity: 1, transition: { duration: 0.22 } },
//   exit: { opacity: 0, transition: { duration: 0.18 } },
// };

// const modalVariants = {
//   hidden: { opacity: 0, scale: 0.96, y: 16 },
//   visible: {
//     opacity: 1,
//     scale: 1,
//     y: 0,
//     transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
//   },
//   exit: {
//     opacity: 0,
//     scale: 0.97,
//     y: 8,
//     transition: { duration: 0.2, ease: "easeIn" },
//   },
// };

// const sectionBodyVariants = {
//   hidden: { opacity: 0, height: 0 },
//   visible: {
//     opacity: 1,
//     height: "auto",
//     transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
//   },
//   exit: {
//     opacity: 0,
//     height: 0,
//     transition: { duration: 0.22, ease: "easeIn" },
//   },
// };

// // ─── Subtle color tokens (no gradients, no harsh hues) ───────────────────────
// const colors = {
//   indigo: { bg: "#EEF2FF", border: "#818CF8", text: "#3730A3", pill: "#C7D2FE" },
//   green: { bg: "#F0FDF4", border: "#4ADE80", text: "#15803D", pill: "#BBF7D0" },
//   blue: { bg: "#EFF6FF", border: "#93C5FD", text: "#1D4ED8", pill: "#BFDBFE" },
//   slate: { bg: "#F8FAFC", border: "#CBD5E1", text: "#475569" },
//   purple: { bg: "#FAF5FF", border: "#C084FC", text: "#7E22CE", pill: "#E9D5FF" },
//   amber: { bg: "#FFFBEB", border: "#FCD34D", text: "#92400E", pill: "#FDE68A" },
// };

// // ─── Shared micro-components ──────────────────────────────────────────────────
// const Pill = ({ label, color = colors.slate }) => (
//   <span
//     style={{
//       display: "inline-flex",
//       alignItems: "center",
//       gap: 4,
//       padding: "2px 10px",
//       borderRadius: 999,
//       fontSize: 11,
//       fontWeight: 600,
//       letterSpacing: "0.03em",
//       background: color.pill || color.bg,
//       color: color.text,
//       border: `1px solid ${color.border}`,
//     }}
//   >
//     {label}
//   </span>
// );

// const MetaRow = ({ label, value, accent }) => (
//   <div
//     style={{
//       display: "flex",
//       flexDirection: "column",
//       gap: 2,
//       padding: "12px 16px",
//       background: "#FFFFFF",
//       borderRadius: 10,
//       border: "1px solid #E2E8F0",
//     }}
//   >
//     <span style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.06em", textTransform: "uppercase" }}>
//       {label}
//     </span>
//     <span style={{ fontSize: 14, fontWeight: 500, color: accent || "#1E293B" }}>{value}</span>
//   </div>
// );

// const SectionDivider = () => (
//   <div style={{ height: 1, background: "#F1F5F9", margin: "4px 0" }} />
// );

// // ─── Main component ───────────────────────────────────────────────────────────
// const AssessmentDetailsPopup = ({ open, onClose, data }) => {
//   const [openSectionKey, setOpenSectionKey] = useState(null);

//   if (!open || !data) return null;

//   // FIXED: Robust normalization function for option matching
//   const normalize = (s) =>
//     s?.toString()
//       ?.replace(/<[^>]*>/g, "")
//       ?.replace(/&nbsp;|&#160;/g, " ")
//       ?.replace(/[\s\n\r\t]+/g, " ")
//       ?.trim()
//       ?.toLowerCase() || "";

//   const toggleSection = (key) => {
//     setOpenSectionKey((prev) => (prev === key ? null : key));
//   };

//   const parseArray = (value) => {
//     try {
//       return Array.isArray(value) ? value : JSON.parse(value || "[]");
//     } catch {
//       return [];
//     }
//   };

//   // FIXED: Enhanced MCQ renderer with proper normalization & unescaping
//   const renderMCQ = (question) => {
//     const answerBlock = question.answers?.[0];
//     if (!answerBlock) return null;

//     const rawOptions = parseArray(answerBlock.answer_text || []);
//     const rawCorrect = parseArray(answerBlock.iscorrect || []);

//     const cleanText = (text) => {
//       if (!text || typeof text !== "string") return "";
//       return text
//         .replace(/\\n|\\r|\\t/g, " ")
//         .replace(/<[^>]*>/g, "")
//         .replace(/&nbsp;|&#160;/g, " ")
//         .replace(/\s+/g, " ")
//         .trim()
//         .toLowerCase();
//     };

//     const options = Array.isArray(rawOptions) ? rawOptions : [rawOptions].filter(Boolean);
//     const correctAnswers = Array.isArray(rawCorrect) ? rawCorrect : [rawCorrect].filter(Boolean);

//     const normalizedOptions = options.map((opt) => cleanText(String(opt)));
//     const normalizedCorrect = correctAnswers.map((correct) => cleanText(String(correct)));

//     console.log("DEBUG:", {
//       options,
//       correctAnswers,
//       normalizedOptions,
//       normalizedCorrect,
//       matches: normalizedOptions.map((opt) => normalizedCorrect.includes(opt)),
//     });

//     return (
//       <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
//         {options.map((opt, idx) => {
//           const normalizedOpt = normalizedOptions[idx];
//           const isCorrect = normalizedCorrect.some((correct) => correct === normalizedOpt);

//           return (
//             <motion.div
//               key={idx}
//               initial={{ opacity: 0, x: -6 }}
//               animate={{ opacity: 1, x: 0 }}
//               transition={{ delay: idx * 0.04, duration: 0.22 }}
//               style={{
//                 padding: "12px 16px",
//                 borderRadius: 10,
//                 border: `1.5px solid ${isCorrect ? "#4ADE80" : "#E2E8F0"}`,
//                 background: isCorrect ? "#F0FDF4" : "#FFFFFF",
//                 display: "flex",
//                 alignItems: "flex-start",
//                 justifyContent: "space-between",
//                 gap: 12,
//                 transition: "border-color 0.15s, background 0.15s",
//               }}
//             >
//               <div
//                 style={{
//                   display: "flex",
//                   alignItems: "flex-start",
//                   gap: 10,
//                   flex: 1,
//                   minWidth: 0,
//                 }}
//               >
//                 {/* Option index circle */}
//                 <div
//                   style={{
//                     width: 22,
//                     height: 22,
//                     borderRadius: "50%",
//                     flexShrink: 0,
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                     fontSize: 11,
//                     fontWeight: 600,
//                     background: isCorrect ? "#4ADE80" : "#F1F5F9",
//                     color: isCorrect ? "#14532D" : "#64748B",
//                     marginTop: 1,
//                   }}
//                 >
//                   {String.fromCharCode(65 + idx)}
//                 </div>
//                 <div style={{ fontSize: 13.5, color: "#1E293B", lineHeight: 1.55 }}>
//                   <HtmlRenderer html={String(opt)} />
//                 </div>
//               </div>
//               {isCorrect && (
//                 <span
//                   style={{
//                     flexShrink: 0,
//                     fontSize: 11,
//                     fontWeight: 700,
//                     padding: "3px 10px",
//                     borderRadius: 999,
//                     background: "#BBF7D0",
//                     color: "#15803D",
//                     border: "1px solid #4ADE80",
//                     letterSpacing: "0.04em",
//                   }}
//                 >
//                   Correct
//                 </span>
//               )}
//             </motion.div>
//           );
//         })}

//         {/* Explanation */}
//         {answerBlock.answer_explanation_text &&
//           answerBlock.answer_explanation_text.trim() !== "" &&
//           answerBlock.answer_explanation_text !== "<p><span>&nbsp;</span></p>" && (
//             <motion.div
//               initial={{ opacity: 0, y: 6 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ delay: 0.15, duration: 0.25 }}
//               style={{
//                 marginTop: 8,
//                 padding: "14px 18px",
//                 borderRadius: 10,
//                 background: "#EFF6FF",
//                 borderLeft: "3px solid #93C5FD",
//               }}
//             >
//               <div
//                 style={{
//                   fontSize: 11,
//                   fontWeight: 700,
//                   color: "#1D4ED8",
//                   letterSpacing: "0.06em",
//                   textTransform: "uppercase",
//                   marginBottom: 6,
//                 }}
//               >
//                 Explanation
//               </div>
//               <div style={{ fontSize: 13.5, color: "#1E40AF", lineHeight: 1.6 }}>
//                 <HtmlRenderer html={answerBlock.answer_explanation_text} />
//               </div>
//             </motion.div>
//           )}
//       </div>
//     );
//   };

//   // FIXED: Enhanced non-coding questions with better grouping
//   const renderNonCodingQuestions = (questions) => {
//     if (!Array.isArray(questions)) return null;

//     const groupedQuestions = {};
//     questions.forEach((q) => {
//       if (q.type === "grouped" && q.child_questions) {
//         groupedQuestions[q.question_id] = q;
//       }
//     });

//     return questions
//       .filter((q) => q.type !== "grouped" || groupedQuestions[q.question_id])
//       .map((q, qi) => (
//         <motion.div
//           key={q.question_id || q.id}
//           custom={qi}
//           variants={fadeIn}
//           initial="hidden"
//           animate="visible"
//           style={{
//             border: "1px solid #E2E8F0",
//             borderRadius: 12,
//             padding: "20px 22px",
//             background: "#FFFFFF",
//             marginBottom: 14,
//           }}
//         >
//           {/* Question header */}
//           <div
//             style={{
//               fontSize: 14,
//               fontWeight: 500,
//               color: "#0F172A",
//               lineHeight: 1.55,
//               paddingBottom: 12,
//               borderBottom: "1px solid #F1F5F9",
//               marginBottom: 4,
//             }}
//           >
//             <HtmlRenderer html={q.question_text} />
//             {q.type === "grouped" && (
//               <Pill
//                 label={`Grouped · ${q.child_questions?.length || 0} sub-questions`}
//                 color={colors.purple}
//               />
//             )}
//           </div>

//           {/* Grouped child questions */}
//           {q.type === "grouped" && q.child_questions?.length > 0 && (
//             <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
//               {q.child_questions.map((child, childIdx) => (
//                 <div
//                   key={child.question_id || childIdx}
//                   style={{
//                     borderLeft: "3px solid #C084FC",
//                     paddingLeft: 16,
//                     paddingTop: 8,
//                     paddingBottom: 8,
//                     background: "#FAF5FF",
//                     borderRadius: "0 10px 10px 0",
//                   }}
//                 >
//                   <div
//                     style={{
//                       fontSize: 12,
//                       fontWeight: 600,
//                       color: "#7E22CE",
//                       letterSpacing: "0.05em",
//                       textTransform: "uppercase",
//                       marginBottom: 6,
//                     }}
//                   >
//                     Sub-question {childIdx + 1}
//                   </div>
//                   <div style={{ fontSize: 13.5, color: "#1E293B", marginBottom: 4 }}>
//                     <HtmlRenderer html={child.question_text} />
//                   </div>
//                   {renderMCQ(child)}
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* Standalone questions */}
//           {q.type !== "grouped" && renderMCQ(q)}
//         </motion.div>
//       ));
//   };

//   const renderCodingQuestions = (questions) =>
//     Array.isArray(questions) &&
//     questions.map((q, qi) => {
//       const cd = q.coding_details;
//       if (!cd) return null;

//       const diffColor =
//         cd.difficulty?.toLowerCase() === "easy"
//           ? colors.green
//           : cd.difficulty?.toLowerCase() === "hard"
//           ? { bg: "#FFF1F2", border: "#FCA5A5", text: "#9F1239", pill: "#FECDD3" }
//           : colors.amber;

//       return (
//         <motion.div
//           key={q.id || q.question_id}
//           custom={qi}
//           variants={fadeIn}
//           initial="hidden"
//           animate="visible"
//           style={{
//             border: "1px solid #E2E8F0",
//             borderRadius: 12,
//             padding: "20px 22px",
//             background: "#FAFAFA",
//             marginBottom: 14,
//           }}
//         >
//           <div
//             style={{
//               fontSize: 15,
//               fontWeight: 600,
//               color: "#0F172A",
//               marginBottom: 12,
//             }}
//           >
//             {cd.question_title || "Coding Question"}
//           </div>

//           <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
//             <Pill label={`Difficulty: ${cd.difficulty || "Medium"}`} color={diffColor} />
//             <Pill label={`Marks: ${cd.marks || 0}`} color={colors.blue} />
//             <Pill label={`Language: ${cd.language || "JavaScript"}`} color={colors.indigo} />
//           </div>

//           <div
//             style={{
//               fontSize: 13.5,
//               color: "#334155",
//               lineHeight: 1.65,
//               padding: "12px 16px",
//               background: "#FFFFFF",
//               borderRadius: 8,
//               border: "1px solid #E2E8F0",
//               borderLeft: "3px solid #93C5FD",
//             }}
//           >
//             <HtmlRenderer html={cd.question || "No question description available"} />
//           </div>
//         </motion.div>
//       );
//     });

//   const renderPsychometricQuestions = (questions) =>
//     Array.isArray(questions) &&
//     questions.map((q, idx) => (
//       <motion.div
//         key={q.id || q.question_id || idx}
//         custom={idx}
//         variants={fadeIn}
//         initial="hidden"
//         animate="visible"
//         style={{
//           border: "1px solid #E2E8F0",
//           borderRadius: 12,
//           padding: "16px 20px",
//           background: "#FFFFFF",
//           marginBottom: 10,
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "flex-start",
//           gap: 12,
//         }}
//       >
//         <div style={{ fontSize: 13.5, color: "#1E293B", flex: 1, lineHeight: 1.55 }}>
//           <HtmlRenderer html={q.question_text} />
//         </div>
//         <div style={{ flexShrink: 0 }}>
//           <Pill
//             label={q.question_type === "1" ? "Reverse scoring" : "Direct scoring"}
//             color={q.question_type === "1" ? colors.amber : colors.green}
//           />
//         </div>
//       </motion.div>
//     ));

//   // ─── Render ─────────────────────────────────────────────────────────────────
//   return (
//     <AnimatePresence>
//       {open && (
//         <motion.div
//           key="overlay"
//           variants={overlayVariants}
//           initial="hidden"
//           animate="visible"
//           exit="exit"
//           onClick={(e) => {
//             if (e.target === e.currentTarget) onClose();
//           }}
//           style={{
//             position: "fixed",
//             inset: 0,
//             zIndex: 50,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             padding: 16,
//             background: "rgba(15, 23, 42, 0.45)",
//             backdropFilter: "blur(4px)",
//           }}
//         >
//           <motion.div
//             key="modal"
//             variants={modalVariants}
//             initial="hidden"
//             animate="visible"
//             exit="exit"
//             style={{
//               position: "relative",
//               width: "100%",
//               maxWidth: 860,
//               background: "#FFFFFF",
//               borderRadius: 18,
//               boxShadow:
//                 "0 4px 6px -1px rgba(0,0,0,0.07), 0 20px 60px -12px rgba(0,0,0,0.18)",
//               maxHeight: "92vh",
//               display: "flex",
//               flexDirection: "column",
//               overflow: "hidden",
//               border: "1px solid #E2E8F0",
//             }}
//           >
//             {/* ── Header ────────────────────────────────────────────────── */}
//             <div
//               style={{
//                 display: "flex",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//                 padding: "20px 28px",
//                 borderBottom: "1px solid #F1F5F9",
//                 background: "#FAFBFC",
//                 flexShrink: 0,
//               }}
//             >
//               <div>
//                 <div
//                   style={{
//                     fontSize: 11,
//                     fontWeight: 700,
//                     color: "#94A3B8",
//                     letterSpacing: "0.08em",
//                     textTransform: "uppercase",
//                     marginBottom: 4,
//                   }}
//                 >
//                   Assessment details
//                 </div>
//                 <div style={{ fontSize: 18, fontWeight: 600, color: "#0F172A" }}>
//                   {data.name}
//                 </div>
//               </div>
//               <button
//                 onClick={onClose}
//                 style={{
//                   width: 32,
//                   height: 32,
//                   borderRadius: 8,
//                   border: "1px solid #E2E8F0",
//                   background: "#FFFFFF",
//                   cursor: "pointer",
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "center",
//                   fontSize: 16,
//                   color: "#64748B",
//                   transition: "background 0.15s, color 0.15s",
//                 }}
//                 onMouseOver={(e) => {
//                   e.currentTarget.style.background = "#F8FAFC";
//                   e.currentTarget.style.color = "#1E293B";
//                 }}
//                 onMouseOut={(e) => {
//                   e.currentTarget.style.background = "#FFFFFF";
//                   e.currentTarget.style.color = "#64748B";
//                 }}
//                 aria-label="Close"
//               >
//                 ✕
//               </button>
//             </div>

//             {/* ── Scrollable body ────────────────────────────────────────── */}
//             <div
//               style={{
//                 overflowY: "auto",
//                 flex: 1,
//                 padding: "24px 28px",
//                 display: "flex",
//                 flexDirection: "column",
//                 gap: 24,
//               }}
//             >
//               {/* Basic info grid */}
//               <div
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
//                   gap: 10,
//                   padding: "20px",
//                   background: "#F8FAFC",
//                   borderRadius: 14,
//                   border: "1px solid #E2E8F0",
//                 }}
//               >
//                 <MetaRow label="Institute" value={data.institute_name} />
//                 <MetaRow label="Assessment type" value={data.assessmentType} />
//                 <MetaRow
//                   label="Status"
//                   value={data.isActive ? "Active" : "Inactive"}
//                   accent={data.isActive ? "#15803D" : "#B91C1C"}
//                 />
//                 <MetaRow label="Start date" value={UTCDateTimeFormat(data.start_date)} />
//                 <MetaRow label="End date" value={UTCDateTimeFormat(data.end_date)} />
//               </div>

//               {/* Sections */}
//               <div>
//                 <div
//                   style={{
//                     fontSize: 11,
//                     fontWeight: 700,
//                     color: "#94A3B8",
//                     letterSpacing: "0.08em",
//                     textTransform: "uppercase",
//                     marginBottom: 12,
//                   }}
//                 >
//                   Sections
//                 </div>

//                 <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
//                   {data.test_question_bank?.map((bank) =>
//                     bank.test_questions?.map((section, idx) => {
//                       const key = `${bank.id}-${idx}`;
//                       const isOpen = openSectionKey === key;

//                       const sectionColor =
//                         section.section_type === "coding"
//                           ? colors.blue
//                           : section.section_type === "psycometric"
//                           ? colors.purple
//                           : colors.indigo;

//                       return (
//                         <div
//                           key={key}
//                           style={{
//                             border: `1px solid ${isOpen ? sectionColor.border : "#E2E8F0"}`,
//                             borderRadius: 12,
//                             overflow: "hidden",
//                             background: "#FFFFFF",
//                             transition: "border-color 0.2s",
//                           }}
//                         >
//                           {/* Section header */}
//                           <button
//                             onClick={() => toggleSection(key)}
//                             style={{
//                               width: "100%",
//                               display: "flex",
//                               justifyContent: "space-between",
//                               alignItems: "center",
//                               padding: "14px 18px",
//                               background: isOpen ? sectionColor.bg : "#FAFAFA",
//                               cursor: "pointer",
//                               border: "none",
//                               textAlign: "left",
//                               transition: "background 0.2s",
//                             }}
//                           >
//                             <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
//                               <span style={{ fontSize: 14, fontWeight: 600, color: "#0F172A" }}>
//                                 {section.section_name}
//                               </span>
//                               <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
//                                 <Pill
//                                   label={(section.section_type || "Unknown").toUpperCase()}
//                                   color={sectionColor}
//                                 />
//                                 <span style={{ fontSize: 12, color: "#94A3B8" }}>
//                                   {section.duration || 0} min
//                                 </span>
//                               </div>
//                             </div>

//                             <motion.div
//                               animate={{ rotate: isOpen ? 180 : 0 }}
//                               transition={{ duration: 0.22 }}
//                               style={{
//                                 width: 28,
//                                 height: 28,
//                                 borderRadius: 7,
//                                 border: "1px solid #E2E8F0",
//                                 background: "#FFFFFF",
//                                 display: "flex",
//                                 alignItems: "center",
//                                 justifyContent: "center",
//                                 color: sectionColor.text,
//                                 flexShrink: 0,
//                               }}
//                             >
//                               {isOpen ? (
//                                 <IoEyeOffOutline size={15} />
//                               ) : (
//                                 <IoEyeOutline size={15} />
//                               )}
//                             </motion.div>
//                           </button>

//                           {/* Section content with AnimatePresence */}
//                           <AnimatePresence initial={false}>
//                             {isOpen && (
//                               <motion.div
//                                 key="content"
//                                 variants={sectionBodyVariants}
//                                 initial="hidden"
//                                 animate="visible"
//                                 exit="exit"
//                                 style={{ overflow: "hidden" }}
//                               >
//                                 <div
//                                   style={{
//                                     padding: "16px 18px 18px",
//                                     borderTop: `1px solid ${sectionColor.border}`,
//                                   }}
//                                 >
//                                   {section.section_type === "non-coding" &&
//                                     renderNonCodingQuestions(section.questions)}

//                                   {section.section_type === "coding" &&
//                                     renderCodingQuestions(section.questions)}

//                                   {section.section_type === "psycometric" &&
//                                     renderPsychometricQuestions(section.questions)}
//                                 </div>
//                               </motion.div>
//                             )}
//                           </AnimatePresence>
//                         </div>
//                       );
//                     })
//                   )}
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };

// export default AssessmentDetailsPopup;

import { useState, useRef, useEffect } from "react";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";
import { UTCDateTimeFormat } from "../utils/UTCDateTimeFormat";
import HtmlRenderer from "./HtmlRenderer";

const fadeIn = {
  hidden: { opacity: 0, y: 8 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.28, ease: "easeOut" },
  }),
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

const sectionBodyVariants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: "auto",
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.22, ease: "easeIn" },
  },
};

// ─── Subtle color tokens (no gradients, no harsh hues) ───────────────────────
const colors = {
  indigo: { bg: "#EEF2FF", border: "#818CF8", text: "#3730A3", pill: "#C7D2FE" },
  green: { bg: "#F0FDF4", border: "#4ADE80", text: "#15803D", pill: "#BBF7D0" },
  blue: { bg: "#EFF6FF", border: "#93C5FD", text: "#1D4ED8", pill: "#BFDBFE" },
  slate: { bg: "#F8FAFC", border: "#CBD5E1", text: "#475569" },
  purple: { bg: "#FAF5FF", border: "#C084FC", text: "#7E22CE", pill: "#E9D5FF" },
  amber: { bg: "#FFFBEB", border: "#FCD34D", text: "#92400E", pill: "#FDE68A" },
};

// ─── Shared micro-components ──────────────────────────────────────────────────
const Pill = ({ label, color = colors.slate }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: "2px 10px",
      borderRadius: 999,
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: "0.03em",
      background: color.pill || color.bg,
      color: color.text,
      border: `1px solid ${color.border}`,
    }}
  >
    {label}
  </span>
);

const MetaRow = ({ label, value, accent }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: 2,
      padding: "12px 16px",
      background: "#FFFFFF",
      borderRadius: 10,
      border: "1px solid #E2E8F0",
    }}
  >
    <span style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", letterSpacing: "0.06em", textTransform: "uppercase" }}>
      {label}
    </span>
    <span style={{ fontSize: 14, fontWeight: 500, color: accent || "#1E293B" }}>{value}</span>
  </div>
);

// ─── Serial number badge ──────────────────────────────────────────────────────
const SerialBadge = ({ number }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 26,
      height: 26,
      borderRadius: 7,
      background: "#EEF2FF",
      border: "1px solid #818CF8",
      color: "#3730A3",
      fontSize: 12,
      fontWeight: 700,
      flexShrink: 0,
      letterSpacing: "0.01em",
      marginRight: 10,
      marginTop: 1,
      padding: "0 6px",
    }}
  >
    {number}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
const AssessmentDetailsPopup = ({ open, onClose, data }) => {
  const [openSectionKey, setOpenSectionKey] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollBodyRef = useRef(null);

  // Track scroll position to show/hide scroll-to-top button
  useEffect(() => {
    const el = scrollBodyRef.current;
    if (!el) return;

    const handleScroll = () => {
      setShowScrollTop(el.scrollTop > 120);
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [open]); // re-bind when modal opens

  const scrollToTop = () => {
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!open || !data) return null;

  // FIXED: Robust normalization function for option matching
  const normalize = (s) =>
    s?.toString()
      ?.replace(/<[^>]*>/g, "")
      ?.replace(/&nbsp;|&#160;/g, " ")
      ?.replace(/[\s\n\r\t]+/g, " ")
      ?.trim()
      ?.toLowerCase() || "";

  const toggleSection = (key) => {
    setOpenSectionKey((prev) => (prev === key ? null : key));
  };

  const parseArray = (value) => {
    try {
      return Array.isArray(value) ? value : JSON.parse(value || "[]");
    } catch {
      return [];
    }
  };

  // FIXED: Enhanced MCQ renderer with proper normalization & unescaping
  const renderMCQ = (question) => {
    const answerBlock = question.answers?.[0];
    if (!answerBlock) return null;

    const rawOptions = parseArray(answerBlock.answer_text || []);
    const rawCorrect = parseArray(answerBlock.iscorrect || []);

    const cleanText = (text) => {
      if (!text || typeof text !== "string") return "";
      return text
        .replace(/\\n|\\r|\\t/g, " ")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;|&#160;/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    };

    const options = Array.isArray(rawOptions) ? rawOptions : [rawOptions].filter(Boolean);
    const correctAnswers = Array.isArray(rawCorrect) ? rawCorrect : [rawCorrect].filter(Boolean);

    const normalizedOptions = options.map((opt) => cleanText(String(opt)));
    const normalizedCorrect = correctAnswers.map((correct) => cleanText(String(correct)));

    console.log("DEBUG:", {
      options,
      correctAnswers,
      normalizedOptions,
      normalizedCorrect,
      matches: normalizedOptions.map((opt) => normalizedCorrect.includes(opt)),
    });

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
        {options.map((opt, idx) => {
          const normalizedOpt = normalizedOptions[idx];
          const isCorrect = normalizedCorrect.some((correct) => correct === normalizedOpt);

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.22 }}
              style={{
                padding: "12px 16px",
                borderRadius: 10,
                border: `1.5px solid ${isCorrect ? "#4ADE80" : "#E2E8F0"}`,
                background: isCorrect ? "#F0FDF4" : "#FFFFFF",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 12,
                transition: "border-color 0.15s, background 0.15s",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {/* Option index circle */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    background: isCorrect ? "#4ADE80" : "#F1F5F9",
                    color: isCorrect ? "#14532D" : "#64748B",
                    marginTop: 1,
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </div>
                <div style={{ fontSize: 13.5, color: "#1E293B", lineHeight: 1.55 }}>
                  <HtmlRenderer html={String(opt)} />
                </div>
              </div>
              {isCorrect && (
                <span
                  style={{
                    flexShrink: 0,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: "#BBF7D0",
                    color: "#15803D",
                    border: "1px solid #4ADE80",
                    letterSpacing: "0.04em",
                  }}
                >
                  Correct
                </span>
              )}
            </motion.div>
          );
        })}

        {/* Explanation */}
        {answerBlock.answer_explanation_text &&
          answerBlock.answer_explanation_text.trim() !== "" &&
          answerBlock.answer_explanation_text !== "<p><span>&nbsp;</span></p>" && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.25 }}
              style={{
                marginTop: 8,
                padding: "14px 18px",
                borderRadius: 10,
                background: "#EFF6FF",
                borderLeft: "3px solid #93C5FD",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#1D4ED8",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                Explanation
              </div>
              <div style={{ fontSize: 13.5, color: "#1E40AF", lineHeight: 1.6 }}>
                <HtmlRenderer html={answerBlock.answer_explanation_text} />
              </div>
            </motion.div>
          )}
      </div>
    );
  };

  // FIXED: Enhanced non-coding questions with better grouping + serial numbers
  const renderNonCodingQuestions = (questions) => {
    if (!Array.isArray(questions)) return null;

    const groupedQuestions = {};
    questions.forEach((q) => {
      if (q.type === "grouped" && q.child_questions) {
        groupedQuestions[q.question_id] = q;
      }
    });

    return questions
      .filter((q) => q.type !== "grouped" || groupedQuestions[q.question_id])
      .map((q, qi) => (
        <motion.div
          key={q.question_id || q.id}
          custom={qi}
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          style={{
            border: "1px solid #E2E8F0",
            borderRadius: 12,
            padding: "20px 22px",
            background: "#FFFFFF",
            marginBottom: 14,
          }}
        >
          {/* Question header with serial number */}
          <div
            style={{
              fontSize: 14,
              fontWeight: 500,
              color: "#0F172A",
              lineHeight: 1.55,
              paddingBottom: 12,
              borderBottom: "1px solid #F1F5F9",
              marginBottom: 4,
              display: "flex",
              alignItems: "flex-start",
            }}
          >
            <SerialBadge number={qi + 1} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <HtmlRenderer html={q.question_text} />
              {q.type === "grouped" && (
                <Pill
                  label={`Grouped · ${q.child_questions?.length || 0} sub-questions`}
                  color={colors.purple}
                />
              )}
            </div>
          </div>

          {/* Grouped child questions */}
          {q.type === "grouped" && q.child_questions?.length > 0 && (
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
              {q.child_questions.map((child, childIdx) => (
                <div
                  key={child.question_id || childIdx}
                  style={{
                    borderLeft: "3px solid #C084FC",
                    paddingLeft: 16,
                    paddingTop: 8,
                    paddingBottom: 8,
                    background: "#FAF5FF",
                    borderRadius: "0 10px 10px 0",
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#7E22CE",
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      marginBottom: 6,
                    }}
                  >
                    Sub-question {childIdx + 1}
                  </div>
                  <div style={{ fontSize: 13.5, color: "#1E293B", marginBottom: 4 }}>
                    <HtmlRenderer html={child.question_text} />
                  </div>
                  {renderMCQ(child)}
                </div>
              ))}
            </div>
          )}

          {/* Standalone questions */}
          {q.type !== "grouped" && renderMCQ(q)}
        </motion.div>
      ));
  };

  const renderCodingQuestions = (questions) =>
    Array.isArray(questions) &&
    questions.map((q, qi) => {
      const cd = q.coding_details;
      if (!cd) return null;

      const diffColor =
        cd.difficulty?.toLowerCase() === "easy"
          ? colors.green
          : cd.difficulty?.toLowerCase() === "hard"
          ? { bg: "#FFF1F2", border: "#FCA5A5", text: "#9F1239", pill: "#FECDD3" }
          : colors.amber;

      return (
        <motion.div
          key={q.id || q.question_id}
          custom={qi}
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          style={{
            border: "1px solid #E2E8F0",
            borderRadius: 12,
            padding: "20px 22px",
            background: "#FAFAFA",
            marginBottom: 14,
          }}
        >
          {/* Title row with serial number */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              marginBottom: 12,
            }}
          >
            <SerialBadge number={qi + 1} />
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#0F172A",
                flex: 1,
                minWidth: 0,
              }}
            >
              {cd.question_title || "Coding Question"}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            <Pill label={`Difficulty: ${cd.difficulty || "Medium"}`} color={diffColor} />
            <Pill label={`Marks: ${cd.marks || 0}`} color={colors.blue} />
            <Pill label={`Language: ${cd.language || "JavaScript"}`} color={colors.indigo} />
          </div>

          <div
            style={{
              fontSize: 13.5,
              color: "#334155",
              lineHeight: 1.65,
              padding: "12px 16px",
              background: "#FFFFFF",
              borderRadius: 8,
              border: "1px solid #E2E8F0",
              borderLeft: "3px solid #93C5FD",
            }}
          >
            <HtmlRenderer html={cd.question || "No question description available"} />
          </div>
        </motion.div>
      );
    });

  const renderPsychometricQuestions = (questions) =>
    Array.isArray(questions) &&
    questions.map((q, idx) => (
      <motion.div
        key={q.id || q.question_id || idx}
        custom={idx}
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        style={{
          border: "1px solid #E2E8F0",
          borderRadius: 12,
          padding: "16px 20px",
          background: "#FFFFFF",
          marginBottom: 10,
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        {/* Serial badge */}
        <SerialBadge number={idx + 1} />

        <div style={{ fontSize: 13.5, color: "#1E293B", flex: 1, lineHeight: 1.55 }}>
          <HtmlRenderer html={q.question_text} />
        </div>
        <div style={{ flexShrink: 0 }}>
          <Pill
            label={q.question_type === "1" ? "Reverse scoring" : "Direct scoring"}
            color={q.question_type === "1" ? colors.amber : colors.green}
          />
        </div>
      </motion.div>
    ));

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            background: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(4px)",
          }}
        >
          <motion.div
            key="modal"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 860,
              background: "#FFFFFF",
              borderRadius: 18,
              boxShadow:
                "0 4px 6px -1px rgba(0,0,0,0.07), 0 20px 60px -12px rgba(0,0,0,0.18)",
              maxHeight: "92vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              border: "1px solid #E2E8F0",
            }}
          >
            {/* ── Header ────────────────────────────────────────────────── */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "20px 28px",
                borderBottom: "1px solid #F1F5F9",
                background: "#FAFBFC",
                flexShrink: 0,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#94A3B8",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Assessment details
                </div>
                <div style={{ fontSize: 18, fontWeight: 600, color: "#0F172A" }}>
                  {data.name}
                </div>
              </div>
              <button
                onClick={onClose}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                  background: "#FFFFFF",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                  color: "#64748B",
                  transition: "background 0.15s, color 0.15s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "#F8FAFC";
                  e.currentTarget.style.color = "#1E293B";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "#FFFFFF";
                  e.currentTarget.style.color = "#64748B";
                }}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* ── Scrollable body ────────────────────────────────────────── */}
            <div
              ref={scrollBodyRef}
              style={{
                overflowY: "auto",
                flex: 1,
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              {/* Basic info grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 10,
                  padding: "20px",
                  background: "#F8FAFC",
                  borderRadius: 14,
                  border: "1px solid #E2E8F0",
                }}
              >
                <MetaRow label="Institute" value={data.institute_name} />
                <MetaRow label="Assessment type" value={data.assessmentType} />
                <MetaRow
                  label="Status"
                  value={data.isActive ? "Active" : "Inactive"}
                  accent={data.isActive ? "#15803D" : "#B91C1C"}
                />
                <MetaRow label="Start date" value={UTCDateTimeFormat(data.start_date)} />
                <MetaRow label="End date" value={UTCDateTimeFormat(data.end_date)} />
              </div>

              {/* Sections */}
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#94A3B8",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: 12,
                  }}
                >
                  Sections
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {data.test_question_bank?.map((bank) =>
                    bank.test_questions?.map((section, idx) => {
                      const key = `${bank.id}-${idx}`;
                      const isOpen = openSectionKey === key;

                      const sectionColor =
                        section.section_type === "coding"
                          ? colors.blue
                          : section.section_type === "psycometric"
                          ? colors.purple
                          : colors.indigo;

                      return (
                        <div
                          key={key}
                          style={{
                            border: `1px solid ${isOpen ? sectionColor.border : "#E2E8F0"}`,
                            borderRadius: 12,
                            overflow: "hidden",
                            background: "#FFFFFF",
                            transition: "border-color 0.2s",
                          }}
                        >
                          {/* Section header */}
                          <button
                            onClick={() => toggleSection(key)}
                            style={{
                              width: "100%",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "14px 18px",
                              background: isOpen ? sectionColor.bg : "#FAFAFA",
                              cursor: "pointer",
                              border: "none",
                              textAlign: "left",
                              transition: "background 0.2s",
                            }}
                          >
                            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                              <span style={{ fontSize: 14, fontWeight: 600, color: "#0F172A" }}>
                                {section.section_name}
                              </span>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <Pill
                                  label={(section.section_type || "Unknown").toUpperCase()}
                                  color={sectionColor}
                                />
                                <span style={{ fontSize: 12, color: "#94A3B8" }}>
                                  {section.duration || 0} min
                                </span>
                              </div>
                            </div>

                            <motion.div
                              animate={{ rotate: isOpen ? 180 : 0 }}
                              transition={{ duration: 0.22 }}
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 7,
                                border: "1px solid #E2E8F0",
                                background: "#FFFFFF",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: sectionColor.text,
                                flexShrink: 0,
                              }}
                            >
                              {isOpen ? (
                                <IoEyeOffOutline size={15} />
                              ) : (
                                <IoEyeOutline size={15} />
                              )}
                            </motion.div>
                          </button>

                          {/* Section content with AnimatePresence */}
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                key="content"
                                variants={sectionBodyVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                style={{ overflow: "hidden" }}
                              >
                                <div
                                  style={{
                                    padding: "16px 18px 18px",
                                    borderTop: `1px solid ${sectionColor.border}`,
                                  }}
                                >
                                  {section.section_type === "non-coding" &&
                                    renderNonCodingQuestions(section.questions)}

                                  {section.section_type === "coding" &&
                                    renderCodingQuestions(section.questions)}

                                  {section.section_type === "psycometric" &&
                                    renderPsychometricQuestions(section.questions)}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* ── Scroll-to-top floating button ─────────────────────────── */}
            <AnimatePresence>
              {showScrollTop && (
                <motion.button
                  key="scroll-top"
                  initial={{ opacity: 0, scale: 0.8, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  onClick={scrollToTop}
                  title="Scroll to top"
                  aria-label="Scroll to top"
                  style={{
                    position: "absolute",
                    bottom: 20,
                    right: 20,
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    border: "1px solid #818CF8",
                    background: "#EEF2FF",
                    color: "#3730A3",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: 700,
                    boxShadow: "0 2px 8px rgba(99,102,241,0.18)",
                    zIndex: 10,
                    lineHeight: 1,
                    transition: "background 0.15s, box-shadow 0.15s",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = "#C7D2FE";
                    e.currentTarget.style.boxShadow = "0 4px 14px rgba(99,102,241,0.28)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = "#EEF2FF";
                    e.currentTarget.style.boxShadow = "0 2px 8px rgba(99,102,241,0.18)";
                  }}
                >
                  ↑
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AssessmentDetailsPopup;