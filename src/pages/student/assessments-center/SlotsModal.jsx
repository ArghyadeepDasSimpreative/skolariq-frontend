import {
    useEffect,
    useState,
    useMemo,
    useCallback,
} from "react";

import { format } from "date-fns";

import {
    FaCheckCircle,
    FaLock,
} from "react-icons/fa";

import {
    FiCalendar,
    FiClock,
    FiZap,
    FiArrowRight,
    FiX,
    FiCheck,
    FiRefreshCw,
} from "react-icons/fi";

import {
    getSlotsPerSchedule,
    chooseExamSlot,
    getChosenSlot,
    getCurrentServerTime,
} from "../../../api/exam/examApi";

import { toast } from "react-toastify";
import Spinner from "../../../components/Spinner";
import { useNavigate } from "react-router-dom";


export default function SlotsModalNew({
    closeModal,
    onClose,
    test = {},
    is_resuming = false,
    remaining_resume_seconds = null,
}) {
    const [
        allSlots,
        setAllSlots,
    ] = useState([]);

    const [
        selectedSlotId,
        setSelectedSlotId,
    ] = useState(null);

    const [
        tempSelectedSlot,
        setTempSelectedSlot,
    ] = useState(null);

    const [
        chosenSlot,
        setChosenSlot,
    ] = useState(null);

    const [
        submitting,
        setSubmitting,
    ] = useState(false);

    const [
        loadingSlots,
        setLoadingSlots,
    ] = useState(true);

    const [
        loadingChosenSlot,
        setLoadingChosenSlot,
    ] = useState(true);

    const [
        slotStatus,
        setSlotStatus,
    ] = useState("upcoming");

    const [debugMode] =
        useState(false);

    const [
        serverOffsetMs,
        setServerOffsetMs,
    ] = useState(null);

    const [
        serverTimeError,
        setServerTimeError,
    ] = useState(null);

    const [
        clockNow,
        setClockNow,
    ] = useState(null);

    const [
        resumeSecondsLeft,
        setResumeSecondsLeft,
    ] = useState(null);

    const navigate =
        useNavigate();


    const isResumeMode =
        is_resuming === true ||
        is_resuming === 1 ||
        is_resuming === "1" ||
        test?.is_resuming === true ||
        test?.is_resuming === 1 ||
        test?.is_resuming === "1";


    const initialResumeSeconds =
        remaining_resume_seconds ??
        test?.remaining_resume_seconds ??
        null;


    const isResumeExpired =
        isResumeMode &&
        resumeSecondsLeft !== null &&
        Number(
            resumeSecondsLeft
        ) <= 0;


    const modalClose = () => {
        closeModal?.();
        onClose?.();
    };


    const parseLiteralSlotDate =
        useCallback(
            (iso) => {
                if (
                    !iso ||
                    typeof iso !==
                    "string"
                ) {
                    return null;
                }

                const cleanIso =
                    iso.replace(
                        "Z",
                        ""
                    );

                const [
                    datePart,
                    timePart = "00:00:00",
                ] =
                    cleanIso.split(
                        "T"
                    );

                if (!datePart) {
                    return null;
                }

                const [
                    year,
                    month,
                    day,
                ] =
                    datePart
                        .split("-")
                        .map(Number);

                const [
                    hh = "0",
                    mm = "0",
                    ss = "0",
                ] =
                    timePart.split(
                        ":"
                    );

                const second =
                    String(ss)
                        .split(
                            "."
                        )[0];

                const parsedDate =
                    new Date(
                        year,
                        month - 1,
                        day,
                        Number(hh),
                        Number(mm),
                        Number(
                            second ||
                            0
                        )
                    );

                return Number.isNaN(
                    parsedDate.getTime()
                )
                    ? null
                    : parsedDate;
            },
            []
        );


    const getServerNowAsIstLiteralDate =
        useCallback(
            (dateObj) => {
                if (!dateObj) {
                    return null;
                }

                const parts =
                    new Intl.DateTimeFormat(
                        "en-CA",
                        {
                            timeZone:
                                "Asia/Kolkata",

                            year:
                                "numeric",

                            month:
                                "2-digit",

                            day:
                                "2-digit",

                            hour:
                                "2-digit",

                            minute:
                                "2-digit",

                            second:
                                "2-digit",

                            hour12:
                                false,
                        }
                    ).formatToParts(
                        dateObj
                    );

                const getPart =
                    (type) =>
                        Number(
                            parts.find(
                                (
                                    part
                                ) =>
                                    part.type ===
                                    type
                            )?.value
                        );

                const parsedDate =
                    new Date(
                        getPart(
                            "year"
                        ),

                        getPart(
                            "month"
                        ) - 1,

                        getPart(
                            "day"
                        ),

                        getPart(
                            "hour"
                        ),

                        getPart(
                            "minute"
                        ),

                        getPart(
                            "second"
                        )
                    );

                return Number.isNaN(
                    parsedDate.getTime()
                )
                    ? null
                    : parsedDate;
            },
            []
        );


    const getServerNow =
        useCallback(() => {
            if (
                serverOffsetMs ===
                null
            ) {
                return null;
            }

            return new Date(
                Date.now() +
                serverOffsetMs
            );
        }, [
            serverOffsetMs,
        ]);


    const getServerNowComparableMs =
        useCallback(() => {
            const serverNow =
                getServerNow();

            const istLiteralDate =
                getServerNowAsIstLiteralDate(
                    serverNow
                );

            return istLiteralDate
                ? istLiteralDate.getTime()
                : null;
        }, [
            getServerNow,
            getServerNowAsIstLiteralDate,
        ]);


    const getSlotStatus =
        useCallback(
            (
                slot,
                nowComparableMs
            ) => {
                if (
                    !slot ||
                    nowComparableMs ==
                    null
                ) {
                    return "upcoming";
                }

                const startDate =
                    parseLiteralSlotDate(
                        slot.slot_start_time
                    );

                const endDate =
                    parseLiteralSlotDate(
                        slot.slot_end_time
                    );

                if (
                    !startDate ||
                    !endDate
                ) {
                    return "upcoming";
                }

                const startMs =
                    startDate.getTime();

                const endMs =
                    endDate.getTime();

                if (
                    nowComparableMs >=
                    endMs
                ) {
                    return "expired";
                }

                if (
                    nowComparableMs >=
                    startMs
                ) {
                    return "ongoing";
                }

                return "upcoming";
            },
            [
                parseLiteralSlotDate,
            ]
        );


    const isSlotExpired =
        useCallback(
            (slot) => {
                const nowComparableMs =
                    getServerNowComparableMs();

                if (
                    nowComparableMs ==
                    null
                ) {
                    return false;
                }

                return (
                    getSlotStatus(
                        slot,
                        nowComparableMs
                    ) ===
                    "expired"
                );
            },
            [
                getServerNowComparableMs,
                getSlotStatus,
            ]
        );


    /*
     * IMPORTANT:
     * Both START and END always show
     * their own complete date + time.
     *
     * This remains correct for:
     * 05 Oct -> 05 Oct
     * 05 Oct -> 06 Oct
     * multi-day slots
     */
    const formatTimeRange = (
        start,
        end
    ) => {
        const startDate =
            parseLiteralSlotDate(
                start
            );

        const endDate =
            parseLiteralSlotDate(
                end
            );

        if (
            !startDate ||
            !endDate
        ) {
            return "—";
        }

        return `${format(
            startDate,
            "dd MMM yyyy, hh:mm a"
        )} – ${format(
            endDate,
            "dd MMM yyyy, hh:mm a"
        )}`;
    };


    const getSlotDisplayParts = (
        slot
    ) => {
        const startDate =
            parseLiteralSlotDate(
                slot?.slot_start_time
            );

        const endDate =
            parseLiteralSlotDate(
                slot?.slot_end_time
            );

        if (
            !startDate ||
            !endDate
        ) {
            return null;
        }

        return {
            startDate: format(
                startDate,
                "dd MMM yyyy"
            ),

            startTime: format(
                startDate,
                "hh:mm a"
            ),

            endDate: format(
                endDate,
                "dd MMM yyyy"
            ),

            endTime: format(
                endDate,
                "hh:mm a"
            ),
        };
    };


    const formatResumeTime = (
        seconds
    ) => {
        const safeSeconds =
            Math.max(
                0,
                Number(
                    seconds ||
                    0
                )
            );

        const mins =
            Math.floor(
                safeSeconds /
                60
            );

        const secs =
            safeSeconds %
            60;

        return `${String(
            mins
        ).padStart(
            2,
            "0"
        )}:${String(
            secs
        ).padStart(
            2,
            "0"
        )}`;
    };


    const fetchChosenSlot =
        useCallback(
            async () => {
                if (
                    !test?.schedule_id
                ) {
                    return;
                }

                try {
                    setLoadingChosenSlot(
                        true
                    );

                    const res =
                        await getChosenSlot(
                            test.schedule_id
                        );

                    if (
                        res?.hasSlot &&
                        res?.slot
                    ) {
                        setChosenSlot(
                            res.slot
                        );

                        setSelectedSlotId(
                            res.slot.id
                        );
                    } else {
                        setChosenSlot(
                            null
                        );

                        setSelectedSlotId(
                            null
                        );
                    }
                } catch (err) {
                    console.error(
                        "Error fetching chosen slot:",
                        err
                    );

                    toast.error(
                        "Failed to load chosen slot."
                    );
                } finally {
                    setLoadingChosenSlot(
                        false
                    );
                }
            },
            [
                test?.schedule_id,
            ]
        );


    const fetchSlots =
        useCallback(
            async () => {
                try {
                    setLoadingSlots(
                        true
                    );

                    const res =
                        await getSlotsPerSchedule(
                            test
                                ?.schedule_id
                        );

                    const slots =
                        Array.isArray(
                            res
                        )
                            ? res
                            : res
                                ?.data ||
                            [];

                    setAllSlots(
                        slots
                    );

                    if (
                        isResumeMode
                    ) {
                        const alreadySelected =
                            slots.find(
                                (
                                    slot
                                ) =>
                                    slot?.isSelected ||
                                    slot?.is_selected ||
                                    slot?.selected ||
                                    slot?.id ===
                                    chosenSlot
                                        ?.id
                            );

                        if (
                            alreadySelected
                        ) {
                            setSelectedSlotId(
                                alreadySelected.id
                            );
                        }
                    }
                } catch (err) {
                    console.error(
                        "Error fetching slots:",
                        err
                    );

                    toast.error(
                        "Failed to load slots."
                    );
                } finally {
                    setLoadingSlots(
                        false
                    );
                }
            },
            [
                test?.schedule_id,
                isResumeMode,
                chosenSlot?.id,
            ]
        );


    const refreshAllData =
        useCallback(
            async () => {
                setTempSelectedSlot(
                    null
                );

                await Promise.all([
                    fetchSlots(),
                    fetchChosenSlot(),
                ]);
            },
            [
                fetchSlots,
                fetchChosenSlot,
            ]
        );


    useEffect(() => {
        const numericSeconds =
            Number(
                initialResumeSeconds
            );

        if (
            isResumeMode &&
            Number.isFinite(
                numericSeconds
            )
        ) {
            setResumeSecondsLeft(
                Math.max(
                    0,
                    numericSeconds
                )
            );
        } else {
            setResumeSecondsLeft(
                null
            );
        }
    }, [
        isResumeMode,
        initialResumeSeconds,
    ]);


    useEffect(() => {
        if (
            !isResumeMode ||
            resumeSecondsLeft ===
            null
        ) {
            return;
        }

        const id =
            setInterval(
                () => {
                    setResumeSecondsLeft(
                        (prev) => {
                            if (
                                prev ===
                                null
                            ) {
                                return null;
                            }

                            return Math.max(
                                0,
                                Number(
                                    prev
                                ) - 1
                            );
                        }
                    );
                },
                1000
            );

        return () =>
            clearInterval(
                id
            );
    }, [
        isResumeMode,
        resumeSecondsLeft ===
        null,
    ]);


    useEffect(() => {
        const syncServerTime =
            async () => {
                try {
                    setServerTimeError(
                        null
                    );

                    const res =
                        await getCurrentServerTime();

                    const serverNowMs =
                        new Date(
                            res?.now
                        ).getTime();

                    if (
                        Number.isNaN(
                            serverNowMs
                        )
                    ) {
                        throw new Error(
                            "Invalid server time"
                        );
                    }

                    const clientNowMs =
                        Date.now();

                    const offset =
                        serverNowMs -
                        clientNowMs;

                    setServerOffsetMs(
                        offset
                    );

                    setClockNow(
                        new Date(
                            serverNowMs
                        )
                    );
                } catch (err) {
                    console.error(
                        "Failed to sync server time:",
                        err
                    );

                    setServerTimeError(
                        "Failed to sync server time. Using device time."
                    );

                    setServerOffsetMs(
                        0
                    );

                    setClockNow(
                        new Date()
                    );
                }
            };

        syncServerTime();
    }, []);


    useEffect(() => {
        if (
            test?.schedule_id
        ) {
            refreshAllData();
        }
    }, [
        test?.schedule_id,
        refreshAllData,
    ]);


    useEffect(() => {
        if (
            serverOffsetMs ===
            null
        ) {
            return;
        }

        const tick = () => {
            const serverNow =
                new Date(
                    Date.now() +
                    serverOffsetMs
                );

            setClockNow(
                serverNow
            );

            const nowComparableDate =
                getServerNowAsIstLiteralDate(
                    serverNow
                );

            const nowComparableMs =
                nowComparableDate
                    ? nowComparableDate.getTime()
                    : null;

            if (
                chosenSlot &&
                nowComparableMs !=
                null
            ) {
                let newStatus =
                    getSlotStatus(
                        chosenSlot,
                        nowComparableMs
                    );

                if (
                    debugMode
                ) {
                    newStatus =
                        "ongoing";
                }

                setSlotStatus(
                    newStatus
                );
            } else {
                setSlotStatus(
                    "upcoming"
                );
            }
        };

        tick();

        const id =
            setInterval(
                tick,
                1000
            );

        return () =>
            clearInterval(
                id
            );
    }, [
        chosenSlot,
        debugMode,
        serverOffsetMs,
        getServerNowAsIstLiteralDate,
        getSlotStatus,
    ]);


    const formatIstTime = (
        date
    ) => {
        if (!date) {
            return "";
        }

        return new Intl.DateTimeFormat(
            "en-IN",
            {
                timeZone:
                    "Asia/Kolkata",

                hour:
                    "2-digit",

                minute:
                    "2-digit",

                hour12:
                    true,
            }
        ).format(
            date
        );
    };


    const handleSelect = (
        slot
    ) => {
        if (
            isResumeMode
        ) {
            return;
        }

        const isChosenSlot =
            chosenSlot?.id ===
            slot.id;

        if (
            isChosenSlot
        ) {
            return;
        }

        if (
            isSlotExpired(
                slot
            )
        ) {
            return;
        }

        setTempSelectedSlot(
            slot
        );

        setSelectedSlotId(
            slot.id
        );
    };


    const handleConfirm =
        async () => {
            if (
                isResumeMode
            ) {
                return;
            }

            if (
                !selectedSlotId ||
                !tempSelectedSlot
            ) {
                return;
            }

            try {
                setSubmitting(
                    true
                );

                await chooseExamSlot({
                    slot_id:
                        selectedSlotId,
                });

                toast.success(
                    "Slot chosen successfully!"
                );

                await refreshAllData();
            } catch (err) {
                console.error(
                    "Error choosing slot:",
                    err
                );

                toast.error(
                    err?.message ||
                    "Failed to choose slot."
                );
            } finally {
                setSubmitting(
                    false
                );
            }
        };


    const handleGoToExam =
        () => {
            if (
                isResumeExpired
            ) {
                return;
            }

            navigate(
                `/student/assessment/participate/${test.test_id}/schedule/${test.schedule_id}/?start_time=${test.raw_start_time ||
                test.start_time}&end_time=${test.raw_end_time ||
                test.end_time}`
            );

            modalClose();
        };


    const isLoading =
        loadingSlots ||
        loadingChosenSlot;


    const hasConfirmedSlot =
        !!chosenSlot;


    const statusConfig =
        useMemo(
            () => ({
                ongoing: {
                    label:
                        "Ongoing",

                    badge:
                        "bg-[#d5f4ea] text-[#007e69] border-[#a9ded2]",

                    dot:
                        "bg-[#00a98f]",
                },

                expired: {
                    label:
                        "Expired",

                    badge:
                        "bg-[#ffe6e1] text-[#d65745] border-[#f2c7bf]",

                    dot:
                        "bg-[#e25842]",
                },

                upcoming: {
                    label:
                        "Upcoming",

                    badge:
                        "bg-[#e8f1ff] text-[#1769d2] border-[#c8dbf7]",

                    dot:
                        "bg-[#1769d2]",
                },
            }),
            []
        );


    const renderStatusBadge =
        () => {
            const cfg =
                statusConfig[
                slotStatus
                ] ||
                statusConfig
                    .upcoming;

            return (
                <span
                    className={`inline-flex items-center gap-[6px] rounded-full border px-[10px] py-[5px] text-[11px] font-semibold ${cfg.badge}`}
                >
                    <span
                        className={`h-[6px] w-[6px] rounded-full ${cfg.dot}`}
                    />

                    {cfg.label}
                </span>
            );
        };


    const renderResumeTimer =
        () => {
            if (
                !isResumeMode ||
                resumeSecondsLeft ===
                null
            ) {
                return null;
            }

            return (
                <div
                    className={`mt-4 rounded-[8px] border px-4 py-3 ${isResumeExpired
                            ? "border-[#f0c2bb] bg-[#fff2ef]"
                            : "border-[#ead8a9] bg-[#fff9e9]"
                        }`}
                >
                    <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                            <div
                                className={`text-[11px] font-semibold uppercase tracking-[0.09em] ${isResumeExpired
                                        ? "text-[#c94d3d]"
                                        : "text-[#956900]"
                                    }`}
                            >
                                Resume window
                            </div>

                            <p className="mt-1 text-[12px] leading-[1.45] text-[#687b7d]">
                                {isResumeExpired
                                    ? "Your resume window has expired."
                                    : "Continue the assessment before this timer ends."}
                            </p>
                        </div>

                        <div
                            className={`shrink-0 text-[20px] font-bold tabular-nums ${isResumeExpired
                                    ? "text-[#c94d3d]"
                                    : "text-[#8b6200]"
                                }`}
                        >
                            {formatResumeTime(
                                resumeSecondsLeft
                            )}
                        </div>
                    </div>
                </div>
            );
        };


    const renderConfirmedSlotView =
        () => {
            if (
                !chosenSlot
            ) {
                return null;
            }

            const slotParts =
                getSlotDisplayParts(
                    chosenSlot
                );

            if (
                !slotParts
            ) {
                return null;
            }

            return (
                <div className="mb-5 overflow-hidden rounded-[9px] border border-[#a9ded2] bg-[#f0fbf8]">
                    <div className="flex items-center justify-between gap-3 border-b border-[#c7e9e2] px-4 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-[#d6f4ec]">
                                <FiCheck className="text-[16px] text-[#00836f]" />
                            </div>

                            <div className="min-w-0">
                                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#458078]">
                                    Confirmed slot
                                </div>

                                <div className="mt-[2px] text-[12px] text-[#6c8582]">
                                    Your selected exam window
                                </div>
                            </div>
                        </div>

                        {renderStatusBadge()}
                    </div>

                    <div className="px-4 py-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                            <div>
                                <div className="text-[11px] text-[#758b89]">
                                    Start
                                </div>

                                <div className="mt-1 text-[14px] font-semibold text-[#00383b]">
                                    {
                                        slotParts.startDate
                                    }
                                </div>

                                <div className="mt-[2px] text-[12px] font-medium text-[#557170]">
                                    {
                                        slotParts.startTime
                                    }
                                </div>
                            </div>

                            <div className="hidden h-9 w-px bg-[#c5e4de] sm:block" />

                            <div>
                                <div className="text-[11px] text-[#758b89]">
                                    End
                                </div>

                                <div className="mt-1 text-[14px] font-semibold text-[#00383b]">
                                    {
                                        slotParts.endDate
                                    }
                                </div>

                                <div className="mt-[2px] text-[12px] font-medium text-[#557170]">
                                    {
                                        slotParts.endTime
                                    }
                                </div>
                            </div>
                        </div>

                        <p className="mt-3 text-[11px] leading-[1.5] text-[#718684]">
                            {isResumeMode
                                ? "You are resuming this assessment. Slot selection is locked."
                                : "You can change your confirmed slot by selecting another available option below."}
                        </p>

                        {renderResumeTimer()}
                    </div>
                </div>
            );
        };


    const renderSlotSelectionView =
        () => (
            <>
                <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                        <h3 className="text-[14px] font-semibold text-[#00383b]">
                            Available slots
                        </h3>

                        <p className="mt-[3px] text-[11px] leading-4 text-[#7a8e8f]">
                            Select the time that works best for you.
                        </p>
                    </div>

                    {allSlots.length >
                        0 && (
                            <span className="shrink-0 text-[11px] text-[#849797]">
                                {
                                    allSlots.length
                                }{" "}
                                {allSlots.length ===
                                    1
                                    ? "slot"
                                    : "slots"}
                            </span>
                        )}
                </div>


                {isResumeMode && (
                    <div className="mb-3 flex items-start gap-2 rounded-[7px] border border-[#ead9a8] bg-[#fff9e8] px-3 py-2.5">
                        <FaLock className="mt-[2px] shrink-0 text-[11px] text-[#a47a13]" />

                        <p className="text-[11px] leading-[1.5] text-[#80631c]">
                            Slot selection is locked while resuming your assessment.
                        </p>
                    </div>
                )}


                <div className="max-h-[320px] overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 gap-[9px] sm:grid-cols-2">
                        {allSlots.map(
                            (slot) => {
                                const expired =
                                    isSlotExpired(
                                        slot
                                    );

                                const isChosenSlot =
                                    chosenSlot?.id ===
                                    slot.id ||
                                    slot?.isSelected ||
                                    slot?.is_selected ||
                                    slot?.selected;

                                const isTempSelected =
                                    tempSelectedSlot
                                        ?.id ===
                                    slot.id;

                                const isDisabled =
                                    expired ||
                                    isChosenSlot ||
                                    submitting ||
                                    isResumeMode;

                                const slotParts =
                                    getSlotDisplayParts(
                                        slot
                                    );

                                let cardClass =
                                    "group relative flex min-h-[104px] w-full items-start gap-3 rounded-[8px] border px-3.5 py-3 text-left transition ";

                                if (
                                    isChosenSlot
                                ) {
                                    cardClass +=
                                        "cursor-not-allowed border-[#8bd4c7] bg-[#ecfaf7]";
                                } else if (
                                    expired
                                ) {
                                    cardClass +=
                                        "cursor-not-allowed border-[#dde6e5] bg-[#f6f8f8] opacity-65";
                                } else if (
                                    isResumeMode
                                ) {
                                    cardClass +=
                                        "cursor-not-allowed border-[#dde6e5] bg-[#f6f8f8] opacity-65";
                                } else if (
                                    isTempSelected
                                ) {
                                    cardClass +=
                                        "border-[#1683ad] bg-[#eef8fc] shadow-[0_0_0_2px_rgba(22,131,173,0.08)]";
                                } else {
                                    cardClass +=
                                        "cursor-pointer border-[#cbdedc] bg-white hover:border-[#8fc9c2] hover:bg-[#f7fcfb]";
                                }

                                return (
                                    <button
                                        key={
                                            slot.id
                                        }
                                        type="button"
                                        disabled={
                                            isDisabled
                                        }
                                        onClick={() =>
                                            handleSelect(
                                                slot
                                            )
                                        }
                                        className={
                                            cardClass
                                        }
                                    >
                                        <div
                                            className={`mt-[1px] flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] ${isChosenSlot
                                                    ? "bg-[#d3f2eb] text-[#00836f]"
                                                    : expired ||
                                                        isResumeMode
                                                        ? "bg-[#e9eeee] text-[#9ca9a9]"
                                                        : isTempSelected
                                                            ? "bg-[#dceff7] text-[#147ca4]"
                                                            : "bg-[#edf5f4] text-[#567b7b]"
                                                }`}
                                        >
                                            {isChosenSlot ? (
                                                <FaCheckCircle className="text-[13px]" />
                                            ) : expired ||
                                                isResumeMode ? (
                                                <FaLock className="text-[11px]" />
                                            ) : (
                                                <FiClock className="text-[14px]" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            {slotParts ? (
                                                <div className="space-y-2">
                                                    <div>
                                                        <div className="text-[9px] font-semibold uppercase tracking-[0.07em] text-[#8a9c9c]">
                                                            Start
                                                        </div>

                                                        <div
                                                            className={`mt-[2px] text-[11px] font-semibold leading-[1.35] ${isChosenSlot
                                                                    ? "text-[#006f60]"
                                                                    : expired ||
                                                                        isResumeMode
                                                                        ? "text-[#849292]"
                                                                        : isTempSelected
                                                                            ? "text-[#075e7a]"
                                                                            : "text-[#294e50]"
                                                                }`}
                                                        >
                                                            {
                                                                slotParts.startDate
                                                            }
                                                        </div>

                                                        <div className="text-[10px] font-medium text-[#668080]">
                                                            {
                                                                slotParts.startTime
                                                            }
                                                        </div>
                                                    </div>

                                                    <div className="h-px w-full bg-[#e6efee]" />

                                                    <div>
                                                        <div className="text-[9px] font-semibold uppercase tracking-[0.07em] text-[#8a9c9c]">
                                                            End
                                                        </div>

                                                        <div
                                                            className={`mt-[2px] text-[11px] font-semibold leading-[1.35] ${isChosenSlot
                                                                    ? "text-[#006f60]"
                                                                    : expired ||
                                                                        isResumeMode
                                                                        ? "text-[#849292]"
                                                                        : isTempSelected
                                                                            ? "text-[#075e7a]"
                                                                            : "text-[#294e50]"
                                                                }`}
                                                        >
                                                            {
                                                                slotParts.endDate
                                                            }
                                                        </div>

                                                        <div className="text-[10px] font-medium text-[#668080]">
                                                            {
                                                                slotParts.endTime
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div
                                                    className={`text-[12px] font-semibold leading-[1.45] ${isChosenSlot
                                                            ? "text-[#006f60]"
                                                            : expired ||
                                                                isResumeMode
                                                                ? "text-[#849292]"
                                                                : isTempSelected
                                                                    ? "text-[#075e7a]"
                                                                    : "text-[#294e50]"
                                                        }`}
                                                >
                                                    {formatTimeRange(
                                                        slot.slot_start_time,
                                                        slot.slot_end_time
                                                    )}
                                                </div>
                                            )}

                                            {expired && (
                                                <div className="mt-[5px] text-[10px] text-[#9aa7a7]">
                                                    Slot expired
                                                </div>
                                            )}

                                            {isChosenSlot && (
                                                <div className="mt-[5px] text-[10px] font-semibold text-[#178373]">
                                                    Currently selected
                                                </div>
                                            )}

                                            {!isChosenSlot &&
                                                isResumeMode && (
                                                    <div className="mt-[5px] text-[10px] text-[#9aa7a7]">
                                                        Locked during resume
                                                    </div>
                                                )}

                                            {isTempSelected &&
                                                !isResumeMode && (
                                                    <div className="mt-[5px] text-[10px] font-semibold text-[#147ca4]">
                                                        Selected
                                                    </div>
                                                )}
                                        </div>

                                        {isTempSelected &&
                                            !isResumeMode &&
                                            !isChosenSlot && (
                                                <div className="absolute right-[9px] top-[9px] flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#147ca4]">
                                                    <FiCheck className="text-[11px] text-white" />
                                                </div>
                                            )}
                                    </button>
                                );
                            }
                        )}


                        {allSlots.length ===
                            0 && (
                                <div className="col-span-full rounded-[8px] border border-dashed border-[#cadfdd] bg-[#f8fcfb] px-4 py-8 text-center">
                                    <FiCalendar className="mx-auto text-[22px] text-[#94aaa8]" />

                                    <div className="mt-2 text-[13px] font-medium text-[#536f70]">
                                        No slots available
                                    </div>

                                    <p className="mt-1 text-[11px] text-[#829596]">
                                        No exam slots are currently available for this schedule.
                                    </p>
                                </div>
                            )}
                    </div>
                </div>


                {!isResumeMode && (
                    <div className="mt-4 flex justify-end">
                        <button
                            type="button"
                            onClick={
                                handleConfirm
                            }
                            disabled={
                                !tempSelectedSlot ||
                                submitting
                            }
                            className="inline-flex h-[36px] items-center justify-center gap-2 rounded-[7px] bg-[#075f76] px-4 text-[12px] font-semibold text-white transition hover:bg-[#064f63] disabled:cursor-not-allowed disabled:bg-[#b7c8c7] disabled:text-white"
                        >
                            {submitting ? (
                                <>
                                    <FiRefreshCw className="animate-spin text-[13px]" />

                                    Saving...
                                </>
                            ) : (
                                <>
                                    <FiCheck className="text-[13px]" />

                                    {hasConfirmedSlot
                                        ? "Change slot"
                                        : "Confirm slot"}
                                </>
                            )}
                        </button>
                    </div>
                )}
            </>
        );


    const shouldShowProceedButton =
        hasConfirmedSlot &&
        (
            slotStatus ===
            "ongoing" ||
            isResumeMode
        );


    return (
        <div className="w-full max-w-[620px] overflow-hidden rounded-[10px] border border-[#c9e0dd] bg-white shadow-[0_20px_60px_rgba(0,56,59,0.16)]">
            <div className="border-b border-[#dcebea] bg-[#f4fbfa] px-5 py-4 sm:px-6">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#075f76]">
                            <FiCalendar className="text-[17px] text-white" />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-[18px] font-semibold leading-[1.25] text-[#00383b]">
                                Choose your exam slot
                            </h2>

                            {test?.name && (
                                <p className="mt-[3px] truncate text-[12px] text-[#617779]">
                                    {
                                        test.name
                                    }
                                </p>
                            )}

                            <div className="mt-[5px] flex flex-wrap items-center gap-1.5 text-[11px] text-[#829495]">
                                <FiClock className="text-[12px]" />

                                {clockNow ? (
                                    <span>
                                        Current time:{" "}
                                        {formatIstTime(
                                            clockNow
                                        )}{" "}
                                        IST
                                    </span>
                                ) : (
                                    <span>
                                        Syncing server time...
                                    </span>
                                )}
                            </div>

                            {serverTimeError && (
                                <p className="mt-1 text-[10px] text-[#a97a16]">
                                    {
                                        serverTimeError
                                    }
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={
                            modalClose
                        }
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#637879] transition hover:bg-[#e4f1ef] hover:text-[#00383b]"
                        aria-label="Close"
                    >
                        <FiX className="text-[20px]" />
                    </button>
                </div>
            </div>


            <div className="max-h-[72vh] overflow-y-auto px-5 py-5 sm:px-6">
                {isLoading ? (
                    <div className="flex min-h-[250px] flex-col items-center justify-center gap-3">
                        <Spinner />

                        <p className="text-[12px] text-[#7c9192]">
                            Fetching available slots...
                        </p>
                    </div>
                ) : (
                    <>
                        {hasConfirmedSlot &&
                            renderConfirmedSlotView()}

                        {renderSlotSelectionView()}

                        {shouldShowProceedButton && (
                            <div className="mt-5 border-t border-[#dcebea] pt-4">
                                <button
                                    type="button"
                                    onClick={
                                        handleGoToExam
                                    }
                                    disabled={
                                        isResumeExpired
                                    }
                                    className={`flex h-[42px] w-full items-center justify-center gap-2 rounded-[7px] text-[13px] font-semibold transition ${isResumeExpired
                                            ? "cursor-not-allowed bg-[#d5dfde] text-[#879696]"
                                            : "bg-[#008a76] text-white hover:bg-[#007765]"
                                        }`}
                                >
                                    <FiZap className="text-[15px]" />

                                    {isResumeExpired
                                        ? "Resume time expired"
                                        : isResumeMode
                                            ? "Resume assessment"
                                            : "Proceed to assessment"}

                                    {!isResumeExpired && (
                                        <FiArrowRight className="text-[15px]" />
                                    )}
                                </button>

                                {!isResumeExpired && (
                                    <p className="mt-2 text-center text-[10px] leading-4 text-[#829596]">
                                        You can enter the assessment only during your confirmed slot.
                                    </p>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}