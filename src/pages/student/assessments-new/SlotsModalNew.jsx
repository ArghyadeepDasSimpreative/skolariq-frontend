// import { useEffect, useState, useMemo, useCallback } from 'react';
// import { format } from 'date-fns';
// import { FaCheckCircle, FaLock } from 'react-icons/fa';
// import { FiCalendar, FiClock, FiZap, FiArrowRight } from 'react-icons/fi';
// import {
//   getSlotsPerSchedule,
//   chooseExamSlot,
//   getChosenSlot,
//   getCurrentServerTime,
// } from '../../../api/exam/examApi';
// import Button from '../../../components/Button';
// import { toast } from 'react-toastify';
// import Spinner from '../../../components/Spinner';
// import { useNavigate } from 'react-router-dom';

// export default function SlotsModalNew({ closeModal, test }) {


//   const [allSlots, setAllSlots] = useState([]);
//   const [selectedSlotId, setSelectedSlotId] = useState(null);
//   const [tempSelectedSlot, setTempSelectedSlot] = useState(null);
//   const [chosenSlot, setChosenSlot] = useState(null);
//   const [submitting, setSubmitting] = useState(false);
//   const [loadingSlots, setLoadingSlots] = useState(true);
//   const [loadingChosenSlot, setLoadingChosenSlot] = useState(true);
//   const [slotStatus, setSlotStatus] = useState('upcoming');
//   const [debugMode, setDebugMode] = useState(false);

//   // server time handling
//   const [serverOffsetMs, setServerOffsetMs] = useState(null);
//   const [serverTimeError, setServerTimeError] = useState(null);

//   // real-time clock based on server time
//   const [clockNow, setClockNow] = useState(null);

//   const navigate = useNavigate();

//   const utcToLocal = useCallback((iso) => {
//     if (!iso) return null;
//     const [datePart, timePart] = iso.split('T');
//     const [year, month, day] = datePart.split('-').map(Number);
//     const [hh = 0, mm = 0, ssWithZ = '0'] = (timePart || '')
//       .replace('Z', '')
//       .split(':');
//     return new Date(
//       year,
//       month - 1,
//       day,
//       Number(hh),
//       Number(mm),
//       Number(ssWithZ || 0)
//     );
//   }, []);

//   const formatTimeRange = (start, end) => {
//     const startDate = utcToLocal(start);
//     const endDate = utcToLocal(end);
//     if (!startDate || !endDate) return '—';
//     const sameDay = startDate.toDateString() === endDate.toDateString();
//     if (sameDay) {
//       return `${format(startDate, 'dd MMM yyyy, hh:mm a')} – ${format(
//         endDate,
//         'hh:mm a'
//       )}`;
//     }
//     return `${format(startDate, 'dd MMM yyyy, hh:mm a')} – ${format(
//       endDate,
//       'dd MMM yyyy, hh:mm a'
//     )}`;
//   };

//   const fetchChosenSlot = async () => {
//     if (!test.schedule_id) return;
//     try {
//       setLoadingChosenSlot(true);
//       const res = await getChosenSlot(test.schedule_id);
//       console.log('getChosenSlot response:', res);
//       if (res?.hasSlot && res?.slot) {
//         console.log('Chosen slot found:', res.slot);
//         setChosenSlot(res.slot);
//         setSelectedSlotId(res.slot.id);
//       } else {
//         console.log('No chosen slot found');
//         setChosenSlot(null);
//         setSelectedSlotId(null);
//       }
//     } catch (err) {
//       console.error('Error fetching chosen slot:', err);
//       toast.error('Failed to load chosen slot.');
//     } finally {
//       setLoadingChosenSlot(false);
//     }
//   };

//   const fetchSlots = async () => {
//     try {
//       setLoadingSlots(true);
//       const res = await getSlotsPerSchedule(test.schedule_id);
//       const slots = Array.isArray(res) ? res : res?.data || [];
//       setAllSlots(slots);
//     } catch (err) {
//       console.error('Error fetching slots:', err);
//       toast.error('Failed to load slots.');
//     } finally {
//       setLoadingSlots(false);
//     }
//   };

//   const refreshAllData = useCallback(async () => {
//     setTempSelectedSlot(null);
//     await Promise.all([fetchSlots(), fetchChosenSlot()]);
//   }, [test.schedule_id]);

//   // fetch server time once and compute offset
//   useEffect(() => {
//     const syncServerTime = async () => {
//       try {
//         setServerTimeError(null);
//         const res = await getCurrentServerTime(); // { now: "ISO_STRING" }
//         const serverNowMs = new Date(res?.now).getTime();
//         if (Number.isNaN(serverNowMs)) {
//           throw new Error('Invalid server time');
//         }
//         const clientNowMs = Date.now();
//         const offset = serverNowMs - clientNowMs;
//         console.log('Server time sync:', { serverNow: res.now, offsetMs: offset });
//         setServerOffsetMs(offset);
//         setClockNow(new Date(serverNowMs)); // initialize clock to server "now"
//       } catch (err) {
//         console.error('Failed to sync server time:', err);
//         setServerTimeError('Failed to sync server time. Using device time.');
//         const now = new Date();
//         setServerOffsetMs(0); // fallback
//         setClockNow(now);
//       }
//     };

//     syncServerTime();
//   }, []);

//   useEffect(() => {
//     if (test.schedule_id) refreshAllData();
//   }, [test.schedule_id, refreshAllData]);

//   // single interval: drives both slotStatus and clockNow
//   // useEffect(() => {
//   //   if (!chosenSlot && clockNow == null && serverOffsetMs === null) return;

//   //   const startLocalDate = chosenSlot
//   //     ? utcToLocal(chosenSlot.slot_start_time)
//   //     : null;
//   //   const endLocalDate = chosenSlot
//   //     ? utcToLocal(chosenSlot.slot_end_time)
//   //     : null;
//   //   const startLocal = startLocalDate ? startLocalDate.getTime() : null;
//   //   const endLocal = endLocalDate ? endLocalDate.getTime() : null;

//   //   const tick = () => {
//   //     // derive "server now" each tick
//   //     const baseNow = new Date(Date.now() + (serverOffsetMs || 0));

//   //     // update clock
//   //     setClockNow((prev) => {
//   //       // keep it monotonic based on baseNow
//   //       return baseNow;
//   //     });

//   //     // update slot status if we have a chosen slot
//   //     if (startLocal != null && endLocal != null) {
//   //       const serverNowMs = baseNow.getTime();
//   //       let newStatus =
//   //         serverNowMs >= endLocal
//   //           ? 'expired'
//   //           : serverNowMs >= startLocal
//   //           ? 'ongoing'
//   //           : 'upcoming';
//   //       if (debugMode) newStatus = 'ongoing';
//   //       setSlotStatus(newStatus);
//   //     } else {
//   //       setSlotStatus('upcoming');
//   //     }
//   //   };

//   //   // initial run
//   //   tick();
//   //   const id = setInterval(tick, 1000); // every second [web:137][web:139]
//   //   return () => clearInterval(id);
//   // }, [chosenSlot, debugMode, utcToLocal, serverOffsetMs, clockNow]);

//   useEffect(() => {
//     if (!chosenSlot && serverOffsetMs === null) return;

//     const startLocalDate = chosenSlot
//       ? utcToLocal(chosenSlot.slot_start_time)
//       : null;
//     const endLocalDate = chosenSlot
//       ? utcToLocal(chosenSlot.slot_end_time)
//       : null;
//     const startLocal = startLocalDate ? startLocalDate.getTime() : null;
//     const endLocal = endLocalDate ? endLocalDate.getTime() : null;

//     const tick = () => {
//       const baseNow = new Date(Date.now() + (serverOffsetMs || 0));

//       // update clock
//       setClockNow(baseNow);

//       // update slot status if we have a chosen slot
//       if (startLocal != null && endLocal != null) {
//         const serverNowMs = baseNow.getTime();
//         let newStatus =
//           serverNowMs >= endLocal
//             ? 'expired'
//             : serverNowMs >= startLocal
//               ? 'ongoing'
//               : 'upcoming';
//         if (debugMode) newStatus = 'ongoing';
//         setSlotStatus(newStatus);
//       } else {
//         setSlotStatus('upcoming');
//       }
//     };

//     tick();
//     const id = setInterval(tick, 1000);
//     return () => clearInterval(id);
//   }, [chosenSlot, debugMode, utcToLocal, serverOffsetMs]);

//   // format a Date explicitly as IST (Asia/Kolkata)
//   const formatIstTime = (date) => {
//     if (!date) return '';
//     return new Intl.DateTimeFormat('en-IN', {
//       timeZone: 'Asia/Kolkata',
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true,
//     }).format(date);
//   };

//   // ── UPDATED: chosen slot cannot be re-selected ──
//   const handleSelect = (slot) => {
//     const slotEndLocal = utcToLocal(slot.slot_end_time);
//     const isChosenSlot = chosenSlot?.id === slot.id;
//     if (!slotEndLocal) return;
//     if (slotEndLocal <= new Date() || isChosenSlot) return;
//     setTempSelectedSlot(slot);
//     setSelectedSlotId(slot.id);
//   };

//   const handleConfirm = async () => {
//     if (!selectedSlotId || !tempSelectedSlot) return;
//     try {
//       setSubmitting(true);
//       await chooseExamSlot({ slot_id: selectedSlotId });
//       toast.success('Slot chosen successfully!');
//       await refreshAllData();
//     } catch (err) {
//       console.error('Error choosing slot:', err);
//       toast.error(err?.message || 'Failed to choose slot.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleGoToExam = () => {
//     navigate(
//       `/student/assessment/participate/${test.test_id}/schedule/${test.schedule_id}/?start_time=${test.start_time}&end_time=${test.end_time}`
//     );
//     closeModal?.();
//   };

//   const isLoading = loadingSlots || loadingChosenSlot;
//   const hasConfirmedSlot = !!chosenSlot;

//   const statusConfig = useMemo(
//     () => ({
//       ongoing: {
//         label: 'Ongoing',
//         dot: 'bg-green-500',
//         badge: 'bg-green-50 text-green-700 border border-green-200',
//       },
//       expired: {
//         label: 'Expired',
//         dot: 'bg-red-400',
//         badge: 'bg-red-50 text-red-700 border border-red-200',
//       },
//       upcoming: {
//         label: 'Upcoming',
//         dot: 'bg-blue-500',
//         badge: 'bg-blue-50 text-blue-700 border border-blue-200',
//       },
//     }),
//     []
//   );

//   const renderStatusBadge = () => {
//     const cfg = statusConfig[slotStatus] || statusConfig.upcoming;
//     return (
//       <span
//         className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full ${cfg.badge}`}
//       >
//         <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
//         {cfg.label}
//       </span>
//     );
//   };

//   const renderConfirmedSlotView = () => {
//     if (!chosenSlot) return null;
//     const startLocal = utcToLocal(chosenSlot.slot_start_time);
//     const endLocal = utcToLocal(chosenSlot.slot_end_time);
//     if (!startLocal || !endLocal) return null;

//     const startStr = format(startLocal, 'dd MMM yyyy, hh:mm a');
//     const endStr = format(endLocal, 'hh:mm a');

//     return (
//       <div className="rounded-2xl border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-4 mb-5">
//         <div className="flex items-start justify-between gap-3 mb-3">
//           <div className="flex items-center gap-2">
//             <div className="w-8 h-8 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
//               <FaCheckCircle className="text-green-600 text-sm" />
//             </div>
//             <p className="text-xs font-semibold text-green-800 uppercase tracking-wider">
//               Confirmed Slot
//             </p>
//           </div>
//           {renderStatusBadge()}
//         </div>
//         <div className="pl-10 space-y-0.5">
//           <p className="text-sm font-semibold text-gray-900">{startStr}</p>
//           <p className="text-xs text-gray-500">Ends at {endStr}</p>
//           <p className="text-xs text-gray-400 pt-1.5">
//             You may change your slot from the list below.
//           </p>
//         </div>
//       </div>
//     );
//   };

//   const renderSlotSelectionView = () => (
//     <>
//       <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
//         Available Slots
//       </p>
//       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-scroll max-h-64 pr-1">
//         {allSlots.map((slot) => {
//           const endLocal = utcToLocal(slot.slot_end_time);
//           const expired = endLocal ? endLocal <= new Date() : false;
//           const isChosenSlot = chosenSlot?.id === slot.id;
//           const isTempSelected = tempSelectedSlot?.id === slot.id;
//           const isDisabled = expired || isChosenSlot || submitting;

//           let cardClass =
//             'flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm w-full text-left transition-all duration-150 ';

//           if (expired) {
//             cardClass +=
//               'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed opacity-60';
//           } else if (isChosenSlot) {
//             cardClass +=
//               'border-green-300 bg-green-50 text-green-800 cursor-not-allowed ring-2 ring-green-100';
//           } else if (isTempSelected) {
//             cardClass +=
//               'border-blue-500 bg-blue-50 text-blue-900 shadow-sm ring-2 ring-blue-100';
//           } else {
//             cardClass +=
//               'border-gray-200 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer';
//           }

//           return (
//             <button
//               key={slot.id}
//               disabled={isDisabled}
//               onClick={() => handleSelect(slot)}
//               className={cardClass}
//             >
//               <div
//                 className={`mt-0.5 flex-shrink-0 ${expired
//                     ? 'text-gray-300'
//                     : isChosenSlot
//                       ? 'text-green-500'
//                       : isTempSelected
//                         ? 'text-blue-500'
//                         : 'text-gray-400'
//                   }`}
//               >
//                 {isChosenSlot ? (
//                   <FaCheckCircle className="text-base" />
//                 ) : expired ? (
//                   <FaLock className="text-sm" />
//                 ) : (
//                   <FiClock className="text-base" />
//                 )}
//               </div>
//               <div className="flex flex-col items-start min-w-0">
//                 <span className="font-medium text-xs leading-snug">
//                   {formatTimeRange(slot.slot_start_time, slot.slot_end_time)}
//                 </span>
//                 {expired && (
//                   <span className="text-[10px] text-gray-400 mt-0.5">
//                     Slot expired
//                   </span>
//                 )}
//                 {isChosenSlot && !expired && (
//                   <span className="text-[10px] text-green-600 font-semibold mt-0.5">
//                     Currently selected • locked
//                   </span>
//                 )}
//                 {isTempSelected && (
//                   <span className="text-[10px] text-blue-600 font-semibold mt-0.5">
//                     Selected
//                   </span>
//                 )}
//               </div>
//             </button>
//           );
//         })}
//         {allSlots.length === 0 && (
//           <p className="text-xs text-gray-400 col-span-full text-center py-10">
//             No slots available for this schedule.
//           </p>
//         )}
//       </div>

//       {/* No cancel button — confirm only */}
//       <div className="mt-5 flex justify-end">
//         <Button
//           label={hasConfirmedSlot ? 'Change Slot' : 'Confirm Slot'}
//           onClick={handleConfirm}
//           isLoading={submitting}
//           disabled={!tempSelectedSlot || submitting}
//         />
//       </div>
//     </>
//   );

//   return (
//     <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl border border-gray-100 overflow-y-scroll max-h-[90vh]">
//       {/* ── Header ── */}
//       <div className="px-6 pt-6 pb-5 border-b border-gray-100">
//         <div className="flex items-center gap-3">
//           <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm">
//             <FiCalendar className="text-white text-base" />
//           </div>
//           <div>
//             <h2 className="text-base font-bold text-gray-900 leading-tight">
//               Choose Your Exam Slot
//             </h2>
//             <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
//               <FiClock className="text-gray-300" />
//               {clockNow ? (
//                 <>Current time: {formatIstTime(clockNow)} IST</>
//               ) : (
//                 <>Current time: {format(new Date(), 'hh:mm a')} (device)</>
//               )}
//             </p>
//             {serverTimeError && (
//               <p className="text-[10px] text-amber-500 mt-0.5">
//                 {serverTimeError}
//               </p>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* ── Body ── */}
//       <div className="px-6 py-5">
//         {isLoading ? (
//           <div className="flex flex-col items-center justify-center py-14 gap-3">
//             <Spinner />
//             <p className="text-xs text-gray-400">Fetching available slots…</p>
//           </div>
//         ) : (
//           <div className="space-y-1">
//             {hasConfirmedSlot && renderConfirmedSlotView()}
//             {renderSlotSelectionView()}
//             {slotStatus === 'ongoing' && (
//               <div className="pt-3">
//                 <button
//                   onClick={handleGoToExam}
//                   className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors shadow-sm"
//                 >
//                   <FiZap className="text-base" />
//                   Proceed to Exam
//                   <FiArrowRight className="text-base" />
//                 </button>
//               </div>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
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

export default function SlotsModalNew({ closeModal, test }) {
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

  const navigate = useNavigate();

  /**
   * IMPORTANT:
   * Slot times are treated as literal DB times.
   * Example:
   * "2026-05-20T11:32:00.000Z" means 11:32, not converted timezone-wise.
   */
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

  /**
   * Server current time is real UTC.
   * For comparison with literal slot time, convert server "now" into IST date/time parts.
   */
  const getServerNowAsIstLiteralDate = useCallback(
    (dateObj) => {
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

      const year = getPart('year');
      const month = getPart('month');
      const day = getPart('day');
      const hour = getPart('hour');
      const minute = getPart('minute');
      const second = getPart('second');

      const parsedDate = new Date(year, month - 1, day, hour, minute, second);

      return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    },
    []
  );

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

  const fetchChosenSlot = async () => {
    if (!test.schedule_id) return;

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
  };

  const fetchSlots = async () => {
    try {
      setLoadingSlots(true);
      const res = await getSlotsPerSchedule(test.schedule_id);
      const slots = Array.isArray(res) ? res : res?.data || [];
      setAllSlots(slots);
    } catch (err) {
      console.error('Error fetching slots:', err);
      toast.error('Failed to load slots.');
    } finally {
      setLoadingSlots(false);
    }
  };

  const refreshAllData = useCallback(async () => {
    setTempSelectedSlot(null);
    await Promise.all([fetchSlots(), fetchChosenSlot()]);
  }, [test.schedule_id]);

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
    if (test.schedule_id) refreshAllData();
  }, [test.schedule_id, refreshAllData]);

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
    const isChosenSlot = chosenSlot?.id === slot.id;

    if (isChosenSlot) return;
    if (isSlotExpired(slot)) return;

    setTempSelectedSlot(slot);
    setSelectedSlotId(slot.id);
  };

  const handleConfirm = async () => {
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
    navigate(
      `/student/assessment/participate/${test.test_id}/schedule/${test.schedule_id}/?start_time=${test.start_time}&end_time=${test.end_time}`
    );
    closeModal?.();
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
            You may change your slot from the list below.
          </p>
        </div>
      </div>
    );
  };

  const renderSlotSelectionView = () => (
    <>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
        Available Slots
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-scroll max-h-64 pr-1">
        {allSlots.map((slot) => {
          const expired = isSlotExpired(slot);
          const isChosenSlot = chosenSlot?.id === slot.id;
          const isTempSelected = tempSelectedSlot?.id === slot.id;
          const isDisabled = expired || isChosenSlot || submitting;

          let cardClass =
            'flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm w-full text-left transition-all duration-150 ';

          if (expired) {
            cardClass +=
              'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed opacity-60';
          } else if (isChosenSlot) {
            cardClass +=
              'border-green-300 bg-green-50 text-green-800 cursor-not-allowed ring-2 ring-green-100';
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
              disabled={isDisabled}
              onClick={() => handleSelect(slot)}
              className={cardClass}
            >
              <div
                className={`mt-0.5 flex-shrink-0 ${
                  expired
                    ? 'text-gray-300'
                    : isChosenSlot
                    ? 'text-green-500'
                    : isTempSelected
                    ? 'text-blue-500'
                    : 'text-gray-400'
                }`}
              >
                {isChosenSlot ? (
                  <FaCheckCircle className="text-base" />
                ) : expired ? (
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

                {isChosenSlot && !expired && (
                  <span className="text-[10px] text-green-600 font-semibold mt-0.5">
                    Currently selected • locked
                  </span>
                )}

                {isTempSelected && (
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

      <div className="mt-5 flex justify-end">
        <Button
          label={hasConfirmedSlot ? 'Change Slot' : 'Confirm Slot'}
          onClick={handleConfirm}
          isLoading={submitting}
          disabled={!tempSelectedSlot || submitting}
        />
      </div>
    </>
  );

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
                <>Current time: {format(new Date(), 'hh:mm a')} (device)</>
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

            {slotStatus === 'ongoing' && (
              <div className="pt-3">
                <button
                  onClick={handleGoToExam}
                  className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors shadow-sm"
                >
                  <FiZap className="text-base" />
                  Proceed to Exam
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