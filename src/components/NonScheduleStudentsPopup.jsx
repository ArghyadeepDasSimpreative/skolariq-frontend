import { useEffect, useState, useMemo } from "react";
import { FiSearch } from "react-icons/fi";
import { ClipLoader, BeatLoader } from "react-spinners";
import { toast } from "react-toastify";
import {
    getNotScheduledStudentsBySchedule,
    addStudentsToSchedule,
} from "../api/assessment/assessmentApi";

const PAGE_SIZE = 10;

export default function NonScheduleStudentsPopup({
    scheduleId,
    onClose,
    onAssigned,
}) {
    const [loading, setLoading] = useState(true);
    const [assigning, setAssigning] = useState(false);
    const [error, setError] = useState("");

    const [scheduleInfo, setScheduleInfo] = useState(null);
    const [examInfo, setExamInfo] = useState(null);
    const [students, setStudents] = useState([]);
    const [notScheduledCount, setNotScheduledCount] = useState(0);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedIds, setSelectedIds] = useState([]);
    const [page, setPage] = useState(1);

    const formatLiteralDateTime = (value) => {
        if (!value) return "";

        const rawValue = String(value).trim();

        const match = rawValue.match(
            /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/
        );

        if (!match) return rawValue;

        const [, year, month, day, hourValue, minute] = match;

        const monthNames = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
        ];

        const monthIndex = Number(month) - 1;
        const hour24 = Number(hourValue);

        if (
            monthIndex < 0 ||
            monthIndex > 11 ||
            Number.isNaN(hour24) ||
            hour24 < 0 ||
            hour24 > 23
        ) {
            return rawValue;
        }

        const period = hour24 >= 12 ? "PM" : "AM";
        const hour12 = hour24 % 12 || 12;

        return `${day} ${monthNames[monthIndex]} ${year}, ${String(
            hour12
        ).padStart(2, "0")}:${minute} ${period}`;
    };

    useEffect(() => {
        const fetchNonScheduledStudents = async () => {
            if (!scheduleId) {
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            try {
                const res = await getNotScheduledStudentsBySchedule(scheduleId);

                if (res?.success) {
                    setScheduleInfo(res.schedule || null);
                    setExamInfo(res.exam || null);
                    setStudents(Array.isArray(res.students) ? res.students : []);
                    setNotScheduledCount(
                        res.not_scheduled_student_count ??
                        (Array.isArray(res.students) ? res.students.length : 0)
                    );
                } else {
                    setError(
                        res?.message || "Failed to fetch non-scheduled students."
                    );
                    setStudents([]);
                    setNotScheduledCount(0);
                }
            } catch (err) {
                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to fetch non-scheduled students."
                );
                setStudents([]);
                setNotScheduledCount(0);
            } finally {
                setLoading(false);
            }
        };

        fetchNonScheduledStudents();
    }, [scheduleId]);

    const filteredStudents = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();

        if (!term) return students;

        return students.filter((student) => {
            const name = `${student.first_name || ""} ${student.last_name || ""
                }`.toLowerCase();
            const email = String(student.email || "").toLowerCase();
            const phone = String(student.phone_number || "").toLowerCase();
            const department = String(student.department || "").toLowerCase();
            const stream = String(student.stream?.name || "").toLowerCase();

            return (
                name.includes(term) ||
                email.includes(term) ||
                phone.includes(term) ||
                department.includes(term) ||
                stream.includes(term)
            );
        });
    }, [students, searchTerm]);

    const totalPages = useMemo(() => {
        return filteredStudents.length === 0
            ? 1
            : Math.ceil(filteredStudents.length / PAGE_SIZE);
    }, [filteredStudents.length]);

    const pagedStudents = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return filteredStudents.slice(start, start + PAGE_SIZE);
    }, [filteredStudents, page]);

    useEffect(() => {
        setPage(1);
    }, [searchTerm]);

    useEffect(() => {
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [page, totalPages]);

    const isAllFilteredSelected =
        filteredStudents.length > 0 &&
        filteredStudents.every((student) =>
            selectedIds.includes(student.id)
        );

    const handleToggleStudent = (id) => {
        setSelectedIds((previousIds) =>
            previousIds.includes(id)
                ? previousIds.filter((studentId) => studentId !== id)
                : [...previousIds, id]
        );
    };

    const handleToggleSelectAllFiltered = () => {
        const filteredIds = filteredStudents.map((student) => student.id);

        if (isAllFilteredSelected) {
            setSelectedIds((previousIds) =>
                previousIds.filter((id) => !filteredIds.includes(id))
            );
        } else {
            setSelectedIds((previousIds) =>
                Array.from(new Set([...previousIds, ...filteredIds]))
            );
        }
    };

    const handleAssign = async () => {
        if (!scheduleId) {
            toast.error("No schedule selected.");
            return;
        }

        if (selectedIds.length === 0) {
            toast.error("Please select at least one student.");
            return;
        }

        setAssigning(true);

        const toastId = toast.loading(
            "Assigning students to schedule..."
        );

        try {
            const payload = {
                restart: [...selectedIds],
            };

            const res = await addStudentsToSchedule(scheduleId, payload);
            const assigned = Array.isArray(res?.assigned) ? res.assigned : [];
            const errors = Array.isArray(res?.errors) ? res.errors : [];

            if (res?.success !== false && errors.length === 0) {
                toast.update(toastId, {
                    render: `Assigned ${assigned.length || selectedIds.length
                        } student(s) to the schedule.`,
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
                    closeOnClick: true,
                });
            } else if (assigned.length > 0 && errors.length > 0) {
                toast.update(toastId, {
                    render: `Assigned ${assigned.length} student(s), ${errors.length} failed.`,
                    type: "warning",
                    isLoading: false,
                    autoClose: 4000,
                    closeOnClick: true,
                });
            } else if (errors.length > 0) {
                toast.update(toastId, {
                    render:
                        res?.message ||
                        errors[0]?.reason ||
                        "Failed to assign all selected students.",
                    type: "error",
                    isLoading: false,
                    autoClose: 4000,
                    closeOnClick: true,
                });
            } else {
                toast.update(toastId, {
                    render:
                        res?.message ||
                        "Failed to assign selected students.",
                    type: "error",
                    isLoading: false,
                    autoClose: 4000,
                    closeOnClick: true,
                });
            }

            const successfullyAssignedIds =
                assigned.length > 0
                    ? assigned
                        .map((item) =>
                            typeof item === "object"
                                ? item.studentId ?? item.id
                                : item
                        )
                        .filter(
                            (id) =>
                                id !== undefined &&
                                id !== null &&
                                id !== ""
                        )
                    : res?.success !== false && errors.length === 0
                        ? [...selectedIds]
                        : [];

            if (successfullyAssignedIds.length > 0) {
                const assignedIdSet = new Set(
                    successfullyAssignedIds.map((id) => String(id))
                );

                setStudents((previousStudents) =>
                    previousStudents.filter(
                        (student) =>
                            !assignedIdSet.has(String(student.id))
                    )
                );

                setSelectedIds((previousIds) =>
                    previousIds.filter(
                        (id) => !assignedIdSet.has(String(id))
                    )
                );

                setNotScheduledCount((previousCount) =>
                    Math.max(
                        0,
                        previousCount - successfullyAssignedIds.length
                    )
                );
            }

            if (
                successfullyAssignedIds.length > 0 &&
                typeof onAssigned === "function"
            ) {
                onAssigned();
            }
        } catch (err) {
            toast.update(toastId, {
                render:
                    err?.response?.data?.message ||
                    err?.message ||
                    "Error assigning students to schedule.",
                type: "error",
                isLoading: false,
                autoClose: 4000,
                closeOnClick: true,
            });
        } finally {
            setAssigning(false);
        }
    };

    return (
        <div
            className="w-full flex flex-col"
            style={{ maxHeight: "82vh" }}
        >
            <div className="px-6 pt-6 pb-4 border-b border-gray-200 flex-shrink-0">
                <div className="min-w-0">
                    <h2 className="text-base font-bold text-gray-900">
                        Non Scheduled Students
                    </h2>

                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                        {examInfo?.name ? `${examInfo.name} — ` : ""}
                        {/* Schedule #{scheduleId} */}
                        {scheduleInfo?.start_date
                            ? ` • ${formatLiteralDateTime(
                                scheduleInfo.start_date
                            )}`
                            : ""}
                    </p>

                    {(scheduleInfo?.start_date ||
                        scheduleInfo?.end_date) && (
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                                {scheduleInfo?.start_date && (
                                    <p className="text-[11px] text-gray-600">
                                        <span className="font-semibold text-gray-700">
                                            Starts:
                                        </span>{" "}
                                        {formatLiteralDateTime(
                                            scheduleInfo.start_date
                                        )}
                                    </p>
                                )}

                                {scheduleInfo?.end_date && (
                                    <p className="text-[11px] text-gray-600">
                                        <span className="font-semibold text-gray-700">
                                            Ends:
                                        </span>{" "}
                                        {formatLiteralDateTime(
                                            scheduleInfo.end_date
                                        )}
                                    </p>
                                )}
                            </div>
                        )}
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2.5 px-6 py-3 bg-red-50 border-b border-red-200 flex-shrink-0">
                    <p className="text-xs text-red-700 font-semibold flex-1">
                        {error}
                    </p>

                    <button
                        type="button"
                        className="text-red-500 hover:text-red-700 text-xs font-semibold cursor-pointer"
                        onClick={() => setError("")}
                    >
                        Clear
                    </button>
                </div>
            )}

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 py-16">
                    <ClipLoader size={26} color="#4f46e5" />

                    <p className="text-xs text-gray-500 font-medium">
                        Loading non-scheduled students…
                    </p>
                </div>
            ) : (
                <div className="flex flex-col flex-1 min-h-0 px-6 pt-4 pb-6">
                    <div className="flex items-center gap-3 mb-3 flex-shrink-0">
                        <div className="relative flex-1 max-w-xs">
                            <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search name, email, phone…"
                                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200"
                            />
                        </div>

                        <span className="text-[11px] font-semibold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full whitespace-nowrap">
                            {filteredStudents.length}
                            {searchTerm && (
                                <span className="text-indigo-500 font-normal">
                                    {" "}
                                    / {notScheduledCount}
                                </span>
                            )}{" "}
                            not scheduled
                        </span>

                        <button
                            type="button"
                            onClick={handleToggleSelectAllFiltered}
                            disabled={filteredStudents.length === 0}
                            className="ml-auto text-xs px-3 py-1.5 rounded-lg border border-indigo-500 text-indigo-700 hover:bg-indigo-50 font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                            {isAllFilteredSelected
                                ? "Unselect All"
                                : "Select All"}
                        </button>
                    </div>

                    <div className="flex-1 min-h-0 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
                        {filteredStudents.length === 0 ? (
                            <div className="flex-1 flex flex-col items-center justify-center py-10 text-gray-400">
                                <p className="text-sm">
                                    {students.length === 0
                                        ? "All students are scheduled for this exam."
                                        : "No students match your search."}
                                </p>
                            </div>
                        ) : (
                            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                {pagedStudents.map((student) => {
                                    const isSelected =
                                        selectedIds.includes(student.id);

                                    return (
                                        <label
                                            key={student.id}
                                            className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${isSelected
                                                ? "bg-indigo-50 border-indigo-400 shadow-sm"
                                                : "bg-white border-gray-100 hover:bg-gray-50 hover:border-gray-200"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        handleToggleStudent(
                                                            student.id
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded text-indigo-600 accent-indigo-600 flex-shrink-0"
                                                />

                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-gray-800 truncate">
                                                        {student.first_name}{" "}
                                                        {student.last_name}
                                                    </p>

                                                    <p className="text-xs text-gray-500 truncate">
                                                        {student.email}
                                                        {student.phone_number
                                                            ? ` • ${student.phone_number}`
                                                            : ""}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 flex-shrink-0">
                                                {student.stream?.name && (
                                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 whitespace-nowrap">
                                                        {student.stream.name}
                                                    </span>
                                                )}

                                                {student.department && (
                                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 whitespace-nowrap">
                                                        {student.department}
                                                    </span>
                                                )}

                                                {student.student_year && (
                                                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 whitespace-nowrap">
                                                        Yr{" "}
                                                        {student.student_year}
                                                    </span>
                                                )}
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        {filteredStudents.length > PAGE_SIZE && (
                            <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-100 bg-white flex-shrink-0">
                                <span className="text-[11px] text-gray-500">
                                    Page{" "}
                                    <span className="font-semibold text-gray-700">
                                        {page}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-semibold text-gray-700">
                                        {totalPages}
                                    </span>
                                </span>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        className="px-2.5 py-1 rounded-md border border-gray-200 text-[11px] text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                        onClick={() =>
                                            setPage((currentPage) =>
                                                Math.max(
                                                    1,
                                                    currentPage - 1
                                                )
                                            )
                                        }
                                        disabled={page === 1}
                                    >
                                        Prev
                                    </button>

                                    <button
                                        type="button"
                                        className="px-2.5 py-1 rounded-md border border-gray-200 text-[11px] text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                        onClick={() =>
                                            setPage((currentPage) =>
                                                Math.min(
                                                    totalPages,
                                                    currentPage + 1
                                                )
                                            )
                                        }
                                        disabled={page === totalPages}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between flex-shrink-0">
                        <p className="text-xs text-gray-500">
                            {selectedIds.length > 0
                                ? `${selectedIds.length} student(s) selected`
                                : "Select students to assign"}
                        </p>

                        <button
                            type="button"
                            onClick={handleAssign}
                            disabled={
                                selectedIds.length === 0 || assigning
                            }
                            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-white text-sm font-semibold shadow-sm cursor-pointer transition-all ${selectedIds.length === 0 || assigning
                                ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none"
                                : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-md active:scale-95"
                                }`}
                        >
                            {assigning ? (
                                <>
                                    <BeatLoader
                                        size={6}
                                        color="white"
                                    />
                                    Assigning…
                                </>
                            ) : (
                                `Assign (${selectedIds.length})`
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}