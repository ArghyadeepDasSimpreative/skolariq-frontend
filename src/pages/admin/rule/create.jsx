// import { useState, useEffect, useMemo } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { toast } from 'react-toastify';
// import { VITE_BASE_URL } from '../../../config/configuration';
// import RootLayout from '../../../components/RootLayout';
// import ErrorComponent from '../../../components/ErrorComponent';
// import Spinner from '../../../components/Spinner';
// import CustomSelect from '../../../components/Select';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import {
//     createRuleSet,
//     getDifficulties,
//     checkQuestionAvailability
// } from '../../../api/question/questionApi';
// import { FiChevronRight } from 'react-icons/fi';

// const config = {
//     label: 'name',
//     key: 'child_institute_id',
// };

// const levelStyles = {
//     1: {
//         container: 'bg-blue-50 border-blue-200',
//         text: 'text-blue-800',
//         dot: 'bg-blue-400',
//         badge: 'bg-blue-100 text-blue-700',
//     },
//     2: {
//         container: 'bg-emerald-50 border-emerald-200',
//         text: 'text-emerald-800',
//         dot: 'bg-emerald-400',
//         badge: 'bg-emerald-100 text-emerald-700',
//     },
//     3: {
//         container: 'bg-amber-50 border-amber-200',
//         text: 'text-amber-800',
//         dot: 'bg-amber-400',
//         badge: 'bg-amber-100 text-amber-700',
//     },
//     4: {
//         container: 'bg-purple-50 border-purple-200',
//         text: 'text-purple-800',
//         dot: 'bg-purple-400',
//         badge: 'bg-purple-100 text-purple-700',
//     },
// };

// const CreateRuleSet = () => {
//     const [pageLoading, setPageLoading] = useState(true);
//     const [error, setError] = useState('');

//     const [institutes, setInstitutes] = useState([]);
//     const [selectedInstitute, setSelectedInstitute] = useState(null);

//     const [difficulties, setDifficulties] = useState([]);
//     const [treeData, setTreeData] = useState([]);
//     const [collapsedNodeIds, setCollapsedNodeIds] = useState([]);

//     const [setName, setSetName] = useState('');
//     const [ruleInputs, setRuleInputs] = useState({});
//     const [isSubmitting, setIsSubmitting] = useState(false);

//     useEffect(() => {
//         initPage();
//     }, []);

//     const initPage = async () => {
//         try {
//             setPageLoading(true);
//             setError('');

//             const [instituteRes, difficultyRes] = await Promise.all([
//                 fetchInstitutes(),
//                 getDifficulties(),
//             ]);

//             if (instituteRes?.success) {
//                 setInstitutes([
//                     {
//                         name: 'All institutes',
//                         child_institute_id: 0,
//                     },
//                     ...(instituteRes.data.rows || []),
//                 ]);
//             } else {
//                 toast.error(
//                     instituteRes?.message ||
//                     'Failed to fetch institutes'
//                 );
//             }

//             if (difficultyRes?.success) {
//                 setDifficulties(difficultyRes.data || []);
//             } else {
//                 toast.error(
//                     difficultyRes?.message ||
//                     'Failed to fetch difficulties'
//                 );
//             }
//         } catch (err) {
//             setError(
//                 err?.message ||
//                 'Something went wrong while loading this page'
//             );
//         } finally {
//             setPageLoading(false);
//         }
//     };

//     const fetchLevelsForInstitute = async (instituteId) => {
//         const token = localStorage.getItem('access_token');

//         try {
//             setError('');

//             const response = await fetch(
//                 `${VITE_BASE_URL}/child-institutes/all-levels?institute_id=${instituteId}`,
//                 {
//                     headers: {
//                         'Content-Type': 'application/json',
//                         Authorization: `Bearer ${token}`,
//                     },
//                 }
//             );

//             const data = await response.json();

//             if (!response.ok) {
//                 throw new Error(
//                     data?.message || 'Failed to fetch levels'
//                 );
//             }

//             if (Array.isArray(data.data.tree)) {
//                 const addIds = (nodes) =>
//                     nodes.map((node) => ({
//                         ...node,
//                         id:
//                             node.id ||
//                             `${Date.now()}-${Math.random()}`,
//                         sublevels: node.sublevels
//                             ? addIds(node.sublevels)
//                             : [],
//                     }));

//                 setTreeData(addIds(data.data.tree));
//             } else {
//                 throw new Error(
//                     'Invalid data format: Expected an array of levels'
//                 );
//             }
//         } catch (err) {
//             setTreeData([]);
//             toast.error(
//                 `Error fetching levels: ${err.message}`
//             );
//         }
//     };

//     const handleInstituteSelect = (institute) => {
//         setSelectedInstitute(institute);
//         setRuleInputs({});
//         setCollapsedNodeIds([]);

//         if (institute && institute.value) {
//             fetchLevelsForInstitute(institute.value);
//         } else {
//             setTreeData([]);
//         }
//     };

//     const toggleCollapse = (id) => {
//         setCollapsedNodeIds((prev) =>
//             prev.includes(id)
//                 ? prev.filter((item) => item !== id)
//                 : [...prev, id]
//         );
//     };

//     const normalizeRuleValue = (value) => {
//         if (
//             value &&
//             typeof value === 'object' &&
//             !Array.isArray(value)
//         ) {
//             return {
//                 question_count:
//                     value.question_count !== undefined &&
//                         value.question_count !== null
//                         ? value.question_count
//                         : '',
//                 marks_per_question:
//                     value.marks_per_question !== undefined &&
//                         value.marks_per_question !== null
//                         ? value.marks_per_question
//                         : '',
//             };
//         }

//         /*
//          * Backward compatibility for the previous state format,
//          * where the value was only the question count.
//          */
//         if (
//             value !== undefined &&
//             value !== null &&
//             value !== ''
//         ) {
//             return {
//                 question_count: value,
//                 marks_per_question: 1,
//             };
//         }

//         return {
//             question_count: '',
//             marks_per_question: '',
//         };
//     };

//     const getRuleValue = (levelId, difficultyId) => {
//         return normalizeRuleValue(
//             ruleInputs?.[levelId]?.[difficultyId]
//         );
//     };

//     const handleRuleInputChange = (
//         levelId,
//         difficultyId,
//         field,
//         value
//     ) => {
//         setRuleInputs((prev) => {
//             const next = { ...prev };
//             const levelKey = String(levelId);
//             const difficultyKey = String(difficultyId);

//             const existingLevel = {
//                 ...(next[levelKey] || {}),
//             };

//             const existingRule = normalizeRuleValue(
//                 existingLevel[difficultyKey]
//             );

//             let normalizedValue = '';

//             if (
//                 value !== '' &&
//                 value !== null &&
//                 value !== undefined
//             ) {
//                 const numericValue = Number(value);
//                 normalizedValue = Number.isNaN(numericValue)
//                     ? ''
//                     : numericValue;
//             }

//             const updatedRule = {
//                 ...existingRule,
//                 [field]: normalizedValue,
//             };

//             /*
//              * When question count is first entered, default marks to 1.
//              * The payload still explicitly sends marks_per_question.
//              */
//             if (
//                 field === 'question_count' &&
//                 Number(normalizedValue) > 0 &&
//                 (
//                     updatedRule.marks_per_question === '' ||
//                     updatedRule.marks_per_question === null ||
//                     updatedRule.marks_per_question === undefined
//                 )
//             ) {
//                 updatedRule.marks_per_question = 1;
//             }

//             const hasQuestionCount =
//                 updatedRule.question_count !== '' &&
//                 updatedRule.question_count !== null &&
//                 updatedRule.question_count !== undefined;

//             const hasMarks =
//                 updatedRule.marks_per_question !== '' &&
//                 updatedRule.marks_per_question !== null &&
//                 updatedRule.marks_per_question !== undefined;

//             if (!hasQuestionCount && !hasMarks) {
//                 delete existingLevel[difficultyKey];
//             } else {
//                 existingLevel[difficultyKey] = updatedRule;
//             }

//             if (Object.keys(existingLevel).length === 0) {
//                 delete next[levelKey];
//             } else {
//                 next[levelKey] = existingLevel;
//             }

//             return next;
//         });
//     };

//     const totalConfiguredRules = useMemo(() => {
//         let count = 0;

//         Object.values(ruleInputs).forEach(
//             (difficultyMap) => {
//                 Object.values(difficultyMap).forEach(
//                     (value) => {
//                         const normalized =
//                             normalizeRuleValue(value);

//                         if (
//                             Number(
//                                 normalized.question_count
//                             ) > 0
//                         ) {
//                             count += 1;
//                         }
//                     }
//                 );
//             }
//         );

//         return count;
//     }, [ruleInputs]);

//     const buildPayload = () => {
//         const rules = [];

//         Object.entries(ruleInputs).forEach(
//             ([levelId, difficultyMap]) => {
//                 Object.entries(difficultyMap).forEach(
//                     ([difficultyId, value]) => {
//                         const normalized =
//                             normalizeRuleValue(value);

//                         const questionCount = Number(
//                             normalized.question_count
//                         );

//                         const marksPerQuestion = Number(
//                             normalized.marks_per_question
//                         );

//                         if (questionCount > 0) {
//                             rules.push({
//                                 leaf_level: Number(levelId),
//                                 difficulty:
//                                     Number(difficultyId),
//                                 question_count:
//                                     questionCount,
//                                 marks_per_question:
//                                     marksPerQuestion,
//                             });
//                         }
//                     }
//                 );
//             }
//         );

//         return {
//             institute_id:
//                 selectedInstitute?.value ?? 0,
//             set_name: setName.trim(),
//             rules,
//         };
//     };

//     const validateRules = () => {
//         for (const [levelId, difficultyMap] of Object.entries(
//             ruleInputs
//         )) {
//             for (const [
//                 difficultyId,
//                 value,
//             ] of Object.entries(difficultyMap)) {
//                 const normalized =
//                     normalizeRuleValue(value);

//                 const questionCount = Number(
//                     normalized.question_count
//                 );

//                 const marksPerQuestion = Number(
//                     normalized.marks_per_question
//                 );

//                 if (
//                     normalized.question_count !== '' &&
//                     (
//                         !Number.isInteger(questionCount) ||
//                         questionCount <= 0
//                     )
//                 ) {
//                     return {
//                         valid: false,
//                         message:
//                             'Question count must be a positive whole number.',
//                     };
//                 }

//                 if (questionCount > 0) {
//                     if (
//                         normalized.marks_per_question === '' ||
//                         normalized.marks_per_question === null ||
//                         normalized.marks_per_question === undefined
//                     ) {
//                         return {
//                             valid: false,
//                             message:
//                                 'Please enter marks per question for every configured rule.',
//                         };
//                     }

//                     if (
//                         !Number.isInteger(
//                             marksPerQuestion
//                         ) ||
//                         marksPerQuestion <= 0
//                     ) {
//                         return {
//                             valid: false,
//                             message:
//                                 'Marks per question must be a positive whole number.',
//                         };
//                     }
//                 }

//                 if (
//                     !Number.isInteger(Number(levelId)) ||
//                     !Number.isInteger(
//                         Number(difficultyId)
//                     )
//                 ) {
//                     return {
//                         valid: false,
//                         message:
//                             'One of the configured rules is invalid.',
//                     };
//                 }
//             }
//         }

//         return {
//             valid: true,
//         };
//     };

//     const handleSubmit = async () => {
//         if (!setName.trim()) {
//             toast.error(
//                 'Please enter a rule set name'
//             );
//             return;
//         }

//         if (!selectedInstitute) {
//             toast.error(
//                 'Please select an institute'
//             );
//             return;
//         }

//         if (
//             !selectedInstitute.value ||
//             Number(selectedInstitute.value) <= 0
//         ) {
//             toast.error(
//                 'Please select a valid institute'
//             );
//             return;
//         }

//         const validation = validateRules();

//         if (!validation.valid) {
//             toast.error(validation.message);
//             return;
//         }

//         const payload = buildPayload();

//         if (payload.rules.length === 0) {
//             toast.error(
//                 'Please enter at least one question count against a level and difficulty'
//             );
//             return;
//         }

//         try {
//             setIsSubmitting(true);

//             const response =
//                 await createRuleSet(payload);

//             if (response?.success) {
//                 toast.success(
//                     'Rule set created successfully'
//                 );
//                 setSetName('');
//                 setRuleInputs({});
//             } else {
//                 toast.error(
//                     response?.message ||
//                     'Failed to create rule set'
//                 );
//             }
//         } catch (err) {
//             toast.error(
//                 err?.message ||
//                 'Error creating rule set'
//             );
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     const renderTree = (nodes, depth = 1) => {
//         const currentLevelStyle =
//             levelStyles[depth] ||
//             levelStyles[4];

//         return (
//             <ul className="ml-4 mt-2 border-l border-slate-200 pl-4">
//                 {nodes.map((node) => {
//                     const isCollapsed =
//                         collapsedNodeIds.includes(
//                             node.id
//                         );

//                     const hasChildren =
//                         node.sublevels &&
//                         node.sublevels.length > 0;

//                     const activeCount =
//                         ruleInputs[node.id]
//                             ? Object.values(
//                                 ruleInputs[node.id]
//                             ).filter((value) => {
//                                 const normalized =
//                                     normalizeRuleValue(
//                                         value
//                                     );

//                                 return (
//                                     Number(
//                                         normalized.question_count
//                                     ) > 0
//                                 );
//                             }).length
//                             : 0;

//                     return (
//                         <li
//                             key={node.id}
//                             className="mb-2"
//                         >
//                             <div
//                                 className={`inline-flex flex-wrap items-center gap-2 rounded-md border px-2.5 py-1.5 ${currentLevelStyle.container}`}
//                             >
//                                 {hasChildren ? (
//                                     <button
//                                         type="button"
//                                         onClick={() =>
//                                             toggleCollapse(
//                                                 node.id
//                                             )
//                                         }
//                                         className="flex items-center justify-center w-5 h-5 rounded text-slate-400 hover:bg-white/70 hover:text-slate-600 transition-colors"
//                                     >
//                                         <motion.span
//                                             animate={{
//                                                 rotate: isCollapsed
//                                                     ? 0
//                                                     : 90,
//                                             }}
//                                             transition={{
//                                                 duration: 0.2,
//                                                 ease: 'easeInOut',
//                                             }}
//                                             className="flex"
//                                         >
//                                             <FiChevronRight
//                                                 size={14}
//                                             />
//                                         </motion.span>
//                                     </button>
//                                 ) : (
//                                     <span className="w-5 h-5 flex items-center justify-center">
//                                         <span
//                                             className={`w-1.5 h-1.5 rounded-full ${currentLevelStyle.dot}`}
//                                         />
//                                     </span>
//                                 )}

//                                 <span
//                                     className={`font-medium text-sm ${currentLevelStyle.text}`}
//                                 >
//                                     {node.name}
//                                 </span>

//                                 <span
//                                     className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${currentLevelStyle.badge}`}
//                                 >
//                                     Level {depth}
//                                 </span>

//                                 {activeCount > 0 && (
//                                     <span className="inline-flex items-center text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
//                                         {activeCount} set
//                                     </span>
//                                 )}
//                             </div>

//                             {depth > 1 && (
//                                 <div className="flex flex-wrap items-end gap-3 mt-2 ml-7">
//                                     {difficulties.map(
//                                         (difficulty) => {
//                                             const ruleValue =
//                                                 getRuleValue(
//                                                     node.id,
//                                                     difficulty.id
//                                                 );

//                                             return (
//                                                 <div
//                                                     key={
//                                                         difficulty.id
//                                                     }
//                                                     className="flex flex-col gap-1"
//                                                 >
//                                                     <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">
//                                                         {
//                                                             difficulty.name
//                                                         }
//                                                     </label>

//                                                     <div className="flex items-end gap-2">
//                                                         <div className="flex flex-col gap-1">
//                                                             <span className="text-[10px] font-medium text-slate-400">
//                                                                 Questions
//                                                             </span>

//                                                             <input
//                                                                 type="number"
//                                                                 min="0"
//                                                                 step="1"
//                                                                 placeholder="0"
//                                                                 value={
//                                                                     ruleValue.question_count
//                                                                 }
//                                                                 onChange={(
//                                                                     event
//                                                                 ) =>
//                                                                     handleRuleInputChange(
//                                                                         node.id,
//                                                                         difficulty.id,
//                                                                         'question_count',
//                                                                         event
//                                                                             .target
//                                                                             .value
//                                                                     )
//                                                                 }
//                                                                 className="w-20 px-2 py-1.5 text-sm border border-slate-400 rounded-md text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
//                                                             />
//                                                         </div>

//                                                         <div className="flex flex-col gap-1">
//                                                             <span className="text-[10px] font-medium text-slate-400">
//                                                                 Marks/Q
//                                                             </span>

//                                                             <input
//                                                                 type="number"
//                                                                 min="1"
//                                                                 step="1"
//                                                                 placeholder="1"
//                                                                 value={
//                                                                     ruleValue.marks_per_question
//                                                                 }
//                                                                 onChange={(
//                                                                     event
//                                                                 ) =>
//                                                                     handleRuleInputChange(
//                                                                         node.id,
//                                                                         difficulty.id,
//                                                                         'marks_per_question',
//                                                                         event
//                                                                             .target
//                                                                             .value
//                                                                     )
//                                                                 }
//                                                                 className="w-20 px-2 py-1.5 text-sm border border-slate-400 rounded-md text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
//                                                             />
//                                                         </div>
//                                                     </div>
//                                                 </div>
//                                             );
//                                         }
//                                     )}
//                                 </div>
//                             )}

//                             <AnimatePresence
//                                 initial={false}
//                             >
//                                 {!isCollapsed &&
//                                     hasChildren && (
//                                         <motion.div
//                                             initial={{
//                                                 height: 0,
//                                                 opacity: 0,
//                                             }}
//                                             animate={{
//                                                 height: 'auto',
//                                                 opacity: 1,
//                                             }}
//                                             exit={{
//                                                 height: 0,
//                                                 opacity: 0,
//                                             }}
//                                             transition={{
//                                                 duration: 0.25,
//                                                 ease: 'easeInOut',
//                                             }}
//                                             className="overflow-hidden"
//                                         >
//                                             {renderTree(
//                                                 node.sublevels,
//                                                 depth + 1
//                                             )}
//                                         </motion.div>
//                                     )}
//                             </AnimatePresence>
//                         </li>
//                     );
//                 })}
//             </ul>
//         );
//     };

//     return (
//         <RootLayout title="Create Rule Set">
//             {pageLoading ? (
//                 <div className="flex items-center justify-center h-[60vh]">
//                     <Spinner />
//                 </div>
//             ) : error ? (
//                 <ErrorComponent message={error} />
//             ) : (
//                 <div className="mx-auto">
//                     <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-5">
//                         <p className="text-sm font-semibold text-slate-600 mb-4">
//                             Rule set details
//                         </p>

//                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                             <div>
//                                 <label className="block text-xs font-medium text-slate-500 mb-1.5">
//                                     Set name
//                                 </label>

//                                 <input
//                                     type="text"
//                                     value={setName}
//                                     onChange={(event) =>
//                                         setSetName(
//                                             event.target.value
//                                         )
//                                     }
//                                     placeholder="Enter rule set name"
//                                     className="w-full px-3 py-2.5 text-sm border border-slate-400 rounded-md text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
//                                 />
//                             </div>

//                             <div>
//                                 <CustomSelect
//                                     data={institutes}
//                                     config={config}
//                                     label="Select an institute"
//                                     onSelect={
//                                         handleInstituteSelect
//                                     }
//                                     value={
//                                         selectedInstitute
//                                     }
//                                 />
//                             </div>
//                         </div>
//                     </div>

//                     <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
//                         <p className="text-sm font-semibold text-slate-600 mb-2">
//                             Level hierarchy
//                         </p>

//                         {!selectedInstitute ? (
//                             <div className="text-center text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg py-10">
//                                 Select an institute to
//                                 view its levels.
//                             </div>
//                         ) : treeData.length === 0 ? (
//                             <div className="text-center text-sm text-slate-400 py-10">
//                                 No levels found for this
//                                 institute.
//                             </div>
//                         ) : (
//                             renderTree(treeData)
//                         )}
//                     </div>

//                     {selectedInstitute &&
//                         treeData.length > 0 && (
//                             <div className="sticky bottom-4 mt-5 flex items-center justify-between bg-slate-900 rounded-xl px-5 py-3.5 shadow-lg">
//                                 <p className="text-sm text-slate-300">
//                                     <span className="font-bold text-white">
//                                         {
//                                             totalConfiguredRules
//                                         }
//                                     </span>{' '}
//                                     rule
//                                     {totalConfiguredRules ===
//                                         1
//                                         ? ''
//                                         : 's'}{' '}
//                                     configured
//                                 </p>

//                                 <button
//                                     type="button"
//                                     onClick={
//                                         handleSubmit
//                                     }
//                                     disabled={
//                                         isSubmitting
//                                     }
//                                     className="bg-indigo-600 text-white text-sm font-semibold px-5 py-2 rounded-md hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-70"
//                                 >
//                                     {isSubmitting
//                                         ? 'Creating...'
//                                         : 'Create Rule Set'}
//                                 </button>
//                             </div>
//                         )}
//                 </div>
//             )}
//         </RootLayout>
//     );
// };

// export default CreateRuleSet;

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { VITE_BASE_URL } from '../../../config/configuration';
import RootLayout from '../../../components/RootLayout';
import ErrorComponent from '../../../components/ErrorComponent';
import Spinner from '../../../components/Spinner';
import CustomSelect from '../../../components/Select';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import {
    createRuleSet,
    getDifficulties,
    checkQuestionAvailability
} from '../../../api/question/questionApi';
import { FiChevronRight, FiCheckCircle, FiSearch, FiLoader, FiAlertTriangle } from 'react-icons/fi';

const config = {
    label: 'name',
    key: 'child_institute_id',
};

const levelStyles = {
    1: {
        container: 'bg-blue-50 border-blue-200',
        text: 'text-blue-800',
        dot: 'bg-blue-400',
        badge: 'bg-blue-100 text-blue-700',
    },
    2: {
        container: 'bg-emerald-50 border-emerald-200',
        text: 'text-emerald-800',
        dot: 'bg-emerald-400',
        badge: 'bg-emerald-100 text-emerald-700',
    },
    3: {
        container: 'bg-amber-50 border-amber-200',
        text: 'text-amber-800',
        dot: 'bg-amber-400',
        badge: 'bg-amber-100 text-amber-700',
    },
    4: {
        container: 'bg-purple-50 border-purple-200',
        text: 'text-purple-800',
        dot: 'bg-purple-400',
        badge: 'bg-purple-100 text-purple-700',
    },
};

/*
 * Availability status values per (levelId, difficultyId):
 * undefined -> never checked (or inputs changed since last check, needs re-check)
 * 'checking' -> API call in-flight
 * 'ok' -> sufficient === true
 * 'insufficient' -> sufficient === false
 * 'error' -> the check call failed
 */

const CreateRuleSet = () => {
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState('');

    const [institutes, setInstitutes] = useState([]);
    const [selectedInstitute, setSelectedInstitute] = useState(null);

    const [difficulties, setDifficulties] = useState([]);
    const [treeData, setTreeData] = useState([]);
    const [collapsedNodeIds, setCollapsedNodeIds] = useState([]);

    const [setName, setSetName] = useState('');
    const [ruleInputs, setRuleInputs] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    /*
     * availabilityStatus shape:
     * {
     *   [levelId]: {
     *     [difficultyId]: {
     *       status: 'checking' | 'ok' | 'insufficient' | 'error',
     *       available_questions?: number,
     *       requested_questions?: number,
     *       message?: string
     *     }
     *   }
     * }
     */
    const [availabilityStatus, setAvailabilityStatus] = useState({});

    useEffect(() => {
        initPage();
    }, []);

    const initPage = async () => {
        try {
            setPageLoading(true);
            setError('');

            const [instituteRes, difficultyRes] = await Promise.all([
                fetchInstitutes(),
                getDifficulties(),
            ]);

            if (instituteRes?.success) {
                setInstitutes([
                    {
                        name: 'All institutes',
                        child_institute_id: 0,
                    },
                    ...(instituteRes.data.rows || []),
                ]);
            } else {
                toast.error(
                    instituteRes?.message ||
                    'Failed to fetch institutes'
                );
            }

            if (difficultyRes?.success) {
                setDifficulties(difficultyRes.data || []);
            } else {
                toast.error(
                    difficultyRes?.message ||
                    'Failed to fetch difficulties'
                );
            }
        } catch (err) {
            setError(
                err?.message ||
                'Something went wrong while loading this page'
            );
        } finally {
            setPageLoading(false);
        }
    };

    const fetchLevelsForInstitute = async (instituteId) => {
        const token = localStorage.getItem('access_token');

        try {
            setError('');

            const response = await fetch(
                `${VITE_BASE_URL}/child-institutes/all-levels?institute_id=${instituteId}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.message || 'Failed to fetch levels'
                );
            }

            if (Array.isArray(data.data.tree)) {
                const addIds = (nodes) =>
                    nodes.map((node) => ({
                        ...node,
                        id:
                            node.id ||
                            `${Date.now()}-${Math.random()}`,
                        sublevels: node.sublevels
                            ? addIds(node.sublevels)
                            : [],
                    }));

                setTreeData(addIds(data.data.tree));
            } else {
                throw new Error(
                    'Invalid data format: Expected an array of levels'
                );
            }
        } catch (err) {
            setTreeData([]);
            toast.error(
                `Error fetching levels: ${err.message}`
            );
        }
    };

    const handleInstituteSelect = (institute) => {
        setSelectedInstitute(institute);
        setRuleInputs({});
        setCollapsedNodeIds([]);
        setAvailabilityStatus({});

        if (institute && institute.value) {
            fetchLevelsForInstitute(institute.value);
        } else {
            setTreeData([]);
        }
    };

    const toggleCollapse = (id) => {
        setCollapsedNodeIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    const normalizeRuleValue = (value) => {
        if (
            value &&
            typeof value === 'object' &&
            !Array.isArray(value)
        ) {
            return {
                question_count:
                    value.question_count !== undefined &&
                        value.question_count !== null
                        ? value.question_count
                        : '',
                marks_per_question:
                    value.marks_per_question !== undefined &&
                        value.marks_per_question !== null
                        ? value.marks_per_question
                        : '',
            };
        }

        /*
         * Backward compatibility for the previous state format,
         * where the value was only the question count.
         */
        if (
            value !== undefined &&
            value !== null &&
            value !== ''
        ) {
            return {
                question_count: value,
                marks_per_question: 1,
            };
        }

        return {
            question_count: '',
            marks_per_question: '',
        };
    };

    const getRuleValue = (levelId, difficultyId) => {
        return normalizeRuleValue(
            ruleInputs?.[levelId]?.[difficultyId]
        );
    };

    const clearAvailabilityStatus = (levelId, difficultyId) => {
        setAvailabilityStatus((prev) => {
            const levelKey = String(levelId);
            const difficultyKey = String(difficultyId);

            if (!prev[levelKey] || !prev[levelKey][difficultyKey]) {
                return prev;
            }

            const next = { ...prev };
            const nextLevel = { ...next[levelKey] };
            delete nextLevel[difficultyKey];

            if (Object.keys(nextLevel).length === 0) {
                delete next[levelKey];
            } else {
                next[levelKey] = nextLevel;
            }

            return next;
        });
    };

    const setAvailabilityForCell = (levelId, difficultyId, entry) => {
        setAvailabilityStatus((prev) => {
            const levelKey = String(levelId);
            const difficultyKey = String(difficultyId);

            return {
                ...prev,
                [levelKey]: {
                    ...(prev[levelKey] || {}),
                    [difficultyKey]: entry,
                },
            };
        });
    };

    const getAvailabilityForCell = (levelId, difficultyId) => {
        return availabilityStatus?.[String(levelId)]?.[String(difficultyId)];
    };

    const handleRuleInputChange = (
        levelId,
        difficultyId,
        field,
        value
    ) => {
        // Any change to the inputs invalidates the previously checked availability for this cell.
        clearAvailabilityStatus(levelId, difficultyId);

        setRuleInputs((prev) => {
            const next = { ...prev };
            const levelKey = String(levelId);
            const difficultyKey = String(difficultyId);

            const existingLevel = {
                ...(next[levelKey] || {}),
            };

            const existingRule = normalizeRuleValue(
                existingLevel[difficultyKey]
            );

            let normalizedValue = '';

            if (
                value !== '' &&
                value !== null &&
                value !== undefined
            ) {
                const numericValue = Number(value);
                normalizedValue = Number.isNaN(numericValue)
                    ? ''
                    : numericValue;
            }

            const updatedRule = {
                ...existingRule,
                [field]: normalizedValue,
            };

            /*
             * When question count is first entered, default marks to 1.
             * The payload still explicitly sends marks_per_question.
             */
            if (
                field === 'question_count' &&
                Number(normalizedValue) > 0 &&
                (
                    updatedRule.marks_per_question === '' ||
                    updatedRule.marks_per_question === null ||
                    updatedRule.marks_per_question === undefined
                )
            ) {
                updatedRule.marks_per_question = 1;
            }

            const hasQuestionCount =
                updatedRule.question_count !== '' &&
                updatedRule.question_count !== null &&
                updatedRule.question_count !== undefined;

            const hasMarks =
                updatedRule.marks_per_question !== '' &&
                updatedRule.marks_per_question !== null &&
                updatedRule.marks_per_question !== undefined;

            if (!hasQuestionCount && !hasMarks) {
                delete existingLevel[difficultyKey];
            } else {
                existingLevel[difficultyKey] = updatedRule;
            }

            if (Object.keys(existingLevel).length === 0) {
                delete next[levelKey];
            } else {
                next[levelKey] = existingLevel;
            }

            return next;
        });
    };

    const handleCheckAvailability = async (levelId, difficultyId) => {
        const ruleValue = getRuleValue(levelId, difficultyId);
        const questionCount = Number(ruleValue.question_count);
        const marks = Number(ruleValue.marks_per_question);

        if (!questionCount || questionCount <= 0) {
            toast.error('Please enter a valid question count before checking availability');
            return;
        }

        if (!Number.isInteger(questionCount)) {
            toast.error('Question count must be a whole number');
            return;
        }

        if (
            ruleValue.marks_per_question === '' ||
            ruleValue.marks_per_question === null ||
            ruleValue.marks_per_question === undefined ||
            Number.isNaN(marks) ||
            marks <= 0
        ) {
            toast.error('Please enter valid marks per question before checking availability');
            return;
        }

        setAvailabilityForCell(levelId, difficultyId, { status: 'checking' });

        try {
            /*
             * Request body sent to checkQuestionAvailability, matching the
             * exact shape used by the API:
             * {
             *   leaf_level: number,
             *   difficulty_id: number,
             *   marks: number,
             *   question_count: number
             * }
             */
            const requestBody = {
                leaf_level: Number(levelId),
                difficulty_id: Number(difficultyId),
                marks: marks,
                question_count: questionCount,
            };

            const response = await checkQuestionAvailability(requestBody);

            if (response?.success) {
                setAvailabilityForCell(levelId, difficultyId, {
                    status: response.sufficient ? 'ok' : 'insufficient',
                    available_questions: response.available_questions,
                    requested_questions: response.requested_questions,
                });

                if (!response.sufficient) {
                    toast.warn(
                        `Only ${response.available_questions} question(s) available, but ${response.requested_questions} requested`
                    );
                }
            } else {
                setAvailabilityForCell(levelId, difficultyId, {
                    status: 'error',
                    message: response?.message || 'Failed to check availability',
                });
                toast.error(
                    response?.message || 'Failed to check question availability'
                );
            }
        } catch (err) {
            setAvailabilityForCell(levelId, difficultyId, {
                status: 'error',
                message: err?.message || 'Failed to check availability',
            });
            toast.error(
                err?.message || 'Error checking question availability'
            );
        }
    };

    const totalConfiguredRules = useMemo(() => {
        let count = 0;

        Object.values(ruleInputs).forEach(
            (difficultyMap) => {
                Object.values(difficultyMap).forEach(
                    (value) => {
                        const normalized =
                            normalizeRuleValue(value);

                        if (
                            Number(
                                normalized.question_count
                            ) > 0
                        ) {
                            count += 1;
                        }
                    }
                );
            }
        );

        return count;
    }, [ruleInputs]);

    const buildPayload = () => {
        const rules = [];

        Object.entries(ruleInputs).forEach(
            ([levelId, difficultyMap]) => {
                Object.entries(difficultyMap).forEach(
                    ([difficultyId, value]) => {
                        const normalized =
                            normalizeRuleValue(value);

                        const questionCount = Number(
                            normalized.question_count
                        );

                        const marksPerQuestion = Number(
                            normalized.marks_per_question
                        );

                        if (questionCount > 0) {
                            rules.push({
                                leaf_level: Number(levelId),
                                difficulty:
                                    Number(difficultyId),
                                question_count:
                                    questionCount,
                                marks_per_question:
                                    marksPerQuestion,
                            });
                        }
                    }
                );
            }
        );

        return {
            institute_id:
                selectedInstitute?.value ?? 0,
            set_name: setName.trim(),
            rules,
        };
    };

    const validateRules = () => {
        for (const [levelId, difficultyMap] of Object.entries(
            ruleInputs
        )) {
            for (const [
                difficultyId,
                value,
            ] of Object.entries(difficultyMap)) {
                const normalized =
                    normalizeRuleValue(value);

                const questionCount = Number(
                    normalized.question_count
                );

                const marksPerQuestion = Number(
                    normalized.marks_per_question
                );

                if (
                    normalized.question_count !== '' &&
                    (
                        !Number.isInteger(questionCount) ||
                        questionCount <= 0
                    )
                ) {
                    return {
                        valid: false,
                        message:
                            'Question count must be a positive whole number.',
                    };
                }

                if (questionCount > 0) {
                    if (
                        normalized.marks_per_question === '' ||
                        normalized.marks_per_question === null ||
                        normalized.marks_per_question === undefined
                    ) {
                        return {
                            valid: false,
                            message:
                                'Please enter marks per question for every configured rule.',
                        };
                    }

                    if (
                        !Number.isInteger(
                            marksPerQuestion
                        ) ||
                        marksPerQuestion <= 0
                    ) {
                        return {
                            valid: false,
                            message:
                                'Marks per question must be a positive whole number.',
                        };
                    }
                }

                if (
                    !Number.isInteger(Number(levelId)) ||
                    !Number.isInteger(
                        Number(difficultyId)
                    )
                ) {
                    return {
                        valid: false,
                        message:
                            'One of the configured rules is invalid.',
                    };
                }
            }
        }

        return {
            valid: true,
        };
    };

    const handleSubmit = async () => {
        if (!setName.trim()) {
            toast.error(
                'Please enter a rule set name'
            );
            return;
        }

        if (!selectedInstitute) {
            toast.error(
                'Please select an institute'
            );
            return;
        }

        if (
            !selectedInstitute.value ||
            Number(selectedInstitute.value) <= 0
        ) {
            toast.error(
                'Please select a valid institute'
            );
            return;
        }

        const validation = validateRules();

        if (!validation.valid) {
            toast.error(validation.message);
            return;
        }

        const payload = buildPayload();

        if (payload.rules.length === 0) {
            toast.error(
                'Please enter at least one question count against a level and difficulty'
            );
            return;
        }

        try {
            setIsSubmitting(true);

            const response =
                await createRuleSet(payload);

            if (response?.success) {
                toast.success(
                    'Rule set created successfully'
                );
                setSetName('');
                setRuleInputs({});
                setAvailabilityStatus({});
            } else {
                toast.error(
                    response?.message ||
                    'Failed to create rule set'
                );
            }
        } catch (err) {
            toast.error(
                err?.message ||
                'Error creating rule set'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderAvailabilityButton = (levelId, difficultyId) => {
        const cellStatus = getAvailabilityForCell(levelId, difficultyId);
        const status = cellStatus?.status;

        const ruleValue = getRuleValue(levelId, difficultyId);
        const hasQuestionCount =
            ruleValue.question_count !== '' &&
            ruleValue.question_count !== null &&
            ruleValue.question_count !== undefined &&
            Number(ruleValue.question_count) > 0;

        const hasMarks =
            ruleValue.marks_per_question !== '' &&
            ruleValue.marks_per_question !== null &&
            ruleValue.marks_per_question !== undefined &&
            Number(ruleValue.marks_per_question) > 0;

        let icon = <FiSearch size={13} />;
        let tooltip = 'Check question availability';
        let buttonClasses =
            'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border-slate-300';

        if (status === 'checking') {
            icon = <FiLoader size={13} className="animate-spin" />;
            tooltip = 'Checking availability...';
            buttonClasses = 'text-indigo-500 border-indigo-200 bg-indigo-50';
        } else if (status === 'ok') {
            icon = <FiCheckCircle size={13} />;
            tooltip = `Sufficient questions available (${cellStatus.available_questions} available, ${cellStatus.requested_questions} requested)`;
            buttonClasses = 'text-emerald-600 border-emerald-300 bg-emerald-50 hover:bg-emerald-100';
        } else if (status === 'insufficient') {
            icon = <FiAlertTriangle size={13} />;
            tooltip = `Not enough questions (${cellStatus.available_questions} available, ${cellStatus.requested_questions} requested). Click to re-check.`;
            buttonClasses = 'text-amber-600 border-amber-300 bg-amber-50 hover:bg-amber-100';
        } else if (status === 'error') {
            icon = <FiAlertTriangle size={13} />;
            tooltip = cellStatus.message || 'Failed to check availability. Click to retry.';
            buttonClasses = 'text-red-500 border-red-300 bg-red-50 hover:bg-red-100';
        }

        return (
            <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium text-slate-400 invisible select-none">
                    Check
                </span>

                <div className="relative group">
                    <button
                        type="button"
                        disabled={!hasQuestionCount || !hasMarks || status === 'checking'}
                        onClick={() =>
                            handleCheckAvailability(
                                levelId,
                                difficultyId
                            )
                        }
                        title={tooltip}
                        className={`flex items-center justify-center w-8 h-[34px] rounded-md border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${buttonClasses}`}
                    >
                        {icon}
                    </button>

                    <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap z-10">
                        <div className="bg-slate-800 text-white text-[11px] px-2 py-1 rounded shadow-lg max-w-[220px] whitespace-normal text-center">
                            {tooltip}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderTree = (nodes, depth = 1) => {
        const currentLevelStyle =
            levelStyles[depth] ||
            levelStyles[4];

        return (
            <ul className="ml-4 mt-2 border-l border-slate-200 pl-4">
                {nodes.map((node) => {
                    const isCollapsed =
                        collapsedNodeIds.includes(
                            node.id
                        );

                    const hasChildren =
                        node.sublevels &&
                        node.sublevels.length > 0;

                    const activeCount =
                        ruleInputs[node.id]
                            ? Object.values(
                                ruleInputs[node.id]
                            ).filter((value) => {
                                const normalized =
                                    normalizeRuleValue(
                                        value
                                    );

                                return (
                                    Number(
                                        normalized.question_count
                                    ) > 0
                                );
                            }).length
                            : 0;

                    return (
                        <li
                            key={node.id}
                            className="mb-2"
                        >
                            <div
                                className={`inline-flex flex-wrap items-center gap-2 rounded-md border px-2.5 py-1.5 ${currentLevelStyle.container}`}
                            >
                                {hasChildren ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            toggleCollapse(
                                                node.id
                                            )
                                        }
                                        className="flex items-center justify-center w-5 h-5 rounded text-slate-400 hover:bg-white/70 hover:text-slate-600 transition-colors"
                                    >
                                        <motion.span
                                            animate={{
                                                rotate: isCollapsed
                                                    ? 0
                                                    : 90,
                                            }}
                                            transition={{
                                                duration: 0.2,
                                                ease: 'easeInOut',
                                            }}
                                            className="flex"
                                        >
                                            <FiChevronRight
                                                size={14}
                                            />
                                        </motion.span>
                                    </button>
                                ) : (
                                    <span className="w-5 h-5 flex items-center justify-center">
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${currentLevelStyle.dot}`}
                                        />
                                    </span>
                                )}

                                <span
                                    className={`font-medium text-sm ${currentLevelStyle.text}`}
                                >
                                    {node.name}
                                </span>

                                <span
                                    className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${currentLevelStyle.badge}`}
                                >
                                    Level {depth}
                                </span>

                                {activeCount > 0 && (
                                    <span className="inline-flex items-center text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                                        {activeCount} set
                                    </span>
                                )}
                            </div>

                            {depth > 1 && (
                                <div className="flex flex-wrap items-end gap-3 mt-2 ml-7">
                                    {difficulties.map(
                                        (difficulty) => {
                                            const ruleValue =
                                                getRuleValue(
                                                    node.id,
                                                    difficulty.id
                                                );

                                            return (
                                                <div
                                                    key={
                                                        difficulty.id
                                                    }
                                                    className="flex items-end gap-2"
                                                >
                                                    <div className="flex flex-col gap-1">
                                                        <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">
                                                            {
                                                                difficulty.name
                                                            }
                                                        </label>

                                                        <div className="flex items-end gap-2">
                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-[10px] font-medium text-slate-400">
                                                                    Questions
                                                                </span>

                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="1"
                                                                    placeholder="0"
                                                                    value={
                                                                        ruleValue.question_count
                                                                    }
                                                                    onChange={(
                                                                        event
                                                                    ) =>
                                                                        handleRuleInputChange(
                                                                            node.id,
                                                                            difficulty.id,
                                                                            'question_count',
                                                                            event
                                                                                .target
                                                                                .value
                                                                        )
                                                                    }
                                                                    className="w-20 px-2 py-1.5 text-sm border border-slate-400 rounded-md text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                                />
                                                            </div>

                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-[10px] font-medium text-slate-400">
                                                                    Marks/Q
                                                                </span>

                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    step="1"
                                                                    placeholder="1"
                                                                    value={
                                                                        ruleValue.marks_per_question
                                                                    }
                                                                    onChange={(
                                                                        event
                                                                    ) =>
                                                                        handleRuleInputChange(
                                                                            node.id,
                                                                            difficulty.id,
                                                                            'marks_per_question',
                                                                            event
                                                                                .target
                                                                                .value
                                                                        )
                                                                    }
                                                                    className="w-20 px-2 py-1.5 text-sm border border-slate-400 rounded-md text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                                />
                                                            </div>

                                                            {renderAvailabilityButton(
                                                                node.id,
                                                                difficulty.id
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }
                                    )}
                                </div>
                            )}

                            <AnimatePresence
                                initial={false}
                            >
                                {!isCollapsed &&
                                    hasChildren && (
                                        <motion.div
                                            initial={{
                                                height: 0,
                                                opacity: 0,
                                            }}
                                            animate={{
                                                height: 'auto',
                                                opacity: 1,
                                            }}
                                            exit={{
                                                height: 0,
                                                opacity: 0,
                                            }}
                                            transition={{
                                                duration: 0.25,
                                                ease: 'easeInOut',
                                            }}
                                            className="overflow-hidden"
                                        >
                                            {renderTree(
                                                node.sublevels,
                                                depth + 1
                                            )}
                                        </motion.div>
                                    )}
                            </AnimatePresence>
                        </li>
                    );
                })}
            </ul>
        );
    };

    return (
        <RootLayout title="Create Rule Set">
            {pageLoading ? (
                <div className="flex items-center justify-center h-[60vh]">
                    <Spinner />
                </div>
            ) : error ? (
                <ErrorComponent message={error} />
            ) : (
                <div className="mx-auto">
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-5">
                        <p className="text-sm font-semibold text-slate-600 mb-4">
                            Rule set details
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                                    Set name
                                </label>

                                <input
                                    type="text"
                                    value={setName}
                                    onChange={(event) =>
                                        setSetName(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter rule set name"
                                    className="w-full px-3 py-2.5 text-sm border border-slate-400 rounded-md text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <CustomSelect
                                    data={institutes}
                                    config={config}
                                    label="Select an institute"
                                    onSelect={
                                        handleInstituteSelect
                                    }
                                    value={
                                        selectedInstitute
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                        <p className="text-sm font-semibold text-slate-600 mb-2">
                            Level hierarchy
                        </p>

                        {!selectedInstitute ? (
                            <div className="text-center text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg py-10">
                                Select an institute to
                                view its levels.
                            </div>
                        ) : treeData.length === 0 ? (
                            <div className="text-center text-sm text-slate-400 py-10">
                                No levels found for this
                                institute.
                            </div>
                        ) : (
                            renderTree(treeData)
                        )}
                    </div>

                    {selectedInstitute &&
                        treeData.length > 0 && (
                            <div className="sticky bottom-4 mt-5 flex items-center justify-between bg-slate-900 rounded-xl px-5 py-3.5 shadow-lg">
                                <p className="text-sm text-slate-300">
                                    <span className="font-bold text-white">
                                        {
                                            totalConfiguredRules
                                        }
                                    </span>{' '}
                                    rule
                                    {totalConfiguredRules ===
                                        1
                                        ? ''
                                        : 's'}{' '}
                                    configured
                                </p>

                                <button
                                    type="button"
                                    onClick={
                                        handleSubmit
                                    }
                                    disabled={
                                        isSubmitting
                                    }
                                    className="bg-indigo-600 text-white text-sm font-semibold px-5 py-2 rounded-md hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {isSubmitting
                                        ? 'Creating...'
                                        : 'Create Rule Set'}
                                </button>
                            </div>
                        )}
                </div>
            )}
        </RootLayout>
    );
};

export default CreateRuleSet;