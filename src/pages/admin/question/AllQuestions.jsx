import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    deleteQuestion,
    fetchQuestions,
    uploadHTMLQuestionbank,
    getQuestionCountUnderBatch,
    deleteQuestionsUnderBatch,
    toggleQuestionStatus,
    getQuestionVersions,
} from "../../../api/question/questionApi";

import Button from "../../../components/Button";
import {
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiEye,
    FiPlusCircle,
} from "react-icons/fi";
import {
    MdUploadFile,
} from "react-icons/md";
import {
    useNavigate,
} from "react-router-dom";
import Spinner from "../../../components/Spinner";
import Swal from "sweetalert2";
import {
    toast,
} from "react-toastify";
import {
    scrollToTopSmooth,
} from "../../../utils";
import RootLayout from "../../../components/RootLayout";
import HtmlRenderer from "../../../components/HtmlRenderer";
import ModalComponent from "../../../components/Modal";
import BulkDocxUploadModal from "./BulkDocxUploadModal";
import HtmlZipUploadModal from "./HTMLZipUploadModal";
import EditQuestionUploadModal from "./EditQuestionUploadModal";
import ErrorComponent from "../../../components/ErrorComponent";
import Pagination from "../../../components/Pagination";
import TableAdmin from "../../../components/TableAdmin";
import QuestionPreviewContent from "../../../components/QuestionPreviewContent";
import { getDifficulties } from "../../../api/question/questionApi"

const safeJsonParse = (
    value,
    fallback = []
) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return fallback;
    }

    if (
        Array.isArray(value) ||
        typeof value === "object"
    ) {
        return value;
    }

    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
};

const normalizeActiveStatus = (
    value
) =>
    value === true ||
    value === 1 ||
    value === "1" ||
    String(value).toLowerCase() ===
    "true";

const formatVersionDate = (
    value
) => {
    if (!value) {
        return "N/A";
    }

    const date = new Date(value);

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "N/A";
    }

    return date.toLocaleString();
};

const VersionInfoItem = ({
    label,
    value,
}) => (
    <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
            {label}
        </p>

        <div className="mt-1 break-words text-sm font-medium text-gray-900">
            {value === null ||
                value === undefined ||
                value === ""
                ? "N/A"
                : String(value)}
        </div>
    </div>
);

const VersionSection = ({
    title,
    children,
}) => (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 border-b border-gray-100 pb-2 text-sm font-semibold text-gray-800">
            {title}
        </h3>

        <div className="min-w-0 break-words text-sm text-gray-800">
            {children}
        </div>
    </div>
);

const EmptyVersionValue = ({
    text = "N/A",
}) => (
    <p className="text-sm italic text-gray-400">
        {text}
    </p>
);

// const QuestionVersionPreview = ({
//     questionId,
// }) => {
//     const [
//         loading,
//         setLoading,
//     ] = useState(false);

//     const [
//         error,
//         setError,
//     ] = useState("");

//     const [
//         versions,
//         setVersions,
//     ] = useState([]);

//     const [
//         selectedVersionIndex,
//         setSelectedVersionIndex,
//     ] = useState(0);

//     useEffect(() => {
//         let isMounted = true;

//         const loadVersions =
//             async () => {
//                 if (!questionId) {
//                     if (isMounted) {
//                         setVersions([]);
//                         setSelectedVersionIndex(
//                             0
//                         );
//                         setError("");
//                     }

//                     return;
//                 }

//                 try {
//                     setLoading(true);
//                     setError("");
//                     setSelectedVersionIndex(
//                         0
//                     );

//                     const response =
//                         await getQuestionVersions(
//                             questionId
//                         );

//                     if (!isMounted) {
//                         return;
//                     }

//                     const responseData =
//                         response?.data;

//                     const versionData =
//                         Array.isArray(
//                             responseData
//                         )
//                             ? responseData
//                             : Array.isArray(
//                                 responseData?.data
//                             )
//                                 ? responseData.data
//                                 : [];

//                     setVersions(
//                         versionData
//                     );
//                 } catch (
//                 fetchError
//                 ) {
//                     if (!isMounted) {
//                         return;
//                     }

//                     const message =
//                         fetchError?.response
//                             ?.data?.message ||
//                         fetchError?.message ||
//                         "Failed to fetch question versions.";

//                     setVersions([]);
//                     setError(message);
//                 } finally {
//                     if (isMounted) {
//                         setLoading(false);
//                     }
//                 }
//             };

//         loadVersions();

//         return () => {
//             isMounted = false;
//         };
//     }, [questionId]);

//     const selectedVersion =
//         useMemo(
//             () =>
//                 versions[
//                 selectedVersionIndex
//                 ] || null,
//             [
//                 versions,
//                 selectedVersionIndex,
//             ]
//         );

//     // ============================================================
//     // DISPLAY TYPE
//     // ============================================================

//     const normalizedVersionType =
//         String(
//             selectedVersion?.type || ""
//         )
//             .trim()
//             .toLowerCase();

//     const isSubjectiveVersion =
//         normalizedVersionType ===
//         "fill" ||
//         normalizedVersionType ===
//         "subjective";

//     const displayQuestionType =
//         isSubjectiveVersion
//             ? "Subjective"
//             : normalizedVersionType ===
//                 "multiple_correct"
//                 ? "Multiple Correct"
//                 : normalizedVersionType ===
//                     "mcq"
//                     ? "MCQ"
//                     : normalizedVersionType ===
//                         "grouped"
//                         ? "Grouped"
//                         : selectedVersion?.type ||
//                         "N/A";

//     const answers =
//         useMemo(() => {
//             if (
//                 !Array.isArray(
//                     selectedVersion?.answers
//                 )
//             ) {
//                 return [];
//             }

//             return selectedVersion.answers.map(
//                 (answer) => ({
//                     ...answer,

//                     answer_text:
//                         safeJsonParse(
//                             answer.answer_text,
//                             []
//                         ),

//                     iscorrect:
//                         safeJsonParse(
//                             answer.iscorrect,
//                             []
//                         ),
//                 })
//             );
//         }, [selectedVersion]);

//     const isCorrectAnswer = (
//         answer,
//         answerIndex,
//         correctAnswers
//     ) => {
//         const normalizedCorrectAnswers =
//             Array.isArray(
//                 correctAnswers
//             )
//                 ? correctAnswers
//                 : [];

//         return normalizedCorrectAnswers.some(
//             (correctValue) => {
//                 if (
//                     typeof correctValue ===
//                     "number"
//                 ) {
//                     return (
//                         correctValue ===
//                         answerIndex ||
//                         correctValue ===
//                         answerIndex + 1
//                     );
//                 }

//                 const normalizedCorrect =
//                     String(
//                         correctValue
//                     )
//                         .trim()
//                         .toLowerCase();

//                 const normalizedAnswer =
//                     String(answer)
//                         .trim()
//                         .toLowerCase();

//                 return (
//                     normalizedCorrect ===
//                     normalizedAnswer ||
//                     normalizedCorrect ===
//                     String(
//                         answerIndex
//                     ) ||
//                     normalizedCorrect ===
//                     String(
//                         answerIndex + 1
//                     )
//                 );
//             }
//         );
//     };

//     const goToNewerVersion =
//         () => {
//             setSelectedVersionIndex(
//                 (currentIndex) =>
//                     Math.max(
//                         currentIndex - 1,
//                         0
//                     )
//             );
//         };

//     const goToOlderVersion =
//         () => {
//             setSelectedVersionIndex(
//                 (currentIndex) =>
//                     Math.min(
//                         currentIndex + 1,
//                         versions.length - 1
//                     )
//             );
//         };

//     if (loading) {
//         return (
//             <div className="flex min-h-[400px] items-center justify-center">
//                 <Spinner />
//             </div>
//         );
//     }

//     if (
//         error ||
//         versions.length === 0
//     ) {
//         return (
//             <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-5 text-center">
//                 <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">
//                     <FiClock
//                         size={26}
//                     />
//                 </div>

//                 <div>
//                     <h3 className="text-lg font-semibold text-gray-900">
//                         No version history
//                         found
//                     </h3>

//                     <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
//                         {error ||
//                             "This question has not been updated yet, so no archived versions are available."}
//                     </p>
//                 </div>
//             </div>
//         );
//     }

//     const displayVersionNumber =
//         selectedVersion?.version_number ||
//         versions.length -
//         selectedVersionIndex;

//     return (
//         <div className="flex max-h-[75vh] flex-col overflow-hidden">

//             {/* ====================================================
//                 VERSION HEADER
//             ==================================================== */}

//             <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/40 px-4 py-4 sm:px-6">
//                 <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                     <div>
//                         <div className="flex items-center gap-2">
//                             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
//                                 <FiClock />
//                             </div>

//                             <h3 className="font-semibold text-gray-900">
//                                 Archived Question
//                                 Version
//                             </h3>
//                         </div>

//                         <p className="mt-2 text-xs text-gray-500">
//                             Archived on{" "}
//                             {formatVersionDate(
//                                 selectedVersion?.createdAt
//                             )}
//                         </p>
//                     </div>

//                     <div className="rounded-lg border border-blue-200 bg-blue-100 px-3 py-2 text-sm font-semibold text-blue-700">
//                         Version{" "}
//                         {
//                             displayVersionNumber
//                         }{" "}
//                         of {versions.length}
//                     </div>
//                 </div>

//                 <div className="mt-4 flex items-center justify-between gap-3">
//                     <button
//                         type="button"
//                         onClick={
//                             goToNewerVersion
//                         }
//                         disabled={
//                             selectedVersionIndex ===
//                             0
//                         }
//                         className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                         <FiChevronLeft />
//                         Newer
//                     </button>

//                     <span className="text-center text-xs text-gray-500">
//                         Latest archived
//                         version appears
//                         first
//                     </span>

//                     <button
//                         type="button"
//                         onClick={
//                             goToOlderVersion
//                         }
//                         disabled={
//                             selectedVersionIndex ===
//                             versions.length -
//                             1
//                         }
//                         className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                         Older
//                         <FiChevronRight />
//                     </button>
//                 </div>
//             </div>

//             {/* ====================================================
//                 VERSION BODY
//             ==================================================== */}

//             <div className="space-y-4 overflow-y-auto bg-gray-50/50 px-4 py-5 sm:px-6">

//                 {/* ==================================================
//                     BASIC INFORMATION
//                 ================================================== */}

//                 <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

//                     <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
//                         <p className="text-sm font-semibold text-gray-800">
//                             Question Information
//                         </p>

//                         <span
//                             className={`rounded-full px-3 py-1 text-xs font-semibold ${isSubjectiveVersion
//                                     ? "bg-purple-100 text-purple-700"
//                                     : "bg-gray-100 text-gray-700"
//                                 }`}
//                         >
//                             {displayQuestionType}
//                         </span>
//                     </div>

//                     <div className="grid grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-4">
//                         <VersionInfoItem
//                             label="Question ID"
//                             value={
//                                 selectedVersion?.original_question_id ||
//                                 questionId
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Version ID"
//                             value={
//                                 selectedVersion?.id
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Batch ID"
//                             value={
//                                 selectedVersion?.batch_id
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Type"
//                             value={
//                                 displayQuestionType
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Difficulty"
//                             value={
//                                 selectedVersion?.difficulty
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Marks"
//                             value={
//                                 selectedVersion?.marks
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Weightage"
//                             value={
//                                 selectedVersion?.weightage
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Negative Marks"
//                             value={
//                                 selectedVersion?.negative_marks
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Status"
//                             value={
//                                 normalizeActiveStatus(
//                                     selectedVersion?.is_active
//                                 )
//                                     ? "Active"
//                                     : "Inactive"
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Institute ID"
//                             value={
//                                 selectedVersion?.institute_id
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Created By"
//                             value={
//                                 selectedVersion?.created_by
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Order Number"
//                             value={
//                                 selectedVersion?.order_number
//                             }
//                         />
//                     </div>

//                     {/* ==============================================
//                         WORD LIMIT — SUBJECTIVE ONLY
//                     ============================================== */}

//                     {isSubjectiveVersion && (
//                         <div className="mt-4 border-t border-gray-100 pt-4">
//                             <div className="inline-flex items-center gap-3 rounded-lg border border-purple-100 bg-purple-50 px-4 py-3">
//                                 <div>
//                                     <p className="text-[11px] font-semibold uppercase tracking-wide text-purple-500">
//                                         Word Limit
//                                     </p>

//                                     <p className="mt-1 text-sm font-semibold text-purple-800">
//                                         {selectedVersion?.word_limit !==
//                                             null &&
//                                             selectedVersion?.word_limit !==
//                                             undefined &&
//                                             selectedVersion?.word_limit !==
//                                             ""
//                                             ? `${selectedVersion.word_limit} words`
//                                             : "N/A"}
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                     )}
//                 </div>

//                 {/* ==================================================
//                     QUESTION TITLE
//                 ================================================== */}

//                 <VersionSection title="Question Title">
//                     {selectedVersion?.question_title ? (
//                         <HtmlRenderer
//                             html={
//                                 selectedVersion.question_title
//                             }
//                         />
//                     ) : (
//                         <EmptyVersionValue />
//                     )}
//                 </VersionSection>

//                 {/* ==================================================
//                     QUESTION TEXT
//                 ================================================== */}

//                 <VersionSection title="Question Text">
//                     {selectedVersion?.question_text ? (
//                         <HtmlRenderer
//                             html={
//                                 selectedVersion.question_text
//                             }
//                         />
//                     ) : (
//                         <EmptyVersionValue />
//                     )}
//                 </VersionSection>

//                 {/* ==================================================
//                     LEVELS
//                 ================================================== */}

//                 <VersionSection title="Levels">
//                     <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
//                         <VersionInfoItem
//                             label="Level 1"
//                             value={
//                                 selectedVersion?.level1
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Level 2"
//                             value={
//                                 selectedVersion?.level2
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Level 3"
//                             value={
//                                 selectedVersion?.level3
//                             }
//                         />

//                         <VersionInfoItem
//                             label="Level 4"
//                             value={
//                                 selectedVersion?.level4
//                             }
//                         />
//                     </div>
//                 </VersionSection>

//                 {/* ==================================================
//                     TAGS
//                 ================================================== */}

//                 {selectedVersion?.tag && (
//                     <VersionSection title="Tags">
//                         <HtmlRenderer
//                             html={
//                                 selectedVersion.tag
//                             }
//                         />
//                     </VersionSection>
//                 )}

//                 {/* ==================================================
//                     ANSWERS
//                 ================================================== */}

//                 <VersionSection
//                     title={
//                         isSubjectiveVersion
//                             ? "Answer Information"
//                             : "Answers"
//                     }
//                 >
//                     {isSubjectiveVersion ? (
//                         <div className="rounded-lg border border-purple-100 bg-purple-50/60 px-4 py-3">
//                             <p className="text-sm font-medium text-purple-800">
//                                 Subjective Question
//                             </p>

//                             <p className="mt-1 text-xs leading-5 text-purple-600">
//                                 This question does not
//                                 contain predefined answer
//                                 options.
//                             </p>

//                             {selectedVersion?.word_limit !==
//                                 null &&
//                                 selectedVersion?.word_limit !==
//                                 undefined &&
//                                 selectedVersion?.word_limit !==
//                                 "" && (
//                                     <p className="mt-2 text-xs font-semibold text-purple-700">
//                                         Maximum response:{" "}
//                                         {
//                                             selectedVersion.word_limit
//                                         }{" "}
//                                         words
//                                     </p>
//                                 )}
//                         </div>
//                     ) : answers.length === 0 ? (
//                         <EmptyVersionValue text="No answers were stored for this version." />
//                     ) : (
//                         <div className="space-y-5">
//                             {answers.map(
//                                 (
//                                     answerRecord,
//                                     answerRecordIndex
//                                 ) => {
//                                     const answerOptions =
//                                         Array.isArray(
//                                             answerRecord.answer_text
//                                         )
//                                             ? answerRecord.answer_text
//                                             : [];

//                                     const correctAnswers =
//                                         Array.isArray(
//                                             answerRecord.iscorrect
//                                         )
//                                             ? answerRecord.iscorrect
//                                             : [];

//                                     return (
//                                         <div
//                                             key={
//                                                 answerRecord.id ||
//                                                 answerRecord.original_answer_id ||
//                                                 answerRecordIndex
//                                             }
//                                             className="space-y-3"
//                                         >
//                                             {answers.length >
//                                                 1 && (
//                                                     <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
//                                                         Answer
//                                                         record{" "}
//                                                         {answerRecordIndex +
//                                                             1}
//                                                     </p>
//                                                 )}

//                                             {answerOptions.length >
//                                                 0 ? (
//                                                 <div className="space-y-3">
//                                                     {answerOptions.map(
//                                                         (
//                                                             answer,
//                                                             answerIndex
//                                                         ) => {
//                                                             const correct =
//                                                                 isCorrectAnswer(
//                                                                     answer,
//                                                                     answerIndex,
//                                                                     correctAnswers
//                                                                 );

//                                                             return (
//                                                                 <div
//                                                                     key={`${answerRecordIndex}-${answerIndex}`}
//                                                                     className={`flex items-start gap-3 rounded-lg border p-3 ${correct
//                                                                             ? "border-green-300 bg-green-50"
//                                                                             : "border-gray-200 bg-white"
//                                                                         }`}
//                                                                 >
//                                                                     <span
//                                                                         className={`flex h-7 min-w-7 items-center justify-center rounded-full text-xs font-semibold ${correct
//                                                                                 ? "bg-green-600 text-white"
//                                                                                 : "bg-gray-200 text-gray-700"
//                                                                             }`}
//                                                                     >
//                                                                         {answerIndex +
//                                                                             1}
//                                                                     </span>

//                                                                     <div className="min-w-0 flex-1">
//                                                                         {typeof answer ===
//                                                                             "string" ? (
//                                                                             <HtmlRenderer
//                                                                                 html={
//                                                                                     answer
//                                                                                 }
//                                                                             />
//                                                                         ) : (
//                                                                             <pre className="whitespace-pre-wrap break-words text-sm">
//                                                                                 {JSON.stringify(
//                                                                                     answer,
//                                                                                     null,
//                                                                                     2
//                                                                                 )}
//                                                                             </pre>
//                                                                         )}
//                                                                     </div>

//                                                                     {correct && (
//                                                                         <span className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
//                                                                             Correct
//                                                                         </span>
//                                                                     )}
//                                                                 </div>
//                                                             );
//                                                         }
//                                                     )}
//                                                 </div>
//                                             ) : (
//                                                 <EmptyVersionValue text="No answer options stored." />
//                                             )}

//                                             {answerRecord.answer_explanation_text && (
//                                                 <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
//                                                     <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
//                                                         Explanation
//                                                     </p>

//                                                     <HtmlRenderer
//                                                         html={
//                                                             answerRecord.answer_explanation_text
//                                                         }
//                                                     />
//                                                 </div>
//                                             )}

//                                             {answerRecord.answer_explanation_image && (
//                                                 <div className="rounded-lg border border-gray-200 bg-white p-3">
//                                                     <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
//                                                         Explanation
//                                                         image
//                                                     </p>

//                                                     <img
//                                                         src={
//                                                             answerRecord.answer_explanation_image
//                                                         }
//                                                         alt="Answer explanation"
//                                                         className="max-h-[350px] max-w-full rounded object-contain"
//                                                     />
//                                                 </div>
//                                             )}
//                                         </div>
//                                     );
//                                 }
//                             )}
//                         </div>
//                     )}
//                 </VersionSection>

//                 {/* ==================================================
//                     INSTITUTE DETAILS
//                 ================================================== */}

//                 {Array.isArray(
//                     selectedVersion?.institute_details
//                 ) &&
//                     selectedVersion
//                         .institute_details
//                         .length > 0 && (
//                         <VersionSection title="Institute Details">
//                             <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
//                                 {selectedVersion.institute_details.map(
//                                     (
//                                         institute
//                                     ) => (
//                                         <div
//                                             key={
//                                                 institute.child_institute_id
//                                             }
//                                             className="rounded-lg border border-gray-200 bg-gray-50 p-3"
//                                         >
//                                             <p className="font-semibold text-gray-900">
//                                                 {institute.name ||
//                                                     "Unnamed institute"}
//                                             </p>

//                                             <p className="mt-1 text-xs text-gray-500">
//                                                 Institute
//                                                 ID:{" "}
//                                                 {
//                                                     institute.child_institute_id
//                                                 }
//                                             </p>
//                                         </div>
//                                     )
//                                 )}
//                             </div>
//                         </VersionSection>
//                     )}
//             </div>
//         </div>
//     );
// };

const QuestionVersionPreview = ({
    questionId,
}) => {
    const [
        loading,
        setLoading,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        versions,
        setVersions,
    ] = useState([]);

    const [
        selectedVersionIndex,
        setSelectedVersionIndex,
    ] = useState(0);

    useEffect(() => {
        let isMounted = true;

        const loadVersions =
            async () => {
                if (!questionId) {
                    if (isMounted) {
                        setVersions([]);
                        setSelectedVersionIndex(
                            0
                        );
                        setError("");
                    }

                    return;
                }

                try {
                    setLoading(true);
                    setError("");
                    setSelectedVersionIndex(
                        0
                    );

                    const response =
                        await getQuestionVersions(
                            questionId
                        );

                    if (!isMounted) {
                        return;
                    }

                    const responseData =
                        response?.data;

                    const versionData =
                        Array.isArray(
                            responseData
                        )
                            ? responseData
                            : Array.isArray(
                                responseData?.data
                            )
                                ? responseData.data
                                : [];

                    setVersions(
                        versionData
                    );
                } catch (
                fetchError
                ) {
                    if (!isMounted) {
                        return;
                    }

                    const message =
                        fetchError?.response
                            ?.data?.message ||
                        fetchError?.message ||
                        "Failed to fetch question versions.";

                    setVersions([]);
                    setError(message);
                } finally {
                    if (isMounted) {
                        setLoading(false);
                    }
                }
            };

        loadVersions();

        return () => {
            isMounted = false;
        };
    }, [questionId]);

    const selectedVersion =
        useMemo(
            () =>
                versions[
                selectedVersionIndex
                ] || null,
            [
                versions,
                selectedVersionIndex,
            ]
        );

    const normalizedVersionType =
        String(
            selectedVersion?.type || ""
        )
            .trim()
            .toLowerCase();

    const isSubjectiveVersion =
        normalizedVersionType ===
        "fill" ||
        normalizedVersionType ===
        "subjective";

    const displayQuestionType =
        isSubjectiveVersion
            ? "Subjective"
            : normalizedVersionType ===
                "multiple_correct"
                ? "Multiple Correct"
                : normalizedVersionType ===
                    "mcq"
                    ? "MCQ"
                    : normalizedVersionType ===
                        "grouped"
                        ? "Grouped"
                        : selectedVersion?.type ||
                        "N/A";

    const versionEvaluationParameters =
        useMemo(() => {
            let parameters = [];

            if (
                Array.isArray(
                    selectedVersion
                        ?.question_evaluation_parameters
                )
            ) {
                parameters =
                    selectedVersion
                        .question_evaluation_parameters;
            } else if (
                Array.isArray(
                    selectedVersion
                        ?.subjective_evaluation_parameters
                )
            ) {
                parameters =
                    selectedVersion
                        .subjective_evaluation_parameters;
            } else if (
                Array.isArray(
                    selectedVersion
                        ?.evaluation_parameters
                )
            ) {
                parameters =
                    selectedVersion
                        .evaluation_parameters;
            }

            return parameters.map(
                (
                    parameter,
                    index
                ) => {
                    const parameterName =
                        parameter?.name ||
                        parameter
                            ?.evaluation_parameter_name ||
                        parameter
                            ?.parameter_name ||
                        `Evaluation Parameter ${index + 1}`;

                    const weightageValue =
                        parameter?.weightage;

                    const numericWeightage =
                        Number(
                            weightageValue
                        );

                    return {
                        ...parameter,

                        display_name:
                            parameterName,

                        display_weightage:
                            Number.isFinite(
                                numericWeightage
                            )
                                ? numericWeightage
                                : weightageValue,
                    };
                }
            );
        }, [selectedVersion]);

    const versionEvaluationTotal =
        useMemo(() => {
            return versionEvaluationParameters.reduce(
                (
                    total,
                    parameter
                ) => {
                    const value =
                        Number(
                            parameter?.weightage
                        );

                    if (
                        !Number.isFinite(
                            value
                        )
                    ) {
                        return total;
                    }

                    return (
                        total +
                        value
                    );
                },
                0
            );
        }, [
            versionEvaluationParameters,
        ]);

    const answers =
        useMemo(() => {
            if (
                !Array.isArray(
                    selectedVersion?.answers
                )
            ) {
                return [];
            }

            return selectedVersion.answers.map(
                (answer) => ({
                    ...answer,

                    answer_text:
                        safeJsonParse(
                            answer.answer_text,
                            []
                        ),

                    iscorrect:
                        safeJsonParse(
                            answer.iscorrect,
                            []
                        ),
                })
            );
        }, [selectedVersion]);

    const isCorrectAnswer = (
        answer,
        answerIndex,
        correctAnswers
    ) => {
        const normalizedCorrectAnswers =
            Array.isArray(
                correctAnswers
            )
                ? correctAnswers
                : [];

        return normalizedCorrectAnswers.some(
            (correctValue) => {
                if (
                    typeof correctValue ===
                    "number"
                ) {
                    return (
                        correctValue ===
                        answerIndex ||
                        correctValue ===
                        answerIndex + 1
                    );
                }

                const normalizedCorrect =
                    String(
                        correctValue
                    )
                        .trim()
                        .toLowerCase();

                const normalizedAnswer =
                    String(answer)
                        .trim()
                        .toLowerCase();

                return (
                    normalizedCorrect ===
                    normalizedAnswer ||
                    normalizedCorrect ===
                    String(
                        answerIndex
                    ) ||
                    normalizedCorrect ===
                    String(
                        answerIndex + 1
                    )
                );
            }
        );
    };

    const goToNewerVersion =
        () => {
            setSelectedVersionIndex(
                (currentIndex) =>
                    Math.max(
                        currentIndex - 1,
                        0
                    )
            );
        };

    const goToOlderVersion =
        () => {
            setSelectedVersionIndex(
                (currentIndex) =>
                    Math.min(
                        currentIndex + 1,
                        versions.length - 1
                    )
            );
        };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (
        error ||
        versions.length === 0
    ) {
        return (
            <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-5 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                    <FiClock
                        size={26}
                    />
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        No version history
                        found
                    </h3>

                    <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
                        {error ||
                            "This question has not been updated yet, so no archived versions are available."}
                    </p>
                </div>
            </div>
        );
    }

    const displayVersionNumber =
        selectedVersion?.version_number ||
        versions.length -
        selectedVersionIndex;

    return (
        <div className="flex max-h-[75vh] flex-col overflow-hidden">
            <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/40 px-4 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                <FiClock />
                            </div>

                            <h3 className="font-semibold text-gray-900">
                                Archived Question
                                Version
                            </h3>
                        </div>

                        <p className="mt-2 text-xs text-gray-500">
                            Archived on{" "}
                            {formatVersionDate(
                                selectedVersion?.createdAt
                            )}
                        </p>
                    </div>

                    <div className="rounded-lg border border-blue-200 bg-blue-100 px-3 py-2 text-sm font-semibold text-blue-700">
                        Version{" "}
                        {
                            displayVersionNumber
                        }{" "}
                        of {versions.length}
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={
                            goToNewerVersion
                        }
                        disabled={
                            selectedVersionIndex ===
                            0
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <FiChevronLeft />

                        Newer
                    </button>

                    <span className="text-center text-xs text-gray-500">
                        Latest archived
                        version appears
                        first
                    </span>

                    <button
                        type="button"
                        onClick={
                            goToOlderVersion
                        }
                        disabled={
                            selectedVersionIndex ===
                            versions.length -
                            1
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Older

                        <FiChevronRight />
                    </button>
                </div>
            </div>

            <div className="space-y-4 overflow-y-auto bg-gray-50/50 px-4 py-5 sm:px-6">
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
                        <p className="text-sm font-semibold text-gray-800">
                            Question Information
                        </p>

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${isSubjectiveVersion
                                ? "bg-purple-100 text-purple-700"
                                : "bg-gray-100 text-gray-700"
                                }`}
                        >
                            {displayQuestionType}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-4">
                        <VersionInfoItem
                            label="Question ID"
                            value={
                                selectedVersion?.original_question_id ||
                                questionId
                            }
                        />

                        <VersionInfoItem
                            label="Version ID"
                            value={
                                selectedVersion?.id
                            }
                        />

                        <VersionInfoItem
                            label="Batch ID"
                            value={
                                selectedVersion?.batch_id
                            }
                        />

                        <VersionInfoItem
                            label="Type"
                            value={
                                displayQuestionType
                            }
                        />

                        <VersionInfoItem
                            label="Difficulty"
                            value={
                                selectedVersion?.difficulty
                            }
                        />

                        <VersionInfoItem
                            label="Marks"
                            value={
                                selectedVersion?.marks
                            }
                        />

                        <VersionInfoItem
                            label="Weightage"
                            value={
                                selectedVersion?.weightage
                            }
                        />

                        <VersionInfoItem
                            label="Negative Marks"
                            value={
                                selectedVersion?.negative_marks
                            }
                        />

                        <VersionInfoItem
                            label="Status"
                            value={
                                normalizeActiveStatus(
                                    selectedVersion?.is_active
                                )
                                    ? "Active"
                                    : "Inactive"
                            }
                        />

                        <VersionInfoItem
                            label="Institute ID"
                            value={
                                selectedVersion?.institute_id
                            }
                        />

                        <VersionInfoItem
                            label="Created By"
                            value={
                                selectedVersion?.created_by
                            }
                        />

                        <VersionInfoItem
                            label="Order Number"
                            value={
                                selectedVersion?.order_number
                            }
                        />
                    </div>

                    {isSubjectiveVersion && (
                        <div className="mt-4 border-t border-gray-100 pt-4">
                            <div className="inline-flex items-center gap-3 rounded-lg border border-purple-100 bg-purple-50 px-4 py-3">
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wide text-purple-500">
                                        Word Limit
                                    </p>

                                    <p className="mt-1 text-sm font-semibold text-purple-800">
                                        {selectedVersion?.word_limit !==
                                            null &&
                                            selectedVersion?.word_limit !==
                                            undefined &&
                                            selectedVersion?.word_limit !==
                                            ""
                                            ? `${selectedVersion.word_limit} words`
                                            : "N/A"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <VersionSection title="Question Title">
                    {selectedVersion?.question_title ? (
                        <HtmlRenderer
                            html={
                                selectedVersion.question_title
                            }
                        />
                    ) : (
                        <EmptyVersionValue />
                    )}
                </VersionSection>

                <VersionSection title="Question Text">
                    {selectedVersion?.question_text ? (
                        <HtmlRenderer
                            html={
                                selectedVersion.question_text
                            }
                        />
                    ) : (
                        <EmptyVersionValue />
                    )}
                </VersionSection>

                <VersionSection title="Levels">
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <VersionInfoItem
                            label="Level 1"
                            value={
                                selectedVersion?.level1
                            }
                        />

                        <VersionInfoItem
                            label="Level 2"
                            value={
                                selectedVersion?.level2
                            }
                        />

                        <VersionInfoItem
                            label="Level 3"
                            value={
                                selectedVersion?.level3
                            }
                        />

                        <VersionInfoItem
                            label="Level 4"
                            value={
                                selectedVersion?.level4
                            }
                        />
                    </div>
                </VersionSection>

                {isSubjectiveVersion && (
                    <VersionSection title="Evaluation Parameters">
                        {versionEvaluationParameters.length >
                            0 ? (
                            <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/40">
                                <div className="flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100">
                                            <svg
                                                className="h-4 w-4 text-amber-700"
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
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">
                                                Evaluation
                                                Parameters
                                            </p>

                                            <p className="mt-0.5 text-[11px] text-gray-500">
                                                Stored for this
                                                archived version
                                            </p>
                                        </div>
                                    </div>

                                    <div
                                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${Math.abs(
                                            Number(
                                                versionEvaluationTotal
                                            ) -
                                            100
                                        ) <
                                            0.0001
                                            ? "border-green-200 bg-green-50 text-green-700"
                                            : "border-amber-200 bg-white text-amber-700"
                                            }`}
                                    >
                                        Total:{" "}
                                        {
                                            versionEvaluationTotal
                                        }
                                        %
                                    </div>
                                </div>

                                <div className="divide-y divide-amber-100">
                                    {versionEvaluationParameters.map(
                                        (
                                            parameter,
                                            index
                                        ) => (
                                            <div
                                                key={
                                                    parameter?.id ||
                                                    `${parameter?.evaluation_parameter_id || "parameter"}-${index}`
                                                }
                                                className="flex items-center justify-between gap-4 bg-white/70 px-4 py-3"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex h-7 min-w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-xs font-semibold text-gray-600 shadow-sm">
                                                        {index +
                                                            1}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="break-words text-sm font-semibold text-gray-800">
                                                            {
                                                                parameter.display_name
                                                            }
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
                                                    {parameter.display_weightage !==
                                                        null &&
                                                        parameter.display_weightage !==
                                                        undefined &&
                                                        parameter.display_weightage !==
                                                        ""
                                                        ? `${parameter.display_weightage}%`
                                                        : "N/A"}
                                                </div>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-4">
                                <p className="text-sm italic text-gray-400">
                                    No evaluation
                                    parameters were stored
                                    for this archived
                                    version.
                                </p>
                            </div>
                        )}
                    </VersionSection>
                )}

                {selectedVersion?.tag && (
                    <VersionSection title="Tags">
                        <HtmlRenderer
                            html={
                                selectedVersion.tag
                            }
                        />
                    </VersionSection>
                )}

                <VersionSection
                    title={
                        isSubjectiveVersion
                            ? "Answer Information"
                            : "Answers"
                    }
                >
                    {isSubjectiveVersion ? (
                        <div className="rounded-lg border border-purple-100 bg-purple-50/60 px-4 py-3">
                            <p className="text-sm font-medium text-purple-800">
                                Subjective Question
                            </p>

                            <p className="mt-1 text-xs leading-5 text-purple-600">
                                This question does not
                                contain predefined answer
                                options.
                            </p>

                            {selectedVersion?.word_limit !==
                                null &&
                                selectedVersion?.word_limit !==
                                undefined &&
                                selectedVersion?.word_limit !==
                                "" && (
                                    <p className="mt-2 text-xs font-semibold text-purple-700">
                                        Maximum response:{" "}
                                        {
                                            selectedVersion.word_limit
                                        }{" "}
                                        words
                                    </p>
                                )}
                        </div>
                    ) : answers.length ===
                        0 ? (
                        <EmptyVersionValue text="No answers were stored for this version." />
                    ) : (
                        <div className="space-y-5">
                            {answers.map(
                                (
                                    answerRecord,
                                    answerRecordIndex
                                ) => {
                                    const answerOptions =
                                        Array.isArray(
                                            answerRecord.answer_text
                                        )
                                            ? answerRecord.answer_text
                                            : [];

                                    const correctAnswers =
                                        Array.isArray(
                                            answerRecord.iscorrect
                                        )
                                            ? answerRecord.iscorrect
                                            : [];

                                    return (
                                        <div
                                            key={
                                                answerRecord.id ||
                                                answerRecord.original_answer_id ||
                                                answerRecordIndex
                                            }
                                            className="space-y-3"
                                        >
                                            {answers.length >
                                                1 && (
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        Answer
                                                        record{" "}
                                                        {answerRecordIndex +
                                                            1}
                                                    </p>
                                                )}

                                            {answerOptions.length >
                                                0 ? (
                                                <div className="space-y-3">
                                                    {answerOptions.map(
                                                        (
                                                            answer,
                                                            answerIndex
                                                        ) => {
                                                            const correct =
                                                                isCorrectAnswer(
                                                                    answer,
                                                                    answerIndex,
                                                                    correctAnswers
                                                                );

                                                            return (
                                                                <div
                                                                    key={`${answerRecordIndex}-${answerIndex}`}
                                                                    className={`flex items-start gap-3 rounded-lg border p-3 ${correct
                                                                        ? "border-green-300 bg-green-50"
                                                                        : "border-gray-200 bg-white"
                                                                        }`}
                                                                >
                                                                    <span
                                                                        className={`flex h-7 min-w-7 items-center justify-center rounded-full text-xs font-semibold ${correct
                                                                            ? "bg-green-600 text-white"
                                                                            : "bg-gray-200 text-gray-700"
                                                                            }`}
                                                                    >
                                                                        {answerIndex +
                                                                            1}
                                                                    </span>

                                                                    <div className="min-w-0 flex-1">
                                                                        {typeof answer ===
                                                                            "string" ? (
                                                                            <HtmlRenderer
                                                                                html={
                                                                                    answer
                                                                                }
                                                                            />
                                                                        ) : (
                                                                            <pre className="whitespace-pre-wrap break-words text-sm">
                                                                                {JSON.stringify(
                                                                                    answer,
                                                                                    null,
                                                                                    2
                                                                                )}
                                                                            </pre>
                                                                        )}
                                                                    </div>

                                                                    {correct && (
                                                                        <span className="shrink-0 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                                                                            Correct
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            );
                                                        }
                                                    )}
                                                </div>
                                            ) : (
                                                <EmptyVersionValue text="No answer options stored." />
                                            )}

                                            {answerRecord.answer_explanation_text && (
                                                <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-700">
                                                        Explanation
                                                    </p>

                                                    <HtmlRenderer
                                                        html={
                                                            answerRecord.answer_explanation_text
                                                        }
                                                    />
                                                </div>
                                            )}

                                            {answerRecord.answer_explanation_image && (
                                                <div className="rounded-lg border border-gray-200 bg-white p-3">
                                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                                                        Explanation
                                                        image
                                                    </p>

                                                    <img
                                                        src={
                                                            answerRecord.answer_explanation_image
                                                        }
                                                        alt="Answer explanation"
                                                        className="max-h-[350px] max-w-full rounded object-contain"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    );
                                }
                            )}
                        </div>
                    )}
                </VersionSection>

                {Array.isArray(
                    selectedVersion?.institute_details
                ) &&
                    selectedVersion
                        .institute_details
                        .length >
                    0 && (
                        <VersionSection title="Institute Details">
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                {selectedVersion.institute_details.map(
                                    (
                                        institute
                                    ) => (
                                        <div
                                            key={
                                                institute.child_institute_id
                                            }
                                            className="rounded-lg border border-gray-200 bg-gray-50 p-3"
                                        >
                                            <p className="font-semibold text-gray-900">
                                                {institute.name ||
                                                    "Unnamed institute"}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Institute
                                                ID:{" "}
                                                {
                                                    institute.child_institute_id
                                                }
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </VersionSection>
                    )}
            </div>
        </div>
    );
};

const AllQuestions = () => {
    const [
        allQuestions,
        setAllQuestions,
    ] = useState([]);

    const [
        loading,
        setLoading,
    ] = useState(false);

    const [
        togglingQuestionId,
        setTogglingQuestionId,
    ] = useState(null);

    const [
        htmlUploadModalOpen,
        setHtmlUploadModalOpen,
    ] = useState(false);

    const [
        docxUploadModalOpen,
        setDocxUploadModalOpen,
    ] = useState(false);

    const [
        editUploadModalOpen,
        setEditUploadModalOpen,
    ] = useState(false);

    const [
        selectedQuestionForEdit,
        setSelectedQuestionForEdit,
    ] = useState(null);

    const [
        error,
        setError,
    ] = useState("");

    const [
        currentPage,
        setCurrentPage,
    ] = useState(1);

    const [
        itemsPerPage,
    ] = useState(20);

    const [
        totalItems,
        setTotalItems,
    ] = useState(0);

    const [
        questionTitleSearch,
        setQuestionTitleSearch,
    ] = useState("");

    const [
        questionTextSearch,
        setQuestionTextSearch,
    ] = useState("");

    const [
        batchIdSearch,
        setBatchIdSearch,
    ] = useState("");

    const [
        difficulties,
        setDifficulties,
    ] = useState([]);

    const [
        difficultySearch,
        setDifficultySearch,
    ] = useState("");

    const [
        showQuestionPreview,
        setIsViewQuestionModalOpen,
    ] = useState(false);

    const [
        selectedQuestionid,
        setSelectedQuestionid,
    ] = useState(null);

    const [
        questionPreviewMode,
        setQuestionPreviewMode,
    ] = useState("current");

    const [
        batchId,
        setBatchId,
    ] = useState("");

    const [
        questionsCount,
        setQuestionsCount,
    ] = useState(null);

    const navigate = useNavigate();

    const fetchData = async (
        page = 1,
        titleSearch = "",
        textSearch = "",
        batchSearch = "",
        difficultySearchValue = ""
    ) => {
        try {
            setLoading(true);
            setError("");

            const payload = {
                page,
                pageSize:
                    itemsPerPage,
                question_title_search:
                    titleSearch ||
                    undefined,
                question_text_search:
                    textSearch ||
                    undefined,
                batch_id:
                    batchSearch ||
                    undefined,
                difficulty:
                    difficultySearchValue ||
                    undefined,
            };

            const response =
                await fetchQuestions(
                    payload
                );

            const data =
                response?.data || [];

            const count =
                response?.count || 0;

            const normalizedQuestions =
                data.map(
                    (question) => {
                        const normalizedQuestion =
                        {
                            ...question,
                        };

                        if (
                            normalizedQuestion.type ===
                            "grouped" &&
                            Array.isArray(
                                normalizedQuestion.child_questions
                            )
                        ) {
                            normalizedQuestion.marks =
                                normalizedQuestion.child_questions.reduce(
                                    (
                                        total,
                                        childQuestion
                                    ) =>
                                        total +
                                        Number(
                                            childQuestion.marks ||
                                            0
                                        ),
                                    0
                                );
                        }

                        return normalizedQuestion;
                    }
                );

            setAllQuestions(
                normalizedQuestions
            );

            setTotalItems(
                count
            );
        } catch (
        fetchError
        ) {
            const errorMessage =
                fetchError?.message ||
                "Failed to fetch questions";

            setError(
                errorMessage
            );

            toast.error(
                errorMessage
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const loadDifficulties = async () => {
            try {
                const response = await getDifficulties();

                if (!isMounted) {
                    return;
                }

                const difficultyData = Array.isArray(
                    response?.data
                )
                    ? response.data
                    : Array.isArray(
                        response?.data?.data
                    )
                        ? response.data.data
                        : [];

                setDifficulties(difficultyData);
            } catch (difficultyError) {
                if (!isMounted) {
                    return;
                }

                setDifficulties([]);
                console.error(
                    "Failed to fetch difficulties:",
                    difficultyError
                );
            }
        };

        loadDifficulties();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        fetchData(
            currentPage,
            questionTitleSearch,
            questionTextSearch,
            batchIdSearch,
            difficultySearch
        );

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage]);

    const refetchCurrentPage =
        async () => {
            await fetchData(
                currentPage,
                questionTitleSearch,
                questionTextSearch,
                batchIdSearch.trim(),
                difficultySearch
            );
        };

    const handleToggleQuestionStatus = async (question) => {
        const questionId = Number(question?.question_id);

        const currentlyActive = normalizeActiveStatus(
            question?.is_active
        );

        const currentStatusLabel = currentlyActive
            ? "Active"
            : "Inactive";

        const nextStatusLabel = currentlyActive
            ? "Inactive"
            : "Active";

        if (
            !Number.isInteger(questionId) ||
            questionId <= 0
        ) {
            toast.error(
                "A valid question ID was not found."
            );

            return;
        }

        const result = await Swal.fire({
            title: `${currentlyActive
                ? "Deactivate"
                : "Activate"
                } this question?`,
            text:
                `The question status will be changed ` +
                `from ${currentStatusLabel} to ${nextStatusLabel}.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText:
                `Yes, make it ${nextStatusLabel}`,
            cancelButtonText: "Cancel",
            confirmButtonColor: currentlyActive
                ? "#dc2626"
                : "#16a34a",
            cancelButtonColor: "#6b7280",
            reverseButtons: true,
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            setTogglingQuestionId(questionId);

            const response =
                await toggleQuestionStatus(
                    questionId
                );

            if (response?.success === false) {
                throw new Error(
                    response?.message ||
                    "Failed to update question status."
                );
            }

            toast.success(
                response?.message ||
                `Question marked as ${nextStatusLabel} successfully.`
            );

            if (response?.is_warning === true) {
                const distinctRuleSetCount =
                    Number(
                        response?.data
                            ?.distinct_rule_set_count
                    ) || 0;

                const warningMessage =
                    response?.warning_message ||
                    (
                        distinctRuleSetCount > 0
                            ? `This question's leaf-level and difficulty combination is used in ${distinctRuleSetCount} distinct rule set${distinctRuleSetCount === 1 ? "" : "s"}.`
                            : "This question's leaf-level and difficulty combination is currently used in one or more rule sets."
                    );

                toast.warning(
                    warningMessage,
                    {
                        autoClose: 7000,
                    }
                );
            }

            await refetchCurrentPage();
        } catch (toggleError) {
            const errorResponse =
                toggleError?.response?.data;

            const errorMessage =
                errorResponse?.message ||
                toggleError?.message ||
                "Failed to update question status.";

            toast.error(errorMessage);

            if (
                errorResponse?.is_warning ===
                true
            ) {
                const warningMessage =
                    errorResponse?.warning_message ||
                    "This question's leaf-level and difficulty combination is currently used in one or more rule sets.";

                toast.warning(
                    warningMessage,
                    {
                        autoClose: 7000,
                    }
                );
            }
        } finally {
            setTogglingQuestionId(null);
        }
    };

    const tableColumns = [
        {
            key: "question_id",
            label: "Question ID",
        },
        {
            key: "batch_id",
            label: "Batch ID",
            render: (row) =>
                row.batch_id ||
                "N/A",
        },
        {
            key: "question_title",
            label: "Title",
            render: (row) => (
                <div className="max-h-[60px] overflow-y-scroll">
                    <HtmlRenderer
                        html={
                            row.question_title
                        }
                    />
                </div>
            ),
        },
        {
            key: "question_text",
            label: "Question Text",
            render: (row) => (
                <div className="max-h-[60px] overflow-y-scroll">
                    <HtmlRenderer
                        html={
                            row.question_text
                        }
                    />
                </div>
            ),
        },
        {
            key: "difficulty",
            label: "Difficulty",
        },
        {
            key: "marks",
            label: "Marks",
        },
        {
            key: "is_active",
            label: "Status",
            render: (row) => {
                const isActive =
                    normalizeActiveStatus(
                        row.is_active
                    );

                const isToggling =
                    Number(
                        row.question_id
                    ) ===
                    togglingQuestionId;

                return (
                    <button
                        type="button"
                        onClick={() =>
                            handleToggleQuestionStatus(
                                row
                            )
                        }
                        disabled={
                            isToggling
                        }
                        className={`rounded px-2 py-1 text-xs font-semibold transition-all hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 ${isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                            }`}
                        title={`Click to mark this question as ${isActive
                            ? "Inactive"
                            : "Active"
                            }`}
                    >
                        {isToggling
                            ? "Updating..."
                            : isActive
                                ? "Active"
                                : "Inactive"}
                    </button>
                );
            },
        },
    ];

    const handleSearchClick =
        () => {
            const normalizedBatchSearch =
                batchIdSearch.trim();

            if (
                currentPage !==
                1
            ) {
                setCurrentPage(
                    1
                );

                return;
            }

            fetchData(
                1,
                questionTitleSearch,
                questionTextSearch,
                normalizedBatchSearch,
                difficultySearch
            );
        };

    const handleResetClick =
        () => {
            setQuestionTitleSearch(
                ""
            );

            setQuestionTextSearch(
                ""
            );

            setBatchIdSearch(
                ""
            );

            setDifficultySearch(
                ""
            );

            if (
                currentPage !==
                1
            ) {
                setCurrentPage(
                    1
                );

                return;
            }

            fetchData(1);
        };

    const handleEdit = (
        question
    ) => {
        if (
            !question?.question_id
        ) {
            toast.error(
                "A valid question ID was not found."
            );

            return;
        }

        setSelectedQuestionForEdit(
            question
        );

        setEditUploadModalOpen(
            true
        );
    };

    const closeEditUploadModal =
        () => {
            setEditUploadModalOpen(
                false
            );

            setSelectedQuestionForEdit(
                null
            );
        };

    const handleEditUploadSuccess =
        async () => {
            await refetchCurrentPage();
        };

    const handleView = (
        question
    ) => {
        if (
            !question?.question_id
        ) {
            toast.error(
                "A valid question ID was not found."
            );

            return;
        }

        setSelectedQuestionid(
            question.question_id
        );

        setQuestionPreviewMode(
            "current"
        );

        setIsViewQuestionModalOpen(
            true
        );
    };

    const closeQuestionPreview =
        () => {
            setIsViewQuestionModalOpen(
                false
            );

            setQuestionPreviewMode(
                "current"
            );

            setSelectedQuestionid(
                null
            );
        };

    const handleDelete = (
        question
    ) => {
        Swal.fire({
            title:
                "Do you wish to delete this question?",
            html:
                `<div style="max-height:80px;` +
                `overflow-y:auto;` +
                `border:1px solid #ccc;` +
                `border-radius:10px;` +
                `padding:5px">` +
                `${question.question_text}` +
                `</div>`,
            icon: "warning",
            confirmButtonText:
                "OK",
            confirmButtonColor:
                "#08872a",
            showCancelButton:
                true,
            cancelButtonColor:
                "red",
        }).then(
            (result) => {
                if (
                    result.isConfirmed
                ) {
                    proceedHandleDelete(
                        question.question_id
                    );
                }
            }
        );
    };

    const proceedHandleDelete =
        async (id) => {
            try {
                setLoading(
                    true
                );

                await deleteQuestion(
                    id
                );

                toast.success(
                    "Question deleted successfully."
                );

                await refetchCurrentPage();
            } catch (
            deleteError
            ) {
                toast.error(
                    deleteError?.message ||
                    "Error deleting question."
                );
            } finally {
                setLoading(
                    false
                );

                setTimeout(
                    scrollToTopSmooth,
                    500
                );
            }
        };

    const handleBatchIdChange =
        (event) => {
            const value =
                event.target.value.toUpperCase();

            setBatchId(
                value
            );

            setQuestionsCount(
                null
            );

            if (!value) {
                return;
            }

            (async () => {
                try {
                    const response =
                        await getQuestionCountUnderBatch(
                            value
                        );

                    if (
                        response?.success
                    ) {
                        setQuestionsCount(
                            response.question_count
                        );
                    } else {
                        setQuestionsCount(
                            null
                        );
                    }
                } catch {
                    setQuestionsCount(
                        null
                    );
                }
            })();
        };

    const handleDeleteBatchQuestions =
        () => {
            if (!batchId) {
                return;
            }

            Swal.fire({
                title:
                    `Delete all questions under ` +
                    `batch ID ${batchId}?`,
                text:
                    `This will delete ` +
                    `${questionsCount ??
                    "?"
                    } questions. ` +
                    `This action cannot be undone.`,
                icon: "warning",
                confirmButtonText:
                    "Delete",
                confirmButtonColor:
                    "#dc2626",
                showCancelButton:
                    true,
                cancelButtonColor:
                    "gray",
            }).then(
                async (
                    result
                ) => {
                    if (
                        !result.isConfirmed
                    ) {
                        return;
                    }

                    try {
                        setLoading(
                            true
                        );

                        await deleteQuestionsUnderBatch(
                            batchId
                        );

                        toast.success(
                            "Questions under batch deleted successfully."
                        );

                        setBatchId(
                            ""
                        );

                        setQuestionsCount(
                            null
                        );

                        setCurrentPage(
                            1
                        );

                        await fetchData(
                            1,
                            questionTitleSearch,
                            questionTextSearch,
                            batchIdSearch,
                            difficultySearch
                        );
                    } catch (
                    deleteBatchError
                    ) {
                        console.error(
                            deleteBatchError
                        );

                        toast.error(
                            deleteBatchError?.message ||
                            "Error deleting questions under batch."
                        );
                    } finally {
                        setLoading(
                            false
                        );
                    }
                }
            );
        };

    return (
        <RootLayout title="All Questions">
            {error ? (
                <ErrorComponent
                    message={
                        error
                    }
                />
            ) : loading ? (
                <div className="flex items-center justify-center py-10">
                    <Spinner />
                </div>
            ) : (
                <div className="flex w-full flex-col gap-4 pb-16">
                    <div className="flex flex-wrap gap-4">
                        <Button
                            label="Add Question"
                            variant="secondary"
                            icon={
                                <FiPlusCircle
                                    size={
                                        24
                                    }
                                />
                            }
                            onClick={() =>
                                navigate(
                                    "/admin/add-questions"
                                )
                            }
                        />

                        <Button
                            label="Upload HTML Questions"
                            variant="secondary"
                            icon={
                                <MdUploadFile
                                    size={
                                        24
                                    }
                                />
                            }
                            onClick={() => {
                                setDocxUploadModalOpen(
                                    false
                                );

                                setHtmlUploadModalOpen(
                                    true
                                );
                            }}
                        />

                        <Button
                            label="Upload DOCX Questions"
                            variant="secondary"
                            icon={
                                <MdUploadFile
                                    size={
                                        24
                                    }
                                />
                            }
                            onClick={() => {
                                setHtmlUploadModalOpen(
                                    false
                                );

                                setDocxUploadModalOpen(
                                    true
                                );
                            }}
                        />
                    </div>

                    <div className="flex flex-wrap items-start gap-4 rounded-lg border border-gray-400 bg-white p-4">
                        <div className="flex w-64 flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">
                                Batch ID
                                (will be
                                treated as
                                uppercase)
                            </label>

                            <input
                                type="text"
                                value={
                                    batchId
                                }
                                onChange={
                                    handleBatchIdChange
                                }
                                className="rounded border px-3 py-2"
                                placeholder="Enter batch ID"
                            />

                            {questionsCount !==
                                null && (
                                    <span className="text-xs text-gray-600">
                                        {
                                            questionsCount
                                        }{" "}
                                        questions
                                        under
                                        this
                                        batch
                                    </span>
                                )}
                        </div>

                        <div className="flex gap-2">
                            <Button
                                label="Delete Batch Questions"
                                variant="danger"
                                disabled={
                                    !batchId ||
                                    questionsCount ===
                                    null
                                }
                                onClick={
                                    handleDeleteBatchQuestions
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-end gap-4 rounded-lg border border-gray-400 bg-white p-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">
                                Question
                                Title
                                Search
                            </label>

                            <input
                                type="text"
                                value={
                                    questionTitleSearch
                                }
                                onChange={(
                                    event
                                ) =>
                                    setQuestionTitleSearch(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="w-64 rounded border px-3 py-2"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">
                                Question
                                Text Search
                            </label>

                            <input
                                type="text"
                                value={
                                    questionTextSearch
                                }
                                onChange={(
                                    event
                                ) =>
                                    setQuestionTextSearch(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="w-64 rounded border px-3 py-2"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">
                                Batch ID
                                Search
                            </label>

                            <input
                                type="text"
                                value={
                                    batchIdSearch
                                }
                                onChange={(
                                    event
                                ) =>
                                    setBatchIdSearch(
                                        event.target.value.toUpperCase()
                                    )
                                }
                                className="w-64 rounded border px-3 py-2"
                                placeholder="Enter batch ID"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">
                                Difficulty
                            </label>

                            <select
                                value={
                                    difficultySearch
                                }
                                onChange={(event) =>
                                    setDifficultySearch(
                                        event.target.value
                                    )
                                }
                                className="w-64 rounded border bg-white px-3 py-2"
                            >
                                <option value="">
                                    All Difficulties
                                </option>

                                {difficulties.map(
                                    (difficulty) => (
                                        <option
                                            key={
                                                difficulty.id
                                            }
                                            value={
                                                difficulty.name
                                            }
                                        >
                                            {difficulty.name}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                label="Search"
                                variant="primary"
                                onClick={
                                    handleSearchClick
                                }
                            />

                            <Button
                                label="Reset"
                                variant="outline"
                                onClick={
                                    handleResetClick
                                }
                            />
                        </div>
                    </div>

                    <TableAdmin
                        columns={
                            tableColumns
                        }
                        data={
                            allQuestions
                        }
                        onEdit={
                            handleEdit
                        }
                        onView={
                            handleView
                        }
                        deleteShow={
                            false
                        }
                        editShow
                        viewShow
                        enableInternalPagination={
                            false
                        }
                        showSearchBox={
                            false
                        }
                    />

                    {totalItems >
                        itemsPerPage && (
                            <Pagination
                                currentPage={
                                    currentPage
                                }
                                totalItems={
                                    totalItems
                                }
                                itemsPerPage={
                                    itemsPerPage
                                }
                                onPageChange={
                                    setCurrentPage
                                }
                            />
                        )}

                    <ModalComponent
                        isOpen={
                            showQuestionPreview
                        }
                        onClose={
                            closeQuestionPreview
                        }
                        size="lg"
                    >
                        <div className="overflow-hidden rounded-xl bg-white">
                            <div className="flex flex-col gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-base font-semibold text-gray-900">
                                        Question
                                        Details
                                    </h2>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Question
                                        ID:{" "}
                                        {selectedQuestionid ||
                                            "N/A"}
                                    </p>
                                </div>

                                <div className="inline-flex w-full rounded-lg border border-gray-300 bg-white p-1 sm:w-auto">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuestionPreviewMode(
                                                "current"
                                            )
                                        }
                                        className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition sm:flex-none ${questionPreviewMode ===
                                            "current"
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        <FiEye
                                            size={
                                                16
                                            }
                                        />
                                        Current
                                        Question
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setQuestionPreviewMode(
                                                "versions"
                                            )
                                        }
                                        className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition sm:flex-none ${questionPreviewMode ===
                                            "versions"
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        <FiClock
                                            size={
                                                16
                                            }
                                        />
                                        Version
                                        History
                                    </button>
                                </div>
                            </div>

                            {questionPreviewMode ===
                                "current" ? (
                                <QuestionPreviewContent
                                    key={`current-${selectedQuestionid}`}
                                    questionId={
                                        selectedQuestionid
                                    }
                                    onClose={
                                        closeQuestionPreview
                                    }
                                />
                            ) : (
                                <QuestionVersionPreview
                                    key={`versions-${selectedQuestionid}`}
                                    questionId={
                                        selectedQuestionid
                                    }
                                />
                            )}
                        </div>
                    </ModalComponent>

                    <ModalComponent
                        isOpen={
                            editUploadModalOpen
                        }
                        onClose={
                            closeEditUploadModal
                        }
                        size="md"
                    >
                        {selectedQuestionForEdit && (
                            <EditQuestionUploadModal
                                question={
                                    selectedQuestionForEdit
                                }
                                onClose={
                                    closeEditUploadModal
                                }
                                onSuccess={
                                    handleEditUploadSuccess
                                }
                            />
                        )}
                    </ModalComponent>

                    <ModalComponent
                        isOpen={
                            htmlUploadModalOpen
                        }
                        onClose={() =>
                            setHtmlUploadModalOpen(
                                false
                            )
                        }
                        size="md"
                    >
                        <HtmlZipUploadModal
                            uploadApi={
                                uploadHTMLQuestionbank
                            }
                            onClose={() =>
                                setHtmlUploadModalOpen(
                                    false
                                )
                            }
                            onSuccess={() =>
                                fetchData(
                                    1,
                                    questionTitleSearch,
                                    questionTextSearch,
                                    batchIdSearch,
                                    difficultySearch
                                )
                            }
                        />
                    </ModalComponent>

                    <ModalComponent
                        isOpen={
                            docxUploadModalOpen
                        }
                        onClose={() =>
                            setDocxUploadModalOpen(
                                false
                            )
                        }
                        size="md"
                    >
                        <BulkDocxUploadModal
                            onClose={() =>
                                setDocxUploadModalOpen(
                                    false
                                )
                            }
                            onSuccess={() =>
                                fetchData(
                                    1,
                                    questionTitleSearch,
                                    questionTextSearch,
                                    batchIdSearch,
                                    difficultySearch
                                )
                            }
                        />
                    </ModalComponent>
                </div>
            )}
        </RootLayout>
    );
};

export default AllQuestions;