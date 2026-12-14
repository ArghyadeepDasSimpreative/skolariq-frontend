import HtmlRenderer from "../../../components/HtmlRenderer";
import examButtonsImage from "../../../assets/exam-buttons.png";
import examNavigationImage from "../../../assets/exam-navigation-four.png";
import { capitalizeFirstLetter } from "../../../utils/string.js";

import { getSectionQuestionCount, formatUtcSlotTime } from "./assessmentPageLogic";


export function ExamHeader({ examDetails, isMockTest, isCompanyPaper, isProctoringExam }) {
    return (
        <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800">

            {
                examDetails?.test_name ||
                examDetails?.name ||
                "Exam overview"
            }


            {
                isMockTest && (

                    <span
                        className={`ml-2 px-3 py-1 text-xs md:text-sm rounded-full font-semibold ${isCompanyPaper
                            ? "bg-teal-100 text-teal-800"
                            : "bg-yellow-100 text-yellow-800"
                            }`}
                    >

                        {
                            isCompanyPaper
                                ? "Company paper"
                                : "Mock test"
                        }

                    </span>

                )
            }


            {
                isProctoringExam && (

                    <span className="ml-2 px-3 py-1 bg-indigo-100 text-indigo-800 text-xs md:text-sm rounded-full font-semibold">

                        Proctored

                    </span>

                )
            }

        </h1>
    );
}


export function ExamResumeBanner({ savedTimeSpent }) {
    return (
        <div className="mb-2 flex items-start gap-3 p-4 bg-amber-50 border border-amber-300 rounded-2xl shadow-sm">

            <div className="text-amber-500 text-xl mt-0.5 flex-shrink-0">

                ⚠️

            </div>


            <div>

                <p className="text-sm font-bold text-amber-800">

                    You are resuming a previous attempt

                </p>


                <p className="text-xs text-amber-700 mt-0.5">

                    Your previous answers and progress have been loaded.
                    You will continue from where you left off.

                    {
                        savedTimeSpent?.minutes != null && (

                            <span className="ml-1 font-semibold">

                                Time already spent: ~

                                {Math.round(savedTimeSpent.minutes)}{" "}

                                min.

                            </span>

                        )
                    }

                </p>

            </div>

        </div>
    );
}


export function ProctoringRequiredNotice() {
    return (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4">

            <div className="flex items-start gap-3">

                <div className="h-9 w-9 shrink-0 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">

                    ✓

                </div>


                <div>

                    <p className="font-semibold text-indigo-900">

                        Secure proctoring required

                    </p>


                    <p className="mt-1 text-sm text-indigo-700">

                        When you start this exam, the installed Skolariq Proctor application will be launched.
                        The native application will open and control the camera.
                        This browser will not request camera access.

                    </p>

                </div>

            </div>

        </div>
    );
}


export function ExamSectionsTable({ sectionsArray }) {
    if (!sectionsArray || sectionsArray.length === 0) {
        return null;
    }

    return (
        <div className="w-full bg-white shadow-md rounded-2xl p-6">

            <h2 className="text-xl font-semibold mb-3 text-gray-800 text-left">

                Sections overview

            </h2>


            <div className="grid grid-cols-5 font-semibold text-gray-600 border-b pb-2 mb-2 text-xs md:text-sm">

                <span>
                    Section name
                </span>

                <span>
                    Type
                </span>

                <span>
                    Questions
                </span>

                <span>
                    Marks
                </span>

                <span>
                    Duration (mins)
                </span>

            </div>


            {
                sectionsArray.map((section, index) => {

                    const questionCount = getSectionQuestionCount(section);

                    return (
                        <div
                            key={index}
                            className={`grid grid-cols-5 py-2 rounded-xl items-center transition-all hover:bg-gray-50 text-xs md:text-sm ${index % 2 === 0
                                ? "bg-gray-100/50"
                                : "bg-transparent"
                                }`}
                        >

                            <span className="text-gray-800 font-medium">

                                {
                                    section.section_name ||
                                    "Untitled section"
                                }

                            </span>


                            <span className="text-gray-700">

                                {
                                    capitalizeFirstLetter(section.section_type) ||
                                    "N/A"
                                }

                            </span>


                            <span className="text-gray-700">

                                {questionCount}

                            </span>


                            <span className="text-gray-700">

                                {section.marks ?? "-"}

                            </span>


                            <span className="text-gray-700">

                                {section.duration ?? "-"}

                            </span>

                        </div>
                    );
                })
            }

        </div>
    );
}


export function ExamInstructions({ assessmentInstructions }) {
    return (
        <div className="mt-3 rounded-2xl text-gray-800 leading-relaxed">

            <div className="w-auto shadow-lg border border-gray-200 p-4 rounded-xl mb-4">

                <h2 className="text-xl font-semibold mb-2">

                    Instructions

                </h2>


                {
                    assessmentInstructions ? (

                        <HtmlRenderer
                            html={assessmentInstructions}
                        />

                    ) : (

                        <p className="text-sm md:text-base text-gray-700">

                            No instructions available.

                        </p>

                    )
                }

            </div>


            <div className="mt-4 space-y-4 text-sm md:text-base text-gray-700 border border-gray-200 rounded-xl shadow-xl p-5">

                <p className="text-lg font-semibold text-gray-800">

                    Read the instructions carefully before you proceed to take the exam.
                    The questions are of MCQ type. You will be given options, mark the correct option.
                    Use the following buttons to navigate within the exam.

                </p>


                <div className="w-full flex justify-center">

                    <img
                        src={examButtonsImage}
                        alt="Exam action buttons"
                        className="w-full max-w-3xl rounded-lg border border-gray-200"
                    />

                </div>


                <div className="w-full flex justify-center">

                    <img
                        src={examNavigationImage}
                        alt="Exam navigation panel"
                        className="w-full max-w-xs rounded-lg border border-gray-200"
                    />

                </div>


                <ul className="list-disc list-inside space-y-1">

                    <li>

                        <span className="font-semibold">

                            Mark for Review

                        </span>{" "}

                        In case you want to review the question later.

                    </li>


                    <li>

                        <span className="font-semibold">

                            Previous

                        </span>{" "}

                        Navigate to the previous question.

                    </li>


                    <li>

                        <span className="font-semibold">

                            Next

                        </span>{" "}

                        Navigate to the next question.

                    </li>


                    <li>

                        <span className="font-semibold">

                            Submit Test

                        </span>{" "}

                        The assessment will be submitted. Use it carefully.

                    </li>


                    <li>

                        <span className="font-semibold">

                            Submit Section

                        </span>{" "}

                        The section will be submitted and moved to next section.
                        You can't go back to the submitted section.
                        Use it carefully.

                    </li>


                    <li>

                        <span className="font-semibold">

                            Remaining Time

                        </span>{" "}

                        The clock reflects the amount of time left in the test.

                    </li>


                    <li>

                        <span className="font-semibold">

                            Report an Error

                        </span>{" "}

                        Click if you want to see the complete question paper.

                    </li>

                </ul>

            </div>

        </div>
    );
}


export function ExamSummaryCards({
    examDuration,
    examTotalMarks,
    sectionCount,
    totalQuestions,
    attemptInfo,
}) {
    const {
        hasMockAttemptMetadata,
        isDemoInstitute,
        mockAttemptLimit,
        mockAttemptsUsed,
        mockAttemptsUsedKnown,
        mockAttemptsRemaining,
        mockCanAttempt,
        attemptsUsedPercent,
    } = attemptInfo;

    const summaryCardCount =
        2 +
        (sectionCount > 0 ? 2 : 0) +
        (hasMockAttemptMetadata ? 2 : 0);

    const summaryGridClass =
        summaryCardCount >= 6
            ? "grid-cols-2 lg:grid-cols-3"
            : summaryCardCount === 4
                ? "grid-cols-2 lg:grid-cols-4"
                : "grid-cols-2";

    const hasDuration =
        examDuration !== null &&
        examDuration !== undefined &&
        examDuration !== "";

    const hasMarks =
        examTotalMarks !== null &&
        examTotalMarks !== undefined &&
        examTotalMarks !== "";

    return (
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">

            <div
                className={`grid gap-4 ${summaryGridClass}`}
            >

                <div className="group rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                    <div className="flex items-start justify-between gap-3">

                        <div>

                            <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-blue-600 font-bold">
                                Duration
                            </p>

                            <div className="mt-2 flex items-baseline gap-1">

                                <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

                                    {hasDuration ? examDuration : "—"}

                                </span>

                                {
                                    hasDuration && (

                                        <span className="text-sm font-semibold text-slate-500">
                                            min
                                        </span>

                                    )
                                }

                            </div>

                        </div>


                        <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg shrink-0">
                            ⏱
                        </div>

                    </div>

                </div>


                <div className="group rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                    <div className="flex items-start justify-between gap-3">

                        <div>

                            <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-violet-600 font-bold">
                                Total Marks
                            </p>

                            <div className="mt-2">

                                <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

                                    {hasMarks ? examTotalMarks : "—"}

                                </span>

                            </div>

                        </div>


                        <div className="h-10 w-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg shrink-0">
                            ★
                        </div>

                    </div>

                </div>


                {
                    sectionCount > 0 && (

                        <div className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                            <div className="flex items-start justify-between gap-3">

                                <div>

                                    <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-slate-500 font-bold">
                                        Sections
                                    </p>

                                    <p className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
                                        {sectionCount}
                                    </p>

                                </div>


                                <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
                                    §
                                </div>

                            </div>

                        </div>

                    )
                }


                {
                    sectionCount > 0 && (

                        <div className="group rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                            <div className="flex items-start justify-between gap-3">

                                <div>

                                    <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-slate-500 font-bold">
                                        Questions
                                    </p>

                                    <p className="mt-2 text-2xl md:text-3xl font-extrabold text-slate-900">
                                        {totalQuestions}
                                    </p>

                                </div>


                                <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
                                    ?
                                </div>

                            </div>

                        </div>

                    )
                }


                {
                    hasMockAttemptMetadata && (

                        <div className="group rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4 md:p-5 transition-all duration-200 hover:shadow-md">

                            <div className="flex items-start justify-between gap-3">

                                <div className="min-w-0 flex-1">

                                    <p className="text-[11px] md:text-xs uppercase tracking-[0.08em] text-amber-700 font-bold">
                                        Attempts Used
                                    </p>

                                    <div className="mt-2 flex items-baseline gap-1.5">

                                        <span className="text-2xl md:text-3xl font-extrabold text-slate-900">
                                            {
                                                mockAttemptsUsedKnown
                                                    ? mockAttemptsUsed
                                                    : "—"
                                            }
                                        </span>

                                        {
                                            mockAttemptLimit !== null &&
                                            !isDemoInstitute && (

                                                <span className="text-sm font-bold text-slate-400">
                                                    / {mockAttemptLimit}
                                                </span>

                                            )
                                        }

                                    </div>


                                    {
                                        attemptsUsedPercent !== null &&
                                        !isDemoInstitute && (

                                            <div className="mt-3 h-1.5 w-full rounded-full bg-amber-100 overflow-hidden">

                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${attemptsUsedPercent >= 100
                                                        ? "bg-red-500"
                                                        : "bg-amber-500"
                                                        }`}
                                                    style={{
                                                        width: `${attemptsUsedPercent}%`,
                                                    }}
                                                />

                                            </div>

                                        )
                                    }


                                    <p className="mt-2 text-[11px] text-slate-500">

                                        {
                                            isDemoInstitute
                                                ? "No attempt limit for your institute"
                                                : mockAttemptsUsedKnown
                                                    ? mockAttemptsUsed === 1
                                                        ? "1 attempt completed"
                                                        : `${mockAttemptsUsed} attempts completed`
                                                    : "Attempt data not available"
                                        }

                                    </p>

                                </div>


                                <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold shrink-0">
                                    ↻
                                </div>

                            </div>

                        </div>

                    )
                }


                {
                    hasMockAttemptMetadata && (

                        <div
                            className={`group rounded-2xl border p-4 md:p-5 transition-all duration-200 hover:shadow-md ${mockCanAttempt
                                ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white"
                                : "border-red-200 bg-gradient-to-br from-red-50 to-white"
                                }`}
                        >

                            <div className="flex items-start justify-between gap-3">

                                <div className="min-w-0 flex-1">

                                    <p
                                        className={`text-[11px] md:text-xs uppercase tracking-[0.08em] font-bold ${mockCanAttempt
                                            ? "text-emerald-700"
                                            : "text-red-700"
                                            }`}
                                    >
                                        Attempts Left
                                    </p>


                                    <div className="mt-2 flex items-baseline gap-1.5">

                                        <span className="text-2xl md:text-3xl font-extrabold text-slate-900">

                                            {
                                                isDemoInstitute
                                                    ? "∞"
                                                    : mockAttemptsRemaining !== null
                                                        ? mockAttemptsRemaining
                                                        : "—"
                                            }

                                        </span>


                                        {
                                            !isDemoInstitute &&
                                            mockAttemptLimit !== null && (

                                                <span className="text-sm font-bold text-slate-400">
                                                    of {mockAttemptLimit}
                                                </span>

                                            )
                                        }

                                    </div>


                                    <span
                                        className={`mt-2 inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${mockCanAttempt
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-red-100 text-red-700"
                                            }`}
                                    >

                                        {
                                            mockCanAttempt
                                                ? isDemoInstitute
                                                    ? "Unlimited"
                                                    : "Available"
                                                : "Limit reached"
                                        }

                                    </span>

                                </div>


                                <div
                                    className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${mockCanAttempt
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-red-100 text-red-700"
                                        }`}
                                >
                                    {
                                        mockCanAttempt
                                            ? "✓"
                                            : "!"
                                    }
                                </div>

                            </div>

                        </div>

                    )
                }

            </div>

        </div>
    );
}




const pad = (n) => String(n).padStart(2, "0");


export function ExamSlotInfo({
    isMockTest,
    attemptInfo,
    testKindTitle,
    testKindLower,
    testKindPluralCapital,
    selectedSlotDetails,
    slotStatus,
    timeLeft,
    serverTimeError,
    isProctoringExam,
}) {
    if (isMockTest) {
        const {
            hasMockAttemptMetadata,
            isDemoInstitute,
            mockAttemptLimit,
            mockAttemptsUsed,
            mockAttemptsUsedKnown,
            mockAttemptsRemaining,
            mockCanAttempt,
        } = attemptInfo;

        const panelClass = mockCanAttempt
            ? "border-emerald-300 bg-emerald-50"
            : "border-red-300 bg-red-50";

        const badgeClass = mockCanAttempt
            ? "bg-emerald-100 text-emerald-800"
            : "bg-red-100 text-red-800";

        return (
            <div
                className={`mt-4 border rounded-2xl p-4 flex flex-col gap-3 text-sm md:text-base ${panelClass}`}
            >

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <p className="text-gray-700">

                        <span
                            className={`font-semibold ${mockCanAttempt
                                ? "text-emerald-800"
                                : "text-red-800"
                                }`}
                        >
                            {testKindTitle}
                        </span>

                    </p>


                    <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass}`}
                    >

                        {
                            mockCanAttempt
                                ? mockAttemptsUsed > 0
                                    ? "Ready to retake"
                                    : "Ready to start"
                                : "No attempts left"
                        }

                    </span>

                </div>


                {
                    hasMockAttemptMetadata && (

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

                            <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3">

                                <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

                                    Attempts used

                                </p>

                                <p className="mt-1 text-lg font-bold text-gray-900">

                                    {
                                        mockAttemptsUsedKnown
                                            ? mockAttemptsUsed
                                            : "—"
                                    }

                                    {
                                        mockAttemptLimit !== null &&
                                            !isDemoInstitute
                                            ? ` / ${mockAttemptLimit}`
                                            : ""
                                    }

                                </p>

                            </div>


                            <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3">

                                <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

                                    Remaining

                                </p>

                                <p
                                    className={`mt-1 text-lg font-bold ${mockCanAttempt
                                        ? "text-emerald-700"
                                        : "text-red-700"
                                        }`}
                                >

                                    {
                                        isDemoInstitute
                                            ? "Unlimited"
                                            : mockAttemptsRemaining !== null
                                                ? mockAttemptsRemaining
                                                : "—"
                                    }

                                </p>

                            </div>


                            <div className="rounded-xl bg-white/80 border border-gray-200 px-4 py-3 col-span-2 md:col-span-1">

                                <p className="text-xs uppercase tracking-wide text-gray-500 font-semibold">

                                    Status

                                </p>

                                <p
                                    className={`mt-1 text-sm font-bold ${mockCanAttempt
                                        ? "text-emerald-700"
                                        : "text-red-700"
                                        }`}
                                >

                                    {
                                        mockCanAttempt
                                            ? "Attempt available"
                                            : "Attempt limit reached"
                                    }

                                </p>

                            </div>

                        </div>

                    )
                }


                <p
                    className={`${mockCanAttempt
                        ? "text-emerald-700"
                        : "text-red-700"
                        } font-medium`}
                >

                    {
                        mockCanAttempt
                            ? `${testKindPluralCapital} can be taken without slot selection while attempts are available.`
                            : `You have used all available attempts for this ${testKindLower}.`
                    }

                </p>


                {
                    isDemoInstitute && (

                        <p className="text-xs md:text-sm text-emerald-700">

                            Your institute is a demo institute, so attempt limits do not apply and you can retake this {testKindLower} any number of times.

                        </p>

                    )
                }

            </div>
        );
    }


    if (!selectedSlotDetails) {
        return (
            <p className="mt-4 text-sm md:text-base text-red-600">

                No slot selected. Please choose a slot to see timing and status.

            </p>
        );
    }


    const startStr = formatUtcSlotTime(selectedSlotDetails.slot_start_time);

    const endStr = formatUtcSlotTime(selectedSlotDetails.slot_end_time);

    const statusMap = {
        ongoing: {
            label: "Ongoing",
            cls: "text-green-700 bg-green-50",
        },

        expired: {
            label: "Expired",
            cls: "text-red-700 bg-red-50",
        },

        upcoming: {
            label: "Upcoming",
            cls: "text-blue-700 bg-blue-50",
        },
    };

    const { label: statusLabel, cls: statusClass } =
        statusMap[slotStatus] || statusMap.upcoming;


    return (
        <div className="mt-4 border border-gray-300 rounded-2xl p-4 bg-gray-50 flex flex-col gap-2 text-sm md:text-base">

            <div className="flex items-center justify-between">

                <p className="text-gray-700">

                    <span className="font-semibold">

                        Selected slot

                    </span>{" "}

                    {startStr}{" "}

                    –{" "}

                    {endStr}

                </p>


                <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}
                >

                    {statusLabel}

                </span>

            </div>


            {
                serverTimeError && (

                    <p className="text-xs text-amber-500">

                        {serverTimeError}

                    </p>

                )
            }


            {
                slotStatus === "upcoming" &&

                timeLeft.totalSeconds > 0 && (

                    <div className="mt-2 inline-flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 border border-blue-100">

                        <div className="flex flex-col">

                            <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">

                                Starts in

                            </span>


                            {
                                timeLeft.days >= 1 ? (

                                    <span className="text-lg font-bold text-blue-900">

                                        {timeLeft.days}{" "}

                                        day

                                        {timeLeft.days > 1 ? "s" : ""}{" "}

                                        {timeLeft.hours}{" "}

                                        hour

                                        {timeLeft.hours !== 1 ? "s" : ""}

                                    </span>

                                ) : (

                                    <span className="text-2xl font-mono font-extrabold text-blue-900">

                                        {pad(timeLeft.hours)}

                                        :

                                        {pad(timeLeft.minutes)}

                                        :

                                        {pad(timeLeft.seconds)}

                                    </span>

                                )
                            }

                        </div>

                    </div>

                )
            }


            {
                slotStatus === "ongoing" && (

                    <div className="mt-2 inline-flex flex-col gap-2 rounded-xl bg-emerald-50 px-4 py-3 border border-emerald-100">

                        <p className="text-sm md:text-base text-emerald-800 font-medium">

                            Your slot is currently active. You can start the exam now.

                        </p>


                        {
                            isProctoringExam && (

                                <p className="text-xs md:text-sm text-emerald-700">

                                    This exam requires the Skolariq Proctor application.
                                    Camera and microphone access will be handled by the native application.

                                </p>

                            )
                        }

                    </div>

                )
            }


            {
                slotStatus === "expired" && (

                    <p className="mt-2 text-sm md:text-base text-red-600">

                        This slot has expired. Please contact your administrator.

                    </p>

                )
            }

        </div>
    );
}


