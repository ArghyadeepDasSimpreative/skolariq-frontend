// import { useState, useEffect, useRef, useCallback } from 'react'
// import { getQuestionById } from '../api/assessment/assessmentApi'
// import { fetchQuestions, getQuestionDetailsInBulk, getQuestionsByBatch } from '../api/question/questionApi'
// import HtmlRenderer from './HtmlRenderer'
// import { toast } from 'react-toastify'
// import { VITE_BASE_URL } from '../config/configuration'
// import CustomSelect from './Select'
// import Spinner from './Spinner'
// import { getUserInstituteIds } from '../utils/string'
// import { FiRefreshCw, FiChevronLeft, FiChevronRight, FiSearch, FiLayers, FiAlertTriangle } from 'react-icons/fi'
// import { MdCancel } from "react-icons/md";
// import { HiOutlineViewList } from "react-icons/hi";

// const isQuestionInactive = (question) => question?.is_active === false;

// const hasInactiveChild = (question) =>
//   question?.type === "grouped" &&
//   Array.isArray(question?.child_questions) &&
//   question.child_questions.some((childQuestion) => isQuestionInactive(childQuestion));

// const isSelectionInactive = (question) =>
//   isQuestionInactive(question) || hasInactiveChild(question);


// function SortableItem({ question, onRemove, index, globalQuestionNumber, handleDragOver, handleDragStart, handleDragEnd, onDrop }) {
//   const getDisplayType = (type) => {
//     if (!type || type === "static") return "MCQ";
//     return type;
//   };

//   const displayType = getDisplayType(question.type);
//   const childNumbers = question.type === "grouped" && question.child_questions
//     ? question.child_questions.map((_, i) => i + 1)
//     : [];

//   const questionInactive = isQuestionInactive(question);
//   const groupHasInactiveChild = hasInactiveChild(question);
//   const showInactiveWarning = questionInactive || groupHasInactiveChild;

//   return (
//     <div
//       draggable
//       onDragOver={(e) => handleDragOver(e, index)}
//       onDragStart={(e) => handleDragStart(e, index)}
//       onDragEnd={handleDragEnd}
//       onDrop={(e) => onDrop(e, index)}
//       className={`w-full bg-white border p-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing flex flex-col gap-3 mb-3 ${showInactiveWarning
//         ? 'border-amber-300 bg-amber-50/40'
//         : 'border-gray-200'
//         }`}
//     >
//       {showInactiveWarning && (
//         <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 text-xs font-medium">
//           <FiAlertTriangle className="flex-shrink-0 mt-0.5" />
//           <span>
//             {questionInactive
//               ? 'This question is currently disabled. Remove it before saving.'
//               : 'One or more sub-questions in this group are disabled. Remove or replace them before saving.'}
//           </span>
//         </div>
//       )}

//       <div className="flex gap-3 items-start">
//         <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold mt-0.5">
//           {globalQuestionNumber}
//         </div>
//         <div className="flex-1 min-w-0">
//           <div className="prose prose-sm max-w-none mb-2 leading-relaxed text-gray-800">
//             <HtmlRenderer html={question.question_text} />
//           </div>
//           <div className="flex flex-wrap items-center gap-2 text-xs">
//             <span className="font-semibold text-blue-700 px-2 py-0.5 bg-blue-50 border border-blue-200 rounded-full">
//               {displayType}
//             </span>
//             <span className="text-gray-500">Difficulty: <span className="font-semibold text-gray-700">{question.difficulty || '—'}</span></span>
//             <span className="text-gray-500">Marks: <span className="font-semibold text-gray-700">{question.type === "grouped" ? "N/A" : question.marks}</span></span>
//             {questionInactive && (
//               <span className="font-semibold text-amber-700 px-2 py-0.5 bg-amber-100 border border-amber-300 rounded-full">
//                 Disabled
//               </span>
//             )}
//           </div>

//           {question.type === "grouped" && question.child_questions?.map((childQ, idx) => {
//             const childDisplayType = getDisplayType(childQ.type);
//             const childInactive = isQuestionInactive(childQ);
//             return (
//               <div
//                 key={childQ.question_id || idx}
//                 className={`ml-2 mt-3 p-3 border-l-4 rounded-r-lg ${childInactive
//                   ? 'border-amber-400 bg-amber-100/60'
//                   : 'border-blue-300 bg-blue-50/60'
//                   }`}
//               >
//                 <div className="flex items-center gap-2 mb-1.5">
//                   <span className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
//                     #{childQ.question_id}
//                   </span>
//                   <span className="font-bold text-xs text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
//                     {globalQuestionNumber}.{childNumbers[idx]}
//                   </span>
//                   {childInactive && (
//                     <span className="flex items-center gap-1 font-semibold text-xs text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
//                       <FiAlertTriangle className="text-[11px]" /> Disabled
//                     </span>
//                   )}
//                 </div>
//                 <div className="prose prose-sm max-w-none mb-1.5 text-sm leading-relaxed">
//                   <HtmlRenderer html={childQ.question_text} />
//                 </div>
//                 <div className="flex items-center gap-2 text-xs">
//                   <span className="font-semibold text-red-600 px-2 py-0.5 bg-red-50 border border-red-200 rounded-full">{childDisplayType}</span>
//                   <span className="text-gray-500">Difficulty: <span className="font-semibold text-gray-700">{childQ.difficulty}</span></span>
//                   <span className="text-gray-500">Marks: <span className="font-semibold text-gray-700">{childQ.marks}</span></span>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         <button
//           onClick={() => onRemove(question.question_id)}
//           className="flex-shrink-0 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
//           title="Remove question"
//         >
//           <MdCancel className="w-5 h-5" />
//         </button>
//       </div>
//     </div>
//   )
// }


// export default function QuestionPopup({ isOpen, onClose, popupData }) {
//   const [detailPopupQuestion, setDetailPopupQuestion] = useState(null)
//   const [allQuestions, setAllQuestions] = useState([])
//   const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 0, totalCount: 0, pageSize: 20 })
//   const [selectedQuestions, setSelectedQuestions] = useState([])
//   const [draggedIndex, setDraggedIndex] = useState(null)
//   const [loading, setLoading] = useState(false)
//   const [searchQuery, setSearchQuery] = useState('')
//   const [filterMarks, setFilterMarks] = useState('')
//   const [filter2, setFilter2] = useState('')
//   const [fourthLevelLoading, setFourthLevelLoading] = useState(false)
//   const [fourthLevelDisplay, setFourthLevelDisplay] = useState(false)
//   const [levelThreeListing, setLevelThreeListing] = useState([])
//   const [levelFourListing, setLevelFourListing] = useState([])
//   const [batchId, setBatchId] = useState('')
//   const [batchLoading, setBatchLoading] = useState(false)

//   const hasInitializedRef = useRef(false)
//   const [selectedLevelThree, setSelectedLevelThree] = useState(null)
//   const [selectedLevelFour, setSelectedLevelFour] = useState(null)

//   const section = popupData.sections?.[popupData.sectionIndex]
//   const levelDropdownConfig = { key: 'id', label: 'name' }

//   const getDisplayType = (type) => {
//     if (!type || type === "static") return "MCQ";
//     return type;
//   };

//   const getDefaultSelectedLevel = (data, selectedId) => {
//     if (!selectedId) return null
//     const selectedItem = data?.find(item => String(item.id) === String(selectedId))
//     return selectedItem ? { value: selectedItem.id, label: selectedItem.name } : null
//   }

//   const calculateGlobalQuestionNumber = (questions, targetIndex) => {
//     let currentNumber = 1;
//     for (let i = 0; i < targetIndex; i++) {
//       const q = questions[i];
//       if (q.type === "grouped" && q.child_questions) {
//         currentNumber += q.child_questions.length - 1;
//       }
//       currentNumber += 1;
//     }
//     return currentNumber;
//   };

//   const isQuestionSelected = useCallback((questionId) => {
//     return selectedQuestions.some(q => q.question_id === questionId)
//   }, [selectedQuestions]);

//   const fetchQuestionsData = useCallback(async (filters = {}, page = 1) => {
//     try {
//       setLoading(true)
//       const payload = {
//         ...filters,
//         page,
//         pageSize: 20,
//         institute_id: JSON.parse(localStorage.getItem('userData'))?.role === 2
//           ? getUserInstituteIds().join(',')
//           : popupData.institute_id,
//         searchTerm: searchQuery || undefined,
//         marks: filterMarks || undefined,
//         difficulty: filter2 || undefined
//       }

//       const data = await fetchQuestions(payload)
//       const processedQuestions = (data.data || []).map(q => ({
//         ...q,
//         type: getDisplayType(q.type)
//       }))

//       setAllQuestions(processedQuestions)
//       setPagination({
//         currentPage: data.currentPage || page,
//         totalPages: data.totalPages || 1,
//         totalCount: data.count || 0,
//         pageSize: data.pageSize || 20
//       })

//       return processedQuestions
//     } catch (error) {
//       toast.error('Unable to fetch questions')
//       return []
//     } finally {
//       setLoading(false)
//     }
//   }, [searchQuery, filterMarks, filter2, popupData.institute_id])

//   useEffect(() => {
//     if (!isOpen || hasInitializedRef.current) return;
//     hasInitializedRef.current = true;

//     if (section?.question_selection_rule === 'manual') {
//       const initialQuestionsList = (section.questions || []).map(q => q.question_id);

//       if (initialQuestionsList.length > 0) {
//         getQuestionDetailsInBulk(initialQuestionsList.join(','))
//           .then(response => {
//             if (response?.success && response?.data && Array.isArray(response.data)) {
//               const enrichedQuestions = response.data.map((apiQuestion) => {
//                 const originalQuestion = section.questions?.find(q => q.question_id === apiQuestion.question_id);
//                 return {
//                   ...apiQuestion,
//                   marks: originalQuestion?.marks ?? apiQuestion.marks ?? 0,
//                   difficulty: originalQuestion?.difficulty ?? apiQuestion.difficulty ?? '',
//                   type: getDisplayType(apiQuestion.type),
//                   is_active: apiQuestion.is_active
//                 };
//               });
//               setSelectedQuestions(enrichedQuestions);
//             } else {
//               const fallbackQuestions = (section.questions || []).map(q => ({
//                 ...q,
//                 marks: q.marks ?? 0,
//                 difficulty: q.difficulty ?? '',
//                 type: getDisplayType(q.type),
//                 is_active: q.is_active
//               }));
//               setSelectedQuestions(fallbackQuestions);
//             }
//           })
//           .catch(() => {
//             toast.error('Failed to fetch question details');
//             const fallbackQuestions = (section.questions || []).map(q => ({
//               ...q,
//               marks: q.marks ?? 0,
//               difficulty: q.difficulty ?? '',
//               type: getDisplayType(q.type),
//               is_active: q.is_active
//             }));
//             setSelectedQuestions(fallbackQuestions);
//           });
//       } else {
//         setSelectedQuestions([]);
//       }
//     } else {
//       setSelectedQuestions([]);
//     }

//     const levelThree = popupData.level3 && levelThreeListing.length > 0
//       ? getDefaultSelectedLevel(levelThreeListing, popupData.level3)
//       : popupData.level3 ? { value: popupData.level3, label: "" } : null;
//     const levelFour = popupData.level4 && levelFourListing.length > 0
//       ? getDefaultSelectedLevel(levelFourListing, popupData.level4)
//       : popupData.level4 ? { value: popupData.level4, label: "" } : null;

//     setSelectedLevelThree(levelThree);
//     setSelectedLevelFour(levelFour);
//     fetchInitialData();
//   }, [isOpen]);

//   useEffect(() => {
//     if (!isOpen) {
//       hasInitializedRef.current = false;
//       setFourthLevelDisplay(false);
//       setDetailPopupQuestion(null);
//       setSelectedQuestions([]);
//       setAllQuestions([]);
//       setBatchId('');
//     }
//   }, [isOpen]);

//   useEffect(() => {
//     if (popupData.level3 && levelThreeListing.length > 0 && (!selectedLevelThree || !selectedLevelThree.label)) {
//       setSelectedLevelThree(getDefaultSelectedLevel(levelThreeListing, popupData.level3))
//     }
//     if (popupData.level4 && levelFourListing.length > 0 && (!selectedLevelFour || !selectedLevelFour.label)) {
//       setSelectedLevelFour(getDefaultSelectedLevel(levelFourListing, popupData.level4))
//     }
//   }, [levelThreeListing, levelFourListing, popupData.level3, popupData.level4, selectedLevelThree, selectedLevelFour])

//   const fetchInitialData = useCallback(async () => {
//     try {
//       setLoading(true)
//       const filters = {
//         level1: section.level1,
//         level2: section.level2,
//         level3: popupData.level3 || section.level3,
//         level4: popupData.level4 || section.level4,
//       }
//       await fetchLevels(3, section.level2)
//       await fetchQuestionsData(filters, 1)
//     } catch {
//       toast.error('Failed to load questions')
//     } finally {
//       setLoading(false)
//     }
//   }, [section?.level1, section?.level2, section?.level3, section?.level4, popupData?.level3, popupData?.level4])

//   const fetchLevels = async (type, levelId) => {
//     try {
//       if (type === 4) setFourthLevelLoading(true)
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${localStorage.getItem('access_token')}`
//         }
//       })
//       const formattedData = await response.json()
//       if (type === 3) {
//         setLevelThreeListing(formattedData.data[0].sublevels || [])
//       } else {
//         setLevelFourListing(formattedData.data[0].sublevels || [])
//       }
//     } finally {
//       if (type === 4) setFourthLevelLoading(false)
//     }
//   }

//   useEffect(() => {
//     if (!isOpen) return
//     const filters = {
//       level1: section.level1,
//       level2: section.level2,
//       level3: selectedLevelThree?.value || null,
//       level4: selectedLevelFour?.value || null,
//     }
//     fetchQuestionsData(filters, 1)
//   }, [selectedLevelThree?.value, selectedLevelFour?.value, searchQuery, filterMarks, filter2])

//   const handlePageChange = (page) => {
//     const filters = {
//       level1: section.level1,
//       level2: section.level2,
//       level3: selectedLevelThree?.value || null,
//       level4: selectedLevelFour?.value || null,
//     }
//     fetchQuestionsData(filters, page)
//   }

//   const handleDragStart = (e, index) => setDraggedIndex(index)
//   const handleDragOver = (e, index) => e.preventDefault()
//   const handleDragEnd = () => setDraggedIndex(null)
//   const handleDrop = (e, targetIndex) => {
//     e.preventDefault()
//     if (draggedIndex === null) return
//     const dragged = selectedQuestions[draggedIndex]
//     const updated = [...selectedQuestions]
//     updated.splice(draggedIndex, 1)
//     updated.splice(targetIndex, 0, dragged)
//     setSelectedQuestions(updated)
//     setDraggedIndex(null)
//   }

//   const handleAddQuestion = (q) => {
//     const displayQuestion = { ...q, type: getDisplayType(q.type) };
//     if (!selectedQuestions.find((x) => x.question_id === displayQuestion.question_id)) {
//       setSelectedQuestions([...selectedQuestions, displayQuestion])
//     }
//   }

//   const handleRemove = (id) => {
//     setSelectedQuestions((prev) => prev.filter((q) => q.question_id !== id))
//   }

//   // ── Batch fetch ──────────────────────────────────────────────────────────
//   const handleFetchByBatch = async () => {
//     const trimmed = batchId.trim()
//     if (!trimmed) {
//       toast.warning('Please enter a Batch ID')
//       return
//     }
//     try {
//       setBatchLoading(true)
//       const response = await getQuestionsByBatch(trimmed)
//       if (response?.success && Array.isArray(response.data)) {
//         const newQuestions = response.data.map(q => ({
//           ...q,
//           type: getDisplayType(q.type)
//         }))
//         // Add only questions not already selected
//         setSelectedQuestions(prev => {
//           const existingIds = new Set(prev.map(q => q.question_id))
//           const fresh = newQuestions.filter(q => !existingIds.has(q.question_id))
//           return [...prev, ...fresh]
//         })
//         toast.success(`${newQuestions.length} question(s) loaded from batch`)
//       } else {
//         toast.error(response?.message || 'No questions found for this batch')
//       }
//     } catch {
//       toast.error('Failed to fetch questions by batch')
//     } finally {
//       setBatchLoading(false)
//     }
//   }
//   // ─────────────────────────────────────────────────────────────────────────

//   // True when at least one currently selected question (or a child of a
//   // grouped question) has is_active === false. Used to block closing the
//   // modal until the offending question(s) are removed.
//   const hasInactiveSelection = selectedQuestions.some(isSelectionInactive);

//   const handleClose = () => {
//     if (hasInactiveSelection) {
//       toast.error('Remove disabled questions before saving this section.')
//       return
//     }

//     let globalOrder = 1;
//     const formatted = selectedQuestions.map((q) => ({
//       question_id: q.question_id,
//       order: globalOrder++,
//       marks: q.marks,
//       difficulty: q.difficulty,
//       type: q.type,
//       child_questions: q.type === "grouped" && q.child_questions?.map(cq => ({
//         question_id: cq.question_id,
//         order: globalOrder++,
//         marks: cq.marks,
//         type: cq.type,
//       }))
//     }));

//     const totalMarks = selectedQuestions.reduce((sum, q) => {
//       if (q.type === "grouped" && q.child_questions && Array.isArray(q.child_questions)) {
//         return sum + q.child_questions.reduce((cs, cq) => cs + (Number(cq.marks) || 0), 0);
//       }
//       return sum + (Number(q.marks) || 0);
//     }, 0);

//     const totalQuestions = selectedQuestions.reduce((count, q) => {
//       if (q.type === "grouped" && q.child_questions && Array.isArray(q.child_questions)) {
//         return count + (q.child_questions.length || 0);
//       }
//       return count + 1;
//     }, 0);

//     onClose(
//       {
//         sectionIndex: popupData.sectionIndex,
//         total_questions: totalQuestions,
//         marks: totalMarks,
//         questions: formatted,
//         level3: selectedLevelThree ? selectedLevelThree.value : null,
//         level4: selectedLevelFour ? selectedLevelFour.value : null
//       },
//       'non-coding'
//     );
//   };

//   const openDetailPopup = (q) => {
//     getQuestionById(q.question_id)
//       .then((data) => setDetailPopupQuestion(data.data))
//       .catch(() => toast.error('Failed to load question details'))
//   }

//   const filteredQuestions = allQuestions.filter((q) => {
//     const matchSearch = q.question_text.toLowerCase().includes(searchQuery.toLowerCase())
//     const matchMarks = filterMarks ? q.marks === parseInt(filterMarks) : true
//     const matchDifficulty = filter2 ? q.difficulty?.toLowerCase() === filter2.toLowerCase() : true
//     return matchSearch && matchMarks && matchDifficulty
//   })

//   const handleLevelThreeChange = async (opt) => {
//     setSelectedLevelThree(opt)
//     setSelectedLevelFour(null)
//     setFourthLevelDisplay(false)
//     await fetchLevels(4, opt.value)
//     setFourthLevelDisplay(true)
//   }

//   const handleLevelFourChange = (opt) => setSelectedLevelFour(opt)

//   const handleReset = () => {
//     setSelectedLevelThree(null)
//     setSelectedLevelFour(null)
//     setLevelFourListing([])
//     setFourthLevelDisplay(false)
//     setSearchQuery('')
//     setFilterMarks('')
//     setFilter2('')
//     const filters = {
//       level1: section.level1,
//       level2: section.level2,
//       level3: null,
//       level4: null,
//     }
//     fetchQuestionsData(filters, 1)
//   }

//   const totalSelectedCount = selectedQuestions.reduce((total, q) => {
//     if (q.type === "grouped" && Array.isArray(q.child_questions)) {
//       return total + Math.max(0, q.child_questions.length);
//     }
//     return total + 1;
//   }, 0);

//   return (
//     <>
//       {isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           {/* Backdrop */}
//           <div
//             className="absolute inset-0 bg-black/60 backdrop-blur-sm"
//             onClick={() => {
//               if (hasInactiveSelection) {
//                 toast.error('Remove disabled questions before saving this section.')
//                 return
//               }
//               handleClose()
//             }}
//           />

//           {/* Modal */}
//           <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-[1400px] h-[92vh] flex flex-col overflow-hidden border border-gray-100">

//             {/* Header */}
//             <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white flex-shrink-0">
//               <div className="flex items-center gap-3">
//                 <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
//                   <HiOutlineViewList className="text-white text-base" />
//                 </div>
//                 <div>
//                   <h2 className="text-base font-semibold text-gray-900">Select & Arrange Questions</h2>
//                   <p className="text-xs text-gray-400 mt-0.5">Browse, filter, and drag to reorder</p>
//                 </div>
//               </div>
//               <button
//                 onClick={handleClose}
//                 disabled={hasInactiveSelection}
//                 title={hasInactiveSelection ? 'Remove disabled questions before saving' : undefined}
//                 className={`flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors ${hasInactiveSelection
//                   ? 'bg-gray-300 cursor-not-allowed'
//                   : 'bg-blue-600 hover:bg-blue-700'
//                   }`}
//               >
//                 Save & Close
//               </button>
//             </div>

//             {hasInactiveSelection && (
//               <div className="flex items-center gap-2 px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-800 text-xs font-medium flex-shrink-0">
//                 <FiAlertTriangle className="flex-shrink-0" />
//                 <span>Some selected questions are disabled. Remove them from the right panel to save and close this section.</span>
//               </div>
//             )}

//             {/* Body — two columns */}
//             <div className="flex flex-1 gap-0 overflow-hidden">

//               {/* ── LEFT PANEL ── */}
//               <div className="flex flex-col w-1/2 border-r border-gray-100 overflow-hidden">

//                 {/* Filter bar */}
//                 <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex-shrink-0 space-y-3">

//                   {/* Row 1: search + marks + difficulty */}
//                   <div className="flex gap-2">
//                     <div className="relative flex-1">
//                       <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
//                       <input
//                         type="text"
//                         placeholder="Search questions…"
//                         value={searchQuery}
//                         onChange={(e) => setSearchQuery(e.target.value)}
//                         className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                       />
//                     </div>
//                     <input
//                       type="number"
//                       placeholder="Marks"
//                       value={filterMarks}
//                       onChange={(e) => setFilterMarks(e.target.value)}
//                       className="w-24 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                     />
//                     <select
//                       value={filter2}
//                       onChange={(e) => setFilter2(e.target.value)}
//                       className="w-36 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                     >
//                       <option value="">All Difficulty</option>
//                       <option value="easy">Easy</option>
//                       <option value="medium">Medium</option>
//                       <option value="hard">Hard</option>
//                     </select>
//                     <button
//                       onClick={handleReset}
//                       title="Reset filters"
//                       className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 hover:border-gray-300 transition"
//                     >
//                       <FiRefreshCw className="text-sm" />
//                       <span>Reset</span>
//                     </button>
//                   </div>

//                   {/* Row 2: level dropdowns */}
//                   {(levelThreeListing.length > 0 || fourthLevelDisplay) && (
//                     <div className="flex gap-2 items-center">
//                       {levelThreeListing.length > 0 && (
//                         <div className="flex-1">
//                           <CustomSelect
//                             label="Level 3"
//                             data={levelThreeListing}
//                             config={levelDropdownConfig}
//                             onSelect={handleLevelThreeChange}
//                             value={selectedLevelThree}
//                             defaultValue={getDefaultSelectedLevel(levelThreeListing, section.level3)}
//                           />
//                         </div>
//                       )}
//                       {fourthLevelDisplay && (
//                         fourthLevelLoading ? <Spinner /> :
//                           levelFourListing.length > 0 && (
//                             <div className="flex-1">
//                               <CustomSelect
//                                 label="Level 4"
//                                 data={levelFourListing}
//                                 config={levelDropdownConfig}
//                                 onSelect={handleLevelFourChange}
//                                 value={selectedLevelFour}
//                                 defaultValue={getDefaultSelectedLevel(levelFourListing, section.level4)}
//                               />
//                             </div>
//                           )
//                       )}
//                     </div>
//                   )}

//                   {/* Row 3: Batch ID */}
//                   <div className="flex gap-2 items-center">
//                     <div className="relative flex-1">
//                       <FiLayers className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
//                       <input
//                         type="text"
//                         placeholder="Enter Batch ID to load questions…"
//                         value={batchId}
//                         onChange={(e) => setBatchId(e.target.value)}
//                         onKeyDown={(e) => e.key === 'Enter' && handleFetchByBatch()}
//                         className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                       />
//                     </div>
//                     <button
//                       onClick={handleFetchByBatch}
//                       disabled={batchLoading || !batchId.trim()}
//                       className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
//                     >
//                       {batchLoading
//                         ? <><Spinner /><span>Loading…</span></>
//                         : <span>Get Questions</span>
//                       }
//                     </button>
//                   </div>
//                 </div>

//                 {/* Question list */}
//                 <div className="flex-1 overflow-y-auto px-5 py-4">
//                   {loading ? (
//                     <div className="flex flex-col items-center justify-center h-40 gap-3 text-gray-400">
//                       <Spinner />
//                       <span className="text-sm">Loading questions…</span>
//                     </div>
//                   ) : filteredQuestions.length === 0 ? (
//                     <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-400">
//                       <FiSearch className="text-2xl" />
//                       <span className="text-sm">No questions found</span>
//                     </div>
//                   ) : (
//                     <div className="space-y-2">
//                       {filteredQuestions.map((q) => {
//                         const added = isQuestionSelected(q.question_id)
//                         const displayType = getDisplayType(q.type);
//                         return (
//                           <div
//                             key={q.question_id}
//                             className={`bg-white border rounded-xl p-3.5 transition-all duration-150 ${added
//                               ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-50'
//                               : 'border-gray-200 hover:border-blue-300 hover:shadow-sm cursor-pointer'
//                               }`}
//                           >
//                             <div className="flex items-start gap-3">
//                               <div className="flex-1 min-w-0">
//                                 <div className="flex items-center gap-2 mb-1.5">
//                                   <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
//                                     #{q.question_id}
//                                   </span>
//                                   <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${q.type === 'grouped' ? 'text-purple-700 bg-purple-50 border-purple-200' : 'text-blue-700 bg-blue-50 border-blue-200'}`}>
//                                     {displayType}
//                                   </span>
//                                   {q.difficulty && (
//                                     <span className={`text-xs px-2 py-0.5 rounded-full ${q.difficulty === 'easy' ? 'bg-green-50 text-green-700' : q.difficulty === 'hard' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}`}>
//                                       {q.difficulty}
//                                     </span>
//                                   )}
//                                   <span className="text-xs text-gray-400 ml-auto">{q.marks} marks</span>
//                                 </div>
//                                 <div className="prose prose-sm max-w-none text-gray-700 leading-snug line-clamp-2">
//                                   <HtmlRenderer html={q.question_text} />
//                                 </div>
//                               </div>
//                               <div className="flex flex-col gap-1.5 flex-shrink-0">
//                                 <button
//                                   onClick={() => handleAddQuestion(q)}
//                                   disabled={added}
//                                   className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
//                                 >
//                                   {added ? 'Added' : 'Add'}
//                                 </button>
//                                 <button
//                                   onClick={() => openDetailPopup(q)}
//                                   className="px-3 py-1.5 text-xs font-medium border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
//                                 >
//                                   View
//                                 </button>
//                               </div>
//                             </div>

//                             {q.type === "grouped" && q.child_questions?.map((childQ, idx) => {
//                               const childDisplayType = getDisplayType(childQ.type);
//                               return (
//                                 <div key={idx} className="mt-2.5 ml-3 p-2.5 border-l-2 border-blue-200 bg-blue-50/50 rounded-r-lg">
//                                   <div className="flex items-center gap-2 mb-1">
//                                     <span className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded-full">#{childQ.question_id}</span>
//                                     <span className="text-xs font-semibold text-red-600 px-2 py-0.5 bg-red-50 border border-red-200 rounded-full">{childDisplayType}</span>
//                                   </div>
//                                   <div className="prose prose-sm max-w-none text-sm text-gray-600 leading-snug line-clamp-2">
//                                     <HtmlRenderer html={childQ.question_text} />
//                                   </div>
//                                 </div>
//                               )
//                             })}
//                           </div>
//                         )
//                       })}
//                     </div>
//                   )}

//                   {/* Pagination */}
//                   {!loading && pagination.totalPages > 1 && (
//                     <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
//                       <span className="text-xs text-gray-500">
//                         Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalCount} total
//                       </span>
//                       <div className="flex items-center gap-1.5">
//                         <button
//                           onClick={() => handlePageChange(pagination.currentPage - 1)}
//                           disabled={pagination.currentPage === 1}
//                           className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
//                         >
//                           <FiChevronLeft /> Prev
//                         </button>
//                         <span className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg border border-blue-100">
//                           {pagination.currentPage}
//                         </span>
//                         <button
//                           onClick={() => handlePageChange(pagination.currentPage + 1)}
//                           disabled={pagination.currentPage === pagination.totalPages}
//                           className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
//                         >
//                           Next <FiChevronRight />
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* ── RIGHT PANEL ── */}
//               <div className="flex flex-col w-1/2 overflow-hidden bg-slate-50/50">

//                 {/* Right header */}
//                 <div className="px-5 py-4 border-b border-gray-100 bg-white flex items-center justify-between flex-shrink-0">
//                   <div>
//                     <h3 className="text-sm font-semibold text-gray-800">Selected Questions</h3>
//                     <p className="text-xs text-gray-400 mt-0.5">Drag to reorder · {totalSelectedCount} question{totalSelectedCount !== 1 ? 's' : ''} selected</p>
//                   </div>
//                   {selectedQuestions.length > 0 && (
//                     <span className="text-xs font-semibold bg-blue-600 text-white px-2.5 py-1 rounded-full">
//                       {totalSelectedCount}
//                     </span>
//                   )}
//                 </div>

//                 {/* Selected list */}
//                 <div className="flex-1 overflow-y-auto px-5 py-4">
//                   {selectedQuestions.length === 0 ? (
//                     <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-300">
//                       <HiOutlineViewList className="text-4xl" />
//                       <span className="text-sm">No questions selected yet</span>
//                       <span className="text-xs text-gray-300">Add questions from the left panel</span>
//                     </div>
//                   ) : (
//                     selectedQuestions.map((q, i) => {
//                       const globalNumber = calculateGlobalQuestionNumber(selectedQuestions, i);
//                       return (
//                         <SortableItem
//                           key={q.question_id}
//                           question={q}
//                           onRemove={handleRemove}
//                           index={i}
//                           globalQuestionNumber={globalNumber}
//                           handleDragOver={handleDragOver}
//                           handleDragStart={handleDragStart}
//                           handleDragEnd={handleDragEnd}
//                           onDrop={handleDrop}
//                         />
//                       );
//                     })
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Detail popup */}
//       {detailPopupQuestion && (
//         <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60]">
//           <div className="absolute inset-0" onClick={() => setDetailPopupQuestion(null)} />
//           <div className="relative bg-white p-6 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto border border-gray-100">
//             <div className="flex justify-between items-center mb-5">
//               <h2 className="text-base font-semibold text-gray-900">Question Details</h2>
//               <button
//                 onClick={() => setDetailPopupQuestion(null)}
//                 className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
//               >
//                 <MdCancel className="w-5 h-5" />
//               </button>
//             </div>
//             <div className="flex gap-3 flex-wrap mb-4">
//               <span className="text-xs font-semibold px-3 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-full">
//                 {getDisplayType(detailPopupQuestion.type)}
//               </span>
//               <span className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
//                 Difficulty: {detailPopupQuestion.difficulty || '—'}
//               </span>
//               <span className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
//                 Marks: {detailPopupQuestion.marks ?? '—'}
//               </span>
//             </div>
//             <div className="prose prose-sm max-w-none text-gray-800 leading-relaxed">
//               <HtmlRenderer html={detailPopupQuestion.question_text} />
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   )
// }

import { useState, useEffect, useRef, useCallback } from 'react'
import { getQuestionById } from '../api/assessment/assessmentApi'
import { fetchQuestions, getQuestionDetailsInBulk, getQuestionsByBatch } from '../api/question/questionApi'
import HtmlRenderer from './HtmlRenderer'
import { toast } from 'react-toastify'
import { VITE_BASE_URL } from '../config/configuration'
import CustomSelect from './Select'
import Spinner from './Spinner'
import { getUserInstituteIds } from '../utils/string'
import { FiRefreshCw, FiChevronLeft, FiChevronRight, FiSearch, FiLayers, FiAlertTriangle } from 'react-icons/fi'
import { MdCancel } from "react-icons/md";
import { HiOutlineViewList } from "react-icons/hi";

const isQuestionInactive = (question) => question?.is_active === false;

const hasInactiveChild = (question) =>
  question?.type === "grouped" &&
  Array.isArray(question?.child_questions) &&
  question.child_questions.some((childQuestion) => isQuestionInactive(childQuestion));

const isSelectionInactive = (question) =>
  isQuestionInactive(question) || hasInactiveChild(question);

// ── Difficulty breakdown (UI display only) ───────────────────────────────
// Counts leaf-level questions by difficulty: a grouped question contributes
// one count per child (using the child's own difficulty), everything else
// contributes one count using its own difficulty. This is purely for the
// "Difficulty Breakdown" chips in CreateTest — it is returned alongside the
// existing `questions` payload in onClose() and is never itself part of the
// question_id / marks / type / child_questions shape that gets sent to the
// API.
const computeManualDifficultyBreakdown = (questions) => {
  return (questions || []).reduce((acc, q) => {
    if (q.type === "grouped" && Array.isArray(q.child_questions) && q.child_questions.length > 0) {
      q.child_questions.forEach((cq) => {
        const key = String(cq.difficulty || 'Unspecified').trim() || 'Unspecified';
        acc[key] = (acc[key] || 0) + 1;
      });
    } else {
      const key = String(q.difficulty || 'Unspecified').trim() || 'Unspecified';
      acc[key] = (acc[key] || 0) + 1;
    }
    return acc;
  }, {});
};

function SortableItem({ question, onRemove, index, globalQuestionNumber, handleDragOver, handleDragStart, handleDragEnd, onDrop }) {
  const getDisplayType = (type) => {
    if (!type || type === "static") return "MCQ";
    return type;
  };

  const displayType = getDisplayType(question.type);
  const childNumbers = question.type === "grouped" && question.child_questions
    ? question.child_questions.map((_, i) => i + 1)
    : [];

  const questionInactive = isQuestionInactive(question);
  const groupHasInactiveChild = hasInactiveChild(question);
  const showInactiveWarning = questionInactive || groupHasInactiveChild;

  return (
    <div
      draggable
      onDragOver={(e) => handleDragOver(e, index)}
      onDragStart={(e) => handleDragStart(e, index)}
      onDragEnd={handleDragEnd}
      onDrop={(e) => onDrop(e, index)}
      className={`w-full bg-white border p-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing flex flex-col gap-3 mb-3 ${showInactiveWarning
        ? 'border-amber-300 bg-amber-50/40'
        : 'border-gray-200'
        }`}
    >
      {showInactiveWarning && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-100 border border-amber-300 text-amber-800 text-xs font-medium">
          <FiAlertTriangle className="flex-shrink-0 mt-0.5" />
          <span>
            {questionInactive
              ? 'This question is currently disabled. Remove it before saving.'
              : 'One or more sub-questions in this group are disabled. Remove or replace them before saving.'}
          </span>
        </div>
      )}

      <div className="flex gap-3 items-start">
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold mt-0.5">
          {globalQuestionNumber}
        </div>
        <div className="flex-1 min-w-0">
          <div className="prose prose-sm max-w-none mb-2 leading-relaxed text-gray-800">
            <HtmlRenderer html={question.question_text} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-blue-700 px-2 py-0.5 bg-blue-50 border border-blue-200 rounded-full">
              {displayType}
            </span>
            <span className="text-gray-500">Difficulty: <span className="font-semibold text-gray-700">{question.difficulty || '—'}</span></span>
            <span className="text-gray-500">Marks: <span className="font-semibold text-gray-700">{question.type === "grouped" ? "N/A" : question.marks}</span></span>
            {questionInactive && (
              <span className="font-semibold text-amber-700 px-2 py-0.5 bg-amber-100 border border-amber-300 rounded-full">
                Disabled
              </span>
            )}
          </div>

          {question.type === "grouped" && question.child_questions?.map((childQ, idx) => {
            const childDisplayType = getDisplayType(childQ.type);
            const childInactive = isQuestionInactive(childQ);
            return (
              <div
                key={childQ.question_id || idx}
                className={`ml-2 mt-3 p-3 border-l-4 rounded-r-lg ${childInactive
                  ? 'border-amber-400 bg-amber-100/60'
                  : 'border-blue-300 bg-blue-50/60'
                  }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                    #{childQ.question_id}
                  </span>
                  <span className="font-bold text-xs text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    {globalQuestionNumber}.{childNumbers[idx]}
                  </span>
                  {childInactive && (
                    <span className="flex items-center gap-1 font-semibold text-xs text-amber-700 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                      <FiAlertTriangle className="text-[11px]" /> Disabled
                    </span>
                  )}
                </div>
                <div className="prose prose-sm max-w-none mb-1.5 text-sm leading-relaxed">
                  <HtmlRenderer html={childQ.question_text} />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-red-600 px-2 py-0.5 bg-red-50 border border-red-200 rounded-full">{childDisplayType}</span>
                  <span className="text-gray-500">Difficulty: <span className="font-semibold text-gray-700">{childQ.difficulty}</span></span>
                  <span className="text-gray-500">Marks: <span className="font-semibold text-gray-700">{childQ.marks}</span></span>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => onRemove(question.question_id)}
          className="flex-shrink-0 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
          title="Remove question"
        >
          <MdCancel className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}


export default function QuestionPopup({ isOpen, onClose, popupData }) {
  const [detailPopupQuestion, setDetailPopupQuestion] = useState(null)
  const [allQuestions, setAllQuestions] = useState([])
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 0, totalCount: 0, pageSize: 20 })
  const [selectedQuestions, setSelectedQuestions] = useState([])
  const [draggedIndex, setDraggedIndex] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMarks, setFilterMarks] = useState('')
  const [filter2, setFilter2] = useState('')
  const [fourthLevelLoading, setFourthLevelLoading] = useState(false)
  const [fourthLevelDisplay, setFourthLevelDisplay] = useState(false)
  const [levelThreeListing, setLevelThreeListing] = useState([])
  const [levelFourListing, setLevelFourListing] = useState([])
  const [batchId, setBatchId] = useState('')
  const [batchLoading, setBatchLoading] = useState(false)

  const hasInitializedRef = useRef(false)
  const [selectedLevelThree, setSelectedLevelThree] = useState(null)
  const [selectedLevelFour, setSelectedLevelFour] = useState(null)

  const section = popupData.sections?.[popupData.sectionIndex]
  const levelDropdownConfig = { key: 'id', label: 'name' }

  const getDisplayType = (type) => {
    if (!type || type === "static") return "MCQ";
    return type;
  };

  const getDefaultSelectedLevel = (data, selectedId) => {
    if (!selectedId) return null
    const selectedItem = data?.find(item => String(item.id) === String(selectedId))
    return selectedItem ? { value: selectedItem.id, label: selectedItem.name } : null
  }

  const calculateGlobalQuestionNumber = (questions, targetIndex) => {
    let currentNumber = 1;
    for (let i = 0; i < targetIndex; i++) {
      const q = questions[i];
      if (q.type === "grouped" && q.child_questions) {
        currentNumber += q.child_questions.length - 1;
      }
      currentNumber += 1;
    }
    return currentNumber;
  };

  const isQuestionSelected = useCallback((questionId) => {
    return selectedQuestions.some(q => q.question_id === questionId)
  }, [selectedQuestions]);

  const fetchQuestionsData = useCallback(async (filters = {}, page = 1) => {
    try {
      setLoading(true)
      const payload = {
        ...filters,
        page,
        pageSize: 20,
        institute_id: JSON.parse(localStorage.getItem('userData'))?.role === 2
          ? getUserInstituteIds().join(',')
          : popupData.institute_id,
        searchTerm: searchQuery || undefined,
        marks: filterMarks || undefined,
        difficulty: filter2 || undefined
      }

      const data = await fetchQuestions(payload)
      const processedQuestions = (data.data || []).map(q => ({
        ...q,
        type: getDisplayType(q.type)
      }))

      setAllQuestions(processedQuestions)
      setPagination({
        currentPage: data.currentPage || page,
        totalPages: data.totalPages || 1,
        totalCount: data.count || 0,
        pageSize: data.pageSize || 20
      })

      return processedQuestions
    } catch (error) {
      toast.error('Unable to fetch questions')
      return []
    } finally {
      setLoading(false)
    }
  }, [searchQuery, filterMarks, filter2, popupData.institute_id])

  useEffect(() => {
    if (!isOpen || hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    if (section?.question_selection_rule === 'manual') {
      const initialQuestionsList = (section.questions || []).map(q => q.question_id);

      if (initialQuestionsList.length > 0) {
        getQuestionDetailsInBulk(initialQuestionsList.join(','))
          .then(response => {
            if (response?.success && response?.data && Array.isArray(response.data)) {
              const enrichedQuestions = response.data.map((apiQuestion) => {
                const originalQuestion = section.questions?.find(q => q.question_id === apiQuestion.question_id);
                return {
                  ...apiQuestion,
                  marks: originalQuestion?.marks ?? apiQuestion.marks ?? 0,
                  difficulty: originalQuestion?.difficulty ?? apiQuestion.difficulty ?? '',
                  type: getDisplayType(apiQuestion.type),
                  is_active: apiQuestion.is_active
                };
              });
              setSelectedQuestions(enrichedQuestions);
            } else {
              const fallbackQuestions = (section.questions || []).map(q => ({
                ...q,
                marks: q.marks ?? 0,
                difficulty: q.difficulty ?? '',
                type: getDisplayType(q.type),
                is_active: q.is_active
              }));
              setSelectedQuestions(fallbackQuestions);
            }
          })
          .catch(() => {
            toast.error('Failed to fetch question details');
            const fallbackQuestions = (section.questions || []).map(q => ({
              ...q,
              marks: q.marks ?? 0,
              difficulty: q.difficulty ?? '',
              type: getDisplayType(q.type),
              is_active: q.is_active
            }));
            setSelectedQuestions(fallbackQuestions);
          });
      } else {
        setSelectedQuestions([]);
      }
    } else {
      setSelectedQuestions([]);
    }

    const levelThree = popupData.level3 && levelThreeListing.length > 0
      ? getDefaultSelectedLevel(levelThreeListing, popupData.level3)
      : popupData.level3 ? { value: popupData.level3, label: "" } : null;
    const levelFour = popupData.level4 && levelFourListing.length > 0
      ? getDefaultSelectedLevel(levelFourListing, popupData.level4)
      : popupData.level4 ? { value: popupData.level4, label: "" } : null;

    setSelectedLevelThree(levelThree);
    setSelectedLevelFour(levelFour);
    fetchInitialData();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      hasInitializedRef.current = false;
      setFourthLevelDisplay(false);
      setDetailPopupQuestion(null);
      setSelectedQuestions([]);
      setAllQuestions([]);
      setBatchId('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (popupData.level3 && levelThreeListing.length > 0 && (!selectedLevelThree || !selectedLevelThree.label)) {
      setSelectedLevelThree(getDefaultSelectedLevel(levelThreeListing, popupData.level3))
    }
    if (popupData.level4 && levelFourListing.length > 0 && (!selectedLevelFour || !selectedLevelFour.label)) {
      setSelectedLevelFour(getDefaultSelectedLevel(levelFourListing, popupData.level4))
    }
  }, [levelThreeListing, levelFourListing, popupData.level3, popupData.level4, selectedLevelThree, selectedLevelFour])

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true)
      const filters = {
        level1: section.level1,
        level2: section.level2,
        level3: popupData.level3 || section.level3,
        level4: popupData.level4 || section.level4,
      }
      await fetchLevels(3, section.level2)
      await fetchQuestionsData(filters, 1)
    } catch {
      toast.error('Failed to load questions')
    } finally {
      setLoading(false)
    }
  }, [section?.level1, section?.level2, section?.level3, section?.level4, popupData?.level3, popupData?.level4])

  const fetchLevels = async (type, levelId) => {
    try {
      if (type === 4) setFourthLevelLoading(true)
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`
        }
      })
      const formattedData = await response.json()
      if (type === 3) {
        setLevelThreeListing(formattedData.data[0].sublevels || [])
      } else {
        setLevelFourListing(formattedData.data[0].sublevels || [])
      }
    } finally {
      if (type === 4) setFourthLevelLoading(false)
    }
  }

  useEffect(() => {
    if (!isOpen) return
    const filters = {
      level1: section.level1,
      level2: section.level2,
      level3: selectedLevelThree?.value || null,
      level4: selectedLevelFour?.value || null,
    }
    fetchQuestionsData(filters, 1)
  }, [selectedLevelThree?.value, selectedLevelFour?.value, searchQuery, filterMarks, filter2])

  const handlePageChange = (page) => {
    const filters = {
      level1: section.level1,
      level2: section.level2,
      level3: selectedLevelThree?.value || null,
      level4: selectedLevelFour?.value || null,
    }
    fetchQuestionsData(filters, page)
  }

  const handleDragStart = (e, index) => setDraggedIndex(index)
  const handleDragOver = (e, index) => e.preventDefault()
  const handleDragEnd = () => setDraggedIndex(null)
  const handleDrop = (e, targetIndex) => {
    e.preventDefault()
    if (draggedIndex === null) return
    const dragged = selectedQuestions[draggedIndex]
    const updated = [...selectedQuestions]
    updated.splice(draggedIndex, 1)
    updated.splice(targetIndex, 0, dragged)
    setSelectedQuestions(updated)
    setDraggedIndex(null)
  }

  const handleAddQuestion = (q) => {
    const displayQuestion = { ...q, type: getDisplayType(q.type) };
    if (!selectedQuestions.find((x) => x.question_id === displayQuestion.question_id)) {
      setSelectedQuestions([...selectedQuestions, displayQuestion])
    }
  }

  const handleRemove = (id) => {
    setSelectedQuestions((prev) => prev.filter((q) => q.question_id !== id))
  }

  // ── Batch fetch ──────────────────────────────────────────────────────────
  const handleFetchByBatch = async () => {
    const trimmed = batchId.trim()
    if (!trimmed) {
      toast.warning('Please enter a Batch ID')
      return
    }
    try {
      setBatchLoading(true)
      const response = await getQuestionsByBatch(trimmed)
      if (response?.success && Array.isArray(response.data)) {
        const newQuestions = response.data.map(q => ({
          ...q,
          type: getDisplayType(q.type)
        }))
        // Add only questions not already selected
        setSelectedQuestions(prev => {
          const existingIds = new Set(prev.map(q => q.question_id))
          const fresh = newQuestions.filter(q => !existingIds.has(q.question_id))
          return [...prev, ...fresh]
        })
        toast.success(`${newQuestions.length} question(s) loaded from batch`)
      } else {
        toast.error(response?.message || 'No questions found for this batch')
      }
    } catch {
      toast.error('Failed to fetch questions by batch')
    } finally {
      setBatchLoading(false)
    }
  }
  // ─────────────────────────────────────────────────────────────────────────

  // True when at least one currently selected question (or a child of a
  // grouped question) has is_active === false. Used to block closing the
  // modal until the offending question(s) are removed.
  const hasInactiveSelection = selectedQuestions.some(isSelectionInactive);

  const handleClose = () => {
    if (hasInactiveSelection) {
      toast.error('Remove disabled questions before saving this section.')
      return
    }

    let globalOrder = 1;
    const formatted = selectedQuestions.map((q) => ({
      question_id: q.question_id,
      order: globalOrder++,
      marks: q.marks,
      difficulty: q.difficulty,
      type: q.type,
      child_questions: q.type === "grouped" && q.child_questions?.map(cq => ({
        question_id: cq.question_id,
        order: globalOrder++,
        marks: cq.marks,
        type: cq.type,
      }))
    }));

    const totalMarks = selectedQuestions.reduce((sum, q) => {
      if (q.type === "grouped" && q.child_questions && Array.isArray(q.child_questions)) {
        return sum + q.child_questions.reduce((cs, cq) => cs + (Number(cq.marks) || 0), 0);
      }
      return sum + (Number(q.marks) || 0);
    }, 0);

    const totalQuestions = selectedQuestions.reduce((count, q) => {
      if (q.type === "grouped" && q.child_questions && Array.isArray(q.child_questions)) {
        return count + (q.child_questions.length || 0);
      }
      return count + 1;
    }, 0);

    // UI-only: counts by difficulty, computed from the live selection state
    // (which still has per-child difficulty, unlike `formatted` above).
    // CreateTest stores this on the section purely for display and strips
    // it back out before building any API payload.
    const difficultyBreakdown = computeManualDifficultyBreakdown(selectedQuestions);

    onClose(
      {
        sectionIndex: popupData.sectionIndex,
        total_questions: totalQuestions,
        marks: totalMarks,
        questions: formatted,
        level3: selectedLevelThree ? selectedLevelThree.value : null,
        level4: selectedLevelFour ? selectedLevelFour.value : null,
        difficulty_breakdown: difficultyBreakdown,
      },
      'non-coding'
    );
  };

  const openDetailPopup = (q) => {
    getQuestionById(q.question_id)
      .then((data) => setDetailPopupQuestion(data.data))
      .catch(() => toast.error('Failed to load question details'))
  }

  const filteredQuestions = allQuestions.filter((q) => {
    const matchSearch = q.question_text.toLowerCase().includes(searchQuery.toLowerCase())
    const matchMarks = filterMarks ? q.marks === parseInt(filterMarks) : true
    const matchDifficulty = filter2 ? q.difficulty?.toLowerCase() === filter2.toLowerCase() : true
    return matchSearch && matchMarks && matchDifficulty
  })

  const handleLevelThreeChange = async (opt) => {
    setSelectedLevelThree(opt)
    setSelectedLevelFour(null)
    setFourthLevelDisplay(false)
    await fetchLevels(4, opt.value)
    setFourthLevelDisplay(true)
  }

  const handleLevelFourChange = (opt) => setSelectedLevelFour(opt)

  const handleReset = () => {
    setSelectedLevelThree(null)
    setSelectedLevelFour(null)
    setLevelFourListing([])
    setFourthLevelDisplay(false)
    setSearchQuery('')
    setFilterMarks('')
    setFilter2('')
    const filters = {
      level1: section.level1,
      level2: section.level2,
      level3: null,
      level4: null,
    }
    fetchQuestionsData(filters, 1)
  }

  const totalSelectedCount = selectedQuestions.reduce((total, q) => {
    if (q.type === "grouped" && Array.isArray(q.child_questions)) {
      return total + Math.max(0, q.child_questions.length);
    }
    return total + 1;
  }, 0);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => {
              if (hasInactiveSelection) {
                toast.error('Remove disabled questions before saving this section.')
                return
              }
              handleClose()
            }}
          />

          {/* Modal */}
          <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-[1400px] h-[92vh] flex flex-col overflow-hidden border border-gray-100">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <HiOutlineViewList className="text-white text-base" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-gray-900">Select & Arrange Questions</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Browse, filter, and drag to reorder</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                disabled={hasInactiveSelection}
                title={hasInactiveSelection ? 'Remove disabled questions before saving' : undefined}
                className={`flex items-center gap-2 px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors ${hasInactiveSelection
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
                  }`}
              >
                Save & Close
              </button>
            </div>

            {hasInactiveSelection && (
              <div className="flex items-center gap-2 px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-amber-800 text-xs font-medium flex-shrink-0">
                <FiAlertTriangle className="flex-shrink-0" />
                <span>Some selected questions are disabled. Remove them from the right panel to save and close this section.</span>
              </div>
            )}

            {/* Body — two columns */}
            <div className="flex flex-1 gap-0 overflow-hidden">

              {/* ── LEFT PANEL ── */}
              <div className="flex flex-col w-1/2 border-r border-gray-100 overflow-hidden">

                {/* Filter bar */}
                <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex-shrink-0 space-y-3">

                  {/* Row 1: search + marks + difficulty */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                      <input
                        type="text"
                        placeholder="Search questions…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <input
                      type="number"
                      placeholder="Marks"
                      value={filterMarks}
                      onChange={(e) => setFilterMarks(e.target.value)}
                      className="w-24 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <select
                      value={filter2}
                      onChange={(e) => setFilter2(e.target.value)}
                      className="w-36 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">All Difficulty</option>
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                    <button
                      onClick={handleReset}
                      title="Reset filters"
                      className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 hover:border-gray-300 transition"
                    >
                      <FiRefreshCw className="text-sm" />
                      <span>Reset</span>
                    </button>
                  </div>

                  {/* Row 2: level dropdowns */}
                  {(levelThreeListing.length > 0 || fourthLevelDisplay) && (
                    <div className="flex gap-2 items-center">
                      {levelThreeListing.length > 0 && (
                        <div className="flex-1">
                          <CustomSelect
                            label="Level 3"
                            data={levelThreeListing}
                            config={levelDropdownConfig}
                            onSelect={handleLevelThreeChange}
                            value={selectedLevelThree}
                            defaultValue={getDefaultSelectedLevel(levelThreeListing, section.level3)}
                          />
                        </div>
                      )}
                      {fourthLevelDisplay && (
                        fourthLevelLoading ? <Spinner /> :
                          levelFourListing.length > 0 && (
                            <div className="flex-1">
                              <CustomSelect
                                label="Level 4"
                                data={levelFourListing}
                                config={levelDropdownConfig}
                                onSelect={handleLevelFourChange}
                                value={selectedLevelFour}
                                defaultValue={getDefaultSelectedLevel(levelFourListing, section.level4)}
                              />
                            </div>
                          )
                      )}
                    </div>
                  )}

                  {/* Row 3: Batch ID */}
                  <div className="flex gap-2 items-center">
                    <div className="relative flex-1">
                      <FiLayers className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                      <input
                        type="text"
                        placeholder="Enter Batch ID to load questions…"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleFetchByBatch()}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <button
                      onClick={handleFetchByBatch}
                      disabled={batchLoading || !batchId.trim()}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                    >
                      {batchLoading
                        ? <><Spinner /><span>Loading…</span></>
                        : <span>Get Questions</span>
                      }
                    </button>
                  </div>
                </div>

                {/* Question list */}
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center h-40 gap-3 text-gray-400">
                      <Spinner />
                      <span className="text-sm">Loading questions…</span>
                    </div>
                  ) : filteredQuestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-400">
                      <FiSearch className="text-2xl" />
                      <span className="text-sm">No questions found</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredQuestions.map((q) => {
                        const added = isQuestionSelected(q.question_id)
                        const displayType = getDisplayType(q.type);
                        return (
                          <div
                            key={q.question_id}
                            className={`bg-white border rounded-xl p-3.5 transition-all duration-150 ${added
                              ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-50'
                              : 'border-gray-200 hover:border-blue-300 hover:shadow-sm cursor-pointer'
                              }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1.5">
                                  <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                    #{q.question_id}
                                  </span>
                                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${q.type === 'grouped' ? 'text-purple-700 bg-purple-50 border-purple-200' : 'text-blue-700 bg-blue-50 border-blue-200'}`}>
                                    {displayType}
                                  </span>
                                  {q.difficulty && (
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${q.difficulty === 'easy' ? 'bg-green-50 text-green-700' : q.difficulty === 'hard' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}`}>
                                      {q.difficulty}
                                    </span>
                                  )}
                                  <span className="text-xs text-gray-400 ml-auto">{q.marks} marks</span>
                                </div>
                                <div className="prose prose-sm max-w-none text-gray-700 leading-snug line-clamp-2">
                                  <HtmlRenderer html={q.question_text} />
                                </div>
                              </div>
                              <div className="flex flex-col gap-1.5 flex-shrink-0">
                                <button
                                  onClick={() => handleAddQuestion(q)}
                                  disabled={added}
                                  className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                  {added ? 'Added' : 'Add'}
                                </button>
                                <button
                                  onClick={() => openDetailPopup(q)}
                                  className="px-3 py-1.5 text-xs font-medium border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                  View
                                </button>
                              </div>
                            </div>

                            {q.type === "grouped" && q.child_questions?.map((childQ, idx) => {
                              const childDisplayType = getDisplayType(childQ.type);
                              return (
                                <div key={idx} className="mt-2.5 ml-3 p-2.5 border-l-2 border-blue-200 bg-blue-50/50 rounded-r-lg">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="bg-slate-700 text-white text-xs font-semibold px-2 py-0.5 rounded-full">#{childQ.question_id}</span>
                                    <span className="text-xs font-semibold text-red-600 px-2 py-0.5 bg-red-50 border border-red-200 rounded-full">{childDisplayType}</span>
                                  </div>
                                  <div className="prose prose-sm max-w-none text-sm text-gray-600 leading-snug line-clamp-2">
                                    <HtmlRenderer html={childQ.question_text} />
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Pagination */}
                  {!loading && pagination.totalPages > 1 && (
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalCount} total
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handlePageChange(pagination.currentPage - 1)}
                          disabled={pagination.currentPage === 1}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          <FiChevronLeft /> Prev
                        </button>
                        <span className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg border border-blue-100">
                          {pagination.currentPage}
                        </span>
                        <button
                          onClick={() => handlePageChange(pagination.currentPage + 1)}
                          disabled={pagination.currentPage === pagination.totalPages}
                          className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                        >
                          Next <FiChevronRight />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ── RIGHT PANEL ── */}
              <div className="flex flex-col w-1/2 overflow-hidden bg-slate-50/50">

                {/* Right header */}
                <div className="px-5 py-4 border-b border-gray-100 bg-white flex items-center justify-between flex-shrink-0">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Selected Questions</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Drag to reorder · {totalSelectedCount} question{totalSelectedCount !== 1 ? 's' : ''} selected</p>
                  </div>
                  {selectedQuestions.length > 0 && (
                    <span className="text-xs font-semibold bg-blue-600 text-white px-2.5 py-1 rounded-full">
                      {totalSelectedCount}
                    </span>
                  )}
                </div>

                {/* Selected list */}
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {selectedQuestions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-300">
                      <HiOutlineViewList className="text-4xl" />
                      <span className="text-sm">No questions selected yet</span>
                      <span className="text-xs text-gray-300">Add questions from the left panel</span>
                    </div>
                  ) : (
                    selectedQuestions.map((q, i) => {
                      const globalNumber = calculateGlobalQuestionNumber(selectedQuestions, i);
                      return (
                        <SortableItem
                          key={q.question_id}
                          question={q}
                          onRemove={handleRemove}
                          index={i}
                          globalQuestionNumber={globalNumber}
                          handleDragOver={handleDragOver}
                          handleDragStart={handleDragStart}
                          handleDragEnd={handleDragEnd}
                          onDrop={handleDrop}
                        />
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail popup */}
      {detailPopupQuestion && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="absolute inset-0" onClick={() => setDetailPopupQuestion(null)} />
          <div className="relative bg-white p-6 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[85vh] overflow-y-auto border border-gray-100">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-base font-semibold text-gray-900">Question Details</h2>
              <button
                onClick={() => setDetailPopupQuestion(null)}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
              >
                <MdCancel className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-3 flex-wrap mb-4">
              <span className="text-xs font-semibold px-3 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-full">
                {getDisplayType(detailPopupQuestion.type)}
              </span>
              <span className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
                Difficulty: {detailPopupQuestion.difficulty || '—'}
              </span>
              <span className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
                Marks: {detailPopupQuestion.marks ?? '—'}
              </span>
            </div>
            <div className="prose prose-sm max-w-none text-gray-800 leading-relaxed">
              <HtmlRenderer html={detailPopupQuestion.question_text} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}