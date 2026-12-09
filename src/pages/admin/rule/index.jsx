// import {
//     useCallback,
//     useEffect,
//     useMemo,
//     useState,
// } from "react";
// import {
//     AnimatePresence,
//     motion,
// } from "framer-motion";
// import { toast } from "react-toastify";
// import {
//     FiChevronDown,
//     FiChevronLeft,
//     FiChevronRight,
//     FiRefreshCw,
//     FiSearch,
//     FiX,
// } from "react-icons/fi";
// import Button from "../../../components/Button";
// import Pagination from "../../../components/Pagination";

// import RootLayout from "../../../components/RootLayout";
// import ErrorComponent from "../../../components/ErrorComponent";
// import Spinner from "../../../components/Spinner";
// import CustomSelect from "../../../components/Select";

// import {
//     fetchInstitutes,
// } from "../../../api/institute/instituteApi";

// import {
//     fetchRuleSetList,
// } from "../../../api/question/questionApi";

// const instituteConfig = {
//     label: "name",
//     key: "child_institute_id",
// };

// const PAGE_LIMIT = 10;

// const AllQuestionSelectionRules = () => {
//     const [pageLoading, setPageLoading] =
//         useState(true);

//     const [listLoading, setListLoading] =
//         useState(false);

//     const [error, setError] =
//         useState("");

//     const [ruleSets, setRuleSets] =
//         useState([]);

//     const [institutes, setInstitutes] =
//         useState([]);

//     const [
//         selectedInstitute,
//         setSelectedInstitute,
//     ] = useState(null);

//     const [searchInput, setSearchInput] =
//         useState("");

//     const [searchTerm, setSearchTerm] =
//         useState("");

//     const [currentPage, setCurrentPage] =
//         useState(1);

//     const [pagination, setPagination] =
//         useState({
//             current_page: 1,
//             per_page: PAGE_LIMIT,
//             total_items: 0,
//             total_rule_sets: 0,
//             total_pages: 0,
//             has_next_page: false,
//             has_previous_page: false,
//         });

//     const [
//         expandedRuleSets,
//         setExpandedRuleSets,
//     ] = useState([]);

//     const loadInstitutes =
//         useCallback(async () => {
//             const response =
//                 await fetchInstitutes();

//             if (!response?.success) {
//                 throw new Error(
//                     response?.message ||
//                     "Failed to fetch institutes."
//                 );
//             }

//             setInstitutes([
//                 {
//                     name: "All institutes",
//                     child_institute_id: 0,
//                 },
//                 ...(response?.data?.rows ||
//                     []),
//             ]);
//         }, []);

//     /*
//      * Intentionally does not depend on page/filter state.
//      *
//      * All values are supplied explicitly so changing
//      * search/filter/page does not trigger page
//      * re-initialization.
//      */
//     const loadRuleSets =
//         useCallback(
//             async ({
//                 page = 1,
//                 institute = null,
//                 search = "",
//                 showLoader = true,
//             } = {}) => {
//                 try {
//                     if (showLoader) {
//                         setListLoading(true);
//                     }

//                     setError("");

//                     const selectedInstituteId =
//                         Number(
//                             institute?.value ??
//                             institute
//                                 ?.child_institute_id
//                         );

//                     const response =
//                         await fetchRuleSetList({
//                             page,
//                             limit: PAGE_LIMIT,

//                             institute_id:
//                                 Number.isInteger(
//                                     selectedInstituteId
//                                 ) &&
//                                     selectedInstituteId >
//                                     0
//                                     ? selectedInstituteId
//                                     : undefined,

//                             set_name:
//                                 String(
//                                     search || ""
//                                 ).trim() ||
//                                 undefined,
//                         });

//                     if (!response?.success) {
//                         throw new Error(
//                             response?.message ||
//                             "Failed to fetch rule sets."
//                         );
//                     }

//                     setRuleSets(
//                         Array.isArray(
//                             response?.data
//                         )
//                             ? response.data
//                             : []
//                     );

//                     setPagination({
//                         current_page:
//                             Number(
//                                 response
//                                     ?.pagination
//                                     ?.current_page
//                             ) || page,

//                         per_page:
//                             Number(
//                                 response
//                                     ?.pagination
//                                     ?.per_page
//                             ) ||
//                             PAGE_LIMIT,

//                         total_items:
//                             Number(
//                                 response
//                                     ?.pagination
//                                     ?.total_items
//                             ) || 0,

//                         total_rule_sets:
//                             Number(
//                                 response
//                                     ?.pagination
//                                     ?.total_rule_sets
//                             ) || 0,

//                         total_pages:
//                             Number(
//                                 response
//                                     ?.pagination
//                                     ?.total_pages
//                             ) || 0,

//                         has_next_page:
//                             Boolean(
//                                 response
//                                     ?.pagination
//                                     ?.has_next_page
//                             ),

//                         has_previous_page:
//                             Boolean(
//                                 response
//                                     ?.pagination
//                                     ?.has_previous_page
//                             ),
//                     });

//                     setExpandedRuleSets([]);
//                 } catch (err) {
//                     setRuleSets([]);

//                     setError(
//                         err?.message ||
//                         "Something went wrong while fetching rule sets."
//                     );
//                 } finally {
//                     if (showLoader) {
//                         setListLoading(false);
//                     }
//                 }
//             },
//             []
//         );

//     /*
//      * Initial load only.
//      *
//      * Previously the initialization callback indirectly
//      * depended on search/page/filter state, which could
//      * cause the page to reload when searching.
//      */
//     useEffect(() => {
//         let mounted = true;

//         const initialize = async () => {
//             try {
//                 setPageLoading(true);
//                 setError("");

//                 await Promise.all([
//                     loadInstitutes(),

//                     loadRuleSets({
//                         page: 1,
//                         institute: null,
//                         search: "",
//                         showLoader: false,
//                     }),
//                 ]);
//             } catch (err) {
//                 if (!mounted) return;

//                 setError(
//                     err?.message ||
//                     "Something went wrong while loading this page."
//                 );
//             } finally {
//                 if (mounted) {
//                     setPageLoading(false);
//                 }
//             }
//         };

//         initialize();

//         return () => {
//             mounted = false;
//         };
//     }, [
//         loadInstitutes,
//         loadRuleSets,
//     ]);

//     const normalizedSearchInput =
//         searchInput.trim();

//     const isSearchDisabled =
//         listLoading ||
//         normalizedSearchInput.length === 0;

//     const handleSearchSubmit =
//         async (event) => {
//             event?.preventDefault?.();

//             const normalizedSearch =
//                 searchInput.trim();

//             if (
//                 !normalizedSearch ||
//                 listLoading
//             ) {
//                 return;
//             }

//             setSearchTerm(
//                 normalizedSearch
//             );

//             setCurrentPage(1);

//             await loadRuleSets({
//                 page: 1,
//                 institute:
//                     selectedInstitute,
//                 search:
//                     normalizedSearch,
//             });
//         };

//     const handleInstituteSelect =
//         async (institute) => {
//             setSelectedInstitute(
//                 institute
//             );

//             setCurrentPage(1);

//             await loadRuleSets({
//                 page: 1,
//                 institute,
//                 search: searchTerm,
//             });
//         };

//     const handleClearFilters =
//         async () => {
//             setSelectedInstitute(null);
//             setSearchInput("");
//             setSearchTerm("");
//             setCurrentPage(1);

//             await loadRuleSets({
//                 page: 1,
//                 institute: null,
//                 search: "",
//             });
//         };

//     const handleRefresh =
//         async () => {
//             await loadRuleSets({
//                 page: currentPage,
//                 institute:
//                     selectedInstitute,
//                 search: searchTerm,
//             });

//             toast.success(
//                 "Rule-set list refreshed."
//             );
//         };

//     const handlePageChange =
//         async (newPage) => {
//             const totalPages =
//                 Number(
//                     pagination.total_pages
//                 );

//             if (
//                 listLoading ||
//                 newPage < 1 ||
//                 newPage > totalPages ||
//                 newPage === currentPage
//             ) {
//                 return;
//             }

//             setCurrentPage(newPage);

//             await loadRuleSets({
//                 page: newPage,
//                 institute:
//                     selectedInstitute,
//                 search: searchTerm,
//             });

//             window.scrollTo({
//                 top: 0,
//                 behavior: "smooth",
//             });
//         };

//     const toggleRuleSet = (
//         setUuid
//     ) => {
//         setExpandedRuleSets(
//             (previous) =>
//                 previous.includes(
//                     setUuid
//                 )
//                     ? previous.filter(
//                         (uuid) =>
//                             uuid !==
//                             setUuid
//                     )
//                     : [
//                         ...previous,
//                         setUuid,
//                     ]
//         );
//     };

//     const hasActiveFilters =
//         Boolean(
//             selectedInstitute ||
//             searchTerm.trim()
//         );

//     const pageNumbers =
//         useMemo(() => {
//             const totalPages =
//                 Number(
//                     pagination.total_pages
//                 );

//             if (totalPages <= 1) {
//                 return [];
//             }

//             let startPage =
//                 Math.max(
//                     1,
//                     currentPage - 2
//                 );

//             let endPage =
//                 Math.min(
//                     totalPages,
//                     startPage + 4
//                 );

//             startPage = Math.max(
//                 1,
//                 endPage - 4
//             );

//             return Array.from(
//                 {
//                     length:
//                         endPage -
//                         startPage +
//                         1,
//                 },
//                 (_, index) =>
//                     startPage +
//                     index
//             );
//         }, [
//             currentPage,
//             pagination.total_pages,
//         ]);

//     const getHierarchyPath = (
//         rule
//     ) =>
//         [
//             rule?.level1_name,
//             rule?.level2_name,
//             rule?.level3_name,
//             rule?.level4_name,
//         ].filter(Boolean);

//     const getDifficultyBadgeClass = (
//         difficultyName
//     ) => {
//         const normalized =
//             String(
//                 difficultyName || ""
//             )
//                 .trim()
//                 .toLowerCase();

//         if (
//             normalized.includes(
//                 "easy"
//             )
//         ) {
//             return "border-emerald-200 bg-emerald-50 text-emerald-700";
//         }

//         if (
//             normalized.includes(
//                 "medium"
//             )
//         ) {
//             return "border-amber-200 bg-amber-50 text-amber-700";
//         }

//         if (
//             normalized.includes(
//                 "hard"
//             )
//         ) {
//             return "border-rose-200 bg-rose-50 text-rose-700";
//         }

//         return "border-slate-200 bg-slate-50 text-slate-700";
//     };

//     if (pageLoading) {
//         return (
//             <RootLayout title="Question Selection Rules">
//                 <div className="flex h-[60vh] items-center justify-center">
//                     <Spinner />
//                 </div>
//             </RootLayout>
//         );
//     }

//     return (
//         <RootLayout title="Question Selection Rules">
//             <div className="mx-auto max-w-6xl">
//                 {/* Filters */}
//                 <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//                     <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
//                         <form
//                             onSubmit={
//                                 handleSearchSubmit
//                             }
//                             className="flex min-w-0 flex-1 gap-2"
//                         >
//                             <div className="relative min-w-0 flex-1">
//                                 <FiSearch
//                                     size={17}
//                                     className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//                                 />

//                                 <input
//                                     type="text"
//                                     value={
//                                         searchInput
//                                     }
//                                     onChange={(
//                                         event
//                                     ) =>
//                                         setSearchInput(
//                                             event
//                                                 .target
//                                                 .value
//                                         )
//                                     }
//                                     placeholder="Search rule set..."
//                                     className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
//                                 />
//                             </div>

//                             <button
//                                 type="submit"
//                                 disabled={
//                                     isSearchDisabled
//                                 }
//                                 className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
//                             >
//                                 <FiSearch
//                                     size={16}
//                                 />
//                                 Search
//                             </button>
//                         </form>

//                         <div className="w-full lg:w-[280px]">
//                             <CustomSelect
//                                 data={
//                                     institutes
//                                 }
//                                 config={
//                                     instituteConfig
//                                 }
//                                 label="All institutes"
//                                 onSelect={
//                                     handleInstituteSelect
//                                 }
//                                 value={
//                                     selectedInstitute
//                                 }
//                             />
//                         </div>

//                         <div className="flex shrink-0 items-center gap-2">
//                             {hasActiveFilters && (
//                                 <button
//                                     type="button"
//                                     onClick={
//                                         handleClearFilters
//                                     }
//                                     disabled={
//                                         listLoading
//                                     }
//                                     title="Clear filters"
//                                     className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
//                                 >
//                                     <FiX
//                                         size={
//                                             18
//                                         }
//                                     />
//                                 </button>
//                             )}

//                             <button
//                                 type="button"
//                                 onClick={
//                                     handleRefresh
//                                 }
//                                 disabled={
//                                     listLoading
//                                 }
//                                 title="Refresh"
//                                 className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
//                             >
//                                 <FiRefreshCw
//                                     size={17}
//                                     className={
//                                         listLoading
//                                             ? "animate-spin"
//                                             : ""
//                                     }
//                                 />
//                             </button>
//                         </div>
//                     </div>

//                     {searchTerm && (
//                         <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
//                             <span>
//                                 Showing results
//                                 for
//                             </span>

//                             <span className="rounded-md bg-indigo-50 px-2 py-1 font-semibold text-indigo-700">
//                                 {searchTerm}
//                             </span>
//                         </div>
//                     )}
//                 </div>

//                 {error ? (
//                     <ErrorComponent
//                         message={error}
//                     />
//                 ) : listLoading ? (
//                     <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-slate-200 bg-white">
//                         <Spinner />
//                     </div>
//                 ) : ruleSets.length ===
//                     0 ? (
//                     <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
//                         <FiSearch
//                             size={28}
//                             className="mx-auto mb-3 text-slate-300"
//                         />

//                         <p className="text-sm font-semibold text-slate-700">
//                             No rule sets
//                             found.
//                         </p>

//                         <p className="mt-1 text-xs text-slate-400">
//                             Try another
//                             search or
//                             institute.
//                         </p>
//                     </div>
//                 ) : (
//                     <div className="space-y-3">
//                         {ruleSets.map(
//                             (
//                                 ruleSet,
//                                 ruleSetIndex
//                             ) => {
//                                 const setUuid =
//                                     ruleSet?.set_uuid ||
//                                     `rule-set-${ruleSetIndex}`;

//                                 const isExpanded =
//                                     expandedRuleSets.includes(
//                                         setUuid
//                                     );

//                                 const rules =
//                                     Array.isArray(
//                                         ruleSet?.rules
//                                     )
//                                         ? ruleSet.rules
//                                         : [];

//                                 return (
//                                     <motion.div
//                                         key={
//                                             setUuid
//                                         }
//                                         initial={{
//                                             opacity: 0,
//                                             y: 6,
//                                         }}
//                                         animate={{
//                                             opacity: 1,
//                                             y: 0,
//                                         }}
//                                         transition={{
//                                             duration:
//                                                 0.18,
//                                         }}
//                                         className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
//                                     >
//                                         <button
//                                             type="button"
//                                             onClick={() =>
//                                                 toggleRuleSet(
//                                                     setUuid
//                                                 )
//                                             }
//                                             className="w-full px-5 py-4 text-left transition hover:bg-slate-50"
//                                         >
//                                             <div className="flex items-center justify-between gap-4">
//                                                 <div className="min-w-0">
//                                                     <div className="flex flex-wrap items-center gap-2">
//                                                         <p className="truncate text-base font-semibold text-slate-800">
//                                                             {ruleSet?.set_name ||
//                                                                 "Unnamed Rule Set"}
//                                                         </p>

//                                                         <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500">
//                                                             {
//                                                                 rules.length
//                                                             }{" "}
//                                                             rule
//                                                             {rules.length ===
//                                                                 1
//                                                                 ? ""
//                                                                 : "s"}
//                                                         </span>
//                                                     </div>

//                                                     <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
//                                                         <span>
//                                                             {ruleSet?.institute_name ||
//                                                                 ruleSet
//                                                                     ?.institute
//                                                                     ?.name ||
//                                                                 "Institute unavailable"}
//                                                         </span>

//                                                         {(ruleSet
//                                                             ?.creator
//                                                             ?.full_name ||
//                                                             ruleSet
//                                                                 ?.creator
//                                                                 ?.email) && (
//                                                                 <span>
//                                                                     Created
//                                                                     by{" "}
//                                                                     <span className="font-medium text-slate-600">
//                                                                         {ruleSet
//                                                                             ?.creator
//                                                                             ?.full_name ||
//                                                                             ruleSet
//                                                                                 ?.creator
//                                                                                 ?.email}
//                                                                     </span>
//                                                                 </span>
//                                                             )}
//                                                     </div>
//                                                 </div>

//                                                 <motion.span
//                                                     animate={{
//                                                         rotate: isExpanded
//                                                             ? 180
//                                                             : 0,
//                                                     }}
//                                                     transition={{
//                                                         duration:
//                                                             0.18,
//                                                     }}
//                                                     className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"
//                                                 >
//                                                     <FiChevronDown
//                                                         size={
//                                                             18
//                                                         }
//                                                     />
//                                                 </motion.span>
//                                             </div>
//                                         </button>

//                                         <AnimatePresence
//                                             initial={
//                                                 false
//                                             }
//                                         >
//                                             {isExpanded && (
//                                                 <motion.div
//                                                     initial={{
//                                                         height: 0,
//                                                         opacity: 0,
//                                                     }}
//                                                     animate={{
//                                                         height: "auto",
//                                                         opacity: 1,
//                                                     }}
//                                                     exit={{
//                                                         height: 0,
//                                                         opacity: 0,
//                                                     }}
//                                                     transition={{
//                                                         duration:
//                                                             0.2,
//                                                         ease: "easeInOut",
//                                                     }}
//                                                     className="overflow-hidden"
//                                                 >
//                                                     <div className="border-t border-slate-200 bg-slate-50/70 p-4">
//                                                         <div className="space-y-3">
//                                                             {rules.map(
//                                                                 (
//                                                                     rule,
//                                                                     ruleIndex
//                                                                 ) => {
//                                                                     const hierarchyPath =
//                                                                         getHierarchyPath(
//                                                                             rule
//                                                                         );

//                                                                     const questionCount =
//                                                                         Number(
//                                                                             rule?.question_count ||
//                                                                             0
//                                                                         );

//                                                                     const marksPerQuestion =
//                                                                         Number(
//                                                                             rule?.marks_per_question ||
//                                                                             0
//                                                                         );

//                                                                     const ruleMarks =
//                                                                         questionCount *
//                                                                         marksPerQuestion;

//                                                                     return (
//                                                                         <div
//                                                                             key={
//                                                                                 rule?.id ||
//                                                                                 `${setUuid}-${ruleIndex}`
//                                                                             }
//                                                                             className="rounded-xl border border-slate-200 bg-white p-4"
//                                                                         >
//                                                                             <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//                                                                                 <div className="min-w-0 flex-1">
//                                                                                     <div className="mb-2 flex flex-wrap items-center gap-2">
//                                                                                         <span className="rounded-md bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700">
//                                                                                             Rule{" "}
//                                                                                             {ruleIndex +
//                                                                                                 1}
//                                                                                         </span>

//                                                                                         <span
//                                                                                             className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${getDifficultyBadgeClass(
//                                                                                                 rule?.difficulty_name
//                                                                                             )}`}
//                                                                                         >
//                                                                                             {rule?.difficulty_name ||
//                                                                                                 "Unknown difficulty"}
//                                                                                         </span>
//                                                                                     </div>

//                                                                                     {hierarchyPath.length >
//                                                                                         0 ? (
//                                                                                         <div className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
//                                                                                             {hierarchyPath.map(
//                                                                                                 (
//                                                                                                     levelName,
//                                                                                                     levelIndex
//                                                                                                 ) => (
//                                                                                                     <div
//                                                                                                         key={`${rule?.id}-${levelIndex}-${levelName}`}
//                                                                                                         className="flex items-center gap-1.5"
//                                                                                                     >
//                                                                                                         {levelIndex >
//                                                                                                             0 && (
//                                                                                                                 <FiChevronRight
//                                                                                                                     size={
//                                                                                                                         13
//                                                                                                                     }
//                                                                                                                     className="text-slate-300"
//                                                                                                                 />
//                                                                                                             )}

//                                                                                                         <span
//                                                                                                             className={
//                                                                                                                 levelIndex ===
//                                                                                                                     hierarchyPath.length -
//                                                                                                                     1
//                                                                                                                     ? "font-semibold text-slate-800"
//                                                                                                                     : ""
//                                                                                                             }
//                                                                                                         >
//                                                                                                             {
//                                                                                                                 levelName
//                                                                                                             }
//                                                                                                         </span>
//                                                                                                     </div>
//                                                                                                 )
//                                                                                             )}
//                                                                                         </div>
//                                                                                     ) : (
//                                                                                         <p className="text-sm text-slate-400">
//                                                                                             Hierarchy
//                                                                                             unavailable
//                                                                                         </p>
//                                                                                     )}
//                                                                                 </div>

//                                                                                 <div className="flex flex-wrap items-center gap-2 lg:justify-end">
//                                                                                     <div className="min-w-[105px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
//                                                                                         <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                                                                             Questions
//                                                                                         </p>

//                                                                                         <p className="mt-0.5 text-base font-bold text-slate-800">
//                                                                                             {
//                                                                                                 questionCount
//                                                                                             }
//                                                                                         </p>
//                                                                                     </div>

//                                                                                     <div className="min-w-[105px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
//                                                                                         <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
//                                                                                             Marks
//                                                                                             /
//                                                                                             Question
//                                                                                         </p>

//                                                                                         <p className="mt-0.5 text-base font-bold text-slate-800">
//                                                                                             {
//                                                                                                 marksPerQuestion
//                                                                                             }
//                                                                                         </p>
//                                                                                     </div>

//                                                                                     <div className="min-w-[105px] rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2">
//                                                                                         <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400">
//                                                                                             Total
//                                                                                             Marks
//                                                                                         </p>

//                                                                                         <p className="mt-0.5 text-base font-bold text-indigo-700">
//                                                                                             {
//                                                                                                 ruleMarks
//                                                                                             }
//                                                                                         </p>
//                                                                                     </div>
//                                                                                 </div>
//                                                                             </div>
//                                                                         </div>
//                                                                     );
//                                                                 }
//                                                             )}

//                                                             {rules.length ===
//                                                                 0 && (
//                                                                     <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-400">
//                                                                         No
//                                                                         rules
//                                                                         found
//                                                                         in
//                                                                         this
//                                                                         rule
//                                                                         set.
//                                                                     </div>
//                                                                 )}
//                                                         </div>
//                                                     </div>
//                                                 </motion.div>
//                                             )}
//                                         </AnimatePresence>
//                                     </motion.div>
//                                 );
//                             }
//                         )}
//                     </div>
//                 )}

//                 {!listLoading &&
//                     !error &&
//                     pagination.total_pages >
//                     1 && (
//                         <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row">
//                             <p className="text-xs text-slate-500">
//                                 Page{" "}
//                                 <span className="font-semibold text-slate-700">
//                                     {
//                                         currentPage
//                                     }
//                                 </span>{" "}
//                                 of{" "}
//                                 <span className="font-semibold text-slate-700">
//                                     {
//                                         pagination.total_pages
//                                     }
//                                 </span>
//                             </p>

//                             <div className="flex items-center gap-1.5">
//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         handlePageChange(
//                                             currentPage -
//                                             1
//                                         )
//                                     }
//                                     disabled={
//                                         !pagination.has_previous_page ||
//                                         listLoading
//                                     }
//                                     className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
//                                 >
//                                     <FiChevronLeft
//                                         size={
//                                             17
//                                         }
//                                     />
//                                 </button>

//                                 {pageNumbers.map(
//                                     (
//                                         pageNumber
//                                     ) => (
//                                         <button
//                                             key={
//                                                 pageNumber
//                                             }
//                                             type="button"
//                                             onClick={() =>
//                                                 handlePageChange(
//                                                     pageNumber
//                                                 )
//                                             }
//                                             disabled={
//                                                 listLoading
//                                             }
//                                             className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${pageNumber ===
//                                                 currentPage
//                                                 ? "bg-indigo-600 text-white shadow-sm"
//                                                 : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
//                                                 }`}
//                                         >
//                                             {
//                                                 pageNumber
//                                             }
//                                         </button>
//                                     )
//                                 )}

//                                 <button
//                                     type="button"
//                                     onClick={() =>
//                                         handlePageChange(
//                                             currentPage +
//                                             1
//                                         )
//                                     }
//                                     disabled={
//                                         !pagination.has_next_page ||
//                                         listLoading
//                                     }
//                                     className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
//                                 >
//                                     <FiChevronRight
//                                         size={
//                                             17
//                                         }
//                                     />
//                                 </button>
//                             </div>
//                         </div>
//                     )}
//             </div>
//         </RootLayout>
//     );
// };

// export default AllQuestionSelectionRules;

import {
    useCallback,
    useEffect,
    useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
    AnimatePresence,
    motion,
} from "framer-motion";
import { toast } from "react-toastify";
import {
    FiChevronDown,
    FiChevronRight,
    FiPlus,
    FiRefreshCw,
    FiSearch,
    FiX,
} from "react-icons/fi";

import Button from "../../../components/Button";
import Pagination from "../../../components/Pagination";
import RootLayout from "../../../components/RootLayout";
import ErrorComponent from "../../../components/ErrorComponent";
import Spinner from "../../../components/Spinner";
import CustomSelect from "../../../components/Select";

import {
    fetchInstitutes,
} from "../../../api/institute/instituteApi";

import {
    fetchRuleSetList,
} from "../../../api/question/questionApi";

const instituteConfig = {
    label: "name",
    key: "child_institute_id",
};

const PAGE_LIMIT = 10;

/*
 * Column layout for the main (rule set) table.
 * #  | Rule Set | Institute | Created By | Rules | Questions | Marks | chevron
 */
const SET_GRID =
    "grid grid-cols-[48px_minmax(0,2.2fr)_minmax(0,1.4fr)_minmax(0,1.3fr)_80px_100px_90px_48px] items-center gap-4";

/*
 * Column layout for the nested (rules inside a set) table.
 * # | Hierarchy | Difficulty | Questions | Marks / Q | Total Marks
 */
const RULE_GRID =
    "grid grid-cols-[48px_minmax(0,3fr)_120px_100px_100px_110px] items-center gap-4";

const getHierarchyPath = (rule) =>
    [
        rule?.level1_name,
        rule?.level2_name,
        rule?.level3_name,
        rule?.level4_name,
    ].filter(Boolean);

const getDifficultyBadgeClass = (difficultyName) => {
    const normalized = String(difficultyName || "")
        .trim()
        .toLowerCase();

    if (normalized.includes("easy")) {
        return "border-emerald-200 bg-emerald-50 text-emerald-700";
    }

    if (normalized.includes("medium")) {
        return "border-amber-200 bg-amber-50 text-amber-700";
    }

    if (normalized.includes("hard")) {
        return "border-rose-200 bg-rose-50 text-rose-700";
    }

    return "border-slate-200 bg-slate-50 text-slate-700";
};

const getRuleSetTotals = (ruleSet) => {
    const rules = Array.isArray(ruleSet?.rules)
        ? ruleSet.rules
        : [];

    const calculatedQuestions = rules.reduce(
        (sum, rule) =>
            sum + Number(rule?.question_count || 0),
        0
    );

    const totalMarks = rules.reduce(
        (sum, rule) =>
            sum +
            Number(rule?.question_count || 0) *
            Number(rule?.marks_per_question || 0),
        0
    );

    return {
        rulesCount: rules.length,
        totalQuestions:
            Number(
                ruleSet?.total_questions_to_select ??
                ruleSet?.total_question_count
            ) || calculatedQuestions,
        totalMarks,
    };
};

const AllQuestionSelectionRules = () => {
    const navigate = useNavigate();

    const [pageLoading, setPageLoading] =
        useState(true);

    const [listLoading, setListLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [ruleSets, setRuleSets] =
        useState([]);

    const [institutes, setInstitutes] =
        useState([]);

    const [
        selectedInstitute,
        setSelectedInstitute,
    ] = useState(null);

    // Used only to remount the institute select when filters are cleared.
    const [selectResetKey, setSelectResetKey] =
        useState(0);

    const [searchInput, setSearchInput] =
        useState("");

    const [searchTerm, setSearchTerm] =
        useState("");

    const [currentPage, setCurrentPage] =
        useState(1);

    const [pagination, setPagination] =
        useState({
            current_page: 1,
            per_page: PAGE_LIMIT,
            total_items: 0,
            total_rule_sets: 0,
            total_pages: 0,
            has_next_page: false,
            has_previous_page: false,
        });

    const [
        expandedRuleSets,
        setExpandedRuleSets,
    ] = useState([]);

    const loadInstitutes =
        useCallback(async () => {
            const response =
                await fetchInstitutes();

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Failed to fetch institutes."
                );
            }

            setInstitutes([
                {
                    name: "All institutes",
                    child_institute_id: 0,
                },
                ...(response?.data?.rows || []),
            ]);
        }, []);

    /*
     * Intentionally does not depend on page/filter state.
     *
     * All values are supplied explicitly so changing
     * search/filter/page does not trigger page
     * re-initialization.
     */
    const loadRuleSets = useCallback(
        async ({
            page = 1,
            institute = null,
            search = "",
            showLoader = true,
        } = {}) => {
            try {
                if (showLoader) {
                    setListLoading(true);
                }

                setError("");

                const selectedInstituteId = Number(
                    institute?.value ??
                    institute?.child_institute_id
                );

                const response =
                    await fetchRuleSetList({
                        page,
                        limit: PAGE_LIMIT,

                        institute_id:
                            Number.isInteger(
                                selectedInstituteId
                            ) &&
                                selectedInstituteId > 0
                                ? selectedInstituteId
                                : undefined,

                        set_name:
                            String(search || "").trim() ||
                            undefined,
                    });

                if (!response?.success) {
                    throw new Error(
                        response?.message ||
                        "Failed to fetch rule sets."
                    );
                }

                setRuleSets(
                    Array.isArray(response?.data)
                        ? response.data
                        : []
                );

                setPagination({
                    current_page:
                        Number(
                            response?.pagination
                                ?.current_page
                        ) || page,

                    per_page:
                        Number(
                            response?.pagination
                                ?.per_page
                        ) || PAGE_LIMIT,

                    total_items:
                        Number(
                            response?.pagination
                                ?.total_items
                        ) || 0,

                    total_rule_sets:
                        Number(
                            response?.pagination
                                ?.total_rule_sets
                        ) || 0,

                    total_pages:
                        Number(
                            response?.pagination
                                ?.total_pages
                        ) || 0,

                    has_next_page: Boolean(
                        response?.pagination
                            ?.has_next_page
                    ),

                    has_previous_page: Boolean(
                        response?.pagination
                            ?.has_previous_page
                    ),
                });

                setExpandedRuleSets([]);
            } catch (err) {
                setRuleSets([]);

                setError(
                    err?.message ||
                    "Something went wrong while fetching rule sets."
                );
            } finally {
                if (showLoader) {
                    setListLoading(false);
                }
            }
        },
        []
    );

    /*
     * Initial load only.
     */
    useEffect(() => {
        let mounted = true;

        const initialize = async () => {
            try {
                setPageLoading(true);
                setError("");

                await Promise.all([
                    loadInstitutes(),

                    loadRuleSets({
                        page: 1,
                        institute: null,
                        search: "",
                        showLoader: false,
                    }),
                ]);
            } catch (err) {
                if (!mounted) return;

                setError(
                    err?.message ||
                    "Something went wrong while loading this page."
                );
            } finally {
                if (mounted) {
                    setPageLoading(false);
                }
            }
        };

        initialize();

        return () => {
            mounted = false;
        };
    }, [loadInstitutes, loadRuleSets]);

    const isSearchDisabled =
        listLoading ||
        searchInput.trim().length === 0;

    const handleSearchSubmit = async (event) => {
        event?.preventDefault?.();

        const normalizedSearch =
            searchInput.trim();

        if (!normalizedSearch || listLoading) {
            return;
        }

        setSearchTerm(normalizedSearch);
        setCurrentPage(1);

        await loadRuleSets({
            page: 1,
            institute: selectedInstitute,
            search: normalizedSearch,
        });
    };

    const handleInstituteSelect = async (institute) => {
        setSelectedInstitute(institute);
        setCurrentPage(1);

        await loadRuleSets({
            page: 1,
            institute,
            search: searchTerm,
        });
    };

    const handleClearFilters = async () => {
        setSelectedInstitute(null);
        setSearchInput("");
        setSearchTerm("");
        setCurrentPage(1);
        setSelectResetKey((previous) => previous + 1);

        await loadRuleSets({
            page: 1,
            institute: null,
            search: "",
        });
    };

    const handleRefresh = async () => {
        await loadRuleSets({
            page: currentPage,
            institute: selectedInstitute,
            search: searchTerm,
        });

        toast.success("Rule-set list refreshed.");
    };

    const handlePageChange = async (newPage) => {
        const totalPages = Number(
            pagination.total_pages
        );

        if (
            listLoading ||
            newPage < 1 ||
            newPage > totalPages ||
            newPage === currentPage
        ) {
            return;
        }

        setCurrentPage(newPage);

        await loadRuleSets({
            page: newPage,
            institute: selectedInstitute,
            search: searchTerm,
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const toggleRuleSet = (setUuid) => {
        setExpandedRuleSets((previous) =>
            previous.includes(setUuid)
                ? previous.filter(
                    (uuid) => uuid !== setUuid
                )
                : [...previous, setUuid]
        );
    };

    const hasActiveFilters = Boolean(
        selectedInstitute || searchTerm.trim()
    );

    /*
     * The shared Pagination component derives total pages from
     * totalItems / itemsPerPage. Make sure those two always agree
     * with the total_pages returned by the API (which paginates by
     * rule set, not by individual rule row).
     */
    const itemsPerPage =
        Number(pagination.per_page) || PAGE_LIMIT;

    let paginationTotalItems =
        Number(pagination.total_rule_sets) ||
        Number(pagination.total_items) ||
        0;

    if (
        Number(pagination.total_pages) > 0 &&
        Math.ceil(paginationTotalItems / itemsPerPage) !==
        Number(pagination.total_pages)
    ) {
        paginationTotalItems =
            Number(pagination.total_pages) *
            itemsPerPage;
    }

    const totalRuleSetsCount =
        Number(pagination.total_rule_sets) ||
        Number(pagination.total_items) ||
        ruleSets.length;

    const rangeStart =
        ruleSets.length > 0
            ? (currentPage - 1) * itemsPerPage + 1
            : 0;

    const rangeEnd =
        ruleSets.length > 0
            ? rangeStart + ruleSets.length - 1
            : 0;

    if (pageLoading) {
        return (
            <RootLayout title="Question Selection Rules">
                <div className="flex h-[60vh] items-center justify-center">
                    <Spinner />
                </div>
            </RootLayout>
        );
    }

    return (
        <RootLayout title="Question Selection Rules">
            <div className="mx-auto max-w-7xl px-1 pb-28">
                {/* Page header */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">
                            Question Selection Rules
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage the rule sets used to
                            automatically pick questions for
                            rule-based exams.
                        </p>
                    </div>

                    <Button
                        label="Create Rule Set"
                        icon={<FiPlus size={16} />}
                        variant="primary"
                        onClick={() =>
                            navigate("/admin/rules/create")
                        }
                    />
                </div>

                {/* Filters */}
                <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex min-w-0 flex-1 gap-2"
                        >
                            <div className="relative min-w-0 flex-1">
                                <FiSearch
                                    size={17}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(event) =>
                                        setSearchInput(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Search by rule set name..."
                                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isSearchDisabled}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                            >
                                <FiSearch size={16} />
                                Search
                            </button>
                        </form>

                        <div className="w-full lg:w-[280px]">
                            <CustomSelect
                                key={selectResetKey}
                                data={institutes}
                                config={instituteConfig}
                                label="All institutes"
                                onSelect={
                                    handleInstituteSelect
                                }
                                value={selectedInstitute}
                            />
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleClearFilters}
                                    disabled={listLoading}
                                    title="Clear filters"
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <FiX size={18} />
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={handleRefresh}
                                disabled={listLoading}
                                title="Refresh"
                                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <FiRefreshCw
                                    size={17}
                                    className={
                                        listLoading
                                            ? "animate-spin"
                                            : ""
                                    }
                                />
                            </button>
                        </div>
                    </div>

                    {searchTerm && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                            <span>Showing results for</span>

                            <span className="rounded-md bg-indigo-50 px-2 py-1 font-semibold text-indigo-700">
                                {searchTerm}
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                {error ? (
                    <ErrorComponent message={error} />
                ) : listLoading ? (
                    <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-slate-200 bg-white">
                        <Spinner />
                    </div>
                ) : ruleSets.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <FiSearch
                            size={28}
                            className="mx-auto mb-3 text-slate-300"
                        />

                        <p className="text-sm font-semibold text-slate-700">
                            No rule sets found.
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Try another search or institute.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <div className="min-w-[960px]">
                                {/* Table header */}
                                <div
                                    className={`${SET_GRID} border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500`}
                                >
                                    <span>#</span>
                                    <span>Rule Set</span>
                                    <span>Institute</span>
                                    <span>Created By</span>
                                    <span className="text-center">
                                        Rules
                                    </span>
                                    <span className="text-center">
                                        Questions
                                    </span>
                                    <span className="text-center">
                                        Marks
                                    </span>
                                    <span />
                                </div>

                                {/* Table body */}
                                <div className="divide-y divide-slate-200">
                                    {ruleSets.map(
                                        (ruleSet, ruleSetIndex) => {
                                            const setUuid =
                                                ruleSet?.set_uuid ||
                                                `rule-set-${ruleSetIndex}`;

                                            const isExpanded =
                                                expandedRuleSets.includes(
                                                    setUuid
                                                );

                                            const rules =
                                                Array.isArray(
                                                    ruleSet?.rules
                                                )
                                                    ? ruleSet.rules
                                                    : [];

                                            const totals =
                                                getRuleSetTotals(
                                                    ruleSet
                                                );

                                            const creatorName =
                                                ruleSet?.creator
                                                    ?.full_name ||
                                                ruleSet?.creator
                                                    ?.email ||
                                                "—";

                                            const instituteName =
                                                ruleSet?.institute_name ||
                                                ruleSet?.institute
                                                    ?.name ||
                                                "—";

                                            return (
                                                <div key={setUuid}>
                                                    {/* Rule set row */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            toggleRuleSet(
                                                                setUuid
                                                            )
                                                        }
                                                        aria-expanded={
                                                            isExpanded
                                                        }
                                                        className={`${SET_GRID} w-full px-5 py-4 text-left transition ${isExpanded
                                                            ? "bg-indigo-50/40"
                                                            : "hover:bg-slate-50"
                                                            }`}
                                                    >
                                                        <span className="text-sm font-medium text-slate-400">
                                                            {(currentPage -
                                                                1) *
                                                                itemsPerPage +
                                                                ruleSetIndex +
                                                                1}
                                                        </span>

                                                        <span
                                                            className="truncate text-sm font-semibold text-slate-800"
                                                            title={
                                                                ruleSet?.set_name ||
                                                                "Unnamed Rule Set"
                                                            }
                                                        >
                                                            {ruleSet?.set_name ||
                                                                "Unnamed Rule Set"}
                                                        </span>

                                                        <span
                                                            className="truncate text-sm text-slate-600"
                                                            title={
                                                                instituteName
                                                            }
                                                        >
                                                            {
                                                                instituteName
                                                            }
                                                        </span>

                                                        <span
                                                            className="truncate text-sm text-slate-600"
                                                            title={
                                                                creatorName
                                                            }
                                                        >
                                                            {
                                                                creatorName
                                                            }
                                                        </span>

                                                        <span className="text-center text-sm font-medium text-slate-700">
                                                            {
                                                                totals.rulesCount
                                                            }
                                                        </span>

                                                        <span className="text-center text-sm font-medium text-slate-700">
                                                            {
                                                                totals.totalQuestions
                                                            }
                                                        </span>

                                                        <span className="text-center text-sm font-semibold text-indigo-700">
                                                            {
                                                                totals.totalMarks
                                                            }
                                                        </span>

                                                        <motion.span
                                                            animate={{
                                                                rotate: isExpanded
                                                                    ? 180
                                                                    : 0,
                                                            }}
                                                            transition={{
                                                                duration: 0.18,
                                                            }}
                                                            className="flex h-8 w-8 items-center justify-center justify-self-end rounded-lg bg-slate-100 text-slate-500"
                                                        >
                                                            <FiChevronDown
                                                                size={
                                                                    17
                                                                }
                                                            />
                                                        </motion.span>
                                                    </button>

                                                    {/* Expanded rules table */}
                                                    <AnimatePresence
                                                        initial={
                                                            false
                                                        }
                                                    >
                                                        {isExpanded && (
                                                            <motion.div
                                                                initial={{
                                                                    height: 0,
                                                                    opacity: 0,
                                                                }}
                                                                animate={{
                                                                    height: "auto",
                                                                    opacity: 1,
                                                                }}
                                                                exit={{
                                                                    height: 0,
                                                                    opacity: 0,
                                                                }}
                                                                transition={{
                                                                    duration: 0.2,
                                                                    ease: "easeInOut",
                                                                }}
                                                                className="overflow-hidden"
                                                            >
                                                                <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-4">
                                                                    {rules.length ===
                                                                        0 ? (
                                                                        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-400">
                                                                            No
                                                                            rules
                                                                            found
                                                                            in
                                                                            this
                                                                            rule
                                                                            set.
                                                                        </div>
                                                                    ) : (
                                                                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                                                                            <div
                                                                                className={`${RULE_GRID} border-b border-slate-200 bg-slate-100/70 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500`}
                                                                            >
                                                                                <span>
                                                                                    #
                                                                                </span>
                                                                                <span>
                                                                                    Hierarchy
                                                                                </span>
                                                                                <span>
                                                                                    Difficulty
                                                                                </span>
                                                                                <span className="text-center">
                                                                                    Questions
                                                                                </span>
                                                                                <span className="text-center">
                                                                                    Marks
                                                                                    /
                                                                                    Q
                                                                                </span>
                                                                                <span className="text-center">
                                                                                    Total
                                                                                    Marks
                                                                                </span>
                                                                            </div>

                                                                            <div className="divide-y divide-slate-100">
                                                                                {rules.map(
                                                                                    (
                                                                                        rule,
                                                                                        ruleIndex
                                                                                    ) => {
                                                                                        const hierarchyPath =
                                                                                            getHierarchyPath(
                                                                                                rule
                                                                                            );

                                                                                        const questionCount =
                                                                                            Number(
                                                                                                rule?.question_count ||
                                                                                                0
                                                                                            );

                                                                                        const marksPerQuestion =
                                                                                            Number(
                                                                                                rule?.marks_per_question ||
                                                                                                0
                                                                                            );

                                                                                        return (
                                                                                            <div
                                                                                                key={
                                                                                                    rule?.id ||
                                                                                                    `${setUuid}-${ruleIndex}`
                                                                                                }
                                                                                                className={`${RULE_GRID} px-4 py-3`}
                                                                                            >
                                                                                                <span className="text-sm text-slate-400">
                                                                                                    {ruleIndex +
                                                                                                        1}
                                                                                                </span>

                                                                                                {hierarchyPath.length >
                                                                                                    0 ? (
                                                                                                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-slate-600">
                                                                                                        {hierarchyPath.map(
                                                                                                            (
                                                                                                                levelName,
                                                                                                                levelIndex
                                                                                                            ) => (
                                                                                                                <div
                                                                                                                    key={`${rule?.id}-${levelIndex}-${levelName}`}
                                                                                                                    className="flex items-center gap-1.5"
                                                                                                                >
                                                                                                                    {levelIndex >
                                                                                                                        0 && (
                                                                                                                            <FiChevronRight
                                                                                                                                size={
                                                                                                                                    13
                                                                                                                                }
                                                                                                                                className="text-slate-300"
                                                                                                                            />
                                                                                                                        )}

                                                                                                                    <span
                                                                                                                        className={
                                                                                                                            levelIndex ===
                                                                                                                                hierarchyPath.length -
                                                                                                                                1
                                                                                                                                ? "font-semibold text-slate-800"
                                                                                                                                : ""
                                                                                                                        }
                                                                                                                    >
                                                                                                                        {
                                                                                                                            levelName
                                                                                                                        }
                                                                                                                    </span>
                                                                                                                </div>
                                                                                                            )
                                                                                                        )}
                                                                                                    </div>
                                                                                                ) : (
                                                                                                    <span className="text-sm text-slate-400">
                                                                                                        Hierarchy
                                                                                                        unavailable
                                                                                                    </span>
                                                                                                )}

                                                                                                <span>
                                                                                                    <span
                                                                                                        className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${getDifficultyBadgeClass(
                                                                                                            rule?.difficulty_name
                                                                                                        )}`}
                                                                                                    >
                                                                                                        {rule?.difficulty_name ||
                                                                                                            "Unknown"}
                                                                                                    </span>
                                                                                                </span>

                                                                                                <span className="text-center text-sm font-medium text-slate-700">
                                                                                                    {
                                                                                                        questionCount
                                                                                                    }
                                                                                                </span>

                                                                                                <span className="text-center text-sm font-medium text-slate-700">
                                                                                                    {
                                                                                                        marksPerQuestion
                                                                                                    }
                                                                                                </span>

                                                                                                <span className="text-center text-sm font-semibold text-indigo-700">
                                                                                                    {questionCount *
                                                                                                        marksPerQuestion}
                                                                                                </span>
                                                                                            </div>
                                                                                        );
                                                                                    }
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            );
                                        }
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Table footer */}
                        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
                            <span>
                                Showing{" "}
                                <span className="font-semibold text-slate-700">
                                    {rangeStart}–{rangeEnd}
                                </span>{" "}
                                of{" "}
                                <span className="font-semibold text-slate-700">
                                    {totalRuleSetsCount}
                                </span>{" "}
                                rule set
                                {totalRuleSetsCount === 1
                                    ? ""
                                    : "s"}
                            </span>

                            <span>
                                Click a row to view its rules
                            </span>
                        </div>
                    </div>
                )}

                {/* Pagination (shared component — fixed to the bottom) */}
                {!listLoading &&
                    !error &&
                    Number(pagination.total_pages) > 1 && (
                        <Pagination
                            currentPage={currentPage}
                            totalItems={paginationTotalItems}
                            itemsPerPage={itemsPerPage}
                            onPageChange={handlePageChange}
                        />
                    )}
            </div>
        </RootLayout>
    );
};

export default AllQuestionSelectionRules;