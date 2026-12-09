// import { useEffect, useMemo, useState } from "react";
// import { fetchCodingQuestions } from "../api/question/questionApi";
// import HtmlRenderer from "../components/HtmlRenderer";
// import {
//   FiSearch,
//   FiX,
//   FiCode,
//   FiTag,
//   FiFilter,
//   FiCheckCircle,
//   FiCircle,
//   FiZap,
//   FiChevronDown,
//   FiChevronUp,
// } from "react-icons/fi";
// import { HiOutlineCode } from "react-icons/hi";
// import { MdOutlineLanguage } from "react-icons/md";

// const LANGUAGE_OPTIONS = ["C", "C++", "Java", "Python", "JavaScript"];

// const getQuestionDifficulty = (q) =>
//   q?.difficultyDetails?.name ||
//   q?.difficulty_level ||
//   q?.level ||
//   q?.question_difficulty ||
//   "";

// // ── Paste fix: fires for both Ctrl+V and right-click → Paste ─────────────────
// const makePasteHandler = (setter) => (e) => {
//   setTimeout(() => {
//     setter(e.target.value);
//   }, 0);
// };

// const styles = `
//   .ccp-root * { box-sizing: border-box; }

//   .ccp-root {
//     --navy: #0f1e3c;
//     --navy-mid: #1a3060;
//     --navy-light: #1e3a73;
//     --blue: #2563eb;
//     --blue-light: #3b82f6;
//     --blue-pale: #eff6ff;
//     --orange: #f97316;
//     --orange-dark: #ea580c;
//     --slate: #64748b;
//     --slate-light: #f1f5f9;
//     --white: #ffffff;
//     --border: #e2e8f0;
//     --shadow-sm: 0 1px 3px rgba(15,30,60,0.08), 0 1px 2px rgba(15,30,60,0.04);
//     --shadow-md: 0 4px 16px rgba(15,30,60,0.12), 0 2px 4px rgba(15,30,60,0.06);
//   }

//   .ccp-overlay {
//     position: fixed;
//     inset: 0;
//     z-index: 50;
//     background: rgba(10,18,40,0.72);
//     backdrop-filter: blur(4px);
//     display: flex;
//   }

//   .ccp-container {
//     width: 100%;
//     min-height: 100vh;
//     background: #f8fafd;
//     display: flex;
//     flex-direction: column;
//   }

//   /* ── HEADER ── */
//   .ccp-header {
//     background: linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 60%, var(--navy-light) 100%);
//     padding: 0 32px;
//     height: 56px;
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     box-shadow: 0 2px 12px rgba(15,30,60,0.22);
//     flex-shrink: 0;
//   }

//   .ccp-header-left {
//     display: flex;
//     align-items: center;
//     gap: 10px;
//   }

//   .ccp-header-icon {
//     width: 32px;
//     height: 32px;
//     background: var(--orange);
//     border-radius: 8px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     flex-shrink: 0;
//   }

//   .ccp-title {
//     color: var(--white);
//     font-size: 16px;
//     font-weight: 700;
//     margin: 0;
//   }

//   .ccp-subtitle {
//     color: rgba(255,255,255,0.5);
//     font-size: 11px;
//     margin: 0;
//   }

//   .ccp-close-btn,
//   .ccp-reset-btn,
//   .ccp-select-btn,
//   .ccp-lang-chip,
//   .ccp-difficulty-select,
//   .ccp-accordion-btn,
//   .ccp-filter-toggle-btn {
//     font: inherit;
//   }

//   .ccp-close-btn {
//     display: flex;
//     align-items: center;
//     gap: 6px;
//     background: var(--orange);
//     color: var(--white);
//     border: none;
//     border-radius: 8px;
//     padding: 7px 16px;
//     font-size: 13px;
//     font-weight: 600;
//     cursor: pointer;
//     flex-shrink: 0;
//   }

//   .ccp-close-btn:hover { background: var(--orange-dark); }

//   /* ── BODY ── */
//   .ccp-body {
//     display: flex;
//     flex: 1;
//     gap: 16px;
//     padding: 14px 20px 18px;
//     min-height: 0;
//     overflow: hidden;
//   }

//   /* ── PANELS ── */
//   .ccp-panel {
//     flex: 1;
//     display: flex;
//     flex-direction: column;
//     background: var(--white);
//     border-radius: 14px;
//     border: 1px solid var(--border);
//     box-shadow: var(--shadow-sm);
//     overflow: hidden;
//     min-height: 0;
//   }

//   .ccp-panel-header {
//     padding: 10px 16px 10px;
//     border-bottom: 1px solid var(--border);
//     flex-shrink: 0;
//   }

//   .ccp-panel-title-row {
//     display: flex;
//     align-items: center;
//     gap: 7px;
//     margin-bottom: 0;
//   }

//   .ccp-panel-title {
//     font-size: 13px;
//     font-weight: 700;
//     color: var(--navy);
//     margin: 0;
//     flex: 1;
//   }

//   .ccp-count-badge {
//     background: var(--blue-pale);
//     color: var(--blue);
//     font-size: 10px;
//     font-weight: 700;
//     border-radius: 20px;
//     padding: 2px 8px;
//   }

//   .ccp-count-badge.selected {
//     background: #fef3c7;
//     color: #b45309;
//   }

//   /* ── COLLAPSIBLE FILTER TOGGLE ── */
//   .ccp-filter-toggle-btn {
//     display: flex;
//     align-items: center;
//     gap: 5px;
//     padding: 4px 10px;
//     border: 1.5px solid var(--border);
//     border-radius: 7px;
//     background: var(--slate-light);
//     color: var(--slate);
//     font-size: 11px;
//     font-weight: 600;
//     cursor: pointer;
//     flex-shrink: 0;
//     transition: border-color 0.15s, color 0.15s, background 0.15s;
//   }

//   .ccp-filter-toggle-btn:hover,
//   .ccp-filter-toggle-btn.active {
//     border-color: var(--blue-light);
//     color: var(--blue);
//     background: var(--blue-pale);
//   }

//   .ccp-active-filter-dot {
//     width: 6px;
//     height: 6px;
//     border-radius: 50%;
//     background: var(--orange);
//     flex-shrink: 0;
//   }

//   /* ── FILTER DRAWER (collapsible) ── */
//   .ccp-filter-drawer {
//     overflow: hidden;
//     transition: max-height 0.22s ease, opacity 0.18s ease;
//     max-height: 0;
//     opacity: 0;
//   }

//   .ccp-filter-drawer.open {
//     max-height: 280px;
//     opacity: 1;
//   }

//   .ccp-filters {
//     display: flex;
//     flex-direction: column;
//     gap: 7px;
//     padding: 10px 16px 12px;
//     border-bottom: 1px solid var(--border);
//     background: #fbfcfe;
//   }

//   .ccp-search-row {
//     display: flex;
//     align-items: center;
//     gap: 6px;
//   }

//   .ccp-search-wrap {
//     position: relative;
//     flex: 1;
//   }

//   .ccp-search-icon {
//     position: absolute;
//     left: 9px;
//     top: 50%;
//     transform: translateY(-50%);
//     color: var(--slate);
//     font-size: 12px;
//     pointer-events: none;
//   }

//   .ccp-search-input,
//   .ccp-difficulty-select {
//     width: 100%;
//     padding: 6px 8px 6px 28px;
//     border: 1.5px solid var(--border);
//     border-radius: 7px;
//     font-size: 12px;
//     color: var(--navy);
//     background: var(--white);
//     outline: none;
//   }

//   .ccp-difficulty-select { cursor: pointer; padding-left: 28px; }

//   .ccp-search-input:focus,
//   .ccp-difficulty-select:focus {
//     border-color: var(--blue-light);
//     box-shadow: 0 0 0 2px rgba(59,130,246,0.1);
//   }

//   .ccp-reset-btn {
//     padding: 5px 10px;
//     border: 1.5px solid var(--border);
//     border-radius: 7px;
//     background: var(--white);
//     color: var(--slate);
//     font-size: 11px;
//     font-weight: 500;
//     cursor: pointer;
//     white-space: nowrap;
//     flex-shrink: 0;
//   }

//   .ccp-reset-btn:hover {
//     border-color: var(--blue-light);
//     color: var(--blue);
//     background: var(--blue-pale);
//   }

//   .ccp-lang-filter {
//     display: flex;
//     flex-wrap: wrap;
//     align-items: center;
//     gap: 5px;
//   }

//   .ccp-filter-label {
//     display: flex;
//     align-items: center;
//     gap: 4px;
//     font-size: 10px;
//     font-weight: 600;
//     color: var(--slate);
//     text-transform: uppercase;
//     letter-spacing: 0.4px;
//   }

//   .ccp-lang-chip {
//     display: flex;
//     align-items: center;
//     gap: 4px;
//     padding: 3px 9px;
//     border-radius: 20px;
//     border: 1.5px solid var(--border);
//     background: var(--white);
//     cursor: pointer;
//     font-size: 11px;
//     font-weight: 500;
//     color: var(--slate);
//     transition: background 0.12s, border-color 0.12s, color 0.12s;
//   }

//   .ccp-lang-chip input[type="checkbox"] { display: none; }

//   .ccp-lang-chip.active {
//     background: var(--navy);
//     border-color: var(--navy);
//     color: var(--white);
//   }

//   /* ── ACTIVE FILTER SUMMARY PILLS (shown when drawer is collapsed) ── */
//   .ccp-active-filters-bar {
//     display: flex;
//     flex-wrap: wrap;
//     gap: 4px;
//     padding: 6px 16px 8px;
//     border-bottom: 1px solid var(--border);
//     background: #fbfcfe;
//   }

//   .ccp-active-pill {
//     display: inline-flex;
//     align-items: center;
//     gap: 4px;
//     padding: 2px 8px;
//     border-radius: 20px;
//     font-size: 10px;
//     font-weight: 600;
//     background: var(--blue-pale);
//     color: var(--blue);
//     border: 1px solid #bfdbfe;
//     cursor: pointer;
//   }

//   .ccp-active-pill:hover { background: #dbeafe; }

//   /* ── SCROLL AREA ── */
//   .ccp-panel-scroll {
//     flex: 1;
//     overflow-y: auto;
//     padding: 12px 14px;
//     min-height: 0;
//   }

//   /* ── EMPTY / LOADING ── */
//   .ccp-empty {
//     display: flex;
//     flex-direction: column;
//     align-items: center;
//     justify-content: center;
//     gap: 8px;
//     padding: 40px 20px;
//     color: #94a3b8;
//     text-align: center;
//   }

//   .ccp-empty-icon {
//     width: 44px;
//     height: 44px;
//     border-radius: 12px;
//     background: var(--slate-light);
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     font-size: 20px;
//     color: #cbd5e1;
//   }

//   .ccp-empty p { margin: 0; font-size: 12px; font-weight: 500; }

//   .ccp-loading {
//     display: flex;
//     align-items: center;
//     gap: 8px;
//     padding: 28px 16px;
//     color: var(--slate);
//     font-size: 12px;
//   }

//   .ccp-spinner {
//     width: 16px;
//     height: 16px;
//     border: 2px solid var(--border);
//     border-top-color: var(--blue);
//     border-radius: 50%;
//     animation: ccp-spin 0.7s linear infinite;
//     flex-shrink: 0;
//   }

//   @keyframes ccp-spin { to { transform: rotate(360deg); } }

//   /* ── CARDS ── */
//   .ccp-card {
//     border: 1.5px solid var(--border);
//     border-radius: 10px;
//     padding: 11px 12px;
//     margin-bottom: 8px;
//     background: var(--white);
//     box-shadow: var(--shadow-sm);
//     transition: box-shadow 0.18s, border-color 0.18s, transform 0.12s;
//   }

//   .ccp-card:last-child { margin-bottom: 0; }

//   .ccp-card:hover {
//     box-shadow: var(--shadow-md);
//     border-color: #c7d7f5;
//     transform: translateY(-1px);
//   }

//   .ccp-card.selected-card {
//     border-color: #86efac;
//     background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
//   }

//   /* ── QUESTION TITLE ── */
//   .ccp-question-title {
//     font-size: 11px;
//     font-weight: 700;
//     color: var(--navy-mid);
//     margin-bottom: 5px;
//     padding-bottom: 5px;
//     border-bottom: 1px solid var(--border);
//     white-space: nowrap;
//     overflow: hidden;
//     text-overflow: ellipsis;
//   }

//   .ccp-question-title.selected-title {
//     color: #15803d;
//     border-bottom-color: #bbf7d0;
//   }

//   .ccp-question-top {
//     display: flex;
//     align-items: flex-start;
//     gap: 6px;
//   }

//   .ccp-card-question {
//     flex: 1;
//     font-size: 12px;
//     color: var(--navy);
//     line-height: 1.5;
//     margin-bottom: 8px;
//   }

//   .ccp-card-question.collapsed {
//     display: -webkit-box;
//     -webkit-line-clamp: 2;
//     -webkit-box-orient: vertical;
//     overflow: hidden;
//   }

//   .ccp-card-question.collapsed * { display: inline; }

//   .ccp-accordion-btn {
//     width: 24px;
//     height: 24px;
//     border: 1px solid var(--border);
//     background: var(--white);
//     color: var(--navy);
//     border-radius: 6px;
//     cursor: pointer;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     flex-shrink: 0;
//     transition: background 0.15s;
//   }

//   .ccp-accordion-btn:hover { background: var(--blue-pale); }

//   .ccp-card-tags {
//     display: flex;
//     flex-wrap: wrap;
//     gap: 4px;
//     margin-bottom: 7px;
//   }

//   .ccp-lang-tag {
//     padding: 2px 7px;
//     border-radius: 20px;
//     font-size: 10px;
//     font-weight: 600;
//     background: #dbeafe;
//     color: #1d4ed8;
//   }

//   .ccp-lang-tag.selected-lang { background: #bbf7d0; color: #15803d; }

//   .ccp-topic-tag {
//     padding: 2px 7px;
//     border-radius: 20px;
//     font-size: 10px;
//     font-weight: 500;
//     background: #fff7ed;
//     color: #c2410c;
//     border: 1px solid #fed7aa;
//   }

//   .ccp-difficulty-tag {
//     padding: 2px 7px;
//     border-radius: 20px;
//     font-size: 10px;
//     font-weight: 600;
//     background: #f1f5f9;
//     color: #475569;
//     border: 1px solid #e2e8f0;
//   }

//   .ccp-card-footer {
//     display: flex;
//     align-items: center;
//     justify-content: flex-end;
//     margin-top: 8px;
//   }

//   .ccp-select-btn {
//     display: flex;
//     align-items: center;
//     gap: 5px;
//     padding: 5px 13px;
//     border-radius: 7px;
//     border: none;
//     font-size: 11px;
//     font-weight: 600;
//     cursor: pointer;
//   }

//   .ccp-select-btn.add { background: var(--blue); color: var(--white); }
//   .ccp-select-btn.add:hover { background: #1d4ed8; }
//   .ccp-select-btn.remove { background: #fee2e2; color: #dc2626; }
//   .ccp-select-btn.remove:hover { background: #fca5a5; }

//   /* ── SELECTED PANEL ── */
//   .ccp-selected-panel .ccp-panel-header {
//     background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
//     border-bottom-color: #bbf7d0;
//   }

//   .ccp-summary {
//     display: flex;
//     align-items: center;
//     gap: 14px;
//     margin-top: 6px;
//   }

//   .ccp-summary-item {
//     display: flex;
//     align-items: center;
//     gap: 4px;
//     font-size: 11px;
//     color: var(--slate);
//     font-weight: 500;
//   }

//   .ccp-summary-val { font-weight: 700; color: var(--navy); }
// `;

// function CodingChallengesPopup({ sectionIndex, onClose, selectedQuestionsList = [] }) {
//   const [questionsList, setQuestionsList] = useState([]);
//   const [selectedQuestions, setSelectedQuestions] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [searchText, setSearchText] = useState("");
//   const [titleSearchText, setTitleSearchText] = useState("");
//   const [tagSearchText, setTagSearchText] = useState("");
//   const [selectedLanguages, setSelectedLanguages] = useState([]);
//   const [selectedDifficulty, setSelectedDifficulty] = useState("");
//   const [expandedQuestions, setExpandedQuestions] = useState({});
//   const [filtersOpen, setFiltersOpen] = useState(false);

//   useEffect(() => {
//     const fetchQuestions = async () => {
//       try {
//         setIsLoading(true);
//         const response = await fetchCodingQuestions();

//         const allQuestions = (response?.data?.rows?.filter(q => !q.is_practice_question) || []).map(q => ({
//           ...q,
//           tagsArray: q.tags ? q.tags.split(",").map(t => t.trim()).filter(Boolean) : []
//         }));

//         const selectedIds = selectedQuestionsList.map(q => q.id);
//         const preselected = allQuestions.filter(q => selectedIds.includes(q.id));
//         const remaining = allQuestions.filter(q => !selectedIds.includes(q.id));

//         setSelectedQuestions(preselected);
//         setQuestionsList(remaining);
//       } catch (err) {
//         console.error("Failed to fetch questions", err);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchQuestions();
//   }, [selectedQuestionsList]);

//   const allDifficultyOptions = useMemo(() => {
//     const values = [...questionsList, ...selectedQuestions]
//       .map(getQuestionDifficulty)
//       .filter(Boolean)
//       .map(item => String(item).trim())
//       .filter(Boolean);
//     return [...new Set(values)];
//   }, [questionsList, selectedQuestions]);

//   const toggleQuestionExpand = (questionId) => {
//     setExpandedQuestions(prev => ({ ...prev, [questionId]: !prev[questionId] }));
//   };

//   const handleSelect = (question) => {
//     if (selectedQuestions.find((q) => q.id === question.id)) {
//       setSelectedQuestions((prev) => prev.filter((q) => q.id !== question.id));
//       setQuestionsList((prev) => [...prev, question]);
//     } else {
//       setSelectedQuestions((prev) => [...prev, question]);
//       setQuestionsList((prev) => prev.filter((q) => q.id !== question.id));
//     }
//   };

//   const countValidTestCases = (obj) =>
//     Object.keys(obj).filter((key) => key.startsWith("test_case") && obj[key] != null).length;

//   const handleClose = () => {
//     const total_marks = selectedQuestions.reduce(
//       (acc, curr) => acc + (parseInt(curr.marks) * countValidTestCases(curr) || 0),
//       0
//     );
//     onClose(
//       { questions: selectedQuestions, marks: total_marks, total_questions: selectedQuestions.length, sectionIndex },
//       "coding"
//     );
//   };

//   const handleLanguageCheck = (lang) => {
//     setSelectedLanguages(prev =>
//       prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
//     );
//   };

//   // ── FIXED: question must support ALL selected languages (can support more) ──
//   const filterQuestionsByLanguage = (questions) => {
//     if (selectedLanguages.length === 0) return questions;
//     return questions.filter(q => {
//       const qLangs = (q.language || "").split(",").map(l => l.trim()).filter(Boolean);
//       return selectedLanguages.every(l => qLangs.includes(l));
//     });
//   };

//   const filterQuestionsByTag = (questions) => {
//     if (!tagSearchText.trim()) return questions;
//     const tagLower = tagSearchText.trim().toLowerCase();
//     return questions.filter(q =>
//       q.tagsArray && q.tagsArray.some(tag => tag.toLowerCase().includes(tagLower))
//     );
//   };

//   const filterQuestionsByDifficulty = (questions) => {
//     if (!selectedDifficulty) return questions;
//     return questions.filter(q =>
//       String(getQuestionDifficulty(q)).trim().toLowerCase() ===
//       String(selectedDifficulty).trim().toLowerCase()
//     );
//   };

//   const filterQuestionsByTitle = (questions) => {
//     if (!titleSearchText.trim()) return questions;
//     const titleLower = titleSearchText.trim().toLowerCase();
//     return questions.filter(q =>
//       (q.question_title || "").toLowerCase().includes(titleLower)
//     );
//   };

//   const visibleQuestions = filterQuestionsByDifficulty(
//     filterQuestionsByTag(
//       filterQuestionsByTitle(
//         filterQuestionsByLanguage(questionsList)
//           .filter(q =>
//             q.question?.toLowerCase().includes(searchText.toLowerCase()) ||
//             (q.question_title || "").toLowerCase().includes(searchText.toLowerCase())
//           )
//       )
//     )
//   );

//   const hasActiveFilters =
//     searchText || titleSearchText || tagSearchText || selectedLanguages.length > 0 || selectedDifficulty;

//   const resetAllFilters = () => {
//     setSearchText("");
//     setTitleSearchText("");
//     setTagSearchText("");
//     setSelectedLanguages([]);
//     setSelectedDifficulty("");
//   };

//   // Active filter summary pills (shown when drawer is collapsed but filters are set)
//   const activeFilterPills = [
//     ...(searchText ? [{ label: `Text: "${searchText}"`, clear: () => setSearchText("") }] : []),
//     ...(titleSearchText ? [{ label: `Title: "${titleSearchText}"`, clear: () => setTitleSearchText("") }] : []),
//     ...(tagSearchText ? [{ label: `Tag: "${tagSearchText}"`, clear: () => setTagSearchText("") }] : []),
//     ...(selectedDifficulty ? [{ label: selectedDifficulty, clear: () => setSelectedDifficulty("") }] : []),
//     ...selectedLanguages.map(l => ({ label: l, clear: () => setSelectedLanguages(prev => prev.filter(x => x !== l)) })),
//   ];

//   // Paste handlers
//   const handleSearchPaste = makePasteHandler(setSearchText);
//   const handleTitleSearchPaste = makePasteHandler(setTitleSearchText);
//   const handleTagSearchPaste = makePasteHandler(setTagSearchText);

//   const QuestionCard = ({ q, selected = false }) => {
//     const isExpanded = !!expandedQuestions[q.id];
//     const difficulty = getQuestionDifficulty(q);

//     return (
//       <div className={`ccp-card${selected ? " selected-card" : ""}`}>
//         {q.question_title && (
//           <div className={`ccp-question-title${selected ? " selected-title" : ""}`}>
//             {q.question_title}
//           </div>
//         )}

//         <div className="ccp-question-top">
//           <div className={`ccp-card-question${isExpanded ? "" : " collapsed"}`}>
//             <HtmlRenderer html={q.question} />
//           </div>
//           <button
//             type="button"
//             className="ccp-accordion-btn"
//             onClick={() => toggleQuestionExpand(q.id)}
//             title={isExpanded ? "Collapse" : "Expand"}
//           >
//             {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
//           </button>
//         </div>

//         <div className="ccp-card-tags">
//           {difficulty && <span className="ccp-difficulty-tag">{difficulty}</span>}
//           {q.language?.split(",").map((lang, i) => (
//             <span key={`${q.id}-lang-${i}`} className={`ccp-lang-tag${selected ? " selected-lang" : ""}`}>
//               {lang.trim()}
//             </span>
//           ))}
//           {q.tagsArray?.map((tag, i) => (
//             <span key={`${q.id}-tag-${i}`} className="ccp-topic-tag">{tag}</span>
//           ))}
//         </div>

//         <div className="ccp-card-footer">
//           <button
//             className={`ccp-select-btn ${selected ? "remove" : "add"}`}
//             onClick={() => handleSelect(q)}
//           >
//             {selected ? (<><FiX size={12} />Deselect</>) : (<><FiCheckCircle size={12} />Select</>)}
//           </button>
//         </div>
//       </div>
//     );
//   };

//   return (
//     <>
//       <style>{styles}</style>
//       <div className="ccp-root">
//         <div className="ccp-overlay">
//           <div className="ccp-container">

//             {/* ── HEADER ── */}
//             <div className="ccp-header">
//               <div className="ccp-header-left">
//                 <div className="ccp-header-icon">
//                   <HiOutlineCode size={16} color="#fff" />
//                 </div>
//                 <div>
//                   <p className="ccp-title">Coding Questions</p>
//                   <p className="ccp-subtitle">Select challenges for this section</p>
//                 </div>
//               </div>
//               <button className="ccp-close-btn" onClick={handleClose}>
//                 <FiCheckCircle size={13} />
//                 Done &amp; Close
//               </button>
//             </div>

//             {/* ── BODY ── */}
//             <div className="ccp-body">

//               {/* ── LEFT PANEL: Available questions ── */}
//               <div className="ccp-panel">
//                 <div className="ccp-panel-header">
//                   <div className="ccp-panel-title-row">
//                     <FiCode size={14} color="#2563eb" />
//                     <span className="ccp-panel-title">Available Questions</span>
//                     <span className="ccp-count-badge">{visibleQuestions.length}</span>

//                     {/* ── COLLAPSIBLE FILTER TOGGLE ── */}
//                     <button
//                       className={`ccp-filter-toggle-btn${filtersOpen ? " active" : ""}`}
//                       onClick={() => setFiltersOpen(o => !o)}
//                       title={filtersOpen ? "Hide filters" : "Show filters"}
//                     >
//                       {hasActiveFilters && !filtersOpen && (
//                         <span className="ccp-active-filter-dot" />
//                       )}
//                       <FiFilter size={11} />
//                       Filters
//                       {filtersOpen ? <FiChevronUp size={11} /> : <FiChevronDown size={11} />}
//                     </button>

//                     {hasActiveFilters && (
//                       <button
//                         className="ccp-reset-btn"
//                         style={{ fontSize: 10, padding: "3px 8px" }}
//                         onClick={resetAllFilters}
//                         title="Clear all filters"
//                       >
//                         <FiX size={10} style={{ marginRight: 2, verticalAlign: "middle" }} />
//                         Clear
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 {/* ── COLLAPSIBLE FILTER DRAWER ── */}
//                 <div className={`ccp-filter-drawer${filtersOpen ? " open" : ""}`}>
//                   <div className="ccp-filters">
//                     {/* Search by text */}
//                     <div className="ccp-search-row">
//                       <div className="ccp-search-wrap">
//                         <FiSearch className="ccp-search-icon" />
//                         <input
//                           type="text"
//                           className="ccp-search-input"
//                           placeholder="Search by question text..."
//                           value={searchText}
//                           onChange={e => setSearchText(e.target.value)}
//                           onPaste={handleSearchPaste}
//                         />
//                       </div>
//                       {searchText && (
//                         <button className="ccp-reset-btn" onClick={() => setSearchText("")}>
//                           <FiX size={11} />
//                         </button>
//                       )}
//                     </div>

//                     {/* Search by title */}
//                     <div className="ccp-search-row">
//                       <div className="ccp-search-wrap">
//                         <FiCode className="ccp-search-icon" />
//                         <input
//                           type="text"
//                           className="ccp-search-input"
//                           placeholder="Search by question title..."
//                           value={titleSearchText}
//                           onChange={e => setTitleSearchText(e.target.value)}
//                           onPaste={handleTitleSearchPaste}
//                         />
//                       </div>
//                       {titleSearchText && (
//                         <button className="ccp-reset-btn" onClick={() => setTitleSearchText("")}>
//                           <FiX size={11} />
//                         </button>
//                       )}
//                     </div>

//                     {/* Search by tag */}
//                     <div className="ccp-search-row">
//                       <div className="ccp-search-wrap">
//                         <FiTag className="ccp-search-icon" />
//                         <input
//                           type="text"
//                           className="ccp-search-input"
//                           placeholder="Search by tag..."
//                           value={tagSearchText}
//                           onChange={e => setTagSearchText(e.target.value)}
//                           onPaste={handleTagSearchPaste}
//                         />
//                       </div>
//                       {tagSearchText && (
//                         <button className="ccp-reset-btn" onClick={() => setTagSearchText("")}>
//                           <FiX size={11} />
//                         </button>
//                       )}
//                     </div>

//                     {/* Difficulty */}
//                     <div className="ccp-search-row">
//                       <div className="ccp-search-wrap">
//                         <FiFilter className="ccp-search-icon" />
//                         <select
//                           className="ccp-difficulty-select"
//                           value={selectedDifficulty}
//                           onChange={e => setSelectedDifficulty(e.target.value)}
//                         >
//                           <option value="">All difficulties</option>
//                           {allDifficultyOptions.map(d => (
//                             <option key={d} value={d}>{d}</option>
//                           ))}
//                         </select>
//                       </div>
//                       {selectedDifficulty && (
//                         <button className="ccp-reset-btn" onClick={() => setSelectedDifficulty("")}>
//                           <FiX size={11} />
//                         </button>
//                       )}
//                     </div>

//                     {/* Language chips */}
//                     <div className="ccp-lang-filter">
//                       <span className="ccp-filter-label">
//                         <MdOutlineLanguage size={12} />
//                         Languages:
//                       </span>
//                       {LANGUAGE_OPTIONS.map(lang => (
//                         <label
//                           key={lang}
//                           className={`ccp-lang-chip${selectedLanguages.includes(lang) ? " active" : ""}`}
//                         >
//                           <input
//                             type="checkbox"
//                             checked={selectedLanguages.includes(lang)}
//                             onChange={() => handleLanguageCheck(lang)}
//                           />
//                           {lang}
//                         </label>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 {/* ── ACTIVE FILTER PILLS (visible when drawer is closed) ── */}
//                 {!filtersOpen && activeFilterPills.length > 0 && (
//                   <div className="ccp-active-filters-bar">
//                     {activeFilterPills.map((pill, i) => (
//                       <button key={i} className="ccp-active-pill" onClick={pill.clear}>
//                         {pill.label}
//                         <FiX size={9} />
//                       </button>
//                     ))}
//                   </div>
//                 )}

//                 {/* ── QUESTION LIST ── */}
//                 <div className="ccp-panel-scroll">
//                   {isLoading ? (
//                     <div className="ccp-loading">
//                       <div className="ccp-spinner" />
//                       Loading questions...
//                     </div>
//                   ) : visibleQuestions.length === 0 ? (
//                     <div className="ccp-empty">
//                       <div className="ccp-empty-icon"><FiSearch /></div>
//                       <p>No questions match your filters</p>
//                     </div>
//                   ) : (
//                     visibleQuestions.map(q => <QuestionCard key={q.id} q={q} />)
//                   )}
//                 </div>
//               </div>

//               {/* ── RIGHT PANEL: Selected questions ── */}
//               <div className="ccp-panel ccp-selected-panel">
//                 <div className="ccp-panel-header">
//                   <div className="ccp-panel-title-row">
//                     <FiZap size={14} color="#f97316" />
//                     <span className="ccp-panel-title">Selected Questions</span>
//                     <span className="ccp-count-badge selected">{selectedQuestions.length}</span>
//                   </div>
//                   <div className="ccp-summary">
//                     <div className="ccp-summary-item">
//                       <FiCheckCircle size={11} color="#16a34a" />
//                       <span className="ccp-summary-val">{selectedQuestions.length}</span>
//                       <span>selected</span>
//                     </div>
//                     <div className="ccp-summary-item">
//                       <FiZap size={11} color="#f97316" />
//                       <span className="ccp-summary-val">
//                         {selectedQuestions.reduce(
//                           (acc, curr) =>
//                             acc + (parseInt(curr.marks) *
//                               Object.keys(curr).filter(k => k.startsWith("test_case") && curr[k] != null).length || 0),
//                           0
//                         )}
//                       </span>
//                       <span>total marks</span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="ccp-panel-scroll">
//                   {selectedQuestions.length === 0 ? (
//                     <div className="ccp-empty">
//                       <div className="ccp-empty-icon" style={{ background: "#f0fdf4", color: "#86efac" }}>
//                         <FiCircle />
//                       </div>
//                       <p>No questions selected yet</p>
//                     </div>
//                   ) : (
//                     selectedQuestions.map(q => <QuestionCard key={q.id} q={q} selected />)
//                   )}
//                 </div>
//               </div>

//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// export default CodingChallengesPopup;

import { useEffect, useMemo, useState } from "react";
import { fetchCodingQuestions } from "../api/question/questionApi";
import HtmlRenderer from "../components/HtmlRenderer";
import {
  FiSearch,
  FiX,
  FiCode,
  FiTag,
  FiFilter,
  FiCheckCircle,
  FiCircle,
  FiZap,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { HiOutlineCode } from "react-icons/hi";
import { MdOutlineLanguage } from "react-icons/md";

const LANGUAGE_OPTIONS = ["C", "C++", "Java", "Python", "JavaScript"];

const getQuestionDifficulty = (q) =>
  q?.difficultyDetails?.name ||
  q?.difficulty_level ||
  q?.level ||
  q?.question_difficulty ||
  "";

// ── Paste fix: fires for both Ctrl+V and right-click → Paste ─────────────────
const makePasteHandler = (setter) => (e) => {
  setTimeout(() => {
    setter(e.target.value);
  }, 0);
};

const styles = `
  .ccp-root * { box-sizing: border-box; }

  .ccp-root {
    --navy: #0f1e3c;
    --navy-mid: #1a3060;
    --navy-light: #1e3a73;
    --blue: #2563eb;
    --blue-light: #3b82f6;
    --blue-pale: #eff6ff;
    --orange: #f97316;
    --orange-dark: #ea580c;
    --slate: #64748b;
    --slate-light: #f1f5f9;
    --white: #ffffff;
    --border: #e2e8f0;
    --shadow-sm: 0 1px 3px rgba(15,30,60,0.08), 0 1px 2px rgba(15,30,60,0.04);
    --shadow-md: 0 4px 16px rgba(15,30,60,0.12), 0 2px 4px rgba(15,30,60,0.06);
  }

  .ccp-overlay {
    position: fixed;
    inset: 0;
    z-index: 50;
    background: rgba(10,18,40,0.72);
    backdrop-filter: blur(4px);
    display: flex;
  }

  .ccp-container {
    width: 100%;
    min-height: 100vh;
    background: #f8fafd;
    display: flex;
    flex-direction: column;
  }

  /* ── HEADER ── */
  .ccp-header {
    background: linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 60%, var(--navy-light) 100%);
    padding: 0 32px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 2px 12px rgba(15,30,60,0.22);
    flex-shrink: 0;
  }

  .ccp-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ccp-header-icon {
    width: 32px;
    height: 32px;
    background: var(--orange);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .ccp-title {
    color: var(--white);
    font-size: 16px;
    font-weight: 700;
    margin: 0;
  }

  .ccp-subtitle {
    color: rgba(255,255,255,0.5);
    font-size: 11px;
    margin: 0;
  }

  .ccp-close-btn,
  .ccp-reset-btn,
  .ccp-select-btn,
  .ccp-lang-chip,
  .ccp-difficulty-select,
  .ccp-accordion-btn,
  .ccp-filter-toggle-btn {
    font: inherit;
  }

  .ccp-close-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--orange);
    color: var(--white);
    border: none;
    border-radius: 8px;
    padding: 7px 16px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
  }

  .ccp-close-btn:hover { background: var(--orange-dark); }

  /* ── BODY ── */
  .ccp-body {
    display: flex;
    flex: 1;
    gap: 16px;
    padding: 14px 20px 18px;
    min-height: 0;
    overflow: hidden;
  }

  /* ── PANELS ── */
  .ccp-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--white);
    border-radius: 14px;
    border: 1px solid var(--border);
    box-shadow: var(--shadow-sm);
    overflow: hidden;
    min-height: 0;
  }

  .ccp-panel-header {
    padding: 10px 16px 10px;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .ccp-panel-title-row {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 0;
  }

  .ccp-panel-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--navy);
    margin: 0;
    flex: 1;
  }

  .ccp-count-badge {
    background: var(--blue-pale);
    color: var(--blue);
    font-size: 10px;
    font-weight: 700;
    border-radius: 20px;
    padding: 2px 8px;
  }

  .ccp-count-badge.selected {
    background: #fef3c7;
    color: #b45309;
  }

  /* ── COLLAPSIBLE FILTER TOGGLE ── */
  .ccp-filter-toggle-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border: 1.5px solid var(--border);
    border-radius: 7px;
    background: var(--slate-light);
    color: var(--slate);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 0.15s, color 0.15s, background 0.15s;
  }

  .ccp-filter-toggle-btn:hover,
  .ccp-filter-toggle-btn.active {
    border-color: var(--blue-light);
    color: var(--blue);
    background: var(--blue-pale);
  }

  .ccp-active-filter-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--orange);
    flex-shrink: 0;
  }

  /* ── FILTER DRAWER (collapsible) ── */
  .ccp-filter-drawer {
    overflow: hidden;
    transition: max-height 0.22s ease, opacity 0.18s ease;
    max-height: 0;
    opacity: 0;
  }

  .ccp-filter-drawer.open {
    max-height: 280px;
    opacity: 1;
  }

  .ccp-filters {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 10px 16px 12px;
    border-bottom: 1px solid var(--border);
    background: #fbfcfe;
  }

  .ccp-search-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .ccp-search-wrap {
    position: relative;
    flex: 1;
  }

  .ccp-search-icon {
    position: absolute;
    left: 9px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--slate);
    font-size: 12px;
    pointer-events: none;
  }

  .ccp-search-input,
  .ccp-difficulty-select {
    width: 100%;
    padding: 6px 8px 6px 28px;
    border: 1.5px solid var(--border);
    border-radius: 7px;
    font-size: 12px;
    color: var(--navy);
    background: var(--white);
    outline: none;
  }

  .ccp-difficulty-select { cursor: pointer; padding-left: 28px; }

  .ccp-search-input:focus,
  .ccp-difficulty-select:focus {
    border-color: var(--blue-light);
    box-shadow: 0 0 0 2px rgba(59,130,246,0.1);
  }

  .ccp-reset-btn {
    padding: 5px 10px;
    border: 1.5px solid var(--border);
    border-radius: 7px;
    background: var(--white);
    color: var(--slate);
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .ccp-reset-btn:hover {
    border-color: var(--blue-light);
    color: var(--blue);
    background: var(--blue-pale);
  }

  .ccp-lang-filter {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
  }

  .ccp-filter-label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    font-weight: 600;
    color: var(--slate);
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }

  .ccp-lang-chip {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 3px 9px;
    border-radius: 20px;
    border: 1.5px solid var(--border);
    background: var(--white);
    cursor: pointer;
    font-size: 11px;
    font-weight: 500;
    color: var(--slate);
    transition: background 0.12s, border-color 0.12s, color 0.12s;
  }

  .ccp-lang-chip input[type="checkbox"] { display: none; }

  .ccp-lang-chip.active {
    background: var(--navy);
    border-color: var(--navy);
    color: var(--white);
  }

  /* ── ACTIVE FILTER SUMMARY PILLS (shown when drawer is collapsed) ── */
  .ccp-active-filters-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 6px 16px 8px;
    border-bottom: 1px solid var(--border);
    background: #fbfcfe;
  }

  .ccp-active-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 600;
    background: var(--blue-pale);
    color: var(--blue);
    border: 1px solid #bfdbfe;
    cursor: pointer;
  }

  .ccp-active-pill:hover { background: #dbeafe; }

  /* ── SCROLL AREA ── */
  .ccp-panel-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 12px 14px;
    min-height: 0;
  }

  /* ── EMPTY / LOADING ── */
  .ccp-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 40px 20px;
    color: #94a3b8;
    text-align: center;
  }

  .ccp-empty-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: var(--slate-light);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: #cbd5e1;
  }

  .ccp-empty p { margin: 0; font-size: 12px; font-weight: 500; }

  .ccp-loading {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 28px 16px;
    color: var(--slate);
    font-size: 12px;
  }

  .ccp-spinner {
    width: 16px;
    height: 16px;
    border: 2px solid var(--border);
    border-top-color: var(--blue);
    border-radius: 50%;
    animation: ccp-spin 0.7s linear infinite;
    flex-shrink: 0;
  }

  @keyframes ccp-spin { to { transform: rotate(360deg); } }

  /* ── CARDS ── */
  .ccp-card {
    border: 1.5px solid var(--border);
    border-radius: 10px;
    padding: 11px 12px;
    margin-bottom: 8px;
    background: var(--white);
    box-shadow: var(--shadow-sm);
    transition: box-shadow 0.18s, border-color 0.18s, transform 0.12s;
  }

  .ccp-card:last-child { margin-bottom: 0; }

  .ccp-card:hover {
    box-shadow: var(--shadow-md);
    border-color: #c7d7f5;
    transform: translateY(-1px);
  }

  .ccp-card.selected-card {
    border-color: #86efac;
    background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
  }

  /* ── QUESTION TITLE ── */
  .ccp-question-title {
    font-size: 11px;
    font-weight: 700;
    color: var(--navy-mid);
    margin-bottom: 5px;
    padding-bottom: 5px;
    border-bottom: 1px solid var(--border);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ccp-question-title.selected-title {
    color: #15803d;
    border-bottom-color: #bbf7d0;
  }

  .ccp-question-top {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }

  .ccp-card-question {
    flex: 1;
    font-size: 12px;
    color: var(--navy);
    line-height: 1.5;
    margin-bottom: 8px;
  }

  .ccp-card-question.collapsed {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .ccp-card-question.collapsed * { display: inline; }

  .ccp-accordion-btn {
    width: 24px;
    height: 24px;
    border: 1px solid var(--border);
    background: var(--white);
    color: var(--navy);
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background 0.15s;
  }

  .ccp-accordion-btn:hover { background: var(--blue-pale); }

  .ccp-card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 7px;
  }

  .ccp-lang-tag {
    padding: 2px 7px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 600;
    background: #dbeafe;
    color: #1d4ed8;
  }

  .ccp-lang-tag.selected-lang { background: #bbf7d0; color: #15803d; }

  .ccp-topic-tag {
    padding: 2px 7px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 500;
    background: #fff7ed;
    color: #c2410c;
    border: 1px solid #fed7aa;
  }

  .ccp-difficulty-tag {
    padding: 2px 7px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 600;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
  }

  .ccp-card-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-top: 8px;
  }

  .ccp-select-btn {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 13px;
    border-radius: 7px;
    border: none;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }

  .ccp-select-btn.add { background: var(--blue); color: var(--white); }
  .ccp-select-btn.add:hover { background: #1d4ed8; }
  .ccp-select-btn.remove { background: #fee2e2; color: #dc2626; }
  .ccp-select-btn.remove:hover { background: #fca5a5; }

  /* ── SELECTED PANEL ── */
  .ccp-selected-panel .ccp-panel-header {
    background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
    border-bottom-color: #bbf7d0;
  }

  .ccp-summary {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 6px;
  }

  .ccp-summary-item {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: var(--slate);
    font-weight: 500;
  }

  .ccp-summary-val { font-weight: 700; color: var(--navy); }

  /* ── Difficulty breakdown (in the Selected panel header) ── */
  .ccp-diff-summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
  }

  .ccp-diff-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 9px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 700;
    border: 1px solid var(--border);
    background: var(--slate-light);
    color: var(--slate);
  }

  .ccp-diff-chip-easy { border-color: #86efac; background: #f0fdf4; color: #15803d; }
  .ccp-diff-chip-medium { border-color: #fde68a; background: #fffbeb; color: #b45309; }
  .ccp-diff-chip-hard { border-color: #fecaca; background: #fff5f5; color: #b91c1c; }
`;

// ── Difficulty breakdown (UI display only) ───────────────────────────────
// Counts the currently selected coding questions by difficulty. Purely for
// display in this popup's "Selected Questions" panel and — once passed back
// through onClose() as `difficulty_breakdown` — for the summary chips on the
// Create Assessment screen. It is additive to the existing onClose payload
// shape ({ questions, marks, total_questions, sectionIndex }) and does not
// change any of those fields.
const computeCodingDifficultyBreakdown = (questions) => {
  return (questions || []).reduce((acc, q) => {
    const key = String(getQuestionDifficulty(q) || 'Unspecified').trim() || 'Unspecified';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
};

const getDiffChipClass = (label) => {
  const l = String(label || '').toLowerCase();
  if (l.includes('easy')) return 'ccp-diff-chip ccp-diff-chip-easy';
  if (l.includes('medium')) return 'ccp-diff-chip ccp-diff-chip-medium';
  if (l.includes('hard')) return 'ccp-diff-chip ccp-diff-chip-hard';
  return 'ccp-diff-chip';
};

function CodingChallengesPopup({ sectionIndex, onClose, selectedQuestionsList = [] }) {
  const [questionsList, setQuestionsList] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [titleSearchText, setTitleSearchText] = useState("");
  const [tagSearchText, setTagSearchText] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setIsLoading(true);
        const response = await fetchCodingQuestions();

        const allQuestions = (response?.data?.rows?.filter(q => !q.is_practice_question) || []).map(q => ({
          ...q,
          tagsArray: q.tags ? q.tags.split(",").map(t => t.trim()).filter(Boolean) : []
        }));

        const selectedIds = selectedQuestionsList.map(q => q.id);
        const preselected = allQuestions.filter(q => selectedIds.includes(q.id));
        const remaining = allQuestions.filter(q => !selectedIds.includes(q.id));

        setSelectedQuestions(preselected);
        setQuestionsList(remaining);
      } catch (err) {
        console.error("Failed to fetch questions", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, [selectedQuestionsList]);

  const allDifficultyOptions = useMemo(() => {
    const values = [...questionsList, ...selectedQuestions]
      .map(getQuestionDifficulty)
      .filter(Boolean)
      .map(item => String(item).trim())
      .filter(Boolean);
    return [...new Set(values)];
  }, [questionsList, selectedQuestions]);

  // Difficulty breakdown of the current selection, recomputed live as
  // questions are added/removed — shown in the "Selected Questions" header.
  const selectedDifficultyBreakdown = useMemo(
    () => computeCodingDifficultyBreakdown(selectedQuestions),
    [selectedQuestions]
  );

  const toggleQuestionExpand = (questionId) => {
    setExpandedQuestions(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleSelect = (question) => {
    if (selectedQuestions.find((q) => q.id === question.id)) {
      setSelectedQuestions((prev) => prev.filter((q) => q.id !== question.id));
      setQuestionsList((prev) => [...prev, question]);
    } else {
      setSelectedQuestions((prev) => [...prev, question]);
      setQuestionsList((prev) => prev.filter((q) => q.id !== question.id));
    }
  };

  const countValidTestCases = (obj) =>
    Object.keys(obj).filter((key) => key.startsWith("test_case") && obj[key] != null).length;

  const handleClose = () => {
    const total_marks = selectedQuestions.reduce(
      (acc, curr) => acc + (parseInt(curr.marks) * countValidTestCases(curr) || 0),
      0
    );

    // UI-only: counts by difficulty for the current selection. Passed back
    // as an extra `difficulty_breakdown` key alongside the existing result
    // fields — CreateTest keeps it only for display and strips it before
    // building any API payload.
    const difficulty_breakdown = computeCodingDifficultyBreakdown(selectedQuestions);

    onClose(
      { questions: selectedQuestions, marks: total_marks, total_questions: selectedQuestions.length, sectionIndex, difficulty_breakdown },
      "coding"
    );
  };

  const handleLanguageCheck = (lang) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  // ── FIXED: question must support ALL selected languages (can support more) ──
  const filterQuestionsByLanguage = (questions) => {
    if (selectedLanguages.length === 0) return questions;
    return questions.filter(q => {
      const qLangs = (q.language || "").split(",").map(l => l.trim()).filter(Boolean);
      return selectedLanguages.every(l => qLangs.includes(l));
    });
  };

  const filterQuestionsByTag = (questions) => {
    if (!tagSearchText.trim()) return questions;
    const tagLower = tagSearchText.trim().toLowerCase();
    return questions.filter(q =>
      q.tagsArray && q.tagsArray.some(tag => tag.toLowerCase().includes(tagLower))
    );
  };

  const filterQuestionsByDifficulty = (questions) => {
    if (!selectedDifficulty) return questions;
    return questions.filter(q =>
      String(getQuestionDifficulty(q)).trim().toLowerCase() ===
      String(selectedDifficulty).trim().toLowerCase()
    );
  };

  const filterQuestionsByTitle = (questions) => {
    if (!titleSearchText.trim()) return questions;
    const titleLower = titleSearchText.trim().toLowerCase();
    return questions.filter(q =>
      (q.question_title || "").toLowerCase().includes(titleLower)
    );
  };

  const visibleQuestions = filterQuestionsByDifficulty(
    filterQuestionsByTag(
      filterQuestionsByTitle(
        filterQuestionsByLanguage(questionsList)
          .filter(q =>
            q.question?.toLowerCase().includes(searchText.toLowerCase()) ||
            (q.question_title || "").toLowerCase().includes(searchText.toLowerCase())
          )
      )
    )
  );

  const hasActiveFilters =
    searchText || titleSearchText || tagSearchText || selectedLanguages.length > 0 || selectedDifficulty;

  const resetAllFilters = () => {
    setSearchText("");
    setTitleSearchText("");
    setTagSearchText("");
    setSelectedLanguages([]);
    setSelectedDifficulty("");
  };

  // Active filter summary pills (shown when drawer is collapsed but filters are set)
  const activeFilterPills = [
    ...(searchText ? [{ label: `Text: "${searchText}"`, clear: () => setSearchText("") }] : []),
    ...(titleSearchText ? [{ label: `Title: "${titleSearchText}"`, clear: () => setTitleSearchText("") }] : []),
    ...(tagSearchText ? [{ label: `Tag: "${tagSearchText}"`, clear: () => setTagSearchText("") }] : []),
    ...(selectedDifficulty ? [{ label: selectedDifficulty, clear: () => setSelectedDifficulty("") }] : []),
    ...selectedLanguages.map(l => ({ label: l, clear: () => setSelectedLanguages(prev => prev.filter(x => x !== l)) })),
  ];

  // Paste handlers
  const handleSearchPaste = makePasteHandler(setSearchText);
  const handleTitleSearchPaste = makePasteHandler(setTitleSearchText);
  const handleTagSearchPaste = makePasteHandler(setTagSearchText);

  const QuestionCard = ({ q, selected = false }) => {
    const isExpanded = !!expandedQuestions[q.id];
    const difficulty = getQuestionDifficulty(q);

    return (
      <div className={`ccp-card${selected ? " selected-card" : ""}`}>
        {q.question_title && (
          <div className={`ccp-question-title${selected ? " selected-title" : ""}`}>
            {q.question_title}
          </div>
        )}

        <div className="ccp-question-top">
          <div className={`ccp-card-question${isExpanded ? "" : " collapsed"}`}>
            <HtmlRenderer html={q.question} />
          </div>
          <button
            type="button"
            className="ccp-accordion-btn"
            onClick={() => toggleQuestionExpand(q.id)}
            title={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
          </button>
        </div>

        <div className="ccp-card-tags">
          {difficulty && <span className="ccp-difficulty-tag">{difficulty}</span>}
          {q.language?.split(",").map((lang, i) => (
            <span key={`${q.id}-lang-${i}`} className={`ccp-lang-tag${selected ? " selected-lang" : ""}`}>
              {lang.trim()}
            </span>
          ))}
          {q.tagsArray?.map((tag, i) => (
            <span key={`${q.id}-tag-${i}`} className="ccp-topic-tag">{tag}</span>
          ))}
        </div>

        <div className="ccp-card-footer">
          <button
            className={`ccp-select-btn ${selected ? "remove" : "add"}`}
            onClick={() => handleSelect(q)}
          >
            {selected ? (<><FiX size={12} />Deselect</>) : (<><FiCheckCircle size={12} />Select</>)}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{styles}</style>
      <div className="ccp-root">
        <div className="ccp-overlay">
          <div className="ccp-container">

            {/* ── HEADER ── */}
            <div className="ccp-header">
              <div className="ccp-header-left">
                <div className="ccp-header-icon">
                  <HiOutlineCode size={16} color="#fff" />
                </div>
                <div>
                  <p className="ccp-title">Coding Questions</p>
                  <p className="ccp-subtitle">Select challenges for this section</p>
                </div>
              </div>
              <button className="ccp-close-btn" onClick={handleClose}>
                <FiCheckCircle size={13} />
                Done &amp; Close
              </button>
            </div>

            {/* ── BODY ── */}
            <div className="ccp-body">

              {/* ── LEFT PANEL: Available questions ── */}
              <div className="ccp-panel">
                <div className="ccp-panel-header">
                  <div className="ccp-panel-title-row">
                    <FiCode size={14} color="#2563eb" />
                    <span className="ccp-panel-title">Available Questions</span>
                    <span className="ccp-count-badge">{visibleQuestions.length}</span>

                    {/* ── COLLAPSIBLE FILTER TOGGLE ── */}
                    <button
                      className={`ccp-filter-toggle-btn${filtersOpen ? " active" : ""}`}
                      onClick={() => setFiltersOpen(o => !o)}
                      title={filtersOpen ? "Hide filters" : "Show filters"}
                    >
                      {hasActiveFilters && !filtersOpen && (
                        <span className="ccp-active-filter-dot" />
                      )}
                      <FiFilter size={11} />
                      Filters
                      {filtersOpen ? <FiChevronUp size={11} /> : <FiChevronDown size={11} />}
                    </button>

                    {hasActiveFilters && (
                      <button
                        className="ccp-reset-btn"
                        style={{ fontSize: 10, padding: "3px 8px" }}
                        onClick={resetAllFilters}
                        title="Clear all filters"
                      >
                        <FiX size={10} style={{ marginRight: 2, verticalAlign: "middle" }} />
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* ── COLLAPSIBLE FILTER DRAWER ── */}
                <div className={`ccp-filter-drawer${filtersOpen ? " open" : ""}`}>
                  <div className="ccp-filters">
                    {/* Search by text */}
                    <div className="ccp-search-row">
                      <div className="ccp-search-wrap">
                        <FiSearch className="ccp-search-icon" />
                        <input
                          type="text"
                          className="ccp-search-input"
                          placeholder="Search by question text..."
                          value={searchText}
                          onChange={e => setSearchText(e.target.value)}
                          onPaste={handleSearchPaste}
                        />
                      </div>
                      {searchText && (
                        <button className="ccp-reset-btn" onClick={() => setSearchText("")}>
                          <FiX size={11} />
                        </button>
                      )}
                    </div>

                    {/* Search by title */}
                    <div className="ccp-search-row">
                      <div className="ccp-search-wrap">
                        <FiCode className="ccp-search-icon" />
                        <input
                          type="text"
                          className="ccp-search-input"
                          placeholder="Search by question title..."
                          value={titleSearchText}
                          onChange={e => setTitleSearchText(e.target.value)}
                          onPaste={handleTitleSearchPaste}
                        />
                      </div>
                      {titleSearchText && (
                        <button className="ccp-reset-btn" onClick={() => setTitleSearchText("")}>
                          <FiX size={11} />
                        </button>
                      )}
                    </div>

                    {/* Search by tag */}
                    <div className="ccp-search-row">
                      <div className="ccp-search-wrap">
                        <FiTag className="ccp-search-icon" />
                        <input
                          type="text"
                          className="ccp-search-input"
                          placeholder="Search by tag..."
                          value={tagSearchText}
                          onChange={e => setTagSearchText(e.target.value)}
                          onPaste={handleTagSearchPaste}
                        />
                      </div>
                      {tagSearchText && (
                        <button className="ccp-reset-btn" onClick={() => setTagSearchText("")}>
                          <FiX size={11} />
                        </button>
                      )}
                    </div>

                    {/* Difficulty */}
                    <div className="ccp-search-row">
                      <div className="ccp-search-wrap">
                        <FiFilter className="ccp-search-icon" />
                        <select
                          className="ccp-difficulty-select"
                          value={selectedDifficulty}
                          onChange={e => setSelectedDifficulty(e.target.value)}
                        >
                          <option value="">All difficulties</option>
                          {allDifficultyOptions.map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>
                      {selectedDifficulty && (
                        <button className="ccp-reset-btn" onClick={() => setSelectedDifficulty("")}>
                          <FiX size={11} />
                        </button>
                      )}
                    </div>

                    {/* Language chips */}
                    <div className="ccp-lang-filter">
                      <span className="ccp-filter-label">
                        <MdOutlineLanguage size={12} />
                        Languages:
                      </span>
                      {LANGUAGE_OPTIONS.map(lang => (
                        <label
                          key={lang}
                          className={`ccp-lang-chip${selectedLanguages.includes(lang) ? " active" : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedLanguages.includes(lang)}
                            onChange={() => handleLanguageCheck(lang)}
                          />
                          {lang}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ── ACTIVE FILTER PILLS (visible when drawer is closed) ── */}
                {!filtersOpen && activeFilterPills.length > 0 && (
                  <div className="ccp-active-filters-bar">
                    {activeFilterPills.map((pill, i) => (
                      <button key={i} className="ccp-active-pill" onClick={pill.clear}>
                        {pill.label}
                        <FiX size={9} />
                      </button>
                    ))}
                  </div>
                )}

                {/* ── QUESTION LIST ── */}
                <div className="ccp-panel-scroll">
                  {isLoading ? (
                    <div className="ccp-loading">
                      <div className="ccp-spinner" />
                      Loading questions...
                    </div>
                  ) : visibleQuestions.length === 0 ? (
                    <div className="ccp-empty">
                      <div className="ccp-empty-icon"><FiSearch /></div>
                      <p>No questions match your filters</p>
                    </div>
                  ) : (
                    visibleQuestions.map(q => <QuestionCard key={q.id} q={q} />)
                  )}
                </div>
              </div>

              {/* ── RIGHT PANEL: Selected questions ── */}
              <div className="ccp-panel ccp-selected-panel">
                <div className="ccp-panel-header">
                  <div className="ccp-panel-title-row">
                    <FiZap size={14} color="#f97316" />
                    <span className="ccp-panel-title">Selected Questions</span>
                    <span className="ccp-count-badge selected">{selectedQuestions.length}</span>
                  </div>
                  <div className="ccp-summary">
                    <div className="ccp-summary-item">
                      <FiCheckCircle size={11} color="#16a34a" />
                      <span className="ccp-summary-val">{selectedQuestions.length}</span>
                      <span>selected</span>
                    </div>
                    <div className="ccp-summary-item">
                      <FiZap size={11} color="#f97316" />
                      <span className="ccp-summary-val">
                        {selectedQuestions.reduce(
                          (acc, curr) =>
                            acc + (parseInt(curr.marks) *
                              Object.keys(curr).filter(k => k.startsWith("test_case") && curr[k] != null).length || 0),
                          0
                        )}
                      </span>
                      <span>total marks</span>
                    </div>
                  </div>

                  {/* Difficulty breakdown for the current selection */}
                  {Object.keys(selectedDifficultyBreakdown).length > 0 && (
                    <div className="ccp-diff-summary">
                      {Object.entries(selectedDifficultyBreakdown).map(([label, count]) => (
                        <span key={label} className={getDiffChipClass(label)}>
                          {label}: {count}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ccp-panel-scroll">
                  {selectedQuestions.length === 0 ? (
                    <div className="ccp-empty">
                      <div className="ccp-empty-icon" style={{ background: "#f0fdf4", color: "#86efac" }}>
                        <FiCircle />
                      </div>
                      <p>No questions selected yet</p>
                    </div>
                  ) : (
                    selectedQuestions.map(q => <QuestionCard key={q.id} q={q} selected />)
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CodingChallengesPopup;