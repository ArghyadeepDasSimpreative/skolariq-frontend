import { useEffect, useState, useMemo } from "react";
import { getSlotStudents, getSlotsPerSchedule } from "../api/exam/examApi";
import { FiX, FiChevronDown } from "react-icons/fi";
import { ClipLoader } from "react-spinners";

const STATUS_CONFIG = {
  0: {
    label: "Not Started",
    className: "bg-slate-100 text-slate-600 border border-slate-200",
  },
  1: {
    label: "Ongoing / Terminated",
    className: "bg-amber-100 text-amber-800 border border-amber-200",
  },
  2: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  },
};

const PAGE_SIZE = 10;

const COL_WIDTHS = "grid-cols-[40px_1fr_1fr_120px_110px]";

// Format a date string as readable, but neutralize automatic timezone shift
const formatDateNoTz = (value, withTime = true) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value; // fallback to raw if invalid

  // "Freeze" the wall-clock value by cancelling out the local timezone offset
  d.setMinutes(d.getMinutes() + d.getTimezoneOffset());

  if (withTime) {
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function SlotStudentsPopup({ scheduleId, onClose }) {
  const [slots, setSlots] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [students, setStudents] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [slotSelectOpen, setSlotSelectOpen] = useState(false);

  // NEW: status filter: "all" | "0" | "1" | "2"
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchSlots = async () => {
      if (!scheduleId) return;
      setSlotsLoading(true);
      setError("");
      try {
        const res = await getSlotsPerSchedule(scheduleId);
        setSlots(res?.data || []);
        setSchedule(res?.schedule || null);
        if (res?.data?.length > 0) {
          setSelectedSlotId(res.data[0].id);
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to fetch slots");
      } finally {
        setSlotsLoading(false);
      }
    };
    fetchSlots();
  }, [scheduleId]);

  useEffect(() => {
    const fetchStudents = async () => {
      if (!selectedSlotId) {
        setStudents([]);
        return;
      }
      setStudentsLoading(true);
      setError("");
      setPage(1);
      try {
        const res = await getSlotStudents(selectedSlotId);
        setStudents(res?.students || []);
      } catch (err) {
        setError(
          err?.response?.data?.message || "Failed to fetch slot students"
        );
        setStudents([]);
      } finally {
        setStudentsLoading(false);
      }
    };
    fetchStudents();
  }, [selectedSlotId]);

  const currentSlot = useMemo(
    () => slots.find((s) => s.id === Number(selectedSlotId)) || null,
    [slots, selectedSlotId]
  );

  // Apply status filter before pagination
  const filteredStudents = useMemo(() => {
    if (statusFilter === "all") return students;
    const statusNum = Number(statusFilter);
    return students.filter((s) => s.participation_status === statusNum);
  }, [students, statusFilter]);

  const totalPages = useMemo(
    () =>
      filteredStudents.length === 0
        ? 1
        : Math.ceil(filteredStudents.length / PAGE_SIZE),
    [filteredStudents.length]
  );

  const pagedStudents = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, page]);

  const handleChangeSlot = (id) => {
    setSelectedSlotId(id);
    setSlotSelectOpen(false);
    setStatusFilter("all");
    setPage(1);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  if (slotsLoading) {
    return (
      <div className="bg-white w-full max-w-5xl min-h-[30vh] max-h-[90vh] rounded-2xl shadow-2xl flex flex-col items-center justify-center gap-3 border border-slate-100">
        <ClipLoader size={28} color="#4f46e5" />
        <p className="text-xs text-slate-500 font-medium">Loading slots…</p>
      </div>
    );
  }

  return (
    <div className="bg-white w-full max-w-5xl min-h-[60vh] max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-sm border border-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-violet-600">
        <div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Slot Students – Schedule #{scheduleId}
          </h2>
          {schedule && (
            <p className="text-[11px] text-indigo-100 mt-0.5">
              {formatDateNoTz(schedule.start_date, true)} –{" "}
              {formatDateNoTz(schedule.end_date, true)}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="ml-4 w-8 h-8 flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-colors"
        >
          <FiX size={16} />
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2.5 px-5 py-3 bg-red-50 border-b border-red-200">
          <p className="text-xs text-red-700 font-semibold flex-1">{error}</p>
          <button
            className="text-red-400 hover:text-red-600 text-xs"
            onClick={() => setError("")}
          >
            Clear
          </button>
        </div>
      )}

      {/* Body */}
      <div className="flex flex-col px-5 pt-4 pb-3 gap-3 flex-1 min-h-0">
        {/* Slot selector row */}
        <div className="flex items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
              Slot
            </span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSlotSelectOpen((v) => !v)}
                className="min-w-[240px] inline-flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50/40 transition-all"
              >
                <span className="truncate">
                  {currentSlot
                    ? `Slot #${currentSlot.id} • ${formatDateNoTz(
                      currentSlot.slot_start_time,
                      true
                    )} – ${formatDateNoTz(
                      currentSlot.slot_end_time,
                      true
                    )}`
                    : "Select a slot"}
                </span>
                <FiChevronDown
                  className={`ml-2 flex-shrink-0 text-slate-400 transition-transform ${slotSelectOpen ? "rotate-180" : ""
                    }`}
                  size={14}
                />
              </button>

              {slotSelectOpen && (
                <div className="absolute z-20 mt-1 w-full max-h-64 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg text-xs">
                  {slots.length === 0 && (
                    <div className="px-3 py-2 text-slate-400 text-[11px]">
                      No slots configured.
                    </div>
                  )}
                  {slots.map((slot) => {
                    const isActive = Number(selectedSlotId) === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleChangeSlot(slot.id)}
                        className={`w-full text-left px-3 py-2 flex flex-col gap-0.5 hover:bg-indigo-50 ${isActive ? "bg-indigo-50" : ""
                          }`}
                      >
                        <span className="font-semibold text-slate-700">
                          Slot #{slot.id}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateNoTz(slot.slot_start_time, true)} –{" "}
                          {formatDateNoTz(slot.slot_end_time, true)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Status filter + total students (right side) */}
          <div className="ml-auto flex items-end gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.12em]">
                Status
              </span>
              <select
                value={statusFilter}
                onChange={handleStatusFilterChange}
                className="text-[11px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-indigo-300 hover:bg-indigo-50/40 transition-all min-w-[150px]"
              >
                <option value="all">All</option>
                <option value="0">Not Started</option>
                <option value="1">Ongoing / Terminated</option>
                <option value="2">Completed</option>
              </select>
            </div>

            <div className="pb-0.5 text-[11px] text-slate-500">
              Total students:{" "}
              <span className="font-semibold text-slate-700">
                {filteredStudents.length}
              </span>
            </div>
          </div>
        </div>

        {/* Students table */}
        <div className="flex-1 border border-slate-100 rounded-xl overflow-hidden flex flex-col min-h-0">
          {studentsLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 bg-slate-50">
              <ClipLoader size={22} color="#4f46e5" />
              <p className="text-[11px] text-slate-500">Loading students…</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 bg-slate-50">
              <p className="text-xs text-slate-500 font-medium">
                No students mapped to this slot.
              </p>
            </div>
          ) : (
            <>
              {/* Fixed-layout table using a single <table> with colgroup */}
              <div className="flex-1 overflow-auto">
                <table className="w-full text-[11px] table-fixed border-collapse">
                  <colgroup>
                    <col style={{ width: "44px" }} />
                    <col style={{ width: "22%" }} />
                    <col style={{ width: "30%" }} />
                    <col style={{ width: "18%" }} />
                    <col style={{ width: "18%" }} />
                  </colgroup>
                  <thead className="sticky top-0 z-10 bg-slate-50">
                    <tr>
                      {["#", "Name", "Email", "Phone", "Status"].map((h) => (
                        <th
                          key={h}
                          className="px-3 py-2.5 text-left font-semibold text-slate-500 uppercase tracking-[0.12em] border-b border-slate-100 truncate"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedStudents.map((row, idx) => {
                      const s = row.student || {};
                      const statusCfg =
                        STATUS_CONFIG[row.participation_status] ??
                        STATUS_CONFIG[0];
                      return (
                        <tr
                          key={row.slot_mapping_id || `${row.student_id}-${idx}`}
                          className={
                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                          }
                        >
                          <td className="px-3 py-2.5 align-top text-slate-400">
                            {(page - 1) * PAGE_SIZE + idx + 1}
                          </td>
                          <td className="px-3 py-2.5 align-top">
                            <div className="font-semibold text-slate-700 truncate">
                              {s.first_name} {s.last_name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              ID: {row.student_id}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 align-top text-slate-600 truncate">
                            {s.email}
                          </td>
                          <td className="px-3 py-2.5 align-top text-slate-600 truncate">
                            {s.phone_number}
                          </td>
                          <td className="px-3 py-2.5 align-top">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${statusCfg.className}`}
                            >
                              {statusCfg.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-white flex-shrink-0">
                <span className="text-[11px] text-slate-500">
                  Page{" "}
                  <span className="font-semibold text-slate-700">{page}</span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-700">
                    {totalPages}
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    className="px-2.5 py-1 rounded-md border border-slate-200 text-[11px] text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Prev
                  </button>
                  <button
                    className="px-2.5 py-1 rounded-md border border-slate-200 text-[11px] text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={page === totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}