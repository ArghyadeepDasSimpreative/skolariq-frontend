import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    FiAlertTriangle,
    FiClock,
    FiImage,
    FiMail,
    FiRefreshCw,
    FiShield,
    FiUser,
    FiVolume2,
    FiHash,
    FiExternalLink,
    FiFile,
} from "react-icons/fi";

import {
    fetchStudentProctoringViolations,
} from "../api/proctoring/proctoringApi";


const ProctoringEvidences = ({
    studentId,
    scheduleId,
    student_id,
    schedule_id,
}) => {
    const resolvedStudentId =
        studentId ??
        student_id;

    const resolvedScheduleId =
        scheduleId ??
        schedule_id;

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        error,
        setError,
    ] = useState("");

    const [
        responseData,
        setResponseData,
    ] = useState(null);


    const fetchViolations =
        useCallback(async () => {
            if (
                !resolvedStudentId ||
                !resolvedScheduleId
            ) {
                setError(
                    "Student ID and schedule ID are required."
                );

                setLoading(false);

                return;
            }

            try {
                setLoading(true);
                setError("");

                const response =
                    await fetchStudentProctoringViolations({
                        student_id:
                            resolvedStudentId,

                        schedule_id:
                            resolvedScheduleId,
                    });

                setResponseData(
                    response
                );
            } catch (err) {
                console.error(
                    "Failed to fetch proctoring violations:",
                    err
                );

                setError(
                    err?.message ||
                    "Unable to load proctoring evidences."
                );
            } finally {
                setLoading(false);
            }
        }, [
            resolvedStudentId,
            resolvedScheduleId,
        ]);


    useEffect(() => {
        fetchViolations();
    }, [
        fetchViolations,
    ]);


    const violations =
        useMemo(() => {
            if (
                Array.isArray(
                    responseData?.data
                )
            ) {
                return responseData.data;
            }

            if (
                Array.isArray(
                    responseData?.violations
                )
            ) {
                return responseData.violations;
            }

            return [];
        }, [
            responseData,
        ]);


    const student =
        useMemo(() => {
            return (
                responseData?.student ||
                {}
            );
        }, [
            responseData,
        ]);


    const studentName =
        useMemo(() => {
            return (
                student?.name ||
                [
                    student?.first_name,
                    student?.last_name,
                ]
                    .filter(Boolean)
                    .join(" ") ||
                "Student"
            );
        }, [
            student,
        ]);


    const formatViolationType =
        (type) => {
            if (!type) {
                return "Unknown Violation";
            }

            return String(type)
                .replace(
                    /_/g,
                    " "
                )
                .toLowerCase()
                .replace(
                    /\b\w/g,
                    (character) =>
                        character.toUpperCase()
                );
        };


    const formatDate =
        (value) => {
            if (!value) {
                return "Time unavailable";
            }

            const date =
                new Date(value);

            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {
                return String(value);
            }

            return new Intl.DateTimeFormat(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                }
            ).format(date);
        };


    const getEvidenceUrl =
        (violation) => {
            return (
                violation?.evidence_url ||
                violation?.file_url ||
                violation?.file_path ||
                ""
            );
        };


    const getFileType =
        (violation) => {
            const url =
                String(
                    getEvidenceUrl(
                        violation
                    )
                )
                    .toLowerCase()
                    .split("?")[0];

            if (
                [
                    ".mp3",
                    ".wav",
                    ".ogg",
                    ".m4a",
                    ".aac",
                    ".flac",
                    ".webm",
                ].some(
                    (extension) =>
                        url.endsWith(
                            extension
                        )
                )
            ) {
                return "audio";
            }

            if (
                [
                    ".jpg",
                    ".jpeg",
                    ".png",
                    ".webp",
                    ".bmp",
                    ".gif",
                ].some(
                    (extension) =>
                        url.endsWith(
                            extension
                        )
                )
            ) {
                return "image";
            }

            return (
                violation?.file_path ||
                    evidenceUrlExists(
                        violation
                    )
                    ? "file"
                    : "none"
            );
        };


    const evidenceUrlExists =
        (violation) => {
            return Boolean(
                getEvidenceUrl(
                    violation
                )
            );
        };


    const getCompactFileName =
        (url) => {
            if (!url) {
                return "Evidence file";
            }

            try {
                const cleanUrl =
                    String(url)
                        .split("?")[0]
                        .split("#")[0];

                const fileName =
                    cleanUrl
                        .split("/")
                        .filter(Boolean)
                        .pop();

                if (!fileName) {
                    return "Evidence file";
                }

                return decodeURIComponent(
                    fileName
                );
            } catch {
                return "Evidence file";
            }
        };


    const renderEvidence =
        (violation) => {
            const evidenceUrl =
                getEvidenceUrl(
                    violation
                );

            const fileType =
                getFileType(
                    violation
                );

            if (!evidenceUrl) {
                return (
                    <div className="flex h-[105px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3">
                        <div className="text-center">
                            <FiAlertTriangle
                                className="mx-auto mb-1.5 text-slate-300"
                                size={17}
                            />

                            <p className="text-[11px] font-medium text-slate-400">
                                No evidence available
                            </p>
                        </div>
                    </div>
                );
            }

            if (
                fileType ===
                "image"
            ) {
                return (
                    <a
                        href={evidenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative block overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
                        title="Open full-size evidence"
                    >
                        <img
                            src={evidenceUrl}
                            alt={
                                formatViolationType(
                                    violation
                                        ?.violation_type
                                )
                            }
                            className="h-[150px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] sm:h-[160px]"
                            loading="lazy"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/[0.03]" />

                        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md border border-white/70 bg-white/90 text-slate-600 opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100">
                            <FiExternalLink
                                size={12}
                            />
                        </span>
                    </a>
                );
            }

            if (
                fileType ===
                "audio"
            ) {
                return (
                    <div className="overflow-hidden rounded-lg border border-slate-200 bg-gradient-to-br from-slate-50 to-white">
                        <div className="flex items-center gap-2.5 border-b border-slate-100 px-3 py-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm">
                                <FiVolume2
                                    size={14}
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="truncate text-[11px] font-semibold text-slate-800">
                                    Audio Evidence
                                </div>

                                <div
                                    className="mt-0.5 truncate text-[9px] text-slate-400"
                                    title={
                                        getCompactFileName(
                                            evidenceUrl
                                        )
                                    }
                                >
                                    {getCompactFileName(
                                        evidenceUrl
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="px-2.5 py-2.5">
                            <audio
                                src={evidenceUrl}
                                controls
                                preload="metadata"
                                className="h-9 w-full max-w-full"
                            >
                                Your browser does not support audio playback.
                            </audio>
                        </div>
                    </div>
                );
            }

            return (
                <a
                    href={evidenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-[84px] items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 transition-colors hover:border-slate-300 hover:bg-slate-100"
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm ring-1 ring-slate-200">
                        <FiFile
                            size={15}
                        />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-slate-700">
                            Evidence File
                        </p>

                        <p
                            className="mt-0.5 truncate text-[9px] text-slate-400"
                            title={
                                getCompactFileName(
                                    evidenceUrl
                                )
                            }
                        >
                            {getCompactFileName(
                                evidenceUrl
                            )}
                        </p>
                    </div>

                    <FiExternalLink
                        className="shrink-0 text-slate-400 transition-colors group-hover:text-slate-700"
                        size={13}
                    />
                </a>
            );
        };


    if (
        loading
    ) {
        return (
            <div className="flex h-[240px] w-full items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-slate-700" />

                    <p className="mt-3 text-xs text-slate-500">
                        Loading evidences...
                    </p>
                </div>
            </div>
        );
    }


    if (
        error
    ) {
        return (
            <div className="flex w-full items-center justify-center p-5">
                <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-500">
                        <FiAlertTriangle
                            size={18}
                        />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-slate-800">
                        Unable to load evidences
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={
                            fetchViolations
                        }
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                        <FiRefreshCw
                            size={13}
                        />

                        Retry
                    </button>
                </div>
            </div>
        );
    }


    return (
        <div className="max-h-[90vh] w-full overflow-y-auto bg-white">
            <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
                            <FiShield
                                size={16}
                            />
                        </div>

                        <div className="min-w-0">
                            <h2 className="truncate text-[15px] font-bold text-slate-900">
                                Proctoring Evidences
                            </h2>

                            <p className="mt-0.5 text-[10px] text-slate-500">
                                {violations.length} violation
                                {violations.length !==
                                    1
                                    ? "s"
                                    : ""}{" "}
                                recorded
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={
                            fetchViolations
                        }
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                        title="Refresh"
                    >
                        <FiRefreshCw
                            size={13}
                        />
                    </button>
                </div>
            </div>


            <div className="border-b border-slate-100 bg-slate-50/40 px-4 py-3">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
                        <FiUser
                            size={15}
                        />
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-[12px] font-bold text-slate-900">
                            {studentName}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                            {student?.email && (
                                <span className="inline-flex min-w-0 items-center gap-1">
                                    <FiMail
                                        className="shrink-0"
                                        size={10}
                                    />

                                    <span className="max-w-[220px] truncate">
                                        {student.email}
                                    </span>
                                </span>
                            )}

                            {student?.enrollment_number && (
                                <span className="inline-flex items-center gap-1">
                                    <FiHash
                                        size={10}
                                    />

                                    {
                                        student
                                            .enrollment_number
                                    }
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>


            <div className="p-4">
                {violations.length ===
                    0 ? (
                    <div className="flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400">
                            <FiShield
                                size={17}
                            />
                        </div>

                        <p className="mt-2.5 text-xs font-semibold text-slate-700">
                            No violations recorded
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                            No proctoring evidence was found for this student.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {violations.map(
                            (
                                violation,
                                index
                            ) => {
                                const fileType =
                                    getFileType(
                                        violation
                                    );

                                const violationType =
                                    formatViolationType(
                                        violation
                                            ?.violation_type
                                    );

                                const capturedAt =
                                    violation
                                        ?.client_captured_at ??
                                    violation
                                        ?.captured_at ??
                                    violation
                                        ?.created_at;

                                return (
                                    <article
                                        key={
                                            violation?.id ??
                                            index
                                        }
                                        className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-shadow hover:shadow-sm"
                                    >
                                        <div className="flex min-h-[58px] items-start gap-2.5 border-b border-slate-100 bg-slate-50/60 px-3 py-2.5">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                                                {fileType ===
                                                    "audio" ? (
                                                    <FiVolume2
                                                        size={14}
                                                    />
                                                ) : fileType ===
                                                    "image" ? (
                                                    <FiImage
                                                        size={14}
                                                    />
                                                ) : (
                                                    <FiAlertTriangle
                                                        size={14}
                                                    />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className="truncate text-[11px] font-bold leading-4 text-slate-800"
                                                    title={
                                                        violationType
                                                    }
                                                >
                                                    {
                                                        violationType
                                                    }
                                                </p>

                                                <div
                                                    className="mt-1 flex min-w-0 items-center gap-1 text-[9px] text-slate-400"
                                                    title={
                                                        formatDate(
                                                            capturedAt
                                                        )
                                                    }
                                                >
                                                    <FiClock
                                                        className="shrink-0"
                                                        size={9}
                                                    />

                                                    <span className="truncate">
                                                        {formatDate(
                                                            capturedAt
                                                        )}
                                                    </span>
                                                </div>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide ${fileType ===
                                                        "image"
                                                        ? "bg-blue-50 text-blue-600"
                                                        : fileType ===
                                                            "audio"
                                                            ? "bg-violet-50 text-violet-600"
                                                            : "bg-slate-100 text-slate-500"
                                                    }`}
                                            >
                                                {fileType ===
                                                    "image"
                                                    ? "Image"
                                                    : fileType ===
                                                        "audio"
                                                        ? "Audio"
                                                        : "File"}
                                            </span>
                                        </div>

                                        <div className="flex-1 p-2.5">
                                            {renderEvidence(
                                                violation
                                            )}
                                        </div>
                                    </article>
                                );
                            }
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};


export default ProctoringEvidences;