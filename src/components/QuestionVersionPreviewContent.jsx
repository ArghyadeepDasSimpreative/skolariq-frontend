// import {
//     useEffect,
//     useMemo,
//     useState,
// } from "react";
// import {
//     FiChevronLeft,
//     FiChevronRight,
//     FiClock,
// } from "react-icons/fi";
// import { toast } from "react-toastify";
// import { getQuestionVersions } from "../api/question/questionApi";
// import HtmlRenderer from "./HtmlRenderer";
// import Spinner from "./Spinner";

// const QuestionVersionPreviewContent = ({
//     questionId,
//     onClose,
// }) => {
//     const [versions, setVersions] =
//         useState([]);

//     const [selectedIndex, setSelectedIndex] =
//         useState(0);

//     const [loading, setLoading] =
//         useState(false);

//     const [error, setError] =
//         useState("");

//     useEffect(() => {
//         if (!questionId) {
//             setVersions([]);
//             setSelectedIndex(0);
//             return;
//         }

//         let mounted = true;

//         const fetchVersions = async () => {
//             try {
//                 setLoading(true);
//                 setError("");
//                 setSelectedIndex(0);

//                 const response =
//                     await getQuestionVersions(
//                         questionId
//                     );

//                 if (!mounted) {
//                     return;
//                 }

//                 const versionList =
//                     Array.isArray(response?.data)
//                         ? response.data
//                         : [];

//                 setVersions(versionList);
//             } catch (fetchError) {
//                 if (!mounted) {
//                     return;
//                 }

//                 const message =
//                     fetchError?.message ||
//                     "Failed to fetch question versions.";

//                 setError(message);
//                 setVersions([]);

//                 if (
//                     fetchError?.status !== 404
//                 ) {
//                     toast.error(message);
//                 }
//             } finally {
//                 if (mounted) {
//                     setLoading(false);
//                 }
//             }
//         };

//         fetchVersions();

//         return () => {
//             mounted = false;
//         };
//     }, [questionId]);

//     const selectedVersion = useMemo(
//         () => versions[selectedIndex] || null,
//         [versions, selectedIndex]
//     );

//     const getAnswerValues = (
//         value
//     ) => {
//         if (Array.isArray(value)) {
//             return value;
//         }

//         if (
//             value === null ||
//             value === undefined ||
//             value === ""
//         ) {
//             return [];
//         }

//         if (typeof value === "string") {
//             try {
//                 const parsed =
//                     JSON.parse(value);

//                 return Array.isArray(parsed)
//                     ? parsed
//                     : [parsed];
//             } catch {
//                 return [value];
//             }
//         }

//         return [value];
//     };

//     const formatDate = (value) => {
//         if (!value) {
//             return "N/A";
//         }

//         const date = new Date(value);

//         if (
//             Number.isNaN(date.getTime())
//         ) {
//             return "N/A";
//         }

//         return date.toLocaleString();
//     };

//     const goToNewerVersion = () => {
//         setSelectedIndex(
//             (currentIndex) =>
//                 Math.max(
//                     0,
//                     currentIndex - 1
//                 )
//         );
//     };

//     const goToOlderVersion = () => {
//         setSelectedIndex(
//             (currentIndex) =>
//                 Math.min(
//                     versions.length - 1,
//                     currentIndex + 1
//                 )
//         );
//     };

//     if (loading) {
//         return (
//             <div className="flex min-h-[300px] items-center justify-center">
//                 <Spinner />
//             </div>
//         );
//     }

//     if (
//         error ||
//         versions.length === 0
//     ) {
//         return (
//             <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 px-4 text-center">
//                 <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">
//                     <FiClock size={26} />
//                 </div>

//                 <div>
//                     <h3 className="text-lg font-semibold text-gray-900">
//                         No version history found
//                     </h3>

//                     <p className="mt-1 text-sm text-gray-500">
//                         This question has not been
//                         updated yet, so no archived
//                         versions are available.
//                     </p>
//                 </div>

//                 {onClose && (
//                     <button
//                         type="button"
//                         onClick={onClose}
//                         className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
//                     >
//                         Close
//                     </button>
//                 )}
//             </div>
//         );
//     }

//     const answers =
//         Array.isArray(
//             selectedVersion?.answers
//         )
//             ? selectedVersion.answers
//             : [];

//     const primaryAnswer =
//         answers[0] || null;

//     const answerOptions =
//         getAnswerValues(
//             primaryAnswer?.answer_text
//         );

//     const correctAnswers =
//         getAnswerValues(
//             primaryAnswer?.iscorrect
//         );

//     return (
//         <div className="flex max-h-[80vh] flex-col overflow-hidden bg-white">
//             <div className="border-b border-gray-200 px-4 py-4 sm:px-6">
//                 <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                     <div>
//                         <div className="flex items-center gap-2">
//                             <FiClock className="text-blue-600" />

//                             <h2 className="text-lg font-semibold text-gray-900">
//                                 Question Version History
//                             </h2>
//                         </div>

//                         <p className="mt-1 text-sm text-gray-500">
//                             Question ID:{" "}
//                             {questionId}
//                         </p>
//                     </div>

//                     <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
//                         Version{" "}
//                         {selectedVersion?.version_number ||
//                             versions.length -
//                             selectedIndex}{" "}
//                         of {versions.length}
//                     </div>
//                 </div>

//                 <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
//                     <button
//                         type="button"
//                         onClick={
//                             goToNewerVersion
//                         }
//                         disabled={
//                             selectedIndex === 0
//                         }
//                         className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                         <FiChevronLeft />
//                         Newer
//                     </button>

//                     <div className="text-center text-xs text-gray-500">
//                         Archived on{" "}
//                         <span className="font-medium text-gray-700">
//                             {formatDate(
//                                 selectedVersion?.createdAt
//                             )}
//                         </span>
//                     </div>

//                     <button
//                         type="button"
//                         onClick={
//                             goToOlderVersion
//                         }
//                         disabled={
//                             selectedIndex ===
//                             versions.length - 1
//                         }
//                         className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                         Older
//                         <FiChevronRight />
//                     </button>
//                 </div>
//             </div>

//             <div className="overflow-y-auto px-4 py-5 sm:px-6">
//                 <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
//                     <InfoItem
//                         label="Batch ID"
//                         value={
//                             selectedVersion?.batch_id ||
//                             "N/A"
//                         }
//                     />

//                     <InfoItem
//                         label="Type"
//                         value={
//                             selectedVersion?.type ||
//                             "N/A"
//                         }
//                     />

//                     <InfoItem
//                         label="Difficulty"
//                         value={
//                             selectedVersion?.difficulty ||
//                             "N/A"
//                         }
//                     />

//                     <InfoItem
//                         label="Marks"
//                         value={
//                             selectedVersion?.marks ??
//                             "N/A"
//                         }
//                     />

//                     <InfoItem
//                         label="Weightage"
//                         value={
//                             selectedVersion?.weightage ??
//                             "N/A"
//                         }
//                     />

//                     <InfoItem
//                         label="Negative Marks"
//                         value={
//                             selectedVersion?.negative_marks ??
//                             "N/A"
//                         }
//                     />

//                     <InfoItem
//                         label="Status"
//                         value={
//                             selectedVersion?.is_active
//                                 ? "Active"
//                                 : "Inactive"
//                         }
//                     />

//                     <InfoItem
//                         label="Version ID"
//                         value={
//                             selectedVersion?.id ||
//                             "N/A"
//                         }
//                     />
//                 </div>

//                 <VersionSection title="Question title">
//                     {selectedVersion?.question_title ? (
//                         <HtmlRenderer
//                             html={
//                                 selectedVersion.question_title
//                             }
//                         />
//                     ) : (
//                         <EmptyValue />
//                     )}
//                 </VersionSection>

//                 <VersionSection title="Question">
//                     {selectedVersion?.question_text ? (
//                         <HtmlRenderer
//                             html={
//                                 selectedVersion.question_text
//                             }
//                         />
//                     ) : (
//                         <EmptyValue />
//                     )}
//                 </VersionSection>

//                 <VersionSection title="Course levels">
//                     <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
//                         <InfoItem
//                             label="Level 1"
//                             value={
//                                 selectedVersion?.level1 ||
//                                 "N/A"
//                             }
//                         />

//                         <InfoItem
//                             label="Level 2"
//                             value={
//                                 selectedVersion?.level2 ||
//                                 "N/A"
//                             }
//                         />

//                         <InfoItem
//                             label="Level 3"
//                             value={
//                                 selectedVersion?.level3 ||
//                                 "N/A"
//                             }
//                         />

//                         <InfoItem
//                             label="Level 4"
//                             value={
//                                 selectedVersion?.level4 ||
//                                 "N/A"
//                             }
//                         />
//                     </div>
//                 </VersionSection>

//                 <VersionSection title="Answer options">
//                     {answerOptions.length > 0 ? (
//                         <div className="space-y-3">
//                             {answerOptions.map(
//                                 (answer, index) => {
//                                     const isCorrect =
//                                         correctAnswers.some(
//                                             (correctAnswer) =>
//                                                 String(
//                                                     correctAnswer
//                                                 ) ===
//                                                 String(answer)
//                                         );

//                                     return (
//                                         <div
//                                             key={`${index}-${String(
//                                                 answer
//                                             ).slice(0, 20)}`}
//                                             className={`rounded-lg border p-3 ${isCorrect
//                                                     ? "border-green-300 bg-green-50"
//                                                     : "border-gray-200 bg-white"
//                                                 }`}
//                                         >
//                                             <div className="flex items-start gap-3">
//                                                 <span
//                                                     className={`flex h-7 min-w-7 items-center justify-center rounded-full text-xs font-semibold ${isCorrect
//                                                             ? "bg-green-600 text-white"
//                                                             : "bg-gray-200 text-gray-700"
//                                                         }`}
//                                                 >
//                                                     {index + 1}
//                                                 </span>

//                                                 <div className="min-w-0 flex-1">
//                                                     <HtmlRenderer
//                                                         html={String(
//                                                             answer
//                                                         )}
//                                                     />
//                                                 </div>

//                                                 {isCorrect && (
//                                                     <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
//                                                         Correct
//                                                     </span>
//                                                 )}
//                                             </div>
//                                         </div>
//                                     );
//                                 }
//                             )}
//                         </div>
//                     ) : (
//                         <EmptyValue text="No answer options saved." />
//                     )}
//                 </VersionSection>

//                 <VersionSection title="Answer explanation">
//                     {primaryAnswer?.answer_explanation_text ? (
//                         <HtmlRenderer
//                             html={
//                                 primaryAnswer.answer_explanation_text
//                             }
//                         />
//                     ) : (
//                         <EmptyValue text="No answer explanation saved." />
//                     )}
//                 </VersionSection>

//                 {Array.isArray(
//                     selectedVersion?.institute_details
//                 ) &&
//                     selectedVersion
//                         .institute_details.length >
//                     0 && (
//                         <VersionSection title="Institute">
//                             <div className="space-y-2">
//                                 {selectedVersion.institute_details.map(
//                                     (institute) => (
//                                         <div
//                                             key={
//                                                 institute.child_institute_id
//                                             }
//                                             className="rounded-lg border border-gray-200 p-3"
//                                         >
//                                             <p className="font-medium text-gray-900">
//                                                 {institute.name}
//                                             </p>

//                                             <p className="mt-1 text-xs text-gray-500">
//                                                 Institute ID:{" "}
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

//             {onClose && (
//                 <div className="flex justify-end border-t border-gray-200 px-4 py-4 sm:px-6">
//                     <button
//                         type="button"
//                         onClick={onClose}
//                         className="rounded-lg bg-gray-800 px-5 py-2 text-sm font-semibold text-white transition hover:bg-gray-900"
//                     >
//                         Close
//                     </button>
//                 </div>
//             )}
//         </div>
//     );
// };

// const InfoItem = ({
//     label,
//     value,
// }) => (
//     <div>
//         <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
//             {label}
//         </p>

//         <div className="mt-1 break-words text-sm font-semibold text-gray-900">
//             {String(value)}
//         </div>
//     </div>
// );

// const VersionSection = ({
//     title,
//     children,
// }) => (
//     <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
//         <h3 className="mb-3 border-b border-gray-100 pb-2 text-sm font-semibold uppercase tracking-wide text-gray-700">
//             {title}
//         </h3>

//         <div className="break-words text-sm text-gray-800">
//             {children}
//         </div>
//     </div>
// );

// const EmptyValue = ({
//     text = "N/A",
// }) => (
//     <p className="text-sm italic text-gray-400">
//         {text}
//     </p>
// );

// export default QuestionVersionPreviewContent;

import {
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiClipboard,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { getQuestionVersions } from "../api/question/questionApi";
import HtmlRenderer from "./HtmlRenderer";
import Spinner from "./Spinner";

const typeLabels = {
    MCQ: "MCQ (Single correct)",
    mcq: "MCQ (Single correct)",
    multiple_correct: "MCQ (Multiple correct)",
    fill: "Subjective",
    grouped: "Grouped Question",
};

const QuestionVersionPreviewContent = ({
    questionId,
    onClose,
}) => {
    const [versions, setVersions] = useState([]);
    const [selectedIndex, setSelectedIndex] =
        useState(0);
    const [loading, setLoading] =
        useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!questionId) {
            setVersions([]);
            setSelectedIndex(0);
            return;
        }

        let mounted = true;

        const fetchVersions = async () => {
            try {
                setLoading(true);
                setError("");
                setSelectedIndex(0);

                const response =
                    await getQuestionVersions(
                        questionId
                    );

                if (!mounted) return;

                const versionList = Array.isArray(
                    response?.data
                )
                    ? response.data
                    : Array.isArray(
                        response?.data?.versions
                    )
                        ? response.data.versions
                        : Array.isArray(response?.versions)
                            ? response.versions
                            : [];

                setVersions(versionList);
            } catch (fetchError) {
                if (!mounted) return;

                const message =
                    fetchError?.message ||
                    "Failed to fetch question versions.";

                setError(message);
                setVersions([]);

                if (fetchError?.status !== 404) {
                    toast.error(message);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        fetchVersions();

        return () => {
            mounted = false;
        };
    }, [questionId]);

    const selectedVersion = useMemo(
        () => versions[selectedIndex] || null,
        [versions, selectedIndex]
    );

    const normalizeType = (type) => {
        const normalized = String(type || "")
            .trim()
            .toLowerCase();

        if (normalized === "mcq") return "MCQ";
        if (normalized === "multiple_correct") {
            return "multiple_correct";
        }
        if (normalized === "fill") return "fill";
        if (normalized === "grouped") {
            return "grouped";
        }

        return String(type || "").trim();
    };

    const selectedType = normalizeType(
        selectedVersion?.type
    );

    const getAnswerValues = (value) => {
        if (Array.isArray(value)) {
            return value;
        }

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return [];
        }

        if (typeof value === "string") {
            try {
                const parsed = JSON.parse(value);

                return Array.isArray(parsed)
                    ? parsed
                    : [parsed];
            } catch {
                return [value];
            }
        }

        return [value];
    };

    const getEvaluationParameters = (
        versionData
    ) => {
        if (!versionData) return [];

        const rawParameters =
            versionData.subjective_evaluation_parameters ||
            versionData.question_subjective_evaluation_parameter_versions ||
            versionData.question_evaluation_parameters ||
            versionData.evaluation_parameters ||
            [];

        if (!Array.isArray(rawParameters)) {
            return [];
        }

        return rawParameters
            .map((parameter, index) => {
                const name =
                    parameter?.evaluation_parameter_name ||
                    parameter?.name ||
                    parameter?.evaluation_parameter?.name ||
                    parameter?.parameter_name ||
                    "";

                const rawWeightage =
                    parameter?.weightage ??
                    parameter?.percentage ??
                    parameter?.parameter_weightage ??
                    null;

                const numericWeightage =
                    rawWeightage === null ||
                        rawWeightage === undefined ||
                        rawWeightage === ""
                        ? null
                        : Number(rawWeightage);

                return {
                    id:
                        parameter?.id ||
                        parameter?.evaluation_parameter_id ||
                        `version-parameter-${index}`,
                    evaluation_parameter_id:
                        parameter?.evaluation_parameter_id ||
                        parameter?.evaluation_parameter?.id ||
                        null,
                    name: String(name || "").trim(),
                    weightage: Number.isFinite(
                        numericWeightage
                    )
                        ? numericWeightage
                        : rawWeightage,
                };
            })
            .filter(
                (parameter) =>
                    parameter.name ||
                    parameter.weightage !== null
            );
    };

    const formatDate = (value) => {
        if (!value) return "N/A";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "N/A";
        }

        return date.toLocaleString();
    };

    const goToNewerVersion = () => {
        setSelectedIndex((currentIndex) =>
            Math.max(0, currentIndex - 1)
        );
    };

    const goToOlderVersion = () => {
        setSelectedIndex((currentIndex) =>
            Math.min(
                versions.length - 1,
                currentIndex + 1
            )
        );
    };

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (error || versions.length === 0) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 px-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                    <FiClock size={26} />
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        No version history found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        This question has not been
                        updated yet, so no archived
                        versions are available.
                    </p>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        Close
                    </button>
                )}
            </div>
        );
    }

    const answers = Array.isArray(
        selectedVersion?.answers
    )
        ? selectedVersion.answers
        : [];

    const primaryAnswer = answers[0] || null;

    const answerOptions = getAnswerValues(
        primaryAnswer?.answer_text
    );

    const correctAnswers = getAnswerValues(
        primaryAnswer?.iscorrect
    );

    const evaluationParameters =
        getEvaluationParameters(
            selectedVersion
        );

    const totalEvaluationWeightage =
        evaluationParameters.reduce(
            (total, parameter) => {
                const weightage = Number(
                    parameter.weightage
                );

                return Number.isFinite(weightage)
                    ? total + weightage
                    : total;
            },
            0
        );

    return (
        <div className="flex max-h-[80vh] flex-col overflow-hidden bg-white">
            <div className="border-b border-gray-200 px-4 py-4 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <FiClock className="text-blue-600" />

                            <h2 className="text-lg font-semibold text-gray-900">
                                Question Version History
                            </h2>
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                            Question ID: {questionId}
                        </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                        Version{" "}
                        {selectedVersion?.version_number ||
                            versions.length -
                            selectedIndex}{" "}
                        of {versions.length}
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={goToNewerVersion}
                        disabled={selectedIndex === 0}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <FiChevronLeft />
                        Newer
                    </button>

                    <div className="text-center text-xs text-gray-500">
                        Archived on{" "}
                        <span className="font-medium text-gray-700">
                            {formatDate(
                                selectedVersion?.createdAt
                            )}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={goToOlderVersion}
                        disabled={
                            selectedIndex ===
                            versions.length - 1
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Older
                        <FiChevronRight />
                    </button>
                </div>
            </div>

            <div className="overflow-y-auto px-4 py-5 sm:px-6">
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    <InfoItem
                        label="Batch ID"
                        value={
                            selectedVersion?.batch_id ||
                            "N/A"
                        }
                    />

                    <InfoItem
                        label="Type"
                        value={
                            typeLabels[selectedType] ||
                            selectedVersion?.type ||
                            "N/A"
                        }
                    />

                    <InfoItem
                        label="Difficulty"
                        value={
                            selectedVersion?.difficulty_ref
                                ?.name ||
                            selectedVersion?.difficulty_name ||
                            selectedVersion?.difficulty ||
                            "N/A"
                        }
                    />

                    <InfoItem
                        label="Marks"
                        value={
                            selectedVersion?.marks ??
                            "N/A"
                        }
                    />

                    <InfoItem
                        label="Weightage"
                        value={
                            selectedVersion?.weightage ??
                            "N/A"
                        }
                    />

                    <InfoItem
                        label="Negative Marks"
                        value={
                            selectedVersion?.negative_marks ??
                            "N/A"
                        }
                    />

                    <InfoItem
                        label="Status"
                        value={
                            selectedVersion?.is_active
                                ? "Active"
                                : "Inactive"
                        }
                    />

                    <InfoItem
                        label="Version ID"
                        value={
                            selectedVersion?.id ||
                            "N/A"
                        }
                    />
                </div>

                <VersionSection title="Question title">
                    {selectedVersion?.question_title ? (
                        <HtmlRenderer
                            html={
                                selectedVersion.question_title
                            }
                        />
                    ) : (
                        <EmptyValue />
                    )}
                </VersionSection>

                <VersionSection title="Question">
                    {selectedVersion?.question_text ? (
                        <HtmlRenderer
                            html={
                                selectedVersion.question_text
                            }
                        />
                    ) : (
                        <EmptyValue />
                    )}
                </VersionSection>

                <VersionSection title="Course levels">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <InfoItem
                            label="Level 1"
                            value={
                                selectedVersion?.level1_name ||
                                selectedVersion?.level1 ||
                                "N/A"
                            }
                        />

                        <InfoItem
                            label="Level 2"
                            value={
                                selectedVersion?.level2_name ||
                                selectedVersion?.level2 ||
                                "N/A"
                            }
                        />

                        <InfoItem
                            label="Level 3"
                            value={
                                selectedVersion?.level3_name ||
                                selectedVersion?.level3 ||
                                "N/A"
                            }
                        />

                        <InfoItem
                            label="Level 4"
                            value={
                                selectedVersion?.level4_name ||
                                selectedVersion?.level4 ||
                                "N/A"
                            }
                        />
                    </div>
                </VersionSection>

                {selectedType === "fill" && (
                    <VersionSection title="Evaluation parameters">
                        {evaluationParameters.length >
                            0 ? (
                            <div className="overflow-hidden rounded-lg border border-amber-200 bg-amber-50">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200 bg-amber-100/60 px-3 py-2">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                        <FiClipboard />
                                        Subjective Evaluation
                                    </div>

                                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 shadow-sm">
                                        Total:{" "}
                                        {Number(
                                            totalEvaluationWeightage.toFixed(
                                                2
                                            )
                                        )}
                                        %
                                    </span>
                                </div>

                                <div className="divide-y divide-amber-100">
                                    {evaluationParameters.map(
                                        (parameter, index) => (
                                            <div
                                                key={
                                                    parameter.id ||
                                                    parameter.evaluation_parameter_id ||
                                                    index
                                                }
                                                className="flex items-center justify-between gap-4 bg-white/60 px-3 py-3"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-gray-600 shadow-sm">
                                                        {index + 1}
                                                    </span>

                                                    <div className="min-w-0">
                                                        <p className="break-words text-sm font-semibold text-gray-800">
                                                            {parameter.name ||
                                                                "Unnamed parameter"}
                                                        </p>

                                                        {parameter.evaluation_parameter_id && (
                                                            <p className="mt-0.5 text-[11px] text-gray-400">
                                                                Parameter ID:{" "}
                                                                {
                                                                    parameter.evaluation_parameter_id
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                                    {parameter.weightage ??
                                                        0}
                                                    %
                                                </span>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        ) : (
                            <EmptyValue text="No evaluation parameters were saved for this version." />
                        )}
                    </VersionSection>
                )}

                {selectedType !== "fill" && (
                    <VersionSection title="Answer options">
                        {answerOptions.length > 0 ? (
                            <div className="space-y-3">
                                {answerOptions.map(
                                    (answer, index) => {
                                        const isCorrect =
                                            correctAnswers.some(
                                                (correctAnswer) =>
                                                    String(
                                                        correctAnswer
                                                    ).trim() ===
                                                    String(
                                                        answer
                                                    ).trim()
                                            );

                                        return (
                                            <div
                                                key={`${index}-${String(
                                                    answer
                                                ).slice(0, 20)}`}
                                                className={`rounded-lg border p-3 ${isCorrect
                                                        ? "border-green-300 bg-green-50"
                                                        : "border-gray-200 bg-white"
                                                    }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <span
                                                        className={`flex h-7 min-w-7 items-center justify-center rounded-full text-xs font-semibold ${isCorrect
                                                                ? "bg-green-600 text-white"
                                                                : "bg-gray-200 text-gray-700"
                                                            }`}
                                                    >
                                                        {index + 1}
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <HtmlRenderer
                                                            html={String(
                                                                answer
                                                            )}
                                                        />
                                                    </div>

                                                    {isCorrect && (
                                                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                                                            Correct
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                        ) : (
                            <EmptyValue text="No answer options saved." />
                        )}
                    </VersionSection>
                )}

                {selectedType !== "fill" && (
                    <VersionSection title="Answer explanation">
                        {primaryAnswer?.answer_explanation_text ? (
                            <HtmlRenderer
                                html={
                                    primaryAnswer.answer_explanation_text
                                }
                            />
                        ) : (
                            <EmptyValue text="No answer explanation saved." />
                        )}
                    </VersionSection>
                )}

                {Array.isArray(
                    selectedVersion?.institute_details
                ) &&
                    selectedVersion.institute_details
                        .length > 0 && (
                        <VersionSection title="Institute">
                            <div className="space-y-2">
                                {selectedVersion.institute_details.map(
                                    (institute) => (
                                        <div
                                            key={
                                                institute.child_institute_id ||
                                                institute.id
                                            }
                                            className="rounded-lg border border-gray-200 p-3"
                                        >
                                            <p className="font-medium text-gray-900">
                                                {institute.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Institute ID:{" "}
                                                {institute.child_institute_id ||
                                                    institute.id ||
                                                    "N/A"}
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </VersionSection>
                    )}
            </div>

            {onClose && (
                <div className="flex justify-end border-t border-gray-200 px-4 py-4 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-gray-800 px-5 py-2 text-sm font-semibold text-white transition hover:bg-gray-900"
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
};

const InfoItem = ({ label, value }) => (
    <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {label}
        </p>

        <div className="mt-1 break-words text-sm font-semibold text-gray-900">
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
    <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 border-b border-gray-100 pb-2 text-sm font-semibold uppercase tracking-wide text-gray-700">
            {title}
        </h3>

        <div className="break-words text-sm text-gray-800">
            {children}
        </div>
    </div>
);

const EmptyValue = ({ text = "N/A" }) => (
    <p className="text-sm italic text-gray-400">
        {text}
    </p>
);

export default QuestionVersionPreviewContent;