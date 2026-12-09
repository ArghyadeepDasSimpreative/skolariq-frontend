// import { useState, useEffect, useCallback } from 'react';
// import Spinner from "./Spinner";
// import { getSlotsPerSchedule, addSlotsPerSchedule, updateChosenSlot, deleteChosenSlot } from "../api/exam/examApi";
// import { AiOutlineClose, AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from 'react-icons/ai';
// import { toast } from 'react-toastify';
// import Swal from 'sweetalert2';
// import { ClipLoader } from 'react-spinners';

// const parseAsLocal = (isoString) => {
//   const clean = isoString.replace('Z', '');
//   const [date, time] = clean.split('T');
//   const [y, m, d] = date.split('-').map(Number);
//   const [hh, mm] = time.split(':').map(Number);
//   return new Date(y, m - 1, d, hh, mm);
// };

// const toDateTimeLocalValue = (date) =>
//   `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

// export default function SlotPopup({ scheduleId, onClose }) {
//   const [slots, setSlots] = useState([]);
//   const [selectedSlots, setSelectedSlots] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [creatingSlots, setCreatingSlots] = useState(false);
//   const [error, setError] = useState('');
//   const [newSlotTimes, setNewSlotTimes] = useState([]);
//   const [editingSlotId, setEditingSlotId] = useState(null);
//   const [editTime, setEditTime] = useState('');
//   const [deletingSlotId, setDeletingSlotId] = useState(null);
//   const [updatingSlotId, setUpdatingSlotId] = useState(null);
//   const [validationErrors, setValidationErrors] = useState({});

//   const examDuration = slots.length > 0 
//     ? Math.round((parseAsLocal(slots[0].slot_end_time) - parseAsLocal(slots[0].slot_start_time)) / (1000 * 60))
//     : 10;

//   const fetchSlots = async () => {
//     try {
//       setLoading(true);
//       setError('');
//       const response = await getSlotsPerSchedule(scheduleId);
//       setSlots(response.data || []);
//     } catch {
//       setError('Failed to fetch slots');
//       setSlots([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (scheduleId) fetchSlots();
//   }, [scheduleId]);

//   const formatTime = (timeStringOrDate) => {
//     let date;
//     if (typeof timeStringOrDate === 'string') {
//       date = parseAsLocal(timeStringOrDate);
//     } else {
//       date = timeStringOrDate;
//     }
//     return date.toLocaleTimeString('en-IN', {
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true
//     });
//   };

//   const parseDateTimeLocal = (datetimeLocal) => {
//     const [date, time] = datetimeLocal.split('T');
//     const [y, m, d] = date.split('-').map(Number);
//     const [hh, mm] = time.split(':').map(Number);
//     return new Date(y, m - 1, d, hh, mm);
//   };

//   const calculateEndTime = (startTimeString) => {
//     if (!startTimeString) return null;
//     const start = startTimeString.includes('Z') 
//       ? parseAsLocal(startTimeString)
//       : parseDateTimeLocal(startTimeString);
//     const end = new Date(start.getTime() + examDuration * 60 * 1000);
//     return end;
//   };

//   const clearValidationErrors = useCallback(() => {
//     setValidationErrors({});
//   }, []);

//   const validateNewSlots = useCallback(() => {
//     const errors = {};
    
//     const existingSlotsWithBuffer = slots.map(slot => ({
//       start: parseAsLocal(slot.slot_start_time),
//       end: new Date(parseAsLocal(slot.slot_end_time).getTime() + 15 * 60 * 1000),
//       original: slot
//     }));
    
//     const allNewTimes = [
//       ...newSlotTimes.filter(Boolean).map(time => parseDateTimeLocal(time)),
//       ...selectedSlots.map(slot => parseAsLocal(slot.slot_start_time))
//     ];

//     allNewTimes.forEach((newStart, index) => {
//       if (!newStart) return;
      
//       const newEnd = new Date(newStart.getTime() + examDuration * 60 * 1000);
      
//       for (const existing of existingSlotsWithBuffer) {
//         if (newStart < existing.end && newEnd > existing.start) {
//           errors[index] = `Conflicts with Slot ${existing.original.id} (${formatTime(existing.original.slot_start_time)} - ${formatTime(existing.original.slot_end_time)})`;
//           return;
//         }
//       }
      
//       allNewTimes.forEach((otherStart, otherIndex) => {
//         if (index === otherIndex || !otherStart) return;
//         const otherEnd = new Date(otherStart.getTime() + examDuration * 60 * 1000);
//         const gapStartToOtherEnd = Math.abs(newStart.getTime() - otherEnd.getTime()) / (1000 * 60);
//         const gapOtherStartToEnd = Math.abs(otherStart.getTime() - newEnd.getTime()) / (1000 * 60);
        
//         if (Math.min(gapStartToOtherEnd, gapOtherStartToEnd) < 15) {
//           errors[index] = `New slots need 15min gap between them`;
//         }
//       });
//     });

//     setValidationErrors(errors);
//     return Object.keys(errors).length === 0;
//   }, [slots, newSlotTimes, selectedSlots, examDuration, formatTime]);

//   const toggleSlotSelection = (slot) => {
//     const isSelected = selectedSlots.some(s => s.id === slot.id);
//     setSelectedSlots(
//       isSelected
//         ? selectedSlots.filter(s => s.id !== slot.id)
//         : [...selectedSlots, slot]
//     );
//     // ✅ Clear errors when selection changes
//     clearValidationErrors();
//   };

//   const handleCreateSlots = async () => {
//     if (!validateNewSlots()) {
//       setError('Please fix slot timing conflicts');
//       return;
//     }

//     const validNewTimes = newSlotTimes.filter(Boolean);
//     if (selectedSlots.length === 0 && validNewTimes.length === 0) {
//       setError('Select existing slots or add at least one new slot time');
//       return;
//     }

//     try {
//       setCreatingSlots(true);
//       setError('');

//       const allSlotTimes = [
//         ...selectedSlots.map(slot => slot.slot_start_time),
//         ...validNewTimes.map(time => `${time}:00Z`)
//       ];

//       await addSlotsPerSchedule({
//         schedule_id: Number(scheduleId),
//         slot_start_times: allSlotTimes
//       });

//       toast.success('Slots created successfully');
//       await fetchSlots();
//       setSelectedSlots([]);
//       setNewSlotTimes([]);
//       setValidationErrors({});
//     } catch (err) {
//       setError(err.response?.data?.message || 'Failed to create slots');
//     } finally {
//       setCreatingSlots(false);
//     }
//   };

//   const addNewSlotTimeInput = () => {
//     setNewSlotTimes([...newSlotTimes, '']);
//     // ✅ Clear errors when adding new slot
//     setTimeout(clearValidationErrors, 0);
//   };

//   const updateNewSlotTime = (index, value) => {
//     const updated = [...newSlotTimes];
//     updated[index] = value;
//     setNewSlotTimes(updated);
//     // ✅ Clear errors immediately when time changes
//     clearValidationErrors();
//   };

//   const removeNewSlotTime = (index) => {
//     const updated = newSlotTimes.filter((_, i) => i !== index);
//     setNewSlotTimes(updated);
//     // ✅ Clear errors when removing slot
//     clearValidationErrors();
//   };

//   const startEdit = (slot) => {
//     setEditingSlotId(slot.id);
//     const localDate = parseAsLocal(slot.slot_start_time);
//     setEditTime(toDateTimeLocalValue(localDate));
//   };

//   const submitEdit = async () => {
//     try {
//       if (!editTime) return;
//       setUpdatingSlotId(editingSlotId);
      
//       const payload = {
//         slot_id: editingSlotId,
//         slot_start_time: `${editTime}:00`
//       };

//       await updateChosenSlot(payload);

//       toast.success('Slot updated successfully');
//       setEditingSlotId(null);
//       setEditTime('');
//       setUpdatingSlotId(null);
//       await fetchSlots();
//     } catch (err) {
//       console.log(err);
//       toast.error(err?.message || 'Failed to update slot');
//       setUpdatingSlotId(null);
//     }
//   };

//   const handleDeleteSlot = async (slotId) => {
//     try {
//       if(slots.length < 2){
//         toast.error('At least one slot must remain. Cannot delete the last slot.');
//         return;
//       }
//       const result = await Swal.fire({
//         title: 'Delete Slot?',
//         text: 'All students assigned to this slot will be removed.',
//         icon: 'warning',
//         showCancelButton: true,
//         confirmButtonColor: '#d33',
//         cancelButtonColor: '#3085d6',
//         confirmButtonText: 'Yes, delete',
//         cancelButtonText: 'Cancel',
//       });

//       if (!result.isConfirmed) return;

//       setDeletingSlotId(slotId);
      
//       await deleteChosenSlot(slotId);

//       toast.success('Slot deleted successfully');
//       setDeletingSlotId(null);
//       await fetchSlots();
//       // ✅ Clear validation errors after slots refresh
//       clearValidationErrors();
//     } catch (err) {
//       console.error(err);
//       toast.error(err?.response?.data?.message || 'Failed to delete slot');
//       setDeletingSlotId(null);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="bg-white w-full max-w-6xl min-h-[50vh] max-h-[90vh] p-8 rounded-lg shadow-xl flex items-center justify-center">
//         <Spinner />
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white w-full max-w-6xl max-h-[90vh] rounded-lg shadow-2xl overflow-hidden flex flex-col text-sm">
//       {/* Header */}
//       <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white relative shrink-0">
//         <h2 className="font-semibold text-lg">Slots - Schedule {scheduleId}</h2>
//         <div className="text-xs opacity-90 mt-1">Exam Duration: {examDuration} mins</div>
//         <button 
//           onClick={onClose} 
//           className="absolute top-3 right-3 p-1.5 hover:bg-white hover:bg-opacity-20 rounded-full"
//         >
//           <AiOutlineClose size={18} />
//         </button>
//       </div>

//       {/* Error */}
//       {error && (
//         <div className="p-3 bg-red-50 text-red-700 text-xs shrink-0 border-b border-red-200">{error}</div>
//       )}

//       <div className="flex flex-1 overflow-hidden">
//         {/* Slots Grid Section */}
//         <div className="w-2/3 p-4 border-r border-gray-200 overflow-hidden flex flex-col">
//           <h3 className="font-semibold text-sm mb-4 shrink-0">Existing Slots</h3>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-1 overflow-y-auto pb-4">
//             {slots.map(slot => (
//               <div
//                 key={slot.id}
//                 onClick={() => toggleSlotSelection(slot)}
//                 className={`p-4 border-2 rounded-xl cursor-pointer hover:shadow-lg transition-all h-32 flex flex-col justify-between group ${
//                   selectedSlots.some(s => s.id === slot.id)
//                     ? 'border-green-400 bg-green-50 shadow-md ring-2 ring-green-200'
//                     : 'border-gray-200 hover:border-gray-300'
//                 }`}
//               >
//                 {editingSlotId === slot.id ? (
//                   <div className="space-y-2 w-full">
//                     <input
//                       type="datetime-local"
//                       value={editTime}
//                       onChange={(e) => setEditTime(e.target.value)}
//                       className="w-full p-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-10"
//                     />
//                     <div className="flex space-x-2">
//                       <button
//                         onClick={submitEdit}
//                         disabled={updatingSlotId !== null}
//                         className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-lg font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                       >
//                         {updatingSlotId === editingSlotId ? (
//                           <ClipLoader size={12} color="white" />
//                         ) : (
//                           'Submit'
//                         )}
//                       </button>
//                       <button
//                         onClick={() => setEditingSlotId(null)}
//                         disabled={updatingSlotId !== null}
//                         className="px-3 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 text-xs rounded-lg font-medium cursor-pointer disabled:opacity-50 transition-colors"
//                       >
//                         Cancel
//                       </button>
//                     </div>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="space-y-2 flex-1">
//                       <div className="font-semibold text-sm text-gray-900">Slot {slot.id}</div>
//                       <div className="text-xs text-gray-600 leading-tight bg-gray-50 p-2 rounded-lg">
//                         <div><strong>Start:</strong> {formatTime(slot.slot_start_time)}</div>
//                         <div><strong>End:</strong> {formatTime(slot.slot_end_time)}</div>
//                       </div>
//                     </div>
//                     <div className="flex space-x-2 pt-2 border-t border-gray-100">
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           startEdit(slot);
//                         }}
//                         disabled={deletingSlotId !== null || updatingSlotId !== null}
//                         className="flex-1 p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-xs font-medium flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed group-hover:bg-blue-200 transition-all h-10"
//                         title="Edit Slot"
//                       >
//                         {updatingSlotId === slot.id ? (
//                           <ClipLoader size={12} color="#3B82F6" />
//                         ) : (
//                           <>
//                             <AiOutlineEdit size={14} />
//                             <span>Edit</span>
//                           </>
//                         )}
//                       </button>
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           handleDeleteSlot(slot.id);
//                         }}
//                         disabled={deletingSlotId !== null || updatingSlotId !== null}
//                         className="flex-1 p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-xs font-medium flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed group-hover:bg-red-200 transition-all h-10"
//                         title="Delete Slot"
//                       >
//                         {deletingSlotId === slot.id ? (
//                           <ClipLoader size={12} color="#EF4444" />
//                         ) : (
//                           <>
//                             <AiOutlineDelete size={14} />
//                             <span>Delete</span>
//                           </>
//                         )}
//                       </button>
//                     </div>
//                   </>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* New Slots Section */}
//         <div className="w-1/3 p-6 flex flex-col bg-gray-50">
//           <h3 className="font-semibold text-sm mb-4 text-gray-800 shrink-0">New Slot Times</h3>
          
//           <div className="space-y-3 flex-1 overflow-y-auto">
//             {newSlotTimes.map((time, idx) => {
//               const startTime = time ? parseDateTimeLocal(time) : null;
//               const endTime = startTime ? calculateEndTime(time) : null;
              
//               return (
//                 <div key={idx} className={`p-3 border rounded-xl bg-white shadow-sm ${validationErrors[idx] ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}>
//                   <div className="flex items-center space-x-2 mb-2">
//                     <div className="flex-1">
//                       <input
//                         type="datetime-local"
//                         value={time}
//                         onChange={(e) => updateNewSlotTime(idx, e.target.value)}
//                         className={`w-full p-2 border rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-10 transition-all ${
//                           validationErrors[idx] 
//                             ? 'border-red-300 bg-red-50 focus:ring-red-500 focus:border-red-500' 
//                             : 'border-gray-200'
//                         }`}
//                       />
//                     </div>
//                     <button 
//                       onClick={() => removeNewSlotTime(idx)} 
//                       className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
//                     >
//                       <AiOutlineDelete size={16} />
//                     </button>
//                   </div>
//                   {time && (
//                     <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded border">
//                       <div><strong>Preview:</strong></div>
//                       <div>Start: {formatTime(startTime)}</div>
//                       {endTime && <div>End: {formatTime(endTime)}</div>}
//                     </div>
//                   )}
//                   {validationErrors[idx] && (
//                     <div className="text-xs text-red-600 mt-1">{validationErrors[idx]}</div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>

//           <button
//             onClick={addNewSlotTimeInput}
//             disabled={creatingSlots}
//             className="mt-6 w-full flex items-center justify-center text-sm bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-xl font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
//           >
//             <AiOutlinePlus size={16} className="mr-2" />
//             Add New Slot
//           </button>
//         </div>
//       </div>

//       {/* Footer */}
//       <div className="p-5 bg-gray-50 border-t flex justify-between items-center shrink-0">
//         <div className="text-sm text-gray-600">
//           {selectedSlots.length > 0 && `${selectedSlots.length} slot(s) selected`}
//         </div>
//         <div className="flex space-x-3">
//           <button
//             onClick={handleCreateSlots}
//             disabled={creatingSlots}
//             className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 text-sm rounded-xl font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-all"
//           >
//             {creatingSlots ? (
//               <>
//                 <ClipLoader size={18} color="white" />
//                 <span>Creating...</span>
//               </>
//             ) : (
//               'Create Slots'
//             )}
//           </button>
//           <button
//             onClick={onClose}
//             disabled={creatingSlots || deletingSlotId !== null || updatingSlotId !== null}
//             className="bg-gray-300 hover:bg-gray-400 px-8 py-3 text-sm rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Done
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect, useCallback, useMemo } from 'react';
import Spinner from "./Spinner";
import {
  getSlotsPerSchedule,
  addSlotsPerSchedule,
  updateChosenSlot,
  deleteChosenSlot,
  replicateTestSlot,
} from "../api/exam/examApi";
import {
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
} from 'react-icons/ai';
import {
  FaCopy,
  FaCheckCircle,
  FaRegClock,
} from 'react-icons/fa';
import {
  FiChevronDown,
  FiCalendar,
  FiClock,
  FiInfo,
  FiAlertCircle,
  FiLayers,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { ClipLoader } from 'react-spinners';
import { DayPicker } from 'react-day-picker';
import { format, isSameDay } from 'date-fns';
import 'react-day-picker/dist/style.css';

const parseAsLocal = (isoString) => {
  const clean = isoString.replace('Z', '');
  const [date, time] = clean.split('T');
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm);
};

const toDateTimeLocalValue = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}T${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes()
  ).padStart(2, '0')}`;

const isoToMidnightLocal = (iso) => {
  if (!iso) return null;
  const [datePart] = iso.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  return new Date(y, m - 1, d);
};

function SectionHeading({ icon: Icon, label, count }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
        <Icon className="text-indigo-600 text-sm" />
      </div>
      <h3 className="text-sm font-bold text-slate-700 tracking-tight">{label}</h3>
      {count != null && (
        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
          {count}
        </span>
      )}
    </div>
  );
}

function SlotTimeChip({ label, accent = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
        accent
          ? 'bg-indigo-600 text-white'
          : 'bg-slate-100 text-slate-600 border border-slate-200'
      }`}
    >
      <FiClock className="text-[9px]" />
      {label}
    </span>
  );
}

export default function SlotPopup({
  scheduleId,
  scheduleStartDate,
  scheduleEndDate,
  onClose,
  onReplicateSlots,
}) {
  const [slots, setSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingSlots, setCreatingSlots] = useState(false);
  const [error, setError] = useState('');
  const [newSlotTimes, setNewSlotTimes] = useState([]);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [editTime, setEditTime] = useState('');
  const [deletingSlotId, setDeletingSlotId] = useState(null);
  const [updatingSlotId, setUpdatingSlotId] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  const [replicationOpen, setReplicationOpen] = useState(false);
  const [replicateFromDate, setReplicateFromDate] = useState(null);
  const [replicateToDates, setReplicateToDates] = useState([]);
  const [replicating, setReplicating] = useState(false);

  const examDuration = useMemo(
    () =>
      slots.length > 0
        ? Math.round(
            (parseAsLocal(slots[0].slot_end_time) -
              parseAsLocal(slots[0].slot_start_time)) /
              (1000 * 60)
          )
        : 10,
    [slots]
  );

  const fetchSlots = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getSlotsPerSchedule(scheduleId);
      setSlots(response.data || []);
    } catch {
      setError('Failed to fetch slots');
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (scheduleId) fetchSlots();
  }, [scheduleId]);

  const formatTime = (v) => {
    const date = typeof v === 'string' ? parseAsLocal(v) : v;
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDateTime = (v) => {
    const date = typeof v === 'string' ? parseAsLocal(v) : v;
    const datePart = date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timePart = date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart}, ${timePart}`;
  };

  const parseDateTimeLocal = (s) => {
    const [date, time] = s.split('T');
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    return new Date(y, m - 1, d, hh, mm);
  };

  const calculateEndTime = (s) => {
    if (!s) return null;
    const start = s.includes('Z') ? parseAsLocal(s) : parseDateTimeLocal(s);
    return new Date(start.getTime() + examDuration * 60 * 1000);
  };

  const clearValidationErrors = useCallback(() => setValidationErrors({}), []);

  const validateNewSlots = useCallback(() => {
    const errors = {};
    const existingWithBuffer = slots.map((slot) => ({
      start: parseAsLocal(slot.slot_start_time),
      end: new Date(parseAsLocal(slot.slot_end_time).getTime() + 15 * 60 * 1000),
      original: slot,
    }));
    const allNewTimes = [
      ...newSlotTimes.filter(Boolean).map((t) => parseDateTimeLocal(t)),
      ...selectedSlots.map((s) => parseAsLocal(s.slot_start_time)),
    ];
    allNewTimes.forEach((newStart, i) => {
      if (!newStart) return;
      const newEnd = new Date(newStart.getTime() + examDuration * 60 * 1000);
      for (const ex of existingWithBuffer) {
        if (newStart < ex.end && newEnd > ex.start) {
          errors[i] = `Conflicts with Slot ${ex.original.id} (${formatTime(
            ex.original.slot_start_time
          )} – ${formatTime(ex.original.slot_end_time)})`;
          return;
        }
      }
      allNewTimes.forEach((other, j) => {
        if (i === j || !other) return;
        const otherEnd = new Date(other.getTime() + examDuration * 60 * 1000);
        const g1 = Math.abs(newStart.getTime() - otherEnd.getTime()) / 60000;
        const g2 = Math.abs(other.getTime() - newEnd.getTime()) / 60000;
        if (Math.min(g1, g2) < 15)
          errors[i] = 'New slots need a 15-min gap between them';
      });
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [slots, newSlotTimes, selectedSlots, examDuration]);

  const toggleSlotSelection = (slot) => {
    const sel = selectedSlots.some((s) => s.id === slot.id);
    setSelectedSlots(sel ? selectedSlots.filter((s) => s.id !== slot.id) : [...selectedSlots, slot]);
    clearValidationErrors();
  };

  const handleCreateSlots = async () => {
    if (!validateNewSlots()) {
      setError('Please fix slot timing conflicts');
      return;
    }
    const validTimes = newSlotTimes.filter(Boolean);
    if (selectedSlots.length === 0 && validTimes.length === 0) {
      setError('Select existing slots or add at least one new slot time');
      return;
    }
    try {
      setCreatingSlots(true);
      setError('');
      await addSlotsPerSchedule({
        schedule_id: Number(scheduleId),
        slot_start_times: [
          ...selectedSlots.map((s) => s.slot_start_time),
          ...validTimes.map((t) => `${t}:00Z`),
        ],
      });
      toast.success('Slots created successfully');
      await fetchSlots();
      setSelectedSlots([]);
      setNewSlotTimes([]);
      setValidationErrors({});
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create slots');
    } finally {
      setCreatingSlots(false);
    }
  };

  const addNewSlotTimeInput = () => {
    setNewSlotTimes([...newSlotTimes, '']);
    setTimeout(clearValidationErrors, 0);
  };
  const updateNewSlotTime = (i, v) => {
    const u = [...newSlotTimes];
    u[i] = v;
    setNewSlotTimes(u);
    clearValidationErrors();
  };
  const removeNewSlotTime = (i) => {
    setNewSlotTimes(newSlotTimes.filter((_, idx) => idx !== i));
    clearValidationErrors();
  };

  const startEdit = (slot) => {
    setEditingSlotId(slot.id);
    setEditTime(toDateTimeLocalValue(parseAsLocal(slot.slot_start_time)));
  };

  const submitEdit = async () => {
    if (!editTime) return;
    try {
      setUpdatingSlotId(editingSlotId);
      await updateChosenSlot({
        slot_id: editingSlotId,
        slot_start_time: `${editTime}:00`,
      });
      toast.success('Slot updated');
      setEditingSlotId(null);
      setEditTime('');
      setUpdatingSlotId(null);
      await fetchSlots();
    } catch (err) {
      toast.error(err?.message || 'Failed to update slot');
      setUpdatingSlotId(null);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (slots.length < 2) {
      toast.error('Cannot delete the last slot.');
      return;
    }
    const result = await Swal.fire({
      title: 'Delete this slot?',
      text: 'All students assigned to this slot will be unassigned.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
    });
    if (!result.isConfirmed) return;
    try {
      setDeletingSlotId(slotId);
      await deleteChosenSlot(slotId);
      toast.success('Slot deleted');
      setDeletingSlotId(null);
      await fetchSlots();
      clearValidationErrors();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete slot');
      setDeletingSlotId(null);
    }
  };

  const datesWithSlots = useMemo(() => {
    const seen = new Set();
    return slots.reduce((acc, slot) => {
      const d = isoToMidnightLocal(slot.slot_start_time);
      if (!d) return acc;
      const k = d.toDateString();
      if (!seen.has(k)) {
        seen.add(k);
        acc.push(d);
      }
      return acc;
    }, []);
  }, [slots]);

  const uniqueSlotDates = useMemo(
    () =>
      datesWithSlots
        .map((d) => {
          const count = slots.filter((s) =>
            isSameDay(isoToMidnightLocal(s.slot_start_time), d)
          ).length;
          return { date: d, count, iso: format(d, 'yyyy-MM-dd') };
        })
        .sort((a, b) => a.date - b.date),
    [datesWithSlots, slots]
  );

  const scheduleStart = scheduleStartDate ? isoToMidnightLocal(scheduleStartDate) : null;
  const scheduleEnd = scheduleEndDate ? isoToMidnightLocal(scheduleEndDate) : null;

  const targetDisabledDays = useMemo(() => {
    const rules = [];
    if (scheduleStart && scheduleEnd)
      rules.push({ before: scheduleStart, after: scheduleEnd });
    datesWithSlots.forEach((d) => rules.push(d));
    return rules;
  }, [scheduleStart, scheduleEnd, datesWithSlots]);

  const replicationPayload = useMemo(() => {
    if (!replicateFromDate || replicateToDates.length === 0) return null;
    return {
      schedule_id: scheduleId,
      replicate_from_date: replicateFromDate.iso,
      replicate_to_dates: replicateToDates.map((d) => format(d, 'yyyy-MM-dd')),
    };
  }, [replicateFromDate, replicateToDates, scheduleId]);

  const callReplicateApi = async (payload) => {
    try {
      setError('');
      const res = await replicateTestSlot(payload);
      return res;
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to replicate slots.';
      setError(message);
      throw err;
    }
  };

  const handleReplicate = async () => {
    if (!replicationPayload) return;
    try {
      setReplicating(true);
      if (typeof onReplicateSlots === 'function') {
        await onReplicateSlots(replicationPayload);
      } else {
        await callReplicateApi(replicationPayload);
      }
      toast.success(
        `Slots replicated to ${replicationPayload.replicate_to_dates.length} date(s)!`
      );
      setReplicateFromDate(null);
      setReplicateToDates([]);
      await fetchSlots();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to replicate slots.'
      );
    } finally {
      setReplicating(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white w-full max-w-6xl min-h-[50vh] max-h-[90vh] rounded-2xl shadow-2xl flex flex-col items-center justify-center gap-3 border border-slate-100">
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center">
          <FiCalendar className="text-indigo-500 text-lg" />
        </div>
        <Spinner />
        <p className="text-xs text-slate-400 font-medium">Loading slots…</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .rdp-slots {
          --rdp-accent-color: #4f46e5;
          --rdp-background-color: #eef2ff;
          margin: 0;
          padding: 10px 8px;
          font-size: 12px;
          width: 100%;
        }
        .rdp-slots .rdp-months { justify-content: center; }
        .rdp-slots .rdp-caption_label { color: #1e293b; font-weight: 700; font-size: 12px; }
        .rdp-slots .rdp-head_cell { color: #94a3b8; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
        .rdp-slots .rdp-day { color: #374151; border-radius: 8px; font-size: 11px; }
        .rdp-slots .rdp-day:hover:not([disabled]):not(.rdp-day_selected) { background: #eef2ff; color: #4f46e5; }
        .rdp-slots .rdp-day_selected:not(.rdp-day_disabled) { background: #4f46e5 !important; color: white !important; font-weight: 700; }
        .rdp-slots .rdp-day_disabled { opacity: 0.25; cursor: not-allowed; }
        .rdp-slots .rdp-nav_button { color: #64748b; border-radius: 8px; }
        .rdp-slots .rdp-nav_button:hover { background: #f1f5f9; }
        .rdp-slots .rdp-day_outside { opacity: 0.2; }
      `}</style>

      <div className="bg-white w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-sm border border-slate-100">
        <div
          className="relative px-6 py-5 flex-shrink-0 overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, #4338ca 0%, #6366f1 60%, #818cf8 100%)',
          }}
        >
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white opacity-5" />
          <div className="absolute right-16 -bottom-12 w-32 h-32 rounded-full bg-white opacity-5" />

          <div className="relative flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 border border-white/30 shadow-sm">
              <FiCalendar className="text-white text-lg" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight tracking-tight">
                Schedule #{scheduleId} — Slots
              </h2>
              <p className="text-xs text-indigo-100 mt-1 flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <FaRegClock className="text-indigo-200 text-[10px]" />
                  <span className="font-semibold text-white">
                    {examDuration} min
                  </span>{' '}
                  per slot
                </span>
                <span className="text-indigo-300">·</span>
                <span className="flex items-center gap-1">
                  <FiLayers className="text-indigo-200 text-[10px]" />
                  <span className="font-semibold text-white">
                    {slots.length}
                  </span>{' '}
                  slot{slots.length !== 1 ? 's' : ''} configured
                </span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="ml-auto w-8 h-8 flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors border border-white/20 flex-shrink-0"
            >
              <AiOutlineClose size={15} />
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 px-5 py-3 bg-red-50 border-b border-red-200 flex-shrink-0">
            <FiAlertCircle className="text-red-500 text-sm flex-shrink-0" />
            <p className="text-xs text-red-700 font-semibold">{error}</p>
            <button
              onClick={() => setError('')}
              className="ml-auto text-red-400 hover:text-red-600 transition-colors"
            >
              <AiOutlineClose size={13} />
            </button>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          <div className="w-2/3 p-5 border-r border-slate-100 overflow-hidden flex flex-col bg-slate-50/40">
            <SectionHeading
              icon={FiLayers}
              label="Existing Slots"
              count={slots.length}
            />

            {slots.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 select-none">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                  <FiCalendar className="text-slate-300 text-2xl" />
                </div>
                <p className="text-xs font-medium text-slate-400">
                  No slots configured yet
                </p>
                <p className="text-[10px] text-slate-300">
                  Add slots using the panel on the right
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 flex-1 overflow-y-auto pb-2 pr-1">
                {slots.map((slot) => {
                  const isSelected = selectedSlots.some((s) => s.id === slot.id);
                  return (
                    <div
                      key={slot.id}
                      onClick={() => toggleSlotSelection(slot)}
                      className={`min-h-[200px] relative rounded-xl border transition-all duration-150 cursor-pointer group flex flex-col justify-between bg-white overflow-hidden
                        ${
                          isSelected
                            ? 'border-indigo-300 shadow-md ring-2 ring-indigo-100'
                            : 'border-slate-200 hover:border-indigo-200 hover:shadow-sm'
                        }`}
                    >
                      <div
                        className={`h-1 w-full transition-colors ${
                          isSelected
                            ? 'bg-gradient-to-r from-indigo-500 to-violet-500'
                            : 'bg-slate-100 group-hover:bg-indigo-100'
                        }`}
                      />

                      {editingSlotId === slot.id ? (
                        <div className="p-3.5 space-y-2.5">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Edit Start Time
                          </p>
                          <input
                            type="datetime-local"
                            value={editTime}
                            onChange={(e) => setEditTime(e.target.value)}
                            className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition-all"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={submitEdit}
                              disabled={updatingSlotId !== null}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs rounded-lg font-bold disabled:opacity-50 transition-colors flex items-center justify-center"
                            >
                              {updatingSlotId === editingSlotId ? (
                                <ClipLoader size={11} color="white" />
                              ) : (
                                'Save'
                              )}
                            </button>
                            <button
                              onClick={() => setEditingSlotId(null)}
                              disabled={updatingSlotId !== null}
                              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-lg font-bold disabled:opacity-50 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="px-3.5 pt-3 pb-2.5 flex-1">
                            <div className="flex items-start justify-between mb-2.5">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                Slot #{slot.id}
                              </span>
                              {isSelected && (
                                <span className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded-full">
                                  <FaCheckCircle className="text-[8px]" /> Selected
                                </span>
                              )}
                            </div>

                            <div className="mb-2 flex items-center gap-2">
                              <span className="text-[9px] font-bold text-slate-300 uppercase w-7">
                                Date
                              </span>
                              <span className="text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                                {formatDateTime(slot.slot_start_time)}
                              </span>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold text-slate-300 uppercase w-7">
                                  From
                                </span>
                                <span className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md tabular-nums">
                                  {formatTime(slot.slot_start_time)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold text-slate-300 uppercase w-7">
                                  To
                                </span>
                                <span className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md tabular-nums">
                                  {formatTime(slot.slot_end_time)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex border-t border-slate-100">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(slot);
                              }}
                              disabled={
                                deletingSlotId !== null || updatingSlotId !== null
                              }
                              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-indigo-600 hover:bg-indigo-50 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors border-right border-r border-slate-100"
                            >
                              {updatingSlotId === slot.id ? (
                                <ClipLoader size={11} color="#4f46e5" />
                              ) : (
                                <>
                                  <AiOutlineEdit size={12} /> Edit
                                </>
                              )}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSlot(slot.id);
                              }}
                              disabled={
                                deletingSlotId !== null || updatingSlotId !== null
                              }
                              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-red-500 hover:bg-red-50 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                              {deletingSlotId === slot.id ? (
                                <ClipLoader size={11} color="#ef4444" />
                              ) : (
                                <>
                                  <AiOutlineDelete size={12} /> Delete
                                </>
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="w-1/3 flex flex-col overflow-y-auto bg-white">
            <div className="p-5 border-b border-slate-100">
              <SectionHeading icon={FiClock} label="New Slot Times" />

              <div className="space-y-2.5">
                {newSlotTimes.map((time, idx) => {
                  const startTime = time ? parseDateTimeLocal(time) : null;
                  const endTime = startTime ? calculateEndTime(time) : null;
                  const hasError = !!validationErrors[idx];
                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border transition-all overflow-hidden ${
                        hasError
                          ? 'border-red-200 bg-red-50/30'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 p-3">
                        <input
                          type="datetime-local"
                          value={time}
                          onChange={(e) => updateNewSlotTime(idx, e.target.value)}
                          className={`flex-1 px-2.5 py-2 border rounded-lg text-xs focus:ring-2 outline-none transition-all ${
                            hasError
                              ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
                              : 'border-slate-200 bg-white focus:ring-indigo-200 focus:border-indigo-400'
                          }`}
                        />
                        <button
                          onClick={() => removeNewSlotTime(idx)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors flex-shrink-0"
                        >
                          <AiOutlineDelete size={14} />
                        </button>
                      </div>
                      {time && startTime && (
                        <div className="px-3 pb-2.5 flex flex-wrap gap-1.5">
                          <SlotTimeChip
                            label={`Start: ${formatTime(startTime)}`}
                          />
                          {endTime && (
                            <SlotTimeChip
                              label={`End: ${formatTime(endTime)}`}
                            />
                          )}
                        </div>
                      )}
                      {hasError && (
                        <div className="px-3 pb-2.5 flex items-start gap-1.5">
                          <FiAlertCircle className="text-red-400 text-xs mt-0.5 flex-shrink-0" />
                          <p className="text-[10px] text-red-600 leading-snug">
                            {validationErrors[idx]}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {newSlotTimes.length === 0 && (
                  <div className="text-center py-5 px-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
                    <FiClock className="text-slate-300 text-xl mx-auto mb-1.5" />
                    <p className="text-[11px] text-slate-400">
                      No new slot times added yet.
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={addNewSlotTimeInput}
                disabled={creatingSlots}
                className="mt-3.5 w-full flex items-center justify-center gap-2 text-xs font-bold border-2 border-dashed border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 px-4 py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <AiOutlinePlus size={14} />
                Add New Slot
              </button>
            </div>

            <div className="flex flex-col">
              <button
                onClick={() => setReplicationOpen((v) => !v)}
                className={`flex items-center justify-between px-5 py-4 transition-all text-left border-b border-slate-100 ${
                  replicationOpen
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600'
                    : 'bg-white hover:bg-indigo-50/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors shadow-sm ${
                      replicationOpen
                        ? 'bg-white/20 border border-white/30'
                        : 'bg-indigo-50 border border-indigo-100'
                    }`}
                  >
                    <FaCopy
                      className={`text-xs ${
                        replicationOpen ? 'text-white' : 'text-indigo-600'
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`text-sm font-bold leading-tight ${
                        replicationOpen ? 'text-white' : 'text-slate-700'
                      }`}
                    >
                      Slot Replication
                    </p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        replicationOpen ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      Copy a day's slots to other dates
                    </p>
                  </div>
                </div>
                <FiChevronDown
                  className={`text-base transition-transform duration-200 flex-shrink-0 ${
                    replicationOpen ? 'rotate-180 text-white' : 'text-slate-400'
                  }`}
                />
              </button>

              {replicationOpen && (
                <div className="bg-white px-5 pb-5 pt-4 flex flex-col gap-4 border-b border-slate-100">
                  <div className="flex items-start gap-2.5 bg-indigo-50 border border-indigo-100 rounded-xl px-3.5 py-3">
                    <FiInfo className="text-indigo-500 text-sm mt-0.5 flex-shrink-0" />
                    <p className="text-[10px] text-indigo-700 leading-relaxed">
                      Choose a <strong>source date</strong> to copy its slots
                      from, then select one or more <strong>target dates</strong>{' '}
                      within the schedule range. Dates that already have slots are
                      disabled.
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">
                      <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] flex items-center justify-center font-bold flex-shrink-0">
                        1
                      </span>
                      Source Date
                    </label>

                    {uniqueSlotDates.length === 0 ? (
                      <p className="text-xs text-slate-400 italic px-1">
                        No dates with existing slots found.
                      </p>
                    ) : (
                      <div className="relative">
                        <select
                          value={replicateFromDate?.iso ?? ''}
                          onChange={(e) => {
                            const found = uniqueSlotDates.find(
                              (d) => d.iso === e.target.value
                            );
                            setReplicateFromDate(found || null);
                          }}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white text-slate-700 px-3.5 py-2.5 pr-9 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all cursor-pointer shadow-sm"
                        >
                          <option value="">— Select a source date —</option>
                          {uniqueSlotDates.map((d) => (
                            <option key={d.iso} value={d.iso}>
                              {format(d.date, 'dd MMM yyyy')} · {d.count} slot
                              {d.count !== 1 ? 's' : ''}
                            </option>
                          ))}
                        </select>
                        <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                      </div>
                    )}

                    {replicateFromDate && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {slots
                          .filter((s) =>
                            isSameDay(
                              isoToMidnightLocal(s.slot_start_time),
                              replicateFromDate.date
                            )
                          )
                          .map((s) => (
                            <SlotTimeChip
                              key={s.id}
                              label={`${formatTime(s.slot_start_time)} – ${formatTime(
                                s.slot_end_time
                              )}`}
                              accent
                            />
                          ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">
                      <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] flex items-center justify-center font-bold flex-shrink-0">
                        2
                      </span>
                      Target Dates
                      {replicateToDates.length > 0 && (
                        <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          {replicateToDates.length} selected
                        </span>
                      )}
                    </label>

                    <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <DayPicker
                        className="rdp-slots"
                        mode="multiple"
                        selected={replicateToDates}
                        onSelect={(days) => setReplicateToDates(days || [])}
                        disabled={targetDisabledDays}
                        fromDate={scheduleStart || undefined}
                        toDate={scheduleEnd || undefined}
                        showOutsideDays={false}
                      />
                    </div>

                    {replicateToDates.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {replicateToDates.map((d) => (
                          <span
                            key={d.toISOString()}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold"
                          >
                            <FiCalendar className="text-[9px]" />
                            {format(d, 'dd MMM yyyy')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {replicationPayload && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-3">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                        Payload Preview
                      </p>
                      <pre className="text-[10px] text-indigo-600 font-mono leading-relaxed whitespace-pre-wrap break-all">
                        {JSON.stringify(replicationPayload, null, 2)}
                      </pre>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      onClick={() => {
                        setReplicateFromDate(null);
                        setReplicateToDates([]);
                      }}
                      className="text-[11px] text-slate-400 hover:text-slate-600 transition-colors underline underline-offset-2"
                    >
                      Clear selection
                    </button>
                    <button
                      onClick={handleReplicate}
                      disabled={!replicationPayload || replicating}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                        replicationPayload && !replicating
                          ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {replicating ? (
                        <>
                          <ClipLoader size={11} color="white" /> Replicating…
                        </>
                      ) : (
                        <>
                          <FaCopy className="text-[10px]" /> Replicate Slots
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between flex-shrink-0">
          <div>
            {selectedSlots.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">
                <FaCheckCircle className="text-indigo-500 text-[10px]" />
                {selectedSlots.length} slot
                {selectedSlots.length !== 1 ? 's' : ''} selected
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Select slots to add or configure new ones
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCreateSlots}
              disabled={creatingSlots}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white px-6 py-2.5 text-xs rounded-xl font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {creatingSlots ? (
                <>
                  <ClipLoader size={12} color="white" /> Creating…
                </>
              ) : (
                <>
                  <AiOutlinePlus size={13} /> Create Slots
                </>
              )}
            </button>
            <button
              onClick={onClose}
              disabled={
                creatingSlots || deletingSlotId !== null || updatingSlotId !== null
              }
              className="px-6 py-2.5 text-xs rounded-xl font-bold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
}