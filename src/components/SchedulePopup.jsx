import { useState, useRef, useEffect } from 'react';
import MultiSelectDropdown from './MultiSelectDropdown';
import { toast } from 'react-toastify';
import { fetchStudentsByinstituteId, fetchStudentsForTest } from '../api/student/studentApi';
import { sheduleAssessment, deleteScheduleById, resetShedule, getStudentsForSchedule, addStudentsToSchedule, getNotScheduledStudentsBySchedule } from '../api/assessment/assessmentApi';
import { uploadBulkStudents } from '../api/bulkUpload/bulkUploadApi';
import BulkUpload from './BulkUpload';
import { UTCDateTimeFormat } from '../utils/UTCDateTimeFormat';
import ModalComponent from './Modal';
import { handleGenerateResultURL } from '../api/result/resultApi';
import ResultPopup from './ResultPopup';
import { BeatLoader } from 'react-spinners';
import CopyFieldDisplay from './CopyFieldDisplay';
import PaginatedUserTable from './PaginatedUserTable';
import { FaTrash, FaPlus, FaEye, FaUsers, FaUserPlus, FaCheckCircle, FaExclamationTriangle, FaClock, FaLock, FaCalendarTimes, FaSyncAlt, FaClipboardList, FaPlay, FaRedo, FaSatelliteDish, FaSkullCrossbones, FaShieldAlt } from 'react-icons/fa';
import SlotPopup from './SlotPopup';
import SlotStudentsPopup from './SlotStudentsPopup';
import NonScheduleStudentsPopup from './NonScheduleStudentsPopup';
import Swal from 'sweetalert2';
import StudentAnswersModal from './StudentAnswersModal';
import ProctoringEvidences from './ProctoringEvidences';
import { getStudentTempAnswers } from "../api/exam/examApi";

// ─── Frontend "ticking clock" interval — purely visual, no network calls ───
// Used to compute "Xs ago" style labels client-side without re-fetching data.
const TICK_INTERVAL_MS = 1000;

// ─── Status badge config ────────────────────────────────────────────────────
const STATUS_CONFIG = {
  not_started: {
    label: 'Not Started',
    className: 'bg-sky-100 text-sky-700 border border-sky-200',
    dot: 'bg-sky-500',
  },
  completed: {
    label: 'Completed',
    className: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    dot: 'bg-emerald-500',
  },
  // Distinct Ongoing / Terminated states. "suspended" kept as a fallback for
  // any response shape that hasn't been updated to send the split yet —
  // fully backward compatible.
  ongoing: {
    label: 'Ongoing',
    className: 'bg-blue-100 text-blue-700 border border-blue-200',
    dot: 'bg-blue-500 animate-pulse',
  },
  terminated: {
    label: 'Terminated',
    className: 'bg-red-100 text-red-700 border border-red-200',
    dot: 'bg-red-500',
  },
  suspended: {
    label: 'Ongoing / Terminated',
    className: 'bg-amber-100 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
  },
  not_scheduled: {
    label: 'Not Scheduled',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
    dot: 'bg-slate-400',
  },
};

const StatusBadge = ({ type }) => {
  const cfg = STATUS_CONFIG[type] || STATUS_CONFIG.not_scheduled;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

// ─── Last-activity / data-age helper ────────────────────────────────────────
// Formats a raw seconds count into a short human string.
function formatSecondsAgo(seconds) {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return null;
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s}s ago`;
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  if (mins < 60) return `${mins}m ${secs}s ago`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m ago`;
}

const LastActivityLabel = ({ seconds }) => {
  const formatted = formatSecondsAgo(seconds);
  if (!formatted) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600">
      <FaSatelliteDish className="w-2.5 h-2.5" />
      last active {formatted}
    </span>
  );
};

const getStudentStatusType = (s) => {
  if (!s.hasAnyScheduleForExam) return 'not_scheduled';
  const code = s.currentSchedule?.statusCode ?? null;
  if (code === 0) return 'not_started';
  if (code === 2) return 'completed';
  if (code === 1) {
    const label = s.currentSchedule?.statusLabel;
    if (label === 'Terminated') return 'terminated';
    if (label === 'Ongoing') return 'ongoing';
    return 'suspended'; // backend hasn't sent the Ongoing/Terminated split — fallback
  }
  return 'not_scheduled';
};

const CountCard = ({ icon: Icon, count, label, colorClass }) => (
  <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${colorClass}`}>
    <Icon className="w-4 h-4 flex-shrink-0" />
    <div>
      <p className="text-2xl font-bold leading-none">{count}</p>
      <p className="text-[11px] mt-0.5 font-medium opacity-80">{label}</p>
    </div>
  </div>
);

// "Ongoing" and "Terminated" are separate filter chips instead of one
// combined "Ongoing / Terminated" chip.
// NOTE: "Not Scheduled" chip removed — those students are handled exclusively
// via the dedicated "Non Schedule Students" modal now, not this panel.
const RIGHT_PANEL_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'terminated', label: 'Terminated' },
  { value: 'completed', label: 'Completed' },
];

const ExamNameStrip = ({ name, institute }) => {
  if (!name) return null;
  return (
    <div className="flex items-center gap-2.5 mb-5 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 shadow-sm">
      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white flex-shrink-0 shadow">
        <FaClipboardList className="w-4 h-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-indigo-400 uppercase tracking-widest leading-none mb-0.5">
          Exam
        </p>
        <p className="text-base font-bold text-indigo-900 leading-tight truncate">{name}</p>
        {institute && (
          <p className="text-[11px] text-indigo-500 mt-0.5 truncate">{institute}</p>
        )}
      </div>
    </div>
  );
};

const CloseButton = ({ onClick, label = 'Close' }) => (
  <button
    onClick={onClick}
    className="
      inline-flex items-center gap-2 px-4 py-2 rounded-lg
      bg-red-50 text-red-600 border border-red-200
      hover:bg-red-600 hover:text-white hover:border-red-600
      active:scale-95 transition-all duration-150
      text-sm font-semibold shadow-sm hover:shadow-md
      cursor-pointer select-none
    "
  >
    {label}
  </button>
);

// ─── Resume/Restart toggle pill ──────────────────────────────────────────────
// Rendered inside the Swal HTML via React portal — we use a global Map to track
// choices and a custom event to notify the Swal confirm handler.
// Because Swal renders outside React, we use plain DOM for the toggle UI and
// store choices in a module-level Map that the confirm handler reads.
let _resumeRestartChoices = {}; // { [studentId]: 'resume' | 'restart' }

const SchedulePopup = ({ isOpen, data = [], onClose }) => {
  // ─────────────────────────────────────────────────────────────────────────
  // ALL HOOKS ARE DECLARED HERE, UNCONDITIONALLY, IN THIS FIXED ORDER, ON
  // EVERY RENDER — regardless of `isOpen` or any other prop/state. This is
  // required by the Rules of Hooks: React tracks hooks by call order, so a
  // hook must never be placed after a conditional `return` (the previous
  // version had the auto-poll `useEffect` positioned AFTER
  // `if (!isOpen) return null;`, which meant that effect was skipped
  // whenever isOpen was false — causing "change in order of Hooks" errors
  // the moment isOpen toggled or the component re-rendered inconsistently).
  // The early return now happens ONLY after every hook below has run.
  // ─────────────────────────────────────────────────────────────────────────
  const [isSaving, setIsSaving] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [allStudents, setAllStudents] = useState([]);
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [uploadedStudents, setUploadedStudents] = useState([]);
  const [slotSelectionSectionOpen, setSlotSelectionSectionOpen] = useState(false);
  const [selectedSlotSchedule, setSelectedSlotSchedule] = useState(null);
  const [newEntries, setNewEntries] = useState([
    {
      test_id: data.test_details?.[0]?.test_id || '',
      schedules: [
        {
          start_date: '',
          end_date: '',
          students: [],
          slots: []
        }
      ],
    }
  ]);
  const [resultModalOPen, setResultModalOpen] = useState(false);
  const [result, setResult] = useState([]);
  const modalRef = useRef(null);
  const [resultLoadingIndex, setResultLoadingIndex] = useState(0);
  const [generateURLLoading, setGenerateURLLoading] = useState(0);
  const [URLModalOPen, setURLModalOpen] = useState(false);
  const [URLData, setURLData] = useState(null);
  const [assignmentErrorsByStudent, setAssignmentErrorsByStudent] = useState({});

  const [scheduleStudentsLoading, setScheduleStudentsLoading] = useState(false);
  const [scheduleStudents, setScheduleStudents] = useState([]);
  const [selectedStudentIdsForThisSchedule, setSelectedStudentIdsForThisSchedule] = useState([]);
  const [selectAllRight, setSelectAllRight] = useState(false);
  const [isScheduleOver, setIsScheduleOver] = useState(false);
  const [viewSlotWiseStudents, setViewSlotWiseStudents] = useState(false);

  const [rightPanelFilter, setRightPanelFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [answersModalStudent, setAnswersModalStudent] = useState(null);
  const [proctoringEvidenceStudent, setProctoringEvidenceStudent] = useState(null);

  // ── Per-student resume/restart choice (for suspended students only) ────────
  // Key: student id, Value: 'resume' | 'restart'
  const [resumeRestartChoices, setResumeRestartChoices] = useState({});

  // ── NEW: frontend-only freshness tracking (replaces polling entirely) ────
  // lastFetchedAt: wall-clock timestamp (ms) of the most recent successful
  //   fetch of scheduleStudents (set in fetchStudentsForSchedule /
  //   handleRefreshStudents — never by any background poll, since there is
  //   no polling anymore).
  // nowTick: a value that updates once per second purely to force this
  //   component to re-render so the "Xs ago" labels stay live. It never
  //   triggers a network request — it's just a local clock tick.
  const [lastFetchedAt, setLastFetchedAt] = useState(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // ── Non Schedule Students modal state — holds the schedule object whose
  // "Non Schedule Students" button was clicked, or null when closed. ──────
  const [nonScheduleModalSchedule, setNonScheduleModalSchedule] = useState(null);

  const examName = data?.test_details?.[0]?.name || '';
  const instituteName = data?.test_details?.[0]?.institute?.name || '';
  const examId = data?.test_details?.[0]?.test_id;

  // ── Effect: load the full student roster for the "Select Students" dropdown ──
  useEffect(() => {
    if (data?.test_details?.length > 0) fetchAllStudents();
  }, [data?.test_details]);

  // ── Effect: local 1-second ticking clock (NO network calls) ─────────────
  // Only runs its interval while a schedule's student panel is open (no
  // point ticking when there's nothing to display), but the useEffect call
  // itself always happens on every render — only the interval setup inside
  // is conditional. This is safe under the Rules of Hooks: what matters is
  // that the *hook call* (useEffect) itself is unconditional, not what its
  // body does.
  useEffect(() => {
    if (!selectedSchedule?.id) return;
    const tickId = setInterval(() => setNowTick(Date.now()), TICK_INTERVAL_MS);
    return () => clearInterval(tickId);
  }, [selectedSchedule?.id]);

  const getTestQuestionsForSchedule = (schedule) => {
    try {
      const raw = schedule?.test_questions;
      if (!raw) return [];
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      return [];
    }
  };

  // ── Helper: is this student suspended (Ongoing OR Terminated)? ───────────
  const isSuspendedStudent = (s) =>
    s.hasSuspendedOnCurrentSchedule ||
    s.hasSuspendedOnAnySchedule ||
    s.reasons?.some((r) =>
      ['ongoing_current', 'ongoing_previous', 'terminated_current', 'terminated_previous', 'suspended_current', 'suspended_previous'].includes(r)
    );

  // ── Toggle resume/restart for a single student ────────────────────────────
  const handleResumeRestartToggle = (studentId, choice) => {
    setResumeRestartChoices((prev) => ({ ...prev, [studentId]: choice }));
  };

  // ── Frontend-computed "how long ago" helpers (no API calls involved) ────
  // Given a seconds value that was accurate AT THE TIME OF THE LAST FETCH,
  // add however many seconds have ticked by since that fetch, so the
  // displayed number keeps counting up smoothly between manual refreshes.
  const getEffectiveSecondsAgo = (baseSecondsAtFetchTime) => {
    if (baseSecondsAtFetchTime === null || baseSecondsAtFetchTime === undefined) return null;
    if (!lastFetchedAt) return baseSecondsAtFetchTime;
    const elapsedSinceFetch = Math.max(0, Math.floor((nowTick - lastFetchedAt) / 1000));
    return baseSecondsAtFetchTime + elapsedSinceFetch;
  };

  const dataAgeSeconds = lastFetchedAt
    ? Math.max(0, Math.floor((nowTick - lastFetchedAt) / 1000))
    : null;

  const calculateSlotEndTime = (slotStart, duration) => {
    if (!slotStart) return '';
    const [datePart, timePart] = slotStart.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hour, minute] = timePart.split(':').map(Number);
    const startDate = new Date(year, month - 1, day, hour, minute);
    const endDate = new Date(startDate.getTime() + duration * 60 * 1000);
    const endYear = endDate.getFullYear();
    const endMonth = String(endDate.getMonth() + 1).padStart(2, '0');
    const endDay = String(endDate.getDate()).padStart(2, '0');
    const endHour = String(endDate.getHours()).padStart(2, '0');
    const endMinute = String(endDate.getMinutes()).padStart(2, '0');
    return `${endYear}-${endMonth}-${endDay}T${endHour}:${endMinute}`;
  };

  const handleSlotSelectionSection = (schedule, mode = "slots") => {
    setSelectedSlotSchedule(schedule);
    if (mode === "slots") {
      setSlotSelectionSectionOpen(true);
    } else {
      setViewSlotWiseStudents(true);
    }
  };

  const validateSlotGap = (existingSlots, newSlotStart, duration, slotIndex) => {
    const newStart = new Date(newSlotStart);
    const newEnd = new Date(calculateSlotEndTime(newSlotStart, duration));
    const MIN_GAP_MS = 15 * 60 * 1000;
    for (let i = 0; i < existingSlots.length; i++) {
      if (i === slotIndex) continue;
      const slot = existingSlots[i];
      if (!slot.start_time) continue;
      const existingStart = new Date(slot.start_time);
      const existingEnd = new Date(slot.end_time);
      if (newStart >= existingStart) {
        if (newStart < existingEnd.getTime() + MIN_GAP_MS) return false;
      } else {
        if (existingStart < newEnd.getTime() + MIN_GAP_MS) return false;
      }
    }
    return true;
  };

  const handleDeleteSchedule = async (id) => {
    if (isDeleting) return;
    setIsDeleting(id);
    const testId = data.test_details?.[0]?.test_id;
    try {
      const response = await deleteScheduleById(id, testId);
      if (response.success) {
        toast.success('Schedule deleted successfully!');
        onClose();
      } else {
        toast.error('Failed to delete schedule. Please try again!');
      }
    } catch (error) {
      toast.error(error.message || 'An error occurred while deleting the schedule.');
    } finally {
      setIsDeleting(0);
    }
  };

  const handleGenerateURL = async (id) => {
    try {
      setGenerateURLLoading(id);
      const response = await handleGenerateResultURL(id);
      if (response.success) {
        setURLData(response.data);
        setURLModalOpen(true);
      } else {
        toast.error(response.message);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setGenerateURLLoading(0);
    }
  };

  const fetchAllStudents = async () => {
    try {
      const instituteId = data?.test_details?.[0]?.institute_id;
      if (!instituteId) { toast.error("Institute ID not found."); return; }
      const testId = data.test_details?.[0]?.test_id;
      const response = await fetchStudentsByinstituteId(instituteId, testId);
      await fetchStudentsForTest(instituteId, testId);
      const rows = response?.data?.rows || [];
      const formattedData = rows.map(student => ({
        id: student.id,
        name: `${student.first_name} ${student.last_name} - ${student.email}-STREAM~${student?.student_additional_data?.stream || 'N/A'}-COURSE~${student?.student_additional_data?.course?.name || 'N/A'}`.trim(),
        email: student.email,
      }));
      setAllStudents(formattedData);
      return formattedData;
    } catch (error) {
      toast.error(error.message || 'An error occurred while fetching students.');
    }
  };

  const addNewEntry = () => {
    setNewEntries(prev => [
      ...prev,
      { test_id: data.test_details?.[0]?.test_id || '', schedules: [{ start_date: '', end_date: '', students: [], slots: [] }] }
    ]);
  };

  const removeEntry = (index) => {
    if (newEntries.length === 1) return;
    const updated = [...newEntries];
    updated.splice(index, 1);
    setNewEntries(updated);
  };

  const handleChange = (index, field, value) => {
    const updated = [...newEntries];
    if (['start_date', 'end_date'].includes(field)) {
      updated[index].schedules[0][field] = value;
      updated[index].schedules[0].slots = [];
      const { start_date, end_date } = updated[index].schedules[0];
      if (start_date && end_date) {
        const diffMinutes = (new Date(end_date) - new Date(start_date)) / (1000 * 60);
        const requiredDuration = data.test_details?.[0]?.duration || 0;
        if (diffMinutes < requiredDuration) {
          toast.error(`Duration should be at least ${requiredDuration} minutes.`);
          updated[index].schedules[0].end_date = "";
        }
      }
    }
    setNewEntries(updated);
  };

  const handleStudentChange = (index, value) => {
    const updated = [...newEntries];
    updated[index].schedules[0].students = Array.isArray(value) ? value : [];
    setNewEntries(updated);
  };

  const addSlot = (entryIndex) => {
    const updated = [...newEntries];
    const schedule = updated[entryIndex].schedules[0];
    if (!schedule.start_date || !schedule.end_date) { toast.error('Please select start and end time first.'); return; }
    if (!schedule.students || schedule.students.length === 0) { toast.error('Please select students first.'); return; }
    schedule.slots.push({ start_time: '', end_time: '' });
    setNewEntries(updated);
  };

  const updateSlotTime = (entryIndex, slotIndex, field, value) => {
    const updated = [...newEntries];
    const schedule = updated[entryIndex].schedules[0];
    const duration = data.test_details?.[0]?.duration || 20;
    const scheduleStart = new Date(schedule.start_date);
    const scheduleEnd = new Date(schedule.end_date);
    if (field === 'start_time') {
      const slotStart = new Date(value);
      const slotEndStr = calculateSlotEndTime(value, duration);
      const slotEnd = new Date(slotEndStr);
      if (slotStart < scheduleStart) { toast.error(`Slot must start after schedule start: ${schedule.start_date}`); return; }
      if (slotEnd > scheduleEnd) { toast.error(`Slot exceeds schedule end: ${schedule.end_date}`); return; }
      if (!validateSlotGap(schedule.slots, value, duration, slotIndex)) { toast.error('❌ 15+ minute gap required between slots. Adjust timing.'); return; }
      updated[entryIndex].schedules[0].slots[slotIndex].start_time = value;
      updated[entryIndex].schedules[0].slots[slotIndex].end_time = slotEndStr;
    }
    setNewEntries(updated);
  };

  const removeSlot = (entryIndex, slotIndex) => {
    const updated = [...newEntries];
    updated[entryIndex].schedules[0].slots.splice(slotIndex, 1);
    setNewEntries(updated);
  };

  const allSlotsValid = (entry) => {
    const schedule = entry.schedules[0];
    return schedule.slots.length > 0 && schedule.slots.every(slot => slot.start_time);
  };

  const handleBulkStudentUpload = async (file) => {
    if (!file) return { success: false, message: 'No file selected.' };
    try {
      const response = await uploadBulkStudents(file, data.test_details?.[0]?.test_id);
      if (response.success) {
        let allStudentsData = await fetchAllStudents();
        setTimeout(() => {
          const uploaded = response.addedStudents || [];
          const oldStudents = response.duplicateEmails || [];
          setUploadedStudents(uploaded);
          if (uploadingIndex !== null) {
            setNewEntries((prevEntries) => {
              const updatedEntries = [...prevEntries];
              let uploadedStudentIds = allStudentsData.filter(s => uploaded.some(u => u === s.email) || oldStudents.some(o => o === s.email)).map(s => s.id);
              updatedEntries[uploadingIndex].schedules[0].students = [...uploadedStudentIds];
              return updatedEntries;
            });
          }
          setUploadingIndex(null);
        }, 1500);
        return response;
      } else {
        return response;
      }
    } catch (error) {
      return { success: false, message: error?.message || 'An error occurred while uploading bulk students.', missingFields: error?.missingFields || [] };
    }
  };

  const handleSave = async () => {
    const formatted = [];
    const startTimesSet = new Set();
    for (const entry of newEntries) {
      const { start_date, end_date, students, slots } = entry.schedules[0];
      if (!start_date || !end_date || students.length === 0) { toast.error('Please fill out all fields including student selection.'); return; }
      if (!slots || slots.length === 0 || !allSlotsValid(entry)) { toast.error('Please add and finalize at least one slot with proper start time.'); return; }
      if (startTimesSet.has(start_date)) { toast.error('Start times must be unique across schedules.'); return; }
      startTimesSet.add(start_date);
      const formatDate = (dt) => {
        const y = dt.getFullYear(), mo = String(dt.getMonth() + 1).padStart(2, '0'), d = String(dt.getDate()).padStart(2, '0');
        const h = String(dt.getHours()).padStart(2, '0'), mi = String(dt.getMinutes()).padStart(2, '0');
        return `${y}-${mo}-${d}T${h}:${mi}`;
      };
      formatted.push({ start_date: formatDate(new Date(start_date)), end_date: formatDate(new Date(end_date)), students, parent_test_id: data.test_details?.[0]?.test_id || entry.test_id, slot_start_times: slots.map(slot => slot.start_time).filter(Boolean) });
    }
    try {
      setIsSaving(true);
      const response = await sheduleAssessment(formatted);
      if (response.success === true) {
        toast.success('Schedules saved successfully!');
        onClose();
        setNewEntries([{ test_id: '', schedules: [{ start_date: '', end_date: '', students: [], slots: [] }] }]);
      } else {
        toast.error('Failed to save schedules. Please try again.');
      }
    } catch (error) {
      toast.error(error.message || 'An error occurred while saving schedules.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSchedule = async (userId) => {
    if (isSaving) return;
    setIsSaving(true);
    const toastId = toast.loading('Resetting schedule...');
    try {
      const response = await resetShedule({ student_id: userId, schedule_id: selectedSchedule.id });
      if (response.success) {
        toast.update(toastId, { render: 'Schedule reset successfully!', type: 'success', isLoading: false, autoClose: 3000, closeOnClick: true });
      } else {
        toast.update(toastId, { render: 'Failed to reset schedule. Please try again.', type: 'error', isLoading: false, autoClose: 3000, closeOnClick: true });
      }
    } catch (error) {
      toast.update(toastId, { render: error.message || 'An error occurred while resetting the schedule.', type: 'error', isLoading: false, autoClose: 3000, closeOnClick: true });
    } finally {
      setIsSaving(false);
      onClose();
    }
  };

  // ── schedule-students helpers ────────────────────────────────────────────

  const fetchStudentsForSchedule = async (schedule) => {
    try {
      if (!schedule || !data?.test_details?.[0]?.test_id) return;
      setScheduleStudentsLoading(true);
      setSelectedStudentIdsForThisSchedule([]);
      setSelectAllRight(false);
      setRightPanelFilter('all');
      setResumeRestartChoices({});
      const examIdForFetch = data.test_details[0].test_id;
      const scheduleId = schedule.id;
      const response = await getStudentsForSchedule(examIdForFetch, scheduleId);
      const rows = response?.data || [];
      setScheduleStudents(rows);
      setIsScheduleOver(response?.scheduleOver || false);
      // Stamp the moment this data was fetched — drives all "Xs ago" labels.
      const fetchTime = Date.now();
      setLastFetchedAt(fetchTime);
      setNowTick(fetchTime);
    } catch (error) {
      toast.error(error.message || 'Failed to load students for schedule.');
    } finally {
      setScheduleStudentsLoading(false);
    }
  };

  const handleRefreshStudents = async () => {
    if (!selectedSchedule || isRefreshing) return;
    setIsRefreshing(true);
    try {
      const examIdForFetch = data.test_details[0].test_id;
      const scheduleId = selectedSchedule.id;
      const response = await getStudentsForSchedule(examIdForFetch, scheduleId);
      const rows = response?.data || [];
      setScheduleStudents(rows);
      setIsScheduleOver(response?.scheduleOver || false);
      setSelectedStudentIdsForThisSchedule([]);
      setSelectAllRight(false);
      setResumeRestartChoices({});
      // Stamp the moment this data was fetched — drives all "Xs ago" labels.
      const fetchTime = Date.now();
      setLastFetchedAt(fetchTime);
      setNowTick(fetchTime);
      toast.success('Student data refreshed.');
    } catch (error) {
      toast.error(error.message || 'Failed to refresh student data.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const getLeftPanelStudents = () =>
    scheduleStudents.filter((s) => {
      if (!s.appointedToCurrentSchedule) return false;
      const code = s.currentSchedule?.statusCode ?? 0;
      return code === 0 || code === 2;
    });

  // ── Right panel now EXCLUDES not-scheduled students entirely. Those are
  // handled exclusively via the dedicated "Non Schedule Students" modal
  // (NonScheduleStudentsPopup), which uses getNotScheduledStudentsBySchedule
  // + addStudentsToSchedule with a plain { restart: [...] } payload. ──────
  const getRightPanelStudents = () =>
    scheduleStudents
      .map((s) => {
        const reasons = [];
        const statusCode = s.currentSchedule?.statusCode ?? null;

        // For "previous schedule" cases, figure out whether that other
        // schedule was specifically Ongoing or Terminated (falls back to
        // treating it as Ongoing if the backend hasn't sent statusLabel).
        const otherTerminated = (s.otherSchedules || []).some(
          (o) => o.statusCode === 1 && o.statusLabel === 'Terminated'
        );

        // NOTE: not_scheduled reason intentionally NOT pushed here anymore.
        if (s.hasSuspendedOnCurrentSchedule) {
          const label = s.currentSchedule?.statusLabel;
          reasons.push(label === 'Terminated' ? 'terminated_current' : 'ongoing_current');
        } else if (s.hasSuspendedOnAnySchedule) {
          reasons.push(otherTerminated ? 'terminated_previous' : 'ongoing_previous');
        } else if (s.appointedToCurrentSchedule && statusCode === 2) {
          reasons.push('completed_current');
        } else if (!s.appointedToCurrentSchedule && statusCode === 2) {
          reasons.push('completed_previous');
        }
        return { ...s, reasons, selectable: true };
      })
      .filter((s) => {
        // Not-scheduled students are excluded from this panel entirely.
        if (!s.hasAnyScheduleForExam) return false;
        const statusCode = s.currentSchedule?.statusCode ?? null;
        if (s.appointedToCurrentSchedule && statusCode === 0) return false;
        if (s.hasSuspendedOnAnySchedule || s.hasSuspendedOnCurrentSchedule) return true;
        if (statusCode === 2) return true;
        return false;
      });

  const getFilteredRightPanelStudents = () => {
    const all = getRightPanelStudents();
    if (rightPanelFilter === 'all') return all;
    if (rightPanelFilter === 'ongoing') {
      return all.filter((s) =>
        s.reasons.some((r) => r === 'ongoing_current' || r === 'ongoing_previous')
      );
    }
    if (rightPanelFilter === 'terminated') {
      return all.filter((s) =>
        s.reasons.some((r) => r === 'terminated_current' || r === 'terminated_previous')
      );
    }
    // Legacy filter value — kept only for backward compatibility in case
    // anything external still sets rightPanelFilter to 'suspended'. The UI
    // itself no longer exposes this as a chip.
    if (rightPanelFilter === 'suspended') {
      return all.filter((s) =>
        s.reasons.some((r) => ['ongoing_current', 'ongoing_previous', 'terminated_current', 'terminated_previous'].includes(r))
      );
    }
    if (rightPanelFilter === 'completed') {
      return all.filter((s) =>
        s.reasons.some((r) => r === 'completed_current' || r === 'completed_previous')
      );
    }
    // 'unscheduled' intentionally no longer produced/consumed here — kept
    // as a no-op fallback (returns everything) for backward compatibility
    // with any external code still setting rightPanelFilter to this value.
    if (rightPanelFilter === 'unscheduled') {
      return all;
    }
    return all;
  };

  const handleToggleStudent = (studentId, studentObj) => {
    setSelectedStudentIdsForThisSchedule((prev) => {
      const isSelected = prev.includes(studentId);
      if (isSelected) {
        // deselecting — clear their resume/restart choice too
        setResumeRestartChoices((c) => {
          const next = { ...c };
          delete next[studentId];
          return next;
        });
        return prev.filter((id) => id !== studentId);
      } else {
        // selecting — if suspended, default to 'resume'
        if (studentObj && isSuspendedStudent(studentObj)) {
          setResumeRestartChoices((c) => ({ ...c, [studentId]: 'resume' }));
        }
        return [...prev, studentId];
      }
    });
  };

  const handleToggleSelectAllRight = () => {
    const filteredList = getFilteredRightPanelStudents();
    const selectableIds = filteredList.filter((s) => s.selectable).map((s) => s.id);
    const allFilteredSelected = selectableIds.every((id) =>
      selectedStudentIdsForThisSchedule.includes(id)
    );
    if (allFilteredSelected) {
      // deselect all in this filtered view
      setSelectedStudentIdsForThisSchedule((prev) =>
        prev.filter((id) => !selectableIds.includes(id))
      );
      setResumeRestartChoices((prev) => {
        const next = { ...prev };
        selectableIds.forEach((id) => delete next[id]);
        return next;
      });
      setSelectAllRight(false);
    } else {
      // select all — default suspended → resume
      setSelectedStudentIdsForThisSchedule((prev) => {
        const merged = new Set([...prev, ...selectableIds]);
        return Array.from(merged);
      });
      setResumeRestartChoices((prev) => {
        const next = { ...prev };
        filteredList.forEach((s) => {
          if (s.selectable && isSuspendedStudent(s) && !next[s.id]) {
            next[s.id] = 'resume';
          }
        });
        return next;
      });
      setSelectAllRight(true);
    }
  };

  // ── MAIN SUBMIT — builds resume/restart split payload ────────────────────
  const handleSubmitSelectedStudents = async () => {
    if (!selectedSchedule) { toast.error('No schedule selected.'); return; }
    if (selectedStudentIdsForThisSchedule.length === 0) { toast.error('Please select at least one student.'); return; }

    const rightList = getRightPanelStudents();
    const selectedStudentObjects = rightList.filter((s) =>
      selectedStudentIdsForThisSchedule.includes(s.id)
    );

    // Split selected students into categories
    const suspendedStudents = selectedStudentObjects.filter((s) => isSuspendedStudent(s));
    const nonSuspendedStudents = selectedStudentObjects.filter((s) => !isSuspendedStudent(s));

    // Build Swal HTML
    // Suspended students get a Resume / Restart toggle
    // Completed / unscheduled students just show as "Restart" (forced)
    const suspendedHTML = suspendedStudents.length > 0 ? `
      <div style="margin-bottom:14px;">
        <p style="font-size:12px; font-weight:700; color:#b45309; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">
          ⚠️ Ongoing / Terminated (${suspendedStudents.length}) — Choose Resume or Restart
        </p>
        <div style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto; border:1px solid #fde68a; border-radius:8px; padding:8px 10px; background:#fffbeb;">
          ${suspendedStudents.map((s) => {
      const currentChoice = resumeRestartChoices[s.id] || 'resume';
      return `
              <div style="display:flex; align-items:center; justify-content:space-between; padding:6px 0; border-bottom:1px solid #fef3c7;">
                <div style="text-align:left; min-width:0; flex:1; margin-right:10px;">
                  <span style="font-weight:600; color:#1f2937; font-size:13px; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    ${s.firstName} ${s.lastName}
                  </span>
                  <span style="font-size:11px; color:#6b7280;">${s.email}</span>
                </div>
                <div style="display:flex; gap:0; border:1px solid #d1d5db; border-radius:6px; overflow:hidden; flex-shrink:0;">
                  <button
                    id="choice-resume-${s.id}"
                    data-student="${s.id}"
                    data-choice="resume"
                    onclick="window.__setResumeRestart('${s.id}','resume')"
                    style="
                      padding:4px 10px; font-size:11px; font-weight:600; cursor:pointer; border:none; outline:none;
                      background:${currentChoice === 'resume' ? '#16a34a' : '#f9fafb'};
                      color:${currentChoice === 'resume' ? '#ffffff' : '#374151'};
                      transition:all 0.15s;
                    "
                  >▶ Resume</button>
                  <button
                    id="choice-restart-${s.id}"
                    data-student="${s.id}"
                    data-choice="restart"
                    onclick="window.__setResumeRestart('${s.id}','restart')"
                    style="
                      padding:4px 10px; font-size:11px; font-weight:600; cursor:pointer; border:none; border-left:1px solid #d1d5db; outline:none;
                      background:${currentChoice === 'restart' ? '#dc2626' : '#f9fafb'};
                      color:${currentChoice === 'restart' ? '#ffffff' : '#374151'};
                      transition:all 0.15s;
                    "
                  >↺ Restart</button>
                </div>
              </div>
            `;
    }).join('')}
        </div>
      </div>
    ` : '';

    const nonSuspendedHTML = nonSuspendedStudents.length > 0 ? `
      <div>
        <p style="font-size:12px; font-weight:700; color:#374151; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">
          ${suspendedStudents.length > 0 ? '🔄' : '✅'} Other Students (${nonSuspendedStudents.length}) — Will Restart
        </p>
        <div style="display:flex; flex-direction:column; gap:4px; max-height:160px; overflow-y:auto; border:1px solid #e5e7eb; border-radius:8px; padding:8px 10px; background:#f9fafb;">
          ${nonSuspendedStudents.map((s) => `
            <div style="display:flex; align-items:center; justify-content:space-between; padding:4px 0; border-bottom:1px solid #f3f4f6;">
              <div style="text-align:left;">
                <span style="font-weight:600; color:#1f2937; font-size:13px;">${s.firstName} ${s.lastName}</span>
                <span style="font-size:11px; color:#6b7280; margin-left:6px;">${s.email}</span>
              </div>
              <span style="font-size:10px; font-weight:600; color:#6b7280; background:#f3f4f6; padding:2px 8px; border-radius:99px;">Restart</span>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    // Seed the module-level choices map so the global handler can read/write it
    _resumeRestartChoices = { ...resumeRestartChoices };

    // Expose a global handler for the inline onclick buttons inside Swal HTML
    window.__setResumeRestart = (studentId, choice) => {
      _resumeRestartChoices[studentId] = choice;
      // Update button styles without re-rendering Swal
      const sid = String(studentId);
      const resumeBtn = document.getElementById(`choice-resume-${sid}`);
      const restartBtn = document.getElementById(`choice-restart-${sid}`);
      if (resumeBtn && restartBtn) {
        resumeBtn.style.background = choice === 'resume' ? '#16a34a' : '#f9fafb';
        resumeBtn.style.color = choice === 'resume' ? '#ffffff' : '#374151';
        restartBtn.style.background = choice === 'restart' ? '#dc2626' : '#f9fafb';
        restartBtn.style.color = choice === 'restart' ? '#ffffff' : '#374151';
      }
    };

    const { isConfirmed } = await Swal.fire({
      title: `Assign ${selectedStudentObjects.length} Student(s)`,
      html: `
        <p style="margin-bottom:14px; color:#374151; font-size:13px;">
          Review and confirm the assignment mode for each student below.
        </p>
        ${suspendedHTML}
        ${nonSuspendedHTML}
      `,
      showCancelButton: true,
      confirmButtonText: `Confirm Assignment`,
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#6b7280',
      width: '540px',
      customClass: { popup: 'swal-no-icon-popup' },
      icon: undefined,
      iconHtml: undefined,
      showClass: { popup: 'swal2-show' },
      didOpen: () => {
        // Sync any existing choices into the DOM immediately after Swal opens
        Object.entries(_resumeRestartChoices).forEach(([sid, choice]) => {
          window.__setResumeRestart(sid, choice);
        });
      },
      willClose: () => {
        // Clean up global
        delete window.__setResumeRestart;
      },
    });

    if (!isConfirmed) return;

    // Read final choices from the module-level map (updated by DOM handler)
    const finalChoices = { ..._resumeRestartChoices };

    // Build split payload
    const resumeIds = [];
    const restartIds = [];

    for (const s of selectedStudentObjects) {
      if (isSuspendedStudent(s)) {
        const choice = finalChoices[s.id] || 'resume';
        if (choice === 'resume') {
          resumeIds.push(s.id);
        } else {
          restartIds.push(s.id);
        }
      } else {
        // completed / unscheduled → always restart
        restartIds.push(s.id);
      }
    }

    const payload = {
      students: {
        resume: resumeIds,
        restart: restartIds,
      },
    };

    const toastId = toast.loading('Assigning students to schedule...');
    try {
      const res = await addStudentsToSchedule(selectedSchedule.id, payload);
      const assigned = res?.assigned || [];
      const errors = res?.errors || [];
      const errorMap = {};
      errors.forEach((e) => { if (e.studentId) errorMap[e.studentId] = e.reason || 'Assignment failed'; });
      setAssignmentErrorsByStudent(errorMap);
      if (errors.length === 0 && assigned.length > 0) {
        toast.update(toastId, { render: 'All selected students assigned successfully.', type: 'success', isLoading: false, autoClose: 3000, closeOnClick: true });
      } else if (assigned.length > 0 && errors.length > 0) {
        toast.update(toastId, { render: `Assigned ${assigned.length} student(s), ${errors.length} failed.`, type: 'warning', isLoading: false, autoClose: 4000, closeOnClick: true });
      } else {
        toast.update(toastId, { render: 'Failed to assign all selected students.', type: 'error', isLoading: false, autoClose: 4000, closeOnClick: true });
      }
      // Reset selection state
      setSelectedStudentIdsForThisSchedule([]);
      setResumeRestartChoices({});
      setSelectAllRight(false);
      await fetchStudentsForSchedule(selectedSchedule);
    } catch (error) {
      toast.update(toastId, { render: error.message || 'Error assigning students to schedule.', type: 'error', isLoading: false, autoClose: 4000, closeOnClick: true });
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Early return — SAFE HERE because every hook above has already been
  // called unconditionally on this render, regardless of `isOpen`. Nothing
  // below this line is a hook, so conditionally skipping it changes no
  // hook's call order between renders.
  // ─────────────────────────────────────────────────────────────────────────
  if (!isOpen) return null;

  const leftPanelStudents = getLeftPanelStudents();
  const rightPanelStudents = getRightPanelStudents();
  const filteredRightPanelStudents = getFilteredRightPanelStudents();

  const countNotStarted = scheduleStudents.filter(s => s.appointedToCurrentSchedule && s.currentSchedule?.statusCode === 0).length;
  const countCompleted = scheduleStudents.filter(s => s.appointedToCurrentSchedule && s.currentSchedule?.statusCode === 2).length;

  // Split counts. Prefer the explicit backend flags
  // (hasOngoingOnCurrentSchedule / hasTerminatedOnCurrentSchedule) when
  // present; fall back to statusLabel inspection for older backend
  // responses that don't send those flags yet.
  const countOngoing = scheduleStudents.filter((s) => {
    if (typeof s.hasOngoingOnCurrentSchedule === 'boolean') return s.hasOngoingOnCurrentSchedule;
    return s.currentSchedule?.statusCode === 1 && s.currentSchedule?.statusLabel === 'Ongoing';
  }).length;

  const countTerminated = scheduleStudents.filter((s) => {
    if (typeof s.hasTerminatedOnCurrentSchedule === 'boolean') return s.hasTerminatedOnCurrentSchedule;
    return s.currentSchedule?.statusCode === 1 && s.currentSchedule?.statusLabel === 'Terminated';
  }).length;

  // Legacy combined count — kept for backward compatibility with anything
  // else referencing "suspended" as a whole.
  const countSuspended = scheduleStudents.filter(s => s.hasSuspendedOnCurrentSchedule || (s.hasSuspendedOnAnySchedule && s.appointedToCurrentSchedule && s.currentSchedule?.statusCode === 1)).length;

  // Still computed for the count card in the "Enrolled/Overview" section —
  // this is informational only and no longer feeds the right (re)assignment
  // panel, which now excludes not-scheduled students entirely.
  const countNotScheduled = scheduleStudents.filter(s => !s.hasAnyScheduleForExam).length;

  const isFilteredAllSelected =
    filteredRightPanelStudents.length > 0 &&
    filteredRightPanelStudents
      .filter((s) => s.selectable)
      .every((s) => selectedStudentIdsForThisSchedule.includes(s.id));

  return (
    <>
      {slotSelectionSectionOpen && selectedSlotSchedule && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-90">
          <SlotPopup scheduleId={selectedSlotSchedule?.id} onClose={() => setSlotSelectionSectionOpen(false)} />
        </div>
      )}

      {viewSlotWiseStudents && selectedSlotSchedule && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-90">
          <SlotStudentsPopup scheduleId={selectedSlotSchedule?.id} onClose={() => setViewSlotWiseStudents(false)} />
        </div>
      )}

      {/* ── NON SCHEDULE STUDENTS MODAL ───────────────────────────────────── */}
      {nonScheduleModalSchedule && (
        <ModalComponent
          isOpen={!!nonScheduleModalSchedule}
          onClose={() => setNonScheduleModalSchedule(null)}
        >
          <NonScheduleStudentsPopup
            scheduleId={nonScheduleModalSchedule.id}
            onClose={() => setNonScheduleModalSchedule(null)}
            onAssigned={() => {
              // If the student-details overlay for this same schedule is
              // currently open, refresh it so newly assigned students show
              // up immediately in the left "Enrolled" panel.
              if (selectedSchedule?.id === nonScheduleModalSchedule.id) {
                fetchStudentsForSchedule(selectedSchedule);
              }
            }}
          />
        </ModalComponent>
      )}

      {/* ── STUDENT ANSWERS MODAL ─────────────────────────────────────────── */}
      {answersModalStudent && selectedSchedule && (
        <ModalComponent isOpen={!!answersModalStudent} onClose={() => setAnswersModalStudent(null)}>
          <div className="w-full flex flex-col" style={{ maxHeight: '80vh' }}>
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center gap-2">
                <FaClipboardList className="text-indigo-500 w-4 h-4" />
                <h2 className="text-base font-bold text-gray-900">Student Answers</h2>
              </div>
              {examName && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold truncate max-w-[260px]">
                  <FaClipboardList className="w-2.5 h-2.5 flex-shrink-0" />
                  {examName}
                </span>
              )}
            </div>
            <div className="overflow-y-auto flex-1 px-6 py-5">
              <StudentAnswersModal
                examId={examId}
                scheduleId={selectedSchedule.id}
                student={answersModalStudent}
                testQuestions={getTestQuestionsForSchedule(selectedSchedule)}
              />
            </div>
          </div>
        </ModalComponent>
      )}

      {proctoringEvidenceStudent && selectedSchedule && (
        <ModalComponent
          isOpen={!!proctoringEvidenceStudent}
          onClose={() => setProctoringEvidenceStudent(null)}
        >
          <div className="w-full max-w-6xl mx-auto p-2 sm:p-4">
            <ProctoringEvidences
              studentId={proctoringEvidenceStudent.id}
              scheduleId={selectedSchedule.id}
            />
          </div>
        </ModalComponent>
      )}

      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
        <div ref={modalRef} className="bg-white p-6 rounded-lg w-full max-w-8xl max-h-[95vh] overflow-y-auto relative m-4">

          <ExamNameStrip name={examName} institute={instituteName} />

          <h2 className="text-lg font-semibold mb-4">Scheduled Dates</h2>

          <ModalComponent isOpen={resultModalOPen} onClose={() => setResultModalOpen(false)}>
            <ResultPopup result={result} />
          </ModalComponent>

          <ModalComponent isOpen={URLModalOPen} onClose={() => setURLModalOpen(false)}>
            <CopyFieldDisplay password={URLData?.password} url={URLData?.report_url} />
          </ModalComponent>

          <div className="mb-4">
            {data.schedule?.length === 0 ? (
              <p className="text-gray-500">No schedules yet.</p>
            ) : (
              data.schedule.map((item, idx) => (
                <div key={idx} className="mb-2 p-4 bg-gray-100 rounded relative">
                  <p><strong>Start:</strong> {UTCDateTimeFormat(item.start_date)}</p>
                  <p><strong>End:</strong> {UTCDateTimeFormat(item.end_date)}</p>
                  <p>
                    <strong>Students:</strong> {item.test_users?.length || 0}
                    <button
                      className="ml-3 bg-blue-500 text-white text-sm px-3 py-1 rounded hover:bg-blue-600 transition cursor-pointer"
                      onClick={() => { setSelectedSchedule(item); fetchStudentsForSchedule(item); }}
                    >
                      View Students
                    </button>
                    <button
                      className="ml-3 bg-yellow-600 text-white text-sm px-3 py-1 rounded hover:bg-yellow-300 transition cursor-pointer"
                      onClick={() => handleSlotSelectionSection(item, "slots")}
                    >
                      View Slots
                    </button>
                    <button
                      className="ml-3 bg-blue-600 text-white text-sm px-3 py-1 rounded hover:bg-blue-300 transition cursor-pointer"
                      onClick={() => handleSlotSelectionSection(item, "slot-students")}
                    >
                      View Slot students
                    </button>
                    <button
                      className="ml-3 bg-teal-600 text-white text-sm px-3 py-1 rounded hover:bg-teal-500 transition cursor-pointer"
                      onClick={() => setNonScheduleModalSchedule(item)}
                    >
                      Non Schedule Students
                    </button>
                  </p>
                  <button
                    className="absolute top-2 right-24 bg-blue-700 text-white px-3 py-1 rounded hover:bg-blue-600 w-[120px] transition cursor-pointer"
                    onClick={() => handleGenerateURL(item.id)}
                  >
                    {generateURLLoading === item.id ? <BeatLoader size={8} color='white' /> : "Generate URL"}
                  </button>
                  <button
                    className="absolute top-2 right-2 w-[75px] bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition cursor-pointer"
                    onClick={() => handleDeleteSchedule(item.id)}
                  >
                    {isDeleting === item.id ? <BeatLoader size={8} color='white' /> : "Delete"}
                  </button>
                </div>
              ))
            )}
          </div>

          <h3 className="text-md font-medium mb-2">Add New Schedule</h3>
          <p className="text-gray-500 text-[12px] mb-4">
            Slots require <strong>15+ min gaps</strong>. End time = Start + <strong>{data.test_details?.[0]?.duration || 20} mins</strong>.
          </p>

          {newEntries.map((entry, idx) => {
            const schedule = entry.schedules[0];
            const hasDateTime = schedule.start_date && schedule.end_date;
            const hasStudents = schedule.students && schedule.students.length > 0;
            const duration = data.test_details?.[0]?.duration || 20;

            return (
              <div key={idx} className="flex flex-col border border-gray-400 p-4 rounded mb-4">
                <div className="flex gap-4 items-center mb-4">
                  <div className="w-1/2">
                    <label className="c-input-label">Start Date & Time *</label>
                    <input type="datetime-local" value={schedule.start_date || ""} onChange={(e) => handleChange(idx, 'start_date', e.target.value)} className="c-input-fld outline-none w-full" />
                  </div>
                  <div className="w-1/2">
                    <label className="c-input-label">End Date & Time *</label>
                    <input type="datetime-local" value={schedule.end_date || ""} onChange={(e) => handleChange(idx, 'end_date', e.target.value)} className="c-input-fld outline-none w-full" />
                  </div>
                </div>

                <MultiSelectDropdown label="Select Students *" options={allStudents} value={schedule.students || []} onChange={(value) => handleStudentChange(idx, value)} showSelectAll={true} disabled={!hasDateTime} />

                <div className="mb-4 mt-4">
                  <label className="c-input-label">Upload Bulk Students</label>
                  <button onClick={() => { setUploadingIndex(idx); setBulkUploadOpen(true); }} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed" disabled={!hasDateTime}>
                    Open Bulk Upload
                  </button>
                </div>

                {hasDateTime && hasStudents && (
                  <div className="border-t border-gray-300 pt-4 mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-gray-800">Slot Selection</h4>
                      <button onClick={() => addSlot(idx)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition cursor-pointer shadow-sm hover:shadow-md">
                        <FaPlus size={12} /> Add Slot
                      </button>
                    </div>

                    {schedule.slots.map((slot, slotIdx) => (
                      <div key={slotIdx} className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-3 relative group hover:bg-gray-100 transition-all duration-200">
                        <div className="flex gap-4 items-center mb-2">
                          <div className="flex-1">
                            <label className="text-xs font-medium text-gray-700 mb-1 block">Slot {slotIdx + 1} Start *</label>
                            <input type="datetime-local" value={slot.start_time || ""} onChange={(e) => updateSlotTime(idx, slotIdx, 'start_time', e.target.value)} className="c-input-fld outline-none w-full cursor-pointer" />
                          </div>
                          <div className="flex-1">
                            <label className="text-xs font-medium text-gray-700 mb-1 block">End (Auto)</label>
                            <input type="datetime-local" value={slot.end_time || ""} readOnly className="c-input-fld outline-none w-full bg-gray-100 cursor-not-allowed" />
                          </div>
                        </div>
                        {slot.start_time && (
                          <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                            <p className="text-xs text-green-800 font-medium">✅ <strong>Preview:</strong> {new Date(slot.start_time).toLocaleString()} → {new Date(slot.end_time).toLocaleString()} ({duration} mins)</p>
                          </div>
                        )}
                        <button onClick={() => removeSlot(idx, slotIdx)} className="absolute top-3 right-3 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110 transition-all duration-200 shadow-sm hover:shadow-md" title="Delete slot">
                          <FaTrash size={12} />
                        </button>
                      </div>
                    ))}

                    {schedule.slots.length === 0 && (
                      <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                        <FaPlus className="mx-auto h-12 w-12 mb-4 opacity-50 text-gray-400" />
                        <p className="text-sm font-medium">No slots added</p>
                        <p className="text-xs mt-1">Click "Add Slot" to create time slots</p>
                      </div>
                    )}
                  </div>
                )}

                {(!hasDateTime || !hasStudents) && (
                  <div className="border-t border-gray-300 pt-4 text-center py-8 text-gray-500">
                    <FaEye className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p className="text-sm font-medium">{hasDateTime ? 'Select students first' : 'Select dates first'}</p>
                    <p className="text-xs">{hasDateTime ? 'Then unlock slots' : 'Then select students'}</p>
                  </div>
                )}

                <div className="flex justify-end gap-2 mt-4">
                  <button onClick={() => newEntries.length > 1 && removeEntry(idx)} className={`px-4 py-1.5 rounded transition cursor-pointer font-medium ${newEntries.length === 1 ? 'bg-gray-400 cursor-not-allowed text-gray-600' : 'bg-red-500 hover:bg-red-600 text-white shadow-sm hover:shadow-md'}`} disabled={newEntries.length === 1}>
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <button onClick={addNewEntry} className="mb-6 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-lg cursor-pointer font-medium shadow-sm hover:shadow-md transition-all duration-200">
            + Add More Schedule
          </button>

          <div className="sticky bottom-0 left-0 bg-white mt-6 pt-6 pb-6 flex justify-between border-t border-gray-200 shadow-lg">
            <button onClick={onClose} className="bg-gray-300 hover:bg-gray-400 px-8 py-3 rounded-lg transition-all duration-200 cursor-pointer font-medium shadow-sm hover:shadow-md">Cancel</button>
            <button
              onClick={handleSave}
              disabled={isSaving || newEntries.some(entry => entry.schedules[0].slots.length === 0 || !allSlotsValid(entry))}
              className={`px-10 py-3 rounded-lg text-white font-semibold text-sm uppercase tracking-wide transition-all duration-300 cursor-pointer flex items-center gap-3 shadow-lg hover:shadow-xl ${isSaving || newEntries.some(entry => entry.schedules[0].slots.length === 0 || !allSlotsValid(entry)) ? 'bg-gray-400 cursor-not-allowed transform-none' : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 hover:-translate-y-1 active:scale-95'}`}
            >
              {isSaving ? (<><BeatLoader size={8} color="white" />Saving Schedules...</>) : ('Save All Schedules')}
            </button>
          </div>
        </div>
      </div>

      {bulkUploadOpen && (
        <BulkUpload isOpen={bulkUploadOpen} onClose={() => setBulkUploadOpen(false)} onFileUpload={handleBulkStudentUpload} />
      )}

      {/* ── STUDENT DETAILS OVERLAY ───────────────────────────────────────── */}
      {selectedSchedule && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-8xl h-[95vh] overflow-y-auto relative m-4">

            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Schedule Students</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {UTCDateTimeFormat(selectedSchedule.start_date)} → {UTCDateTimeFormat(selectedSchedule.end_date)}
                </p>
              </div>
              <CloseButton onClick={() => setSelectedSchedule(null)} />
            </div>

            <ExamNameStrip name={examName} institute={instituteName} />

            {scheduleStudentsLoading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <BeatLoader size={10} color="#2563eb" />
                <p className="text-sm text-gray-500">Loading student data…</p>
              </div>
            ) : (
              <>
                {/* 5 distinct count cards — Ongoing and Terminated split out.
                    "Not Scheduled" remains as an informational count card
                    only; those students are no longer selectable/assignable
                    from this panel — use the "Non Schedule Students" button
                    on the schedule row instead. */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                  <CountCard icon={FaClock} count={countNotStarted} label="Not Started" colorClass="bg-sky-50 border-sky-200 text-sky-700" />
                  <CountCard icon={FaCheckCircle} count={countCompleted} label="Completed" colorClass="bg-emerald-50 border-emerald-200 text-emerald-700" />
                  <CountCard icon={FaSatelliteDish} count={countOngoing} label="Ongoing" colorClass="bg-blue-50 border-blue-200 text-blue-700" />
                  <CountCard icon={FaSkullCrossbones} count={countTerminated} label="Terminated" colorClass="bg-red-50 border-red-200 text-red-700" />
                  {/* <CountCard icon={FaCalendarTimes} count={countNotScheduled} label="Not Scheduled" colorClass="bg-slate-50 border-slate-200 text-slate-600" /> */}
                </div>

                {/* Frontend-only freshness indicator — no polling, just a
                    locally-ticking clock computed from lastFetchedAt. */}
                <div className="flex items-center justify-between mb-5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                    {dataAgeSeconds !== null
                      ? `Data fetched ${formatSecondsAgo(dataAgeSeconds)}`
                      : 'Data not yet fetched'}
                  </span>
                  <button
                    onClick={handleRefreshStudents}
                    disabled={isRefreshing}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all cursor-pointer
                      ${isRefreshing
                        ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-white border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-400 hover:shadow-sm active:scale-95'
                      }`}
                  >
                    {isRefreshing ? (
                      <><BeatLoader size={6} color="#2563eb" /><span>Refreshing…</span></>
                    ) : (
                      <><FaSyncAlt className="w-3.5 h-3.5" /><span>Refresh Now</span></>
                    )}
                  </button>
                </div>

                {isScheduleOver && (
                  <div className="mb-5 flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <FaExclamationTriangle className="text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-amber-800">Schedule has ended</p>
                      <p className="text-xs text-amber-700 mt-0.5">
                        This schedule window is over. You can still view enrolled students and re‑assign suspended students to this schedule if needed.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* LEFT — Enrolled students */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50 border-b border-gray-200 flex items-center gap-2">
                      <FaEye className="text-slate-500 w-4 h-4" />
                      <h4 className="text-sm font-semibold text-gray-800">Enrolled in This Schedule</h4>
                      <span className="ml-auto text-xs font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                        {leftPanelStudents.length}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-gray-500 mb-3">
                        Students assigned to this schedule with status "Not Started" or "Completed".
                      </p>
                      {leftPanelStudents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                          <FaUsers className="w-8 h-8 mb-2 opacity-40" />
                          <p className="text-sm">No enrolled students found.</p>
                        </div>
                      ) : (
                        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                          {leftPanelStudents.map((s) => {
                            const statusType = getStudentStatusType(s);
                            return (
                              <div key={s.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-gray-100 bg-white hover:bg-gray-50 transition-colors">
                                <div className="flex-1 min-w-0 mr-2">
                                  <p className="text-sm font-semibold text-gray-800">{s.firstName} {s.lastName}</p>
                                  <p className="text-xs text-gray-500">{s.email}</p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <StatusBadge type={statusType} />
                                  <button
                                    title="View student answers"
                                    onClick={() => setAnswersModalStudent(s)}
                                    className="
                                      flex items-center justify-center w-7 h-7 rounded-lg
                                      bg-indigo-50 text-indigo-500 border border-indigo-100
                                      hover:bg-indigo-600 hover:text-white hover:border-indigo-600
                                      active:scale-95 transition-all duration-150 cursor-pointer
                                      shadow-sm hover:shadow-md
                                    "
                                  >
                                    <FaClipboardList className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    title="View proctoring evidences"
                                    onClick={() => setProctoringEvidenceStudent(s)}
                                    className="
                                      flex items-center justify-center w-7 h-7 rounded-lg
                                      bg-slate-50 text-slate-600 border border-slate-200
                                      hover:bg-slate-800 hover:text-white hover:border-slate-800
                                      active:scale-95 transition-all duration-150 cursor-pointer
                                      shadow-sm hover:shadow-md
                                    "
                                  >
                                    <FaShieldAlt className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT — (Re)assign students — excludes not-scheduled */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-green-50 border-b border-green-100 flex items-center gap-2">
                      <FaUserPlus className="text-green-600 w-4 h-4" />
                      <h4 className="text-sm font-semibold text-gray-800">Available for (Re)Assignment</h4>
                      <div className="ml-auto flex items-center gap-2">
                        <span className="text-xs font-semibold bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
                          {filteredRightPanelStudents.length}
                          {rightPanelFilter !== 'all' && (
                            <span className="text-green-600 font-normal"> / {rightPanelStudents.length}</span>
                          )}
                        </span>
                        <button
                          onClick={handleToggleSelectAllRight}
                          className="text-xs px-3 py-1 rounded-full border border-green-500 text-green-700 hover:bg-green-100 font-medium cursor-pointer transition-colors"
                        >
                          {isFilteredAllSelected ? 'Unselect All' : 'Select All'}
                        </button>
                      </div>
                    </div>

                    {/* filter pill row */}
                    <div className="px-4 pt-3 pb-1 flex items-center gap-1.5 flex-wrap border-b border-gray-100">
                      {RIGHT_PANEL_FILTERS.map((f) => {
                        const isActive = rightPanelFilter === f.value;
                        const count = f.value === 'all'
                          ? rightPanelStudents.length
                          : f.value === 'ongoing'
                            ? rightPanelStudents.filter(s => s.reasons.some(r => r === 'ongoing_current' || r === 'ongoing_previous')).length
                            : f.value === 'terminated'
                              ? rightPanelStudents.filter(s => s.reasons.some(r => r === 'terminated_current' || r === 'terminated_previous')).length
                              : rightPanelStudents.filter(s => s.reasons.some(r => r === 'completed_current' || r === 'completed_previous')).length;

                        return (
                          <button
                            key={f.value}
                            onClick={() => {
                              setRightPanelFilter(f.value);
                              setSelectAllRight(false);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition-all cursor-pointer
                              ${isActive
                                ? 'bg-green-600 text-white border-green-600 shadow-sm'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-green-400 hover:text-green-700'
                              }`}
                          >
                            {f.label}
                            <span className={`text-[10px] font-semibold ${isActive ? 'text-green-100' : 'text-gray-400'}`}>
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-4">
                      <p className="text-xs text-gray-500 mb-3">
                        Includes students ongoing/terminated on any schedule, and those who have completed a schedule. Suspended students can be resumed or restarted. To assign students who aren't scheduled at all, use the "Non Schedule Students" button on the schedule row.
                      </p>

                      {filteredRightPanelStudents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                          <FaCheckCircle className="w-8 h-8 mb-2 opacity-40" />
                          <p className="text-sm">
                            {rightPanelFilter === 'all'
                              ? 'All students are already assigned.'
                              : `No "${RIGHT_PANEL_FILTERS.find(f => f.value === rightPanelFilter)?.label}" students found.`}
                          </p>
                        </div>
                      ) : (
                        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                          {filteredRightPanelStudents.map((s) => {
                            const isSelected = selectedStudentIdsForThisSchedule.includes(s.id);
                            const isSuspended = isSuspendedStudent(s);
                            const currentChoice = resumeRestartChoices[s.id] || 'resume';

                            // Base seconds captured at fetch time, plus
                            // however many seconds have ticked by since then
                            // — computed entirely on the frontend, no re-fetch.
                            const isOngoingHere = s.reasons.includes('ongoing_current');
                            const lastActiveSeconds = isOngoingHere
                              ? getEffectiveSecondsAgo(s.currentSchedule?.last_seen_diff_seconds)
                              : null;

                            return (
                              <div
                                key={s.id}
                                className={`flex items-start gap-3 px-3 py-2.5 rounded-lg border transition-all ${isSelected
                                  ? 'bg-green-50 border-green-400 shadow-sm'
                                  : 'bg-white border-gray-100 hover:bg-gray-50 hover:border-gray-200'
                                  }`}
                              >
                                {/* checkbox + info */}
                                <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleToggleStudent(s.id, s)}
                                    className="h-4 w-4 rounded text-green-600 accent-green-600 flex-shrink-0 mt-0.5"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-800 truncate">{s.firstName} {s.lastName}</p>
                                    <p className="text-xs text-gray-500 truncate">{s.email}</p>
                                    {s.reasons && s.reasons.length > 0 && (
                                      <div className="mt-1 flex flex-wrap items-center gap-1">
                                        {s.reasons.map((r, i) => {
                                          const tagMap = {
                                            ongoing_current: 'bg-blue-100 text-blue-700',
                                            ongoing_previous: 'bg-sky-100 text-sky-700',
                                            terminated_current: 'bg-red-100 text-red-700',
                                            terminated_previous: 'bg-rose-100 text-rose-700',
                                            completed_current: 'bg-emerald-100 text-emerald-700',
                                            completed_previous: 'bg-teal-100 text-teal-700',
                                            // legacy fallback tags (older backend responses)
                                            suspended_current: 'bg-amber-100 text-amber-700',
                                            suspended_previous: 'bg-orange-100 text-orange-700',
                                          };
                                          const labelMap = {
                                            ongoing_current: 'Ongoing on this schedule',
                                            ongoing_previous: 'Ongoing on previous schedule',
                                            terminated_current: 'Terminated on this schedule',
                                            terminated_previous: 'Terminated on previous schedule',
                                            completed_current: 'Completed this schedule',
                                            completed_previous: 'Completed a previous schedule',
                                            suspended_current: 'Ongoing / Terminated on this schedule',
                                            suspended_previous: 'Ongoing / Terminated on previous schedule',
                                          };
                                          return (
                                            <span key={i} className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${tagMap[r] || 'bg-gray-100 text-gray-600'}`}>
                                              {labelMap[r] || r}
                                            </span>
                                          );
                                        })}
                                        {/* Last-activity indicator for Ongoing students */}
                                        <LastActivityLabel seconds={lastActiveSeconds} />
                                      </div>
                                    )}

                                    {/* ── Resume / Restart inline toggle (visible when selected + suspended) ── */}
                                    {isSelected && isSuspended && (
                                      <div className="mt-2 flex items-center gap-1">
                                        <span className="text-[10px] text-gray-500 mr-1 font-medium">Mode:</span>
                                        <button
                                          onClick={(e) => { e.preventDefault(); handleResumeRestartToggle(s.id, 'resume'); }}
                                          className={`flex items-center gap-1 px-2.5 py-0.5 rounded-l-md border text-[11px] font-semibold transition-all cursor-pointer
                                            ${currentChoice === 'resume'
                                              ? 'bg-green-600 text-white border-green-600'
                                              : 'bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-700'
                                            }`}
                                        >
                                          <FaPlay className="w-2.5 h-2.5" /> Resume
                                        </button>
                                        <button
                                          onClick={(e) => { e.preventDefault(); handleResumeRestartToggle(s.id, 'restart'); }}
                                          className={`flex items-center gap-1 px-2.5 py-0.5 rounded-r-md border-t border-r border-b text-[11px] font-semibold transition-all cursor-pointer
                                            ${currentChoice === 'restart'
                                              ? 'bg-red-600 text-white border-red-600'
                                              : 'bg-white text-gray-600 border-gray-300 hover:border-red-400 hover:text-red-700'
                                            }`}
                                        >
                                          <FaRedo className="w-2.5 h-2.5" /> Restart
                                        </button>
                                      </div>
                                    )}

                                    {/* ── Forced restart label for non-suspended selected students ── */}
                                    {isSelected && !isSuspended && (
                                      <div className="mt-2">
                                        <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                          ↺ Will Restart
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </label>

                                {/* right icons */}
                                <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
                                  <FaCheckCircle className={`w-4 h-4 transition-colors ${isSelected ? 'text-green-500' : 'text-gray-200'}`} />
                                  <button
                                    title="View student answers"
                                    onClick={() => setAnswersModalStudent(s)}
                                    className="
                                      flex items-center justify-center w-7 h-7 rounded-lg
                                      bg-indigo-50 text-indigo-500 border border-indigo-100
                                      hover:bg-indigo-600 hover:text-white hover:border-indigo-600
                                      active:scale-95 transition-all duration-150 cursor-pointer
                                      shadow-sm hover:shadow-md
                                    "
                                  >
                                    <FaClipboardList className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    title="View proctoring evidences"
                                    onClick={() => setProctoringEvidenceStudent(s)}
                                    className="
                                      flex items-center justify-center w-7 h-7 rounded-lg
                                      bg-slate-50 text-slate-600 border border-slate-200
                                      hover:bg-slate-800 hover:text-white hover:border-slate-800
                                      active:scale-95 transition-all duration-150 cursor-pointer
                                      shadow-sm hover:shadow-md
                                    "
                                  >
                                    <FaShieldAlt className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Assign button */}
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-xs text-gray-500">
                          {selectedStudentIdsForThisSchedule.length > 0
                            ? `${selectedStudentIdsForThisSchedule.length} student(s) selected`
                            : 'Select students to assign'}
                        </p>
                        <button
                          onClick={handleSubmitSelectedStudents}
                          disabled={selectedStudentIdsForThisSchedule.length === 0}
                          className={`flex items-center gap-2 px-5 py-2 rounded-lg text-white text-sm font-semibold shadow-sm cursor-pointer transition-all ${selectedStudentIdsForThisSchedule.length === 0
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500 shadow-none'
                            : 'bg-green-600 hover:bg-green-700 hover:shadow-md active:scale-95'
                            }`}
                        >
                          <FaUserPlus className="w-3.5 h-3.5" />
                          Assign ({selectedStudentIdsForThisSchedule.length})
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SchedulePopup;