import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
import {
    FaEye,
    FaEdit,
    FaCalendarAlt,
    FaToggleOn,
    FaToggleOff,
    FaRegClone,
    FaInfoCircle,
} from 'react-icons/fa';
import { IoNewspaperOutline } from 'react-icons/io5';
import { HiDotsVertical } from 'react-icons/hi';
import { TbMultiplier1X } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import ModalComponent from './Modal';
import {
    getExamBasicDetails,
    updateExamBasicDetails,
} from '../api/exam/examApi';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const pad2 = n => String(n).padStart(2, '0');

// Parses "YYYY-MM-DDTHH:MM(:SS)?(.sss)?Z?" style strings by reading the raw
// digits directly. Deliberately avoids `new Date(...)`, since that applies
// the browser's local timezone offset when you later read back getHours()/
// getDate() etc. This keeps the displayed value identical to what the API sent.
const parseApiDateTime = isoString => {
    if (!isoString) return null;

    const match = String(isoString).match(
        /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/
    );

    if (!match) return null;

    const [, year, month, day, hours, minutes] = match;

    return {
        year: Number(year),
        month: Number(month),
        day: Number(day),
        hours: Number(hours),
        minutes: Number(minutes),
    };
};

const formatDateTimeParts = parts => {
    if (!parts) return 'Not available';

    const { year, month, day, hours, minutes } = parts;
    const monthName = MONTHS[month - 1] || '';
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';

    return `${day} ${monthName} ${year}, ${h12}:${pad2(minutes)} ${ampm}`;
};

// Builds the exact string sent back to the update API. No Z suffix, no
// timezone math — just the same numbers the picker is showing.
const partsToApiString = parts => {
    if (!parts) return '';

    const { year, month, day, hours, minutes } = parts;
    return `${year}-${pad2(month)}-${pad2(day)}T${pad2(hours)}:${pad2(minutes)}`;
};

// Calendar-grid helpers. These use `new Date(year, month, day)` with plain
// numeric arguments (not parsing a string), which is just local calendar
// arithmetic and carries no timezone-shift risk.
const daysInMonth = (year, month) => new Date(year, month, 0).getDate();
const firstWeekdayOfMonth = (year, month) => new Date(year, month - 1, 1).getDay();

function DateTimePicker({ value, onChange }) {
    const [open, setOpen] = useState(false);
    const [viewYear, setViewYear] = useState(value?.year || new Date().getFullYear());
    const [viewMonth, setViewMonth] = useState(value?.month || new Date().getMonth() + 1);
    const containerRef = useRef(null);

    useEffect(() => {
        if (value) {
            setViewYear(value.year);
            setViewMonth(value.month);
        }
    }, [value?.year, value?.month]);

    useEffect(() => {
        const handleClick = e => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    if (!value) return null;

    const changeMonth = delta => {
        let m = viewMonth + delta;
        let y = viewYear;
        if (m < 1) { m = 12; y -= 1; }
        if (m > 12) { m = 1; y += 1; }
        setViewMonth(m);
        setViewYear(y);
    };

    const selectDay = day => onChange({ ...value, year: viewYear, month: viewMonth, day });

    const h12 = value.hours % 12 === 0 ? 12 : value.hours % 12;
    const ampm = value.hours >= 12 ? 'PM' : 'AM';

    const setH12 = h => {
        let hours24 = h % 12;
        if (ampm === 'PM') hours24 += 12;
        onChange({ ...value, hours: hours24 });
    };

    const setMinutes = minutes => onChange({ ...value, minutes });

    const toggleAmPm = () => {
        let hours24 = value.hours;
        if (ampm === 'AM') hours24 += 12;
        else hours24 -= 12;
        onChange({ ...value, hours: ((hours24 % 24) + 24) % 24 });
    };

    const totalDays = daysInMonth(viewYear, viewMonth);
    const startWeekday = firstWeekdayOfMonth(viewYear, viewMonth);
    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="w-full h-[38px] flex items-center justify-between rounded-md border border-[#D5D7DA] bg-white px-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
                <span>{formatDateTimeParts(value)}</span>
                <FaCalendarAlt size={13} className="text-gray-400 flex-shrink-0" />
            </button>

            {open && (
                <div className="absolute z-50 mt-1 w-[280px] rounded-lg border border-gray-200 bg-white shadow-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                        <button
                            type="button"
                            onClick={() => changeMonth(-1)}
                            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-500"
                        >
                            ‹
                        </button>
                        <span className="text-sm font-semibold text-gray-800">
                            {MONTHS[viewMonth - 1]} {viewYear}
                        </span>
                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-500"
                        >
                            ›
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-y-1 mb-1">
                        {WEEKDAYS.map(w => (
                            <div key={w} className="text-[10px] font-medium text-gray-400 text-center">
                                {w}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-y-1">
                        {cells.map((day, i) => {
                            const isSelected =
                                day && viewYear === value.year && viewMonth === value.month && day === value.day;

                            return (
                                <div key={i} className="flex items-center justify-center">
                                    {day ? (
                                        <button
                                            type="button"
                                            onClick={() => selectDay(day)}
                                            className={`w-7 h-7 text-xs rounded-full transition-colors duration-100 ${isSelected
                                                ? 'bg-blue-600 text-white font-semibold'
                                                : 'text-gray-700 hover:bg-gray-100'
                                                }`}
                                        >
                                            {day}
                                        </button>
                                    ) : (
                                        <span className="w-7 h-7" />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-gray-100">
                        <select
                            value={h12}
                            onChange={e => setH12(Number(e.target.value))}
                            className="h-8 rounded-md border border-gray-200 bg-white text-xs px-1.5 text-gray-700 outline-none focus:border-blue-500"
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                                <option key={h} value={h}>{pad2(h)}</option>
                            ))}
                        </select>

                        <span className="text-gray-400 text-xs">:</span>

                        <select
                            value={value.minutes}
                            onChange={e => setMinutes(Number(e.target.value))}
                            className="h-8 rounded-md border border-gray-200 bg-white text-xs px-1.5 text-gray-700 outline-none focus:border-blue-500"
                        >
                            {Array.from({ length: 60 }, (_, i) => i).map(m => (
                                <option key={m} value={m}>{pad2(m)}</option>
                            ))}
                        </select>

                        <button
                            type="button"
                            onClick={toggleAmPm}
                            className="h-8 px-2.5 rounded-md border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                            {ampm}
                        </button>
                    </div>

                    <div className="flex justify-end mt-3">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="h-7 px-3 rounded-md bg-blue-600 text-xs font-medium text-white hover:bg-blue-700"
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function ShimmerRow({ cols }) {
    return (
        <tr className="border-b border-gray-100">
            {Array.from({ length: cols + 1 }).map((_, i) => (
                <td key={i} className="px-4 py-3.5">
                    <div
                        className="h-4 rounded-md bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-shimmer bg-[length:400%_100%]"
                        style={{
                            width: i === 0 ? '70%' : i === cols ? '32px' : `${55 + Math.random() * 30}%`,
                            animationDelay: `${i * 60}ms`,
                        }}
                    />
                </td>
            ))}
        </tr>
    );
}

function ShimmerTable({ cols, rows = 8 }) {
    return (
        <>
            {Array.from({ length: rows }).map((_, i) => (
                <ShimmerRow key={i} cols={cols} />
            ))}
        </>
    );
}

function PortalMenu({ anchorEl, onClose, actions }) {
    const menuRef = useRef(null);
    const [style, setStyle] = useState({ opacity: 0, pointerEvents: 'none' });

    const calcPosition = useCallback(() => {
        if (!anchorEl || !menuRef.current) return;

        const btnRect = anchorEl.getBoundingClientRect();
        const menuRect = menuRef.current.getBoundingClientRect();

        const top = btnRect.top + btnRect.height / 2 - menuRect.height / 2;
        const left = btnRect.left - menuRect.width - 8;

        setStyle({
            position: 'fixed',
            top: Math.max(8, Math.min(top, window.innerHeight - menuRect.height - 8)),
            left: Math.max(8, left),
            opacity: 1,
            pointerEvents: 'auto',
            zIndex: 9999,
        });
    }, [anchorEl]);

    useEffect(() => {
        const id = requestAnimationFrame(calcPosition);
        return () => cancelAnimationFrame(id);
    }, [calcPosition]);

    useEffect(() => {
        const handleMouseDown = e => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target) &&
                anchorEl &&
                !anchorEl.contains(e.target)
            ) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, [onClose, anchorEl]);

    useEffect(() => {
        const close = () => onClose();

        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);

        return () => {
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [onClose]);

    return ReactDOM.createPortal(
        <div
            ref={menuRef}
            style={style}
            className="w-52 bg-white rounded-xl border border-gray-200 shadow-lg py-1 overflow-hidden transition-opacity duration-100"
        >
            {actions.map(action => (
                <React.Fragment key={action.key}>
                    {action.key === 'toggle' && <div className="my-1 border-t border-gray-100" />}

                    <button
                        type="button"
                        onClick={action.handler}
                        className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-sm transition-colors duration-100 ${action.colorClass}`}
                    >
                        <span className="flex-shrink-0">{action.icon}</span>
                        <span className="font-medium">{action.label}</span>
                    </button>
                </React.Fragment>
            ))}
        </div>,
        document.body
    );
}

function TableTeacherV2({
    columns,
    data = [],
    loading = false,

    page: externalPage,
    totalPages: externalTotalPages,
    total: externalTotal,
    onPageChange,

    onView,
    onEdit,
    onSchedule,
    onBasicDetails,
    onToggleStatus,
    onDuplicate,
    onClickSubscribe,
    onSetMultiplier,
    onBasicDetailsUpdated,
}) {

    const isServerPaginated = typeof onPageChange === 'function';

    const [internalPage, setInternalPage] = useState(1);
    const [tableData, setTableData] = useState([]);
    const [openMenu, setOpenMenu] = useState(null);

    const [basicDetailsOpen, setBasicDetailsOpen] = useState(false);
    const [basicDetailsLoading, setBasicDetailsLoading] = useState(false);
    const [basicDetailsSaving, setBasicDetailsSaving] = useState(false);
    const [basicDetails, setBasicDetails] = useState(null);
    const [basicForm, setBasicForm] = useState({
        name: '',
        end_date: null, // { year, month, day, hours, minutes } — no Date object involved
    });

    const itemsPerPage = 10;

    useEffect(() => {
        setTableData(data);
        if (!isServerPaginated) setInternalPage(1);
    }, [data, isServerPaginated]);

    const currentPage = isServerPaginated ? externalPage : internalPage;

    const totalPagesN = isServerPaginated
        ? externalTotalPages
        : Math.ceil(tableData.length / itemsPerPage);

    const totalItems = isServerPaginated ? externalTotal : tableData.length;

    const paginatedData = isServerPaginated
        ? tableData
        : tableData.slice((internalPage - 1) * itemsPerPage, internalPage * itemsPerPage);

    const closeMenu = useCallback(() => setOpenMenu(null), []);

    const statusMap = {
        0: 'Upcoming',
        1: 'Ongoing',
        2: 'Completed',
        3: 'Expired',
        4: 'Mock Test',
    };

    const goToPage = p => {
        if (p < 1 || p > totalPagesN) return;

        if (isServerPaginated) onPageChange(p);
        else setInternalPage(p);
    };

    const getStatusStyle = status => {
        switch (status?.toLowerCase()) {
            case 'upcoming':
                return 'bg-indigo-100 text-indigo-700 border border-indigo-200';
            case 'completed':
                return 'bg-green-100 text-green-700 border border-green-200';
            case 'ongoing':
                return 'bg-amber-100 text-amber-700 border border-amber-200';
            case 'cancelled':
            case 'expired':
                return 'bg-red-100 text-red-700 border border-red-200';
            case 'active':
                return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
            case 'inactive':
                return 'bg-rose-100 text-rose-700 border border-rose-200';
            default:
                return 'bg-gray-100 text-gray-600 border border-gray-200';
        }
    };

    const openBasicDetails = async item => {
        closeMenu();

        if (typeof onBasicDetails === 'function') {
            onBasicDetails(item);
            return;
        }

        setBasicDetailsOpen(true);
        setBasicDetailsLoading(true);
        setBasicDetails(null);
        setBasicForm({ name: '', end_date: null });

        try {
            const response = await getExamBasicDetails(item.test_id);

            if (!response?.success) {
                toast.error(response?.message || 'Could not load assessment details.');
                return;
            }

            const details = Array.isArray(response.data) ? response.data[0] : response.data;

            setBasicDetails(details || null);
            setBasicForm({
                name: details?.name || '',
                end_date: parseApiDateTime(details?.end_date),
            });
        } catch (err) {
            toast.error(err?.message || 'Could not load assessment details.');
        } finally {
            setBasicDetailsLoading(false);
        }
    };

    const closeBasicDetails = () => {
        setBasicDetailsOpen(false);
        setBasicDetails(null);
        setBasicForm({ name: '', end_date: null });
    };

    const saveBasicDetails = async e => {
        e.preventDefault();

        if (!basicDetails?.test_id) {
            toast.error('Assessment details are missing.');
            return;
        }

        if (!basicForm.name.trim()) {
            toast.error('Please enter the assessment name.');
            return;
        }

        if (!basicForm.end_date) {
            toast.error('Please choose the closing date and time.');
            return;
        }

        setBasicDetailsSaving(true);

        try {
            const response = await updateExamBasicDetails(basicDetails.test_id, {
                name: basicForm.name.trim(),
                end_date: partsToApiString(basicForm.end_date),
            });

            if (!response?.success) {
                toast.error(response?.message || 'Could not save changes.');
                return;
            }

            toast.success('Assessment details updated successfully.');

            setTableData(prev =>
                prev.map(item =>
                    item.test_id === basicDetails.test_id
                        ? {
                            ...item,
                            name: response.data?.name || basicForm.name.trim(),
                        }
                        : item
                )
            );

            onBasicDetailsUpdated?.(response.data);

            closeBasicDetails();
        } catch (err) {
            toast.error(err?.message || 'Could not save changes.');
        } finally {
            setBasicDetailsSaving(false);
        }
    };

    const handleToggleStatus = async (item, index) => {
        const willActivate = !item.isActive;

        const result = await Swal.fire({
            title: willActivate ? 'Activate assessment?' : 'Deactivate assessment?',
            text: willActivate
                ? 'Students will be able to access this assessment.'
                : 'Students will no longer be able to access this assessment.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: willActivate ? '#16a34a' : '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: willActivate ? 'Yes, activate' : 'Yes, deactivate',
            cancelButtonText: 'Cancel',
        });

        if (!result.isConfirmed) return;

        if (!isServerPaginated) {
            const realIndex = (currentPage - 1) * itemsPerPage + index;
            const updatedData = [...tableData];
            updatedData[realIndex] = { ...item, isActive: willActivate };
            setTableData(updatedData);
        }

        onToggleStatus?.({ ...item, isActive: willActivate }, willActivate);

        await Swal.fire({
            icon: 'success',
            title: willActivate ? 'Assessment activated' : 'Assessment deactivated',
            showConfirmButton: false,
            timer: 1200,
        });
    };

    const handleDuplicate = async item => {
        const result = await Swal.fire({
            title: 'Duplicate this assessment?',
            text: 'A new copy will be created. You can edit it separately.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, duplicate',
            cancelButtonText: 'Cancel',
        });

        if (!result.isConfirmed) return;

        onDuplicate?.(item);
    };

    const getActions = (item, index) => [
        {
            key: 'view',
            label: 'View Details',
            icon: <FaEye size={13} />,
            colorClass: 'text-violet-600 bg-violet-50 hover:bg-violet-100',
            handler: () => {
                onView?.(item);
                closeMenu();
            },
            show: typeof onView === 'function',
        },
        {
            key: 'basic-details',
            label: 'Basic Details',
            icon: <FaInfoCircle size={13} />,
            colorClass: 'text-sky-600 bg-sky-50 hover:bg-sky-100',
            handler: () => openBasicDetails(item),
            show: true,
        },
        {
            key: 'edit',
            label: 'Edit',
            icon: <FaEdit size={13} />,
            colorClass: 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100',
            handler: () => {
                onEdit?.(item);
                closeMenu();
            },
            show: typeof onEdit === 'function',
        },
        {
            key: 'schedule',
            label: 'Schedule',
            icon: <FaCalendarAlt size={13} />,
            colorClass: 'text-cyan-600 bg-cyan-50 hover:bg-cyan-100',
            handler: () => {
                onSchedule?.(item);
                closeMenu();
            },
            show: !!item.isActive && typeof onSchedule === 'function',
        },
        {
            key: 'duplicate',
            label: 'Duplicate',
            icon: <FaRegClone size={13} />,
            colorClass: 'text-amber-600 bg-amber-50 hover:bg-amber-100',
            handler: async () => {
                await handleDuplicate(item);
                closeMenu();
            },
            show: typeof onDuplicate === 'function',
        },
        {
            key: 'multiplier',
            label: 'Set Multiplier',
            icon: <TbMultiplier1X size={14} />,
            colorClass: 'text-teal-600 bg-teal-50 hover:bg-teal-100',
            handler: () => {
                onSetMultiplier?.(item);
                closeMenu();
            },
            show: typeof onSetMultiplier === 'function',
        },
        {
            key: 'subscribe',
            label: 'Attach Subscription',
            icon: <IoNewspaperOutline size={14} />,
            colorClass: 'text-pink-600 bg-pink-50 hover:bg-pink-100',
            handler: () => {
                onClickSubscribe?.(item);
                closeMenu();
            },
            show: typeof onClickSubscribe === 'function',
        },
        {
            key: 'toggle',
            label: item.isActive ? 'Deactivate' : 'Activate',
            icon: item.isActive ? <FaToggleOn size={14} /> : <FaToggleOff size={14} />,
            colorClass: item.isActive
                ? 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                : 'text-rose-500 bg-rose-50 hover:bg-rose-100',
            handler: async () => {
                await handleToggleStatus(item, index);
                closeMenu();
            },
            show: typeof onToggleStatus === 'function',
        },
    ];

    const renderPagination = () => {
        if (totalPagesN <= 1 && !loading) return null;

        const pages = Array.from({ length: totalPagesN }, (_, i) => i + 1)
            .filter(p => p === 1 || p === totalPagesN || Math.abs(p - currentPage) <= 1)
            .reduce((acc, p, i, arr) => {
                if (i > 0 && p - arr[i - 1] > 1) acc.push('…');
                acc.push(p);
                return acc;
            }, []);

        return (
            <div className="flex justify-between items-center px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm">
                <span className="text-gray-500 text-xs">
                    Page <span className="font-medium text-gray-700">{currentPage}</span> of{' '}
                    <span className="font-medium text-gray-700">{totalPagesN}</span>
                    &nbsp;·&nbsp;
                    <span className="font-medium text-gray-700">{totalItems}</span> total
                </span>

                <div className="flex items-center gap-1.5">
                    <button onClick={() => goToPage(1)} disabled={currentPage === 1 || loading} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-40">
                        «
                    </button>
                    <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1 || loading} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-40">
                        Prev
                    </button>

                    {pages.map((p, i) =>
                        p === '…' ? (
                            <span key={`ellipsis-${i}`} className="px-1 text-gray-400 text-xs">…</span>
                        ) : (
                            <button
                                key={p}
                                onClick={() => goToPage(p)}
                                disabled={loading}
                                className={`w-7 h-7 text-xs font-medium rounded-lg border ${currentPage === p
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-white border-gray-200 text-gray-600'
                                    }`}
                            >
                                {p}
                            </button>
                        )
                    )}

                    <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPagesN || loading} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-40">
                        Next
                    </button>
                    <button onClick={() => goToPage(totalPagesN)} disabled={currentPage === totalPagesN || loading} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 bg-white text-gray-600 disabled:opacity-40">
                        »
                    </button>
                </div>
            </div>
        );
    };

    const startDateParts = parseApiDateTime(basicDetails?.start_date);

    return (
        <>
            <style>{`
        @keyframes shimmer {
          0% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-shimmer {
          animation: shimmer 1.4s ease infinite;
        }
      `}</style>

            <ModalComponent isOpen={basicDetailsOpen} onClose={closeBasicDetails}>
                <div className="w-full max-w-[500px] max-h-[60vh] bg-white rounded-lg flex flex-col overflow-hidden">
                    <div className="border-b border-gray-100 px-5 py-3 flex-shrink-0">
                        <h3 className="text-base font-semibold text-gray-900">
                            Assessment Basic Details
                        </h3>
                    </div>

                    <div className="overflow-y-auto flex-1">
                        {basicDetailsLoading ? (
                            <div className="px-5 py-6 text-sm text-gray-500">
                                Loading assessment details...
                            </div>
                        ) : (
                            <form onSubmit={saveBasicDetails} className="px-5 py-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                                    <div>
                                        <label className="block text-[11px] font-medium text-gray-500 mb-1">
                                            Institute
                                        </label>
                                        <div className="h-[38px] flex items-center rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600 truncate">
                                            {basicDetails?.institute_name || 'Not available'}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[11px] font-medium text-gray-500 mb-1">
                                            Start Date
                                        </label>
                                        <div className="h-[38px] flex items-center rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600 truncate">
                                            {formatDateTimeParts(startDateParts)}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                            Assessment Name
                                        </label>
                                        <input
                                            type="text"
                                            value={basicForm.name}
                                            onChange={e =>
                                                setBasicForm(prev => ({
                                                    ...prev,
                                                    name: e.target.value,
                                                }))
                                            }
                                            className="w-full h-[38px] rounded-md border border-[#D5D7DA] bg-white px-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            placeholder="Enter assessment name"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                            Closing Date & Time
                                        </label>
                                        <DateTimePicker
                                            value={basicForm.end_date}
                                            onChange={parts =>
                                                setBasicForm(prev => ({ ...prev, end_date: parts }))
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2 border-t border-gray-100 mt-4 pt-3">
                                    <button
                                        type="button"
                                        onClick={closeBasicDetails}
                                        className="h-[36px] px-4 rounded-md border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={basicDetailsSaving}
                                        className="h-[36px] px-4 rounded-md bg-blue-600 text-sm text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {basicDetailsSaving ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </ModalComponent>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                {columns.map(col => (
                                    <th key={col.key} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                                        {col.label}
                                    </th>
                                ))}
                                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap w-16">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <ShimmerTable cols={columns.length} rows={8} />
                            ) : paginatedData.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-gray-400 text-sm">
                                        No data available.
                                    </td>
                                </tr>
                            ) : (
                                paginatedData.map((item, index) => {
                                    const globalIndex = isServerPaginated ? index : (currentPage - 1) * itemsPerPage + index;
                                    const isOpen = openMenu?.index === globalIndex;
                                    const actions = getActions(item, index).filter(a => a.show);

                                    return (
                                        <tr key={item.test_id || index} className="hover:bg-gray-50 transition-colors duration-100">
                                            {columns.map(col => (
                                                <td key={col.key} className="px-4 py-3 text-gray-700 whitespace-nowrap">
                                                    {col.key === 'status' ? (
                                                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full inline-block ${getStatusStyle(item[col.key])}`}>
                                                            {item[col.key]}
                                                        </span>
                                                    ) : col.key === 'isActive' ? (
                                                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full inline-block ${item[col.key]
                                                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                                            : 'bg-rose-50 text-rose-500 border border-rose-200'
                                                            }`}>
                                                            {item[col.key] ? 'Active' : 'Inactive'}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-700">{item[col.key]}</span>
                                                    )}
                                                </td>
                                            ))}

                                            <td className="px-4 py-3 whitespace-nowrap text-right">
                                                <button
                                                    onClick={e => {
                                                        if (isOpen) closeMenu();
                                                        else setOpenMenu({ index: globalIndex, anchorEl: e.currentTarget });
                                                    }}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 text-gray-500 hover:text-gray-700 transition-all duration-150 shadow-sm"
                                                    title="Actions"
                                                >
                                                    <HiDotsVertical size={15} />
                                                </button>

                                                {isOpen && (
                                                    <PortalMenu
                                                        anchorEl={openMenu.anchorEl}
                                                        onClose={closeMenu}
                                                        actions={actions}
                                                    />
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {renderPagination()}
            </div>
        </>
    );
}

export default TableTeacherV2;