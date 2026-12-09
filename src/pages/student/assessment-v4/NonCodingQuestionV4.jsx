// import {
//     useState,
//     useEffect,
//     useRef,
//     useImperativeHandle,
//     forwardRef,
// } from "react";
// import HtmlRenderer from "../../../components/HtmlRenderer";
// import { scrollToTop } from "../../../utils/scroll";

// const optionLabels = ["A", "B", "C", "D", "E", "F", "G"];

// const NonCodingQuestionV4 = forwardRef(function NonCodingQuestionV4(
//     {
//         questionDetails = {},
//         parentQuestionText,
//         setAnswer,
//         answerState,
//         sectionAnswerState,
//         sectionName,
//         sectionType,
//         index,
//     },
//     ref
// ) {
//     console.log(questionDetails, "questionDetails in NonCodingQuestionV4");
//     const {
//         question_id = null,
//         question_text = "",
//         type = "",
//         answers = [],
//         parent_id = 0,
//         order,
//     } = questionDetails;

//     const normalizedType = String(type || "").trim().toLowerCase();

//     const isSingleSelect =
//         normalizedType === "mcq" ||
//         normalizedType === "static";

//     const isMultiSelect =
//         normalizedType === "multiple_correct";

//     const isFill = normalizedType === "fill";

//     useEffect(() => {
//         scrollToTop();
//         console.log("answerState is ", answerState);
//     }, [question_id]);

//     const parsedOptions = (() => {
//         if (!Array.isArray(answers) || !answers.length) {
//             return [];
//         }

//         const rawAnswerText = answers[0]?.answer_text;

//         if (Array.isArray(rawAnswerText)) {
//             return rawAnswerText.map((option) =>
//                 typeof option === "string"
//                     ? option
//                         .replace(/[\n\r]+/g, " ")
//                         .replace(/\s+/g, " ")
//                         .trim()
//                     : option
//             );
//         }

//         try {
//             const parsed = JSON.parse(rawAnswerText);

//             if (!Array.isArray(parsed)) {
//                 return [];
//             }

//             return parsed.map((option) =>
//                 typeof option === "string"
//                     ? option
//                         .replace(/[\n\r]+/g, " ")
//                         .replace(/\s+/g, " ")
//                         .trim()
//                     : option
//             );
//         } catch {
//             return [];
//         }
//     })();

//     const resolveSavedAnswer = () => {
//         const source = sectionAnswerState ?? answerState;

//         if (!Array.isArray(source)) {
//             return [];
//         }

//         for (const section of source) {
//             if (!Array.isArray(section?.answers)) {
//                 continue;
//             }

//             const found = section.answers.find(
//                 (answer) =>
//                     String(answer?.question_id) ===
//                     String(question_id)
//             );

//             if (found) {
//                 return Array.isArray(found.answer_given)
//                     ? found.answer_given
//                     : [];
//             }
//         }

//         return [];
//     };

//     const [selectedAnswer, setSelectedAnswer] = useState([]);
//     const selectedAnswerRef = useRef([]);

//     useEffect(() => {
//         selectedAnswerRef.current = selectedAnswer;
//     }, [selectedAnswer]);

//     useEffect(() => {
//         const savedAnswer = resolveSavedAnswer();

//         const initialAnswer =
//             savedAnswer.length > 0
//                 ? savedAnswer
//                 : isFill
//                     ? [""]
//                     : [];

//         setSelectedAnswer(initialAnswer);
//         selectedAnswerRef.current = initialAnswer;

//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [question_id, normalizedType]);

//     useImperativeHandle(
//         ref,
//         () => ({
//             getTrackingSnapshot: () => {
//                 const currentAnswer =
//                     selectedAnswerRef.current;

//                 const hasAnswer =
//                     currentAnswer.length > 0 &&
//                     !(
//                         currentAnswer.length === 1 &&
//                         String(currentAnswer[0] || "").trim() === ""
//                     );

//                 return {
//                     question_id,
//                     section_name: sectionName ?? null,
//                     section_type: sectionType ?? "non-coding",
//                     answer: hasAnswer ? currentAnswer : null,
//                     type: hasAnswer ? "answered" : "unanswered",
//                 };
//             },
//         }),
//         [question_id, sectionName, sectionType]
//     );

//     const handleMCQChange = (optionIndex) => {
//         const answer = [parsedOptions[optionIndex]];

//         setSelectedAnswer(answer);
//         selectedAnswerRef.current = answer;

//         setAnswer({
//             question_id,
//             answer_given: answer,
//             parent_id,
//             order,
//         });
//     };

//     const handleMultipleChange = (optionIndex) => {
//         const option = parsedOptions[optionIndex];

//         const updatedAnswer = selectedAnswer.includes(option)
//             ? selectedAnswer.filter(
//                 (selectedOption) => selectedOption !== option
//             )
//             : [...selectedAnswer, option];

//         setSelectedAnswer(updatedAnswer);
//         selectedAnswerRef.current = updatedAnswer;

//         setAnswer({
//             question_id,
//             answer_given: updatedAnswer,
//             parent_id,
//             order,
//         });
//     };

//     const handleFillChange = (event) => {
//         const value = event.target.value;
//         const updatedAnswer = [value];

//         setSelectedAnswer(updatedAnswer);
//         selectedAnswerRef.current = updatedAnswer;

//         setAnswer({
//             question_id,
//             answer_given: updatedAnswer,
//             parent_id,
//             order,
//         });
//     };

//     const fillAnswer = selectedAnswer[0] || "";
//     const fillCharacterCount = String(fillAnswer).length;

//     return (
//         <div className="border-b border-gray-200 bg-white px-6 py-4">
//             <h2 className="mb-6 border-b border-gray-200 py-4 text-2xl font-semibold text-gray-900">
//                 Question {index + 1}
//             </h2>

//             {parentQuestionText && (
//                 <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 px-6 py-4">
//                     <HtmlRenderer html={parentQuestionText} />
//                 </div>
//             )}

//             <div
//                 className="mb-8 select-none text-gray-900"
//                 onCopy={(event) => event.preventDefault()}
//                 onContextMenu={(event) => event.preventDefault()}
//             >
//                 <HtmlRenderer html={question_text} />
//             </div>

//             {isSingleSelect && parsedOptions.length > 0 && (
//                 <div className="space-y-3">
//                     {parsedOptions.map((option, optionIndex) => {
//                         const selected =
//                             selectedAnswer.includes(option);

//                         return (
//                             <label
//                                 key={`${question_id}-opt-${optionIndex}`}
//                                 className={`flex cursor-pointer items-center space-x-3 rounded-xl border-2 p-4 transition-all duration-200 ${selected
//                                     ? "border-green-400 bg-green-50 shadow-md"
//                                     : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
//                                     }`}
//                             >
//                                 <input
//                                     type="radio"
//                                     name={`mcq-${question_id}`}
//                                     checked={selected}
//                                     onChange={() =>
//                                         handleMCQChange(optionIndex)
//                                     }
//                                     className="h-5 w-5"
//                                 />

//                                 <div className="flex flex-1 items-center">
//                                     <span className="mr-3 text-xl font-bold">
//                                         {optionLabels[optionIndex] ||
//                                             optionIndex + 1}
//                                         .
//                                     </span>

//                                     <div className="flex-1 break-words">
//                                         <HtmlRenderer html={option} />
//                                     </div>
//                                 </div>
//                             </label>
//                         );
//                     })}
//                 </div>
//             )}

//             {isMultiSelect && parsedOptions.length > 0 && (
//                 <div className="space-y-3">
//                     {parsedOptions.map((option, optionIndex) => {
//                         const selected =
//                             selectedAnswer.includes(option);

//                         return (
//                             <label
//                                 key={`${question_id}-opt-${optionIndex}`}
//                                 className={`flex cursor-pointer items-center space-x-3 rounded-xl border-2 p-4 transition-all duration-200 ${selected
//                                     ? "border-green-400 bg-green-50 shadow-md"
//                                     : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
//                                     }`}
//                             >
//                                 <input
//                                     type="checkbox"
//                                     checked={selected}
//                                     onChange={() =>
//                                         handleMultipleChange(optionIndex)
//                                     }
//                                     className="h-5 w-5"
//                                 />

//                                 <div className="flex flex-1 items-center">
//                                     <span className="mr-3 text-xl font-bold">
//                                         {optionLabels[optionIndex] ||
//                                             optionIndex + 1}
//                                         .
//                                     </span>

//                                     <div className="flex-1 break-words">
//                                         <HtmlRenderer html={option} />
//                                     </div>
//                                 </div>
//                             </label>
//                         );
//                     })}
//                 </div>
//             )}

//             {isFill && (
//                 <div className="mt-6">
//                     <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/60 shadow-sm transition-all duration-200 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-100 focus-within:shadow-md">
//                         <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-white/70 px-5 py-3">
//                             <div>
//                                 <h3 className="text-sm font-semibold text-gray-800">
//                                     Write your answer
//                                 </h3>

//                                 <p className="mt-0.5 text-xs text-gray-500">
//                                     Provide a clear and detailed response.
//                                 </p>
//                             </div>

//                             <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
//                                 Subjective answer
//                             </span>
//                         </div>

//                         <div className="p-4 sm:p-5">
//                             <textarea
//                                 rows={10}
//                                 value={fillAnswer}
//                                 onChange={handleFillChange}
//                                 placeholder="Start typing your answer here..."
//                                 spellCheck
//                                 className="min-h-[260px] w-full resize-y rounded-xl border-2 border-slate-200 bg-white px-5 py-4 text-base leading-7 text-gray-900 shadow-inner outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
//                             />

//                             <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
//                                 <span>
//                                     Your response is saved as you type.
//                                 </span>

//                                 {/* <span className="rounded-md bg-white px-2.5 py-1 font-medium text-gray-600 shadow-sm">
//                                     {fillCharacterCount} character
//                                     {fillCharacterCount === 1 ? "" : "s"}
//                                 </span> */}
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// });

// export default NonCodingQuestionV4;

import {
    useState,
    useEffect,
    useRef,
    useImperativeHandle,
    forwardRef,
} from "react";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

const optionLabels = ["A", "B", "C", "D", "E", "F", "G"];

const NonCodingQuestionV4 = forwardRef(function NonCodingQuestionV4(
    {
        questionDetails = {},
        parentQuestionText,
        setAnswer,
        answerState,
        sectionAnswerState,
        sectionName,
        sectionType,
        index,
    },
    ref
) {


    const {
        question_id = null,
        question_text = "",
        type = "",
        answers = [],
        parent_id = 0,
        order,
        word_limit = null,
    } = questionDetails;

    const normalizedType = String(type || "")
        .trim()
        .toLowerCase();

    const isSingleSelect =
        normalizedType === "mcq" ||
        normalizedType === "static";

    const isMultiSelect =
        normalizedType === "multiple_correct";

    const isFill =
        normalizedType === "fill";

    // ============================================================
    // WORD LIMIT
    // ============================================================

    const normalizedWordLimit = (() => {
        if (
            word_limit === null ||
            word_limit === undefined ||
            word_limit === ""
        ) {
            return null;
        }

        const numericValue =
            Number(word_limit);

        if (
            !Number.isFinite(
                numericValue
            ) ||
            numericValue < 0
        ) {
            return null;
        }

        return Math.floor(
            numericValue
        );
    })();

    const hasWordLimit =
        normalizedWordLimit !== null;

    // ============================================================
    // WORD COUNT HELPER
    // ============================================================
    //
    // A new word is recognised after:
    // - spaces
    // - tabs
    // - line breaks
    // - full stop / dot "."
    //
    // Examples:
    //
    // Hello world       => 2
    // Hello     world   => 2
    // Hello.world       => 2
    // Hello. world      => 2
    // Hello.world.again => 3
    //
    // Multiple whitespace or dots are ignored.
    // ============================================================

    const getWordCount = (
        value
    ) => {
        const text = String(
            value || ""
        ).trim();

        if (!text) {
            return 0;
        }

        return text
            .split(/[.\s]+/)
            .filter(
                (word) =>
                    String(word)
                        .trim()
                        .length > 0
            ).length;
    };

    useEffect(() => {
        scrollToTop();


    }, [question_id]);

    const parsedOptions = (() => {
        if (
            !Array.isArray(answers) ||
            !answers.length
        ) {
            return [];
        }

        const rawAnswerText =
            answers[0]?.answer_text;

        if (
            Array.isArray(
                rawAnswerText
            )
        ) {
            return rawAnswerText.map(
                (option) =>
                    typeof option ===
                        "string"
                        ? option
                            .replace(
                                /[\n\r]+/g,
                                " "
                            )
                            .replace(
                                /\s+/g,
                                " "
                            )
                            .trim()
                        : option
            );
        }

        try {
            const parsed =
                JSON.parse(
                    rawAnswerText
                );

            if (
                !Array.isArray(parsed)
            ) {
                return [];
            }

            return parsed.map(
                (option) =>
                    typeof option ===
                        "string"
                        ? option
                            .replace(
                                /[\n\r]+/g,
                                " "
                            )
                            .replace(
                                /\s+/g,
                                " "
                            )
                            .trim()
                        : option
            );
        } catch {
            return [];
        }
    })();

    const resolveSavedAnswer = () => {
        const source =
            sectionAnswerState ??
            answerState;

        if (
            !Array.isArray(source)
        ) {
            return [];
        }

        for (
            const section of source
        ) {
            if (
                !Array.isArray(
                    section?.answers
                )
            ) {
                continue;
            }

            const found =
                section.answers.find(
                    (answer) =>
                        String(
                            answer?.question_id
                        ) ===
                        String(
                            question_id
                        )
                );

            if (found) {
                return Array.isArray(
                    found.answer_given
                )
                    ? found.answer_given
                    : [];
            }
        }

        return [];
    };

    const [
        selectedAnswer,
        setSelectedAnswer,
    ] = useState([]);

    const selectedAnswerRef =
        useRef([]);

    useEffect(() => {
        selectedAnswerRef.current =
            selectedAnswer;
    }, [selectedAnswer]);

    useEffect(() => {
        const savedAnswer =
            resolveSavedAnswer();

        const initialAnswer =
            savedAnswer.length > 0
                ? savedAnswer
                : isFill
                    ? [""]
                    : [];

        setSelectedAnswer(
            initialAnswer
        );

        selectedAnswerRef.current =
            initialAnswer;

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        question_id,
        normalizedType,
    ]);

    useImperativeHandle(
        ref,
        () => ({
            getTrackingSnapshot: () => {
                const currentAnswer =
                    selectedAnswerRef.current;

                const hasAnswer =
                    currentAnswer.length >
                    0 &&
                    !(
                        currentAnswer.length ===
                        1 &&
                        String(
                            currentAnswer[0] ||
                            ""
                        ).trim() === ""
                    );

                return {
                    question_id,

                    section_name:
                        sectionName ??
                        null,

                    section_type:
                        sectionType ??
                        "non-coding",

                    answer:
                        hasAnswer
                            ? currentAnswer
                            : null,

                    type:
                        hasAnswer
                            ? "answered"
                            : "unanswered",
                };
            },
        }),
        [
            question_id,
            sectionName,
            sectionType,
        ]
    );

    const handleMCQChange = (
        optionIndex
    ) => {
        const answer = [
            parsedOptions[
            optionIndex
            ],
        ];

        setSelectedAnswer(
            answer
        );

        selectedAnswerRef.current =
            answer;

        setAnswer({
            question_id,
            answer_given: answer,
            parent_id,
            order,
        });
    };

    const handleMultipleChange = (
        optionIndex
    ) => {
        const option =
            parsedOptions[
            optionIndex
            ];

        const updatedAnswer =
            selectedAnswer.includes(
                option
            )
                ? selectedAnswer.filter(
                    (
                        selectedOption
                    ) =>
                        selectedOption !==
                        option
                )
                : [
                    ...selectedAnswer,
                    option,
                ];

        setSelectedAnswer(
            updatedAnswer
        );

        selectedAnswerRef.current =
            updatedAnswer;

        setAnswer({
            question_id,

            answer_given:
                updatedAnswer,

            parent_id,

            order,
        });
    };

    // ============================================================
    // FILL ANSWER CHANGE
    // ============================================================
    //
    // The answer is NOT allowed to go beyond word_limit.
    //
    // This also protects:
    // - normal typing
    // - pasted text
    // - line breaks
    // - text separated by dots
    //
    // If an old saved answer already exceeds the newly configured
    // word limit, the student can still delete words from it.
    // ============================================================

    const handleFillChange = (
        event
    ) => {
        const value =
            event.target.value;

        const newWordCount =
            getWordCount(value);

        const currentValue =
            selectedAnswerRef
                .current?.[0] || "";

        const currentWordCount =
            getWordCount(
                currentValue
            );

        if (
            hasWordLimit &&
            newWordCount >
            normalizedWordLimit
        ) {
            /*
             * If an older saved answer is already over the limit,
             * still allow the student to reduce its size.
             */
            if (
                currentWordCount >
                normalizedWordLimit &&
                newWordCount <
                currentWordCount
            ) {
                const updatedAnswer = [
                    value,
                ];

                setSelectedAnswer(
                    updatedAnswer
                );

                selectedAnswerRef.current =
                    updatedAnswer;

                setAnswer({
                    question_id,

                    answer_given:
                        updatedAnswer,

                    parent_id,

                    order,
                });
            }

            return;
        }

        const updatedAnswer = [
            value,
        ];

        setSelectedAnswer(
            updatedAnswer
        );

        selectedAnswerRef.current =
            updatedAnswer;

        setAnswer({
            question_id,

            answer_given:
                updatedAnswer,

            parent_id,

            order,
        });
    };

    const fillAnswer =
        selectedAnswer[0] || "";

    const fillWordCount =
        getWordCount(
            fillAnswer
        );

    const remainingWordCount =
        hasWordLimit
            ? Math.max(
                normalizedWordLimit -
                fillWordCount,
                0
            )
            : null;

    const isAtWordLimit =
        hasWordLimit &&
        fillWordCount >=
        normalizedWordLimit;

    return (
        <div className="border-b border-gray-200 bg-white px-6 py-4">
            <h2 className="mb-6 border-b border-gray-200 py-4 text-2xl font-semibold text-gray-900">
                Question {index + 1}
            </h2>

            {parentQuestionText && (
                <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 px-6 py-4">
                    <HtmlRenderer
                        html={
                            parentQuestionText
                        }
                    />
                </div>
            )}

            <div
                className="mb-8 select-none text-gray-900"
                onCopy={(
                    event
                ) =>
                    event.preventDefault()
                }
                onContextMenu={(
                    event
                ) =>
                    event.preventDefault()
                }
            >
                <HtmlRenderer
                    html={
                        question_text
                    }
                />
            </div>

            {isSingleSelect &&
                parsedOptions.length >
                0 && (
                    <div className="space-y-3">
                        {parsedOptions.map(
                            (
                                option,
                                optionIndex
                            ) => {
                                const selected =
                                    selectedAnswer.includes(
                                        option
                                    );

                                return (
                                    <label
                                        key={`${question_id}-opt-${optionIndex}`}
                                        className={`flex cursor-pointer items-center space-x-3 rounded-xl border-2 p-4 transition-all duration-200 ${selected
                                            ? "border-green-400 bg-green-50 shadow-md"
                                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name={`mcq-${question_id}`}
                                            checked={
                                                selected
                                            }
                                            onChange={() =>
                                                handleMCQChange(
                                                    optionIndex
                                                )
                                            }
                                            className="h-5 w-5"
                                        />

                                        <div className="flex flex-1 items-center">
                                            <span className="mr-3 text-xl font-bold">
                                                {optionLabels[
                                                    optionIndex
                                                ] ||
                                                    optionIndex +
                                                    1}
                                                .
                                            </span>

                                            <div className="flex-1 break-words">
                                                <HtmlRenderer
                                                    html={
                                                        option
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </label>
                                );
                            }
                        )}
                    </div>
                )}

            {isMultiSelect &&
                parsedOptions.length >
                0 && (
                    <div className="space-y-3">
                        {parsedOptions.map(
                            (
                                option,
                                optionIndex
                            ) => {
                                const selected =
                                    selectedAnswer.includes(
                                        option
                                    );

                                return (
                                    <label
                                        key={`${question_id}-opt-${optionIndex}`}
                                        className={`flex cursor-pointer items-center space-x-3 rounded-xl border-2 p-4 transition-all duration-200 ${selected
                                            ? "border-green-400 bg-green-50 shadow-md"
                                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={
                                                selected
                                            }
                                            onChange={() =>
                                                handleMultipleChange(
                                                    optionIndex
                                                )
                                            }
                                            className="h-5 w-5"
                                        />

                                        <div className="flex flex-1 items-center">
                                            <span className="mr-3 text-xl font-bold">
                                                {optionLabels[
                                                    optionIndex
                                                ] ||
                                                    optionIndex +
                                                    1}
                                                .
                                            </span>

                                            <div className="flex-1 break-words">
                                                <HtmlRenderer
                                                    html={
                                                        option
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </label>
                                );
                            }
                        )}
                    </div>
                )}

            {isFill && (
                <div className="mt-6">
                    <div
                        className={`overflow-hidden rounded-2xl border bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/60 shadow-sm transition-all duration-200 focus-within:ring-4 ${isAtWordLimit
                            ? "border-amber-300 focus-within:border-amber-400 focus-within:ring-amber-100"
                            : "border-indigo-200 focus-within:border-indigo-500 focus-within:ring-indigo-100"
                            }`}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-white/70 px-5 py-3">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-800">
                                    Write your
                                    answer
                                </h3>

                                <p className="mt-0.5 text-xs text-gray-500">
                                    Provide a
                                    clear and
                                    detailed
                                    response.
                                </p>
                            </div>

                            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                                Subjective
                                answer
                            </span>
                        </div>

                        <div className="p-4 sm:p-5">
                            <textarea
                                rows={10}
                                value={
                                    fillAnswer
                                }
                                onChange={
                                    handleFillChange
                                }
                                placeholder="Start typing your answer here..."
                                spellCheck
                                className="min-h-[260px] w-full resize-y rounded-xl border-2 border-slate-200 bg-white px-5 py-4 text-base leading-7 text-gray-900 shadow-inner outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-indigo-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                            />

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                                <span>
                                    Your
                                    response is
                                    saved as you
                                    type.
                                </span>

                                <div className="flex flex-wrap items-center gap-2">
                                    {hasWordLimit && (
                                        <span className="rounded-md border border-gray-200 bg-white px-2.5 py-1 font-medium text-gray-600 shadow-sm">
                                            Word
                                            Limit:{" "}
                                            {
                                                normalizedWordLimit
                                            }
                                        </span>
                                    )}

                                    <span
                                        className={`rounded-md border bg-white px-2.5 py-1 font-medium shadow-sm ${isAtWordLimit
                                            ? "border-amber-300 text-amber-700"
                                            : "border-gray-200 text-gray-600"
                                            }`}
                                    >
                                        Word
                                        Count:{" "}
                                        {
                                            fillWordCount
                                        }
                                        {hasWordLimit
                                            ? ` / ${normalizedWordLimit}`
                                            : ""}
                                    </span>

                                    {hasWordLimit && (
                                        <span
                                            className={`rounded-md border bg-white px-2.5 py-1 font-medium shadow-sm ${remainingWordCount ===
                                                0
                                                ? "border-amber-300 text-amber-700"
                                                : "border-gray-200 text-gray-600"
                                                }`}
                                        >
                                            {
                                                remainingWordCount
                                            }{" "}
                                            word
                                            {remainingWordCount ===
                                                1
                                                ? ""
                                                : "s"}{" "}
                                            remaining
                                        </span>
                                    )}
                                </div>
                            </div>

                            {isAtWordLimit && (
                                <p className="mt-2 text-right text-xs font-medium text-amber-700">
                                    Maximum
                                    word limit
                                    reached.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
});

export default NonCodingQuestionV4;