// import { useState } from "react";
// import { format } from "date-fns";
// import { FaClock, FaPlayCircle } from "react-icons/fa";
// import { chooseExamSlot } from "../../../api/exam/examApi";
// import Button from "../../../components/Button";
// import { toast } from "react-toastify";

// export default function SlotsModal({
//     allSlots = [],
//     closeModal,
//     is_resuming = false,
// }) {
//     const [selectedSlotId, setSelectedSlotId] = useState(() => {
//         if (is_resuming) {
//             return allSlots.find((slot) => slot.isSelected)?.id || null;
//         }
//         return null;
//     });

//     const [submitting, setSubmitting] = useState(false);

//     const handleSelect = (slot) => {
//         // During resume, slot selection is locked.
//         if (is_resuming) return;

//         const now = new Date();
//         const slotEnd = new Date(slot.slot_end_time);

//         if (slot.isSelected) return;
//         if (slotEnd <= now) return;

//         setSelectedSlotId(slot.id);
//     };

//     const handleConfirm = async () => {
//         try {
//             setSubmitting(true);

//             if (!is_resuming) {
//                 if (!selectedSlotId) return;

//                 await chooseExamSlot({
//                     slot_id: selectedSlotId,
//                 });

//                 toast.success("Slot chosen successfully.");
//             }

//             closeModal();
//         } catch (e) {
//             console.error("Error choosing slot:", e);
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     const formatTimeRange = (start, end) => {
//         const s = new Date(start);
//         const e = new Date(end);

//         return `${format(s, "hh:mm a")} – ${format(e, "hh:mm a")}`;
//     };

//     const now = new Date();

//     return (
//         <div className="w-full max-w-lg bg-white rounded-xl shadow-xl p-5">
//             <h2 className="text-xl font-semibold text-gray-800 mb-1">
//                 {is_resuming ? "Resume Your Exam" : "Choose an Exam Slot"}
//             </h2>

//             <p className="text-sm text-gray-500 mb-4">
//                 {is_resuming
//                     ? "You are resuming your previous exam. Your assigned slot cannot be changed."
//                     : "Please select one of the available slots to continue."}
//             </p>

//             <div className="space-y-3 max-h-80 overflow-y-auto">
//                 {allSlots.map((slot) => {
//                     const slotEnd = new Date(slot.slot_end_time);

//                     const isExpired = slotEnd <= now;
//                     const isAlreadySelected = !!slot.isSelected;
//                     const isResumeSelected =
//                         is_resuming && isAlreadySelected;

//                     const isActive = selectedSlotId === slot.id;

//                     let isDisabled =
//                         isAlreadySelected || isExpired;

//                     if (is_resuming) {
//                         // During resume every slot except the selected one stays disabled.
//                         isDisabled = !isAlreadySelected;
//                     }

//                     return (
//                         <button
//                             key={slot.id}
//                             type="button"
//                             onClick={() => handleSelect(slot)}
//                             disabled={isDisabled}
//                             className={[
//                                 "w-full flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-all duration-200",

//                                 isResumeSelected
//                                     ? "border-green-500 bg-green-50 shadow-sm text-green-700 cursor-default"

//                                     : isDisabled
//                                         ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-70"

//                                         : isActive
//                                             ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm cursor-pointer"

//                                             : "border-gray-200 bg-white text-gray-800 hover:border-blue-400 hover:bg-gray-50 cursor-pointer",
//                             ].join(" ")}
//                         >
//                             <div className="flex items-center gap-3">
//                                 <FaClock
//                                     className={
//                                         isResumeSelected
//                                             ? "text-green-600"
//                                             : "text-gray-500"
//                                     }
//                                 />

//                                 <span className="font-medium">
//                                     {formatTimeRange(
//                                         slot.slot_start_time,
//                                         slot.slot_end_time
//                                     )}
//                                 </span>
//                             </div>

//                             <div className="flex items-center gap-2">
//                                 {isResumeSelected && (
//                                     <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">
//                                         Current Slot
//                                     </span>
//                                 )}

//                                 {!is_resuming &&
//                                     isAlreadySelected && (
//                                         <span className="text-xs font-medium text-gray-500">
//                                             Already chosen
//                                         </span>
//                                     )}

//                                 {!is_resuming &&
//                                     isExpired &&
//                                     !isAlreadySelected && (
//                                         <span className="text-xs font-medium text-gray-400">
//                                             Expired
//                                         </span>
//                                     )}

//                                 {!is_resuming &&
//                                     isActive &&
//                                     !isAlreadySelected &&
//                                     !isExpired && (
//                                         <span className="text-xs font-medium text-blue-600">
//                                             Selected
//                                         </span>
//                                     )}

//                                 {is_resuming &&
//                                     !isResumeSelected && (
//                                         <span className="text-xs font-medium text-gray-400">
//                                             Unavailable
//                                         </span>
//                                     )}
//                             </div>
//                         </button>
//                     );
//                 })}

//                 {allSlots.length === 0 && (
//                     <p className="text-sm text-gray-500">
//                         No slots available.
//                     </p>
//                 )}
//             </div>

//             <div className="mt-6 flex justify-end">
//                 <Button
//                     label={
//                         is_resuming
//                             ? "Proceed to Exam"
//                             : "Confirm Slot"
//                     }
//                     isLoading={submitting}
//                     disabled={
//                         (!is_resuming &&
//                             !selectedSlotId) ||
//                         submitting
//                     }
//                     onClick={handleConfirm}
//                     icon={
//                         is_resuming ? (
//                             <FaPlayCircle className="ml-1" />
//                         ) : undefined
//                     }
//                 />
//             </div>
//         </div>
//     );
// }

import { useEffect, useState, useMemo, useCallback } from 'react';
import { format } from 'date-fns';
import { FaCheckCircle, FaLock } from 'react-icons/fa';
import { FiCalendar, FiClock, FiZap, FiArrowRight } from 'react-icons/fi';
import {
    getSlotsPerSchedule,
    chooseExamSlot,
    getChosenSlot,
    getCurrentServerTime,
} from '../../../api/exam/examApi';
import Button from '../../../components/Button';
import { toast } from 'react-toastify';
import Spinner from '../../../components/Spinner';
import { useNavigate } from 'react-router-dom';

export default function SlotsModalNew({
    closeModal,
    onClose,
    test = {},
    is_resuming = false,
    remaining_resume_seconds = null,
}) {
    const [allSlots, setAllSlots] = useState([]);
    const [selectedSlotId, setSelectedSlotId] = useState(null);
    const [tempSelectedSlot, setTempSelectedSlot] = useState(null);
    const [chosenSlot, setChosenSlot] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [loadingSlots, setLoadingSlots] = useState(true);
    const [loadingChosenSlot, setLoadingChosenSlot] = useState(true);
    const [slotStatus, setSlotStatus] = useState('upcoming');
    const [debugMode] = useState(false);

    const [serverOffsetMs, setServerOffsetMs] = useState(null);
    const [serverTimeError, setServerTimeError] = useState(null);
    const [clockNow, setClockNow] = useState(null);

    const [resumeSecondsLeft, setResumeSecondsLeft] = useState(null);

    const navigate = useNavigate();

    const isResumeMode =
        is_resuming === true ||
        is_resuming === 1 ||
        is_resuming === '1' ||
        test?.is_resuming === true ||
        test?.is_resuming === 1 ||
        test?.is_resuming === '1';

    const initialResumeSeconds =
        remaining_resume_seconds ?? test?.remaining_resume_seconds ?? null;

    const isResumeExpired =
        isResumeMode &&
        resumeSecondsLeft !== null &&
        Number(resumeSecondsLeft) <= 0;

    const modalClose = () => {
        closeModal?.();
        onClose?.();
    };

    const parseLiteralSlotDate = useCallback((iso) => {
        if (!iso || typeof iso !== 'string') return null;

        const cleanIso = iso.replace('Z', '');
        const [datePart, timePart = '00:00:00'] = cleanIso.split('T');

        if (!datePart) return null;

        const [year, month, day] = datePart.split('-').map(Number);
        const [hh = '0', mm = '0', ss = '0'] = timePart.split(':');
        const second = String(ss).split('.')[0];

        const parsedDate = new Date(
            year,
            month - 1,
            day,
            Number(hh),
            Number(mm),
            Number(second || 0)
        );

        return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    }, []);

    const getServerNowAsIstLiteralDate = useCallback((dateObj) => {
        if (!dateObj) return null;

        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        }).formatToParts(dateObj);

        const getPart = (type) =>
            Number(parts.find((part) => part.type === type)?.value);

        const parsedDate = new Date(
            getPart('year'),
            getPart('month') - 1,
            getPart('day'),
            getPart('hour'),
            getPart('minute'),
            getPart('second')
        );

        return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    }, []);

    const getServerNow = useCallback(() => {
        if (serverOffsetMs === null) return null;
        return new Date(Date.now() + serverOffsetMs);
    }, [serverOffsetMs]);

    const getServerNowComparableMs = useCallback(() => {
        const serverNow = getServerNow();
        const istLiteralDate = getServerNowAsIstLiteralDate(serverNow);
        return istLiteralDate ? istLiteralDate.getTime() : null;
    }, [getServerNow, getServerNowAsIstLiteralDate]);

    const getSlotStatus = useCallback(
        (slot, nowComparableMs) => {
            if (!slot || nowComparableMs == null) return 'upcoming';

            const startDate = parseLiteralSlotDate(slot.slot_start_time);
            const endDate = parseLiteralSlotDate(slot.slot_end_time);

            if (!startDate || !endDate) return 'upcoming';

            const startMs = startDate.getTime();
            const endMs = endDate.getTime();

            if (nowComparableMs >= endMs) return 'expired';
            if (nowComparableMs >= startMs) return 'ongoing';
            return 'upcoming';
        },
        [parseLiteralSlotDate]
    );

    const isSlotExpired = useCallback(
        (slot) => {
            const nowComparableMs = getServerNowComparableMs();
            if (nowComparableMs == null) return false;
            return getSlotStatus(slot, nowComparableMs) === 'expired';
        },
        [getServerNowComparableMs, getSlotStatus]
    );

    const formatTimeRange = (start, end) => {
        const startDate = parseLiteralSlotDate(start);
        const endDate = parseLiteralSlotDate(end);

        if (!startDate || !endDate) return '—';

        const sameDay = startDate.toDateString() === endDate.toDateString();

        if (sameDay) {
            return `${format(startDate, 'dd MMM yyyy, hh:mm a')} – ${format(
                endDate,
                'hh:mm a'
            )}`;
        }

        return `${format(startDate, 'dd MMM yyyy, hh:mm a')} – ${format(
            endDate,
            'dd MMM yyyy, hh:mm a'
        )}`;
    };

    const formatResumeTime = (seconds) => {
        const safeSeconds = Math.max(0, Number(seconds || 0));
        const mins = Math.floor(safeSeconds / 60);
        const secs = safeSeconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const fetchChosenSlot = useCallback(async () => {
        if (!test?.schedule_id) return;

        try {
            setLoadingChosenSlot(true);
            const res = await getChosenSlot(test.schedule_id);

            if (res?.hasSlot && res?.slot) {
                setChosenSlot(res.slot);
                setSelectedSlotId(res.slot.id);
            } else {
                setChosenSlot(null);
                setSelectedSlotId(null);
            }
        } catch (err) {
            console.error('Error fetching chosen slot:', err);
            toast.error('Failed to load chosen slot.');
        } finally {
            setLoadingChosenSlot(false);
        }
    }, [test?.schedule_id]);

    const fetchSlots = useCallback(async () => {
        try {
            setLoadingSlots(true);
            const res = await getSlotsPerSchedule(test?.schedule_id);
            const slots = Array.isArray(res) ? res : res?.data || [];
            setAllSlots(slots);

            if (isResumeMode) {
                const alreadySelected = slots.find(
                    (slot) =>
                        slot?.isSelected ||
                        slot?.is_selected ||
                        slot?.selected ||
                        slot?.id === chosenSlot?.id
                );

                if (alreadySelected) {
                    setSelectedSlotId(alreadySelected.id);
                }
            }
        } catch (err) {
            console.error('Error fetching slots:', err);
            toast.error('Failed to load slots.');
        } finally {
            setLoadingSlots(false);
        }
    }, [test?.schedule_id, isResumeMode, chosenSlot?.id]);

    const refreshAllData = useCallback(async () => {
        setTempSelectedSlot(null);
        await Promise.all([fetchSlots(), fetchChosenSlot()]);
    }, [fetchSlots, fetchChosenSlot]);

    useEffect(() => {
        const numericSeconds = Number(initialResumeSeconds);

        if (isResumeMode && Number.isFinite(numericSeconds)) {
            setResumeSecondsLeft(Math.max(0, numericSeconds));
        } else {
            setResumeSecondsLeft(null);
        }
    }, [isResumeMode, initialResumeSeconds]);

    useEffect(() => {
        if (!isResumeMode || resumeSecondsLeft === null) return;

        const id = setInterval(() => {
            setResumeSecondsLeft((prev) => {
                if (prev === null) return null;
                return Math.max(0, Number(prev) - 1);
            });
        }, 1000);

        return () => clearInterval(id);
    }, [isResumeMode, resumeSecondsLeft]);

    useEffect(() => {
        const syncServerTime = async () => {
            try {
                setServerTimeError(null);

                const res = await getCurrentServerTime();
                const serverNowMs = new Date(res?.now).getTime();

                if (Number.isNaN(serverNowMs)) {
                    throw new Error('Invalid server time');
                }

                const clientNowMs = Date.now();
                const offset = serverNowMs - clientNowMs;

                setServerOffsetMs(offset);
                setClockNow(new Date(serverNowMs));
            } catch (err) {
                console.error('Failed to sync server time:', err);
                setServerTimeError('Failed to sync server time. Using device time.');
                setServerOffsetMs(0);
                setClockNow(new Date());
            }
        };

        syncServerTime();
    }, []);

    useEffect(() => {
        if (test?.schedule_id) refreshAllData();
    }, [test?.schedule_id, refreshAllData]);

    useEffect(() => {
        if (serverOffsetMs === null) return;

        const tick = () => {
            const serverNow = new Date(Date.now() + serverOffsetMs);
            setClockNow(serverNow);

            const nowComparableDate = getServerNowAsIstLiteralDate(serverNow);
            const nowComparableMs = nowComparableDate
                ? nowComparableDate.getTime()
                : null;

            if (chosenSlot && nowComparableMs != null) {
                let newStatus = getSlotStatus(chosenSlot, nowComparableMs);
                if (debugMode) newStatus = 'ongoing';
                setSlotStatus(newStatus);
            } else {
                setSlotStatus('upcoming');
            }
        };

        tick();
        const id = setInterval(tick, 1000);

        return () => clearInterval(id);
    }, [
        chosenSlot,
        debugMode,
        serverOffsetMs,
        getServerNowAsIstLiteralDate,
        getSlotStatus,
    ]);

    const formatIstTime = (date) => {
        if (!date) return '';

        return new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(date);
    };

    const handleSelect = (slot) => {
        if (isResumeMode) return;

        const isChosenSlot = chosenSlot?.id === slot.id;

        if (isChosenSlot) return;
        if (isSlotExpired(slot)) return;

        setTempSelectedSlot(slot);
        setSelectedSlotId(slot.id);
    };

    const handleConfirm = async () => {
        if (isResumeMode) return;
        if (!selectedSlotId || !tempSelectedSlot) return;

        try {
            setSubmitting(true);
            await chooseExamSlot({ slot_id: selectedSlotId });
            toast.success('Slot chosen successfully!');
            await refreshAllData();
        } catch (err) {
            console.error('Error choosing slot:', err);
            toast.error(err?.message || 'Failed to choose slot.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoToExam = () => {
        if (isResumeExpired) return;

        navigate(
            `/student/assessment/participate/${test.test_id}/schedule/${test.schedule_id}/?start_time=${test.raw_start_time || test.start_time}&end_time=${test.raw_end_time || test.end_time}`
        );

        modalClose();
    };

    const isLoading = loadingSlots || loadingChosenSlot;
    const hasConfirmedSlot = !!chosenSlot;

    const statusConfig = useMemo(
        () => ({
            ongoing: {
                label: 'Ongoing',
                dot: 'bg-green-500',
                badge: 'bg-green-50 text-green-700 border border-green-200',
            },
            expired: {
                label: 'Expired',
                dot: 'bg-red-400',
                badge: 'bg-red-50 text-red-700 border border-red-200',
            },
            upcoming: {
                label: 'Upcoming',
                dot: 'bg-blue-500',
                badge: 'bg-blue-50 text-blue-700 border border-blue-200',
            },
        }),
        []
    );

    const renderStatusBadge = () => {
        const cfg = statusConfig[slotStatus] || statusConfig.upcoming;

        return (
            <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full ${cfg.badge}`}
            >
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                {cfg.label}
            </span>
        );
    };

    const renderResumeTimer = () => {
        if (!isResumeMode || resumeSecondsLeft === null) return null;

        return (
            <div
                className={`mt-4 rounded-xl border px-4 py-3 ${isResumeExpired
                        ? 'bg-red-50 border-red-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}
            >
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p
                            className={`text-xs font-semibold uppercase tracking-wider ${isResumeExpired ? 'text-red-700' : 'text-amber-700'
                                }`}
                        >
                            Resume Window
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {isResumeExpired
                                ? 'Resume time is over. You cannot proceed now.'
                                : 'Please continue before this timer ends.'}
                        </p>
                    </div>

                    <div
                        className={`text-lg font-bold tabular-nums ${isResumeExpired ? 'text-red-700' : 'text-amber-700'
                            }`}
                    >
                        {formatResumeTime(resumeSecondsLeft)}
                    </div>
                </div>
            </div>
        );
    };

    const renderConfirmedSlotView = () => {
        if (!chosenSlot) return null;

        const startLocal = parseLiteralSlotDate(chosenSlot.slot_start_time);
        const endLocal = parseLiteralSlotDate(chosenSlot.slot_end_time);

        if (!startLocal || !endLocal) return null;

        const startStr = format(startLocal, 'dd MMM yyyy, hh:mm a');
        const endStr = format(endLocal, 'hh:mm a');

        return (
            <div className="rounded-2xl border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-4 mb-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                            <FaCheckCircle className="text-green-600 text-sm" />
                        </div>
                        <p className="text-xs font-semibold text-green-800 uppercase tracking-wider">
                            Confirmed Slot
                        </p>
                    </div>

                    {renderStatusBadge()}
                </div>

                <div className="pl-10 space-y-0.5">
                    <p className="text-sm font-semibold text-gray-900">{startStr}</p>
                    <p className="text-xs text-gray-500">Ends at {endStr}</p>

                    <p className="text-xs text-gray-400 pt-1.5">
                        {isResumeMode
                            ? 'You are resuming this exam. Slot selection is locked.'
                            : 'You may change your slot from the list below.'}
                    </p>
                </div>

                {renderResumeTimer()}
            </div>
        );
    };

    const renderSlotSelectionView = () => (
        <>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Available Slots
            </p>

            {isResumeMode && (
                <p className="text-xs text-amber-600 mb-3">
                    Resume mode is active. You cannot select or change another slot.
                </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-scroll max-h-64 pr-1">
                {allSlots.map((slot) => {
                    const expired = isSlotExpired(slot);
                    const isChosenSlot =
                        chosenSlot?.id === slot.id ||
                        selectedSlotId === slot.id ||
                        slot?.isSelected ||
                        slot?.is_selected ||
                        slot?.selected;

                    const isTempSelected = tempSelectedSlot?.id === slot.id;

                    const isDisabled =
                        expired || isChosenSlot || submitting || isResumeMode;

                    let cardClass =
                        'flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm w-full text-left transition-all duration-150 ';

                    if (isChosenSlot) {
                        cardClass +=
                            'border-green-300 bg-green-50 text-green-800 cursor-not-allowed ring-2 ring-green-100';
                    } else if (expired || isResumeMode) {
                        cardClass +=
                            'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed opacity-60';
                    } else if (isTempSelected) {
                        cardClass +=
                            'border-blue-500 bg-blue-50 text-blue-900 shadow-sm ring-2 ring-blue-100';
                    } else {
                        cardClass +=
                            'border-gray-200 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer';
                    }

                    return (
                        <button
                            key={slot.id}
                            type="button"
                            disabled={isDisabled}
                            onClick={() => handleSelect(slot)}
                            className={cardClass}
                        >
                            <div
                                className={`mt-0.5 flex-shrink-0 ${isChosenSlot
                                        ? 'text-green-500'
                                        : expired || isResumeMode
                                            ? 'text-gray-300'
                                            : isTempSelected
                                                ? 'text-blue-500'
                                                : 'text-gray-400'
                                    }`}
                            >
                                {isChosenSlot ? (
                                    <FaCheckCircle className="text-base" />
                                ) : expired || isResumeMode ? (
                                    <FaLock className="text-sm" />
                                ) : (
                                    <FiClock className="text-base" />
                                )}
                            </div>

                            <div className="flex flex-col items-start min-w-0">
                                <span className="font-medium text-xs leading-snug">
                                    {formatTimeRange(slot.slot_start_time, slot.slot_end_time)}
                                </span>

                                {expired && (
                                    <span className="text-[10px] text-gray-400 mt-0.5">
                                        Slot expired
                                    </span>
                                )}

                                {isChosenSlot && (
                                    <span className="text-[10px] text-green-600 font-semibold mt-0.5">
                                        Currently selected • locked
                                    </span>
                                )}

                                {!isChosenSlot && isResumeMode && (
                                    <span className="text-[10px] text-gray-400 mt-0.5">
                                        Locked during resume
                                    </span>
                                )}

                                {isTempSelected && !isResumeMode && (
                                    <span className="text-[10px] text-blue-600 font-semibold mt-0.5">
                                        Selected
                                    </span>
                                )}
                            </div>
                        </button>
                    );
                })}

                {allSlots.length === 0 && (
                    <p className="text-xs text-gray-400 col-span-full text-center py-10">
                        No slots available for this schedule.
                    </p>
                )}
            </div>

            {!isResumeMode && (
                <div className="mt-5 flex justify-end">
                    <Button
                        label={hasConfirmedSlot ? 'Change Slot' : 'Confirm Slot'}
                        onClick={handleConfirm}
                        isLoading={submitting}
                        disabled={!tempSelectedSlot || submitting}
                    />
                </div>
            )}
        </>
    );

    const shouldShowProceedButton =
        hasConfirmedSlot && (slotStatus === 'ongoing' || isResumeMode);

    return (
        <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl border border-gray-100 overflow-y-scroll max-h-[90vh]">
            <div className="px-6 pt-6 pb-5 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <FiCalendar className="text-white text-base" />
                    </div>

                    <div>
                        <h2 className="text-base font-bold text-gray-900 leading-tight">
                            Choose Your Exam Slot
                        </h2>

                        <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                            <FiClock className="text-gray-300" />
                            {clockNow ? (
                                <>Current time: {formatIstTime(clockNow)} IST</>
                            ) : (
                                <>Current time: {format(new Date(), 'hh:mm a')} device</>
                            )}
                        </p>

                        {serverTimeError && (
                            <p className="text-[10px] text-amber-500 mt-0.5">
                                {serverTimeError}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="px-6 py-5">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-14 gap-3">
                        <Spinner />
                        <p className="text-xs text-gray-400">Fetching available slots…</p>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {hasConfirmedSlot && renderConfirmedSlotView()}
                        {renderSlotSelectionView()}

                        {shouldShowProceedButton && (
                            <div className="pt-3">
                                <button
                                    type="button"
                                    onClick={handleGoToExam}
                                    disabled={isResumeExpired}
                                    className={`w-full flex items-center justify-center gap-2 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors shadow-sm ${isResumeExpired
                                            ? 'bg-gray-300 cursor-not-allowed'
                                            : 'bg-green-600 hover:bg-green-700 active:bg-green-800'
                                        }`}
                                >
                                    <FiZap className="text-base" />
                                    {isResumeExpired ? 'Resume Time Expired' : 'Proceed to Exam'}
                                    <FiArrowRight className="text-base" />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}