import { useState, useEffect } from 'react';
import Button from '../../../components/Button';
import {
    FiPlusCircle,
    FiMail,
    FiPhone,
    FiMapPin,
    FiEdit2,
    FiTrash2,
    FiUser,
    FiMoreVertical,
    FiLoader
} from 'react-icons/fi';
import { MdUpload } from 'react-icons/md';
import { GoDotFill } from 'react-icons/go';
import teacherImage from '../../../assets/teacher.png';
import { useNavigate } from 'react-router-dom';
import { fetchStudents, deleteStudent } from '../../../api/student/studentApi';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../../components/ConfirmationModal';
import { VITE_IMG_BASE_URL } from '../../../config/configuration';
import Pagination from '../../../components/Pagination';
import ViewDetailsModal from '../../../components/ViewDetailsModal';
import RootLayout from '../../../components/RootLayout';
import BulkUpload from '../../../components/BulkUpload';
import { uploadBulkStudents } from '../../../api/bulkUpload/bulkUploadApi';
import ToggleViewButton from '../../../components/ToggleViewButton';
import SimpleTable from '../../../components/SimpleTable';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import CustomSelect from '../../../components/Select';
import Spinner from '../../../components/Spinner';
import ErrorComponent from '../../../components/ErrorComponent';

function StudentCard({ student, onViewDetails, onEdit, onDelete }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const isIncomplete =
        student.registration_incomplete ||
        student.profile_incomplete;

    const displayName = isIncomplete
        ? 'N/A'
        : (
            `${student.first_name || ''} ${student.last_name || ''}`.trim() ||
            'N/A'
        );

    const department =
        student.student_additional_data &&
            student.student_additional_data.department &&
            student.student_additional_data.department.name
            ? student.student_additional_data.department.name
            : null;

    const address = student.address || null;

    let initials = 'S';

    if (isIncomplete) {
        initials = '?';
    } else {
        const firstInitial = student.first_name
            ? student.first_name[0]
            : '';

        const lastInitial = student.last_name
            ? student.last_name[0]
            : '';

        const combinedInitials = (
            firstInitial + lastInitial
        ).toUpperCase();

        if (combinedInitials) {
            initials = combinedInitials;
        }
    }

    const cardBorderClass = isIncomplete
        ? 'border-amber-200 hover:border-amber-300 hover:shadow-[0_8px_24px_-8px_rgba(245,158,11,0.25)]'
        : 'border-slate-200 hover:border-slate-300 hover:shadow-[0_8px_24px_-8px_rgba(15,23,42,0.15)]';

    const accentBarClass = isIncomplete
        ? 'bg-amber-400'
        : 'bg-gradient-to-r from-blue-500 to-indigo-500';

    return (
        <div
            className={`group relative rounded-2xl border bg-white flex flex-col transition-all duration-200 overflow-hidden ${cardBorderClass}`}
        >
            <div
                className={`h-1.5 w-full ${accentBarClass}`}
            />

            <div className="flex items-start justify-between px-4 pt-4">
                <div className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-white shadow-sm bg-slate-100 flex-shrink-0">
                    {student && student.profile_pic ? (
                        <img
                            src={
                                VITE_IMG_BASE_URL +
                                student.profile_pic
                            }
                            alt={displayName}
                            className="w-full h-full object-cover"
                            onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src =
                                    teacherImage;
                            }}
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-100 text-indigo-600 font-semibold text-sm">
                            {initials}
                        </div>
                    )}
                </div>

                <div className="relative">
                    <button
                        type="button"
                        onClick={() =>
                            setMenuOpen((previousValue) =>
                                !previousValue
                            )
                        }
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                        aria-label="More actions"
                    >
                        <FiMoreVertical size={17} />
                    </button>

                    {menuOpen ? (
                        <div className="relative">
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() =>
                                    setMenuOpen(false)
                                }
                                role="presentation"
                            />

                            <div className="absolute right-0 top-2 z-20 w-36 bg-white border border-slate-200 rounded-lg shadow-lg py-1 overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);

                                        if (onEdit) {
                                            onEdit();
                                        }
                                    }}
                                    className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                    <FiEdit2 size={14} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);

                                        if (onDelete) {
                                            onDelete();
                                        }
                                    }}
                                    className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                    <FiTrash2 size={14} />
                                    Delete
                                </button>
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>

            <div className="px-4 pt-3">
                <h3
                    className="text-[15px] font-semibold text-slate-900 leading-tight truncate"
                    title={displayName}
                >
                    {displayName}
                </h3>

                {isIncomplete ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-medium px-2.5 py-0.5">
                        <GoDotFill size={8} />
                        Registration incomplete
                    </span>
                ) : department ? (
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-blue-50 text-blue-700 text-[11px] font-medium px-2.5 py-0.5">
                        {department}
                    </span>
                ) : (
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-slate-50 text-slate-500 text-[11px] font-medium px-2.5 py-0.5">
                        No department
                    </span>
                )}
            </div>

            <div className="mx-4 mt-3 border-t border-slate-100" />

            <div className="px-4 py-3 space-y-1.5 flex-1">
                {student.email ? (
                    <div className="flex items-center gap-2 text-[13px] text-slate-600 min-w-0">
                        <FiMail
                            size={13}
                            className="text-slate-400 flex-shrink-0"
                        />

                        <a
                            href={`mailto:${student.email}`}
                            className="truncate hover:text-blue-600 transition-colors"
                            title={student.email}
                        >
                            {student.email}
                        </a>
                    </div>
                ) : null}

                {student.phone_number ? (
                    <div className="flex items-center gap-2 text-[13px] text-slate-600 min-w-0">
                        <FiPhone
                            size={13}
                            className="text-slate-400 flex-shrink-0"
                        />

                        <a
                            href={`tel:${student.phone_number}`}
                            className="truncate hover:text-blue-600 transition-colors"
                            title={student.phone_number}
                        >
                            {student.phone_number}
                        </a>
                    </div>
                ) : null}

                {!isIncomplete && address ? (
                    <div className="flex items-center gap-2 text-[13px] text-slate-500 min-w-0">
                        <FiMapPin
                            size={13}
                            className="text-slate-400 flex-shrink-0"
                        />

                        <span
                            className="truncate"
                            title={address}
                        >
                            {address}
                        </span>
                    </div>
                ) : null}

                {!student.email &&
                    !student.phone_number &&
                    !address ? (
                    <div className="flex items-center gap-2 text-[13px] text-slate-400 italic">
                        <FiUser size={13} />
                        No contact details available
                    </div>
                ) : null}
            </div>

            <div className="px-4 pb-4 pt-1">
                <button
                    type="button"
                    onClick={onViewDetails}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-medium py-2 transition-colors cursor-pointer"
                >
                    View Details
                </button>
            </div>
        </div>
    );
}

function AllStudents() {
    const navigate = useNavigate();

    const [showConfirmModal, setShowConfirmModal] =
        useState(false);

    const [selectedStudentId, setSelectedStudentId] =
        useState(null);

    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('A-Z');
    const [dataFetching, setDataFetching] = useState(false);
    const [students, setStudents] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [eachStudent, setEachStudent] = useState({});

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(12);
    const [totalItems, setTotalItems] = useState(0);
    const [viewMode, setViewMode] = useState('grid');

    const [institutes, setInstitutes] = useState([]);
    const [selectedInstitute, setSelectedInstitute] =
        useState(null);

    const [error, setError] = useState('');
    const [bulkUploadOpen, setBulkUploadOpen] =
        useState(false);

    const [pageLoading, setPageLoading] = useState(true);

    const config = {
        label: 'name',
        key: 'child_institute_id'
    };

    const studentTableColumns = [
        {
            key: 'id',
            label: 'ID'
        },
        {
            key: 'name',
            label: 'Name',
            render: (row) =>
                `${row.first_name || ''} ${row.last_name || ''
                    }`.trim() || 'N/A'
        },
        {
            key: 'email',
            label: 'Email'
        },
        {
            key: 'phone_number',
            label: 'Phone Number'
        },
        {
            key: 'gender',
            label: 'Gender'
        },
        {
            key: 'address',
            label: 'Address'
        },
        {
            key: 'department',
            label: 'Department'
        },
        {
            key: 'expertise',
            label: 'Expertise'
        }
    ];

    const fetchInstitutesWithAPI = async () => {
        try {
            setPageLoading(true);

            const response = await fetchInstitutes();

            if (response.success) {
                const instituteRows =
                    response?.data?.rows || [];

                setInstitutes([
                    {
                        name: 'All institutes',
                        child_institute_id: 0
                    },
                    ...instituteRows
                ]);
            } else {
                toast.error(
                    response.message ||
                    'Failed to fetch institutes'
                );
            }
        } catch (fetchError) {
            toast.error(
                fetchError?.message ||
                'An error occurred while fetching institutes'
            );
        } finally {
            setPageLoading(false);
        }
    };

    const fetchData = async (institute) => {
        try {
            setSelectedInstitute(institute);
            setError('');
            setDataFetching(true);

            const data = await fetchStudents(
                currentPage,
                itemsPerPage,
                institute?.value
            );

            const { rows, count } =
                data?.data?.allStudents || {};

            setStudents(rows || []);
            setTotalItems(count || 0);
        } catch (fetchError) {
            toast.error('Failed to fetch students');
            setError(
                fetchError?.message ||
                'Failed to fetch students'
            );
        } finally {
            setDataFetching(false);
        }
    };

    const handleInstituteSelect = (institute) => {
        setCurrentPage(1);
        setSelectedInstitute(institute);

        if (institute) {
            fetchData(institute);
        } else {
            setStudents([]);
            setTotalItems(0);
        }
    };

    useEffect(() => {
        fetchInstitutesWithAPI();
    }, []);

    useEffect(() => {
        fetchData(selectedInstitute);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage]);

    const normalizedSearch = search.trim().toLowerCase();

    const filteredStudents = students.filter((student) => {
        const firstName = (
            student.first_name || ''
        ).toLowerCase();

        const lastName = (
            student.last_name || ''
        ).toLowerCase();

        const email = (
            student.email || ''
        ).toLowerCase();

        const phoneNumber = String(
            student.phone_number || student.phone || ''
        ).toLowerCase();

        return (
            firstName.includes(normalizedSearch) ||
            lastName.includes(normalizedSearch) ||
            email.includes(normalizedSearch) ||
            phoneNumber.includes(normalizedSearch)
        );
    });

    const sortedStudents = [...filteredStudents].sort(
        (firstStudent, secondStudent) => {
            const firstName =
                `${firstStudent.first_name || ''} ${firstStudent.last_name || ''
                    }`
                    .trim()
                    .toLowerCase();

            const secondName =
                `${secondStudent.first_name || ''} ${secondStudent.last_name || ''
                    }`
                    .trim()
                    .toLowerCase();

            if (sortBy === 'A-Z') {
                return firstName.localeCompare(secondName);
            }

            return secondName.localeCompare(firstName);
        }
    );

    const handleDeleteClick = (id) => {
        setSelectedStudentId(id);
        setShowConfirmModal(true);
    };

    const confirmDelete = async () => {
        try {
            await deleteStudent(selectedStudentId);

            toast.success('Student deleted successfully');

            setStudents((previousStudents) =>
                previousStudents.filter(
                    (student) =>
                        student.id !== selectedStudentId
                )
            );

            setTotalItems((previousTotal) =>
                Math.max(previousTotal - 1, 0)
            );

            setShowConfirmModal(false);
            setSelectedStudentId(null);
        } catch (deleteError) {
            console.error(
                'Error deleting student:',
                deleteError
            );

            toast.error('Failed to delete student');
            setShowConfirmModal(false);
        }
    };

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleBulkStudentUpload = async (file) => {
        if (!file) {
            return {
                success: false,
                message: 'No file selected.'
            };
        }

        try {
            const response = await uploadBulkStudents(file);

            if (response.success) {
                return {
                    success: true,
                    message: response.message,
                    missingFields:
                        response.missingFields || []
                };
            }

            return {
                success: false,
                message:
                    response.message ||
                    'Failed to upload bulk students.',
                missingFields:
                    response.missingFields || [],
                duplicateEmails:
                    response.duplicateEmails || []
            };
        } catch (uploadError) {
            return {
                success: false,
                message:
                    uploadError?.message ||
                    'An error occurred while uploading bulk students.',
                missingFields:
                    uploadError?.missingFields || []
            };
        } finally {
            fetchData(selectedInstitute);
        }
    };

    return (
        <RootLayout title="All Students">
            {pageLoading ? (
                <div className="flex items-center justify-center h-screen">
                    <Spinner />
                </div>
            ) : error ? (
                <ErrorComponent message={error} />
            ) : (
                <>
                    <div className="flex items-center justify-between c-filter-sec">
                        <div className="flex items-center gap-4">
                            <Button
                                type="button"
                                label="Add Student"
                                variant="secondary"
                                icon={
                                    <FiPlusCircle size={20} />
                                }
                                className="c-add-teacher-btn"
                                onClick={() =>
                                    navigate(
                                        '/admin/add-student-new'
                                    )
                                }
                            />

                            <Button
                                type="button"
                                label="Students Bulk Upload"
                                variant="secondary"
                                icon={<MdUpload size={20} />}
                                className="c-add-teacher-btn"
                                onClick={() =>
                                    setBulkUploadOpen(true)
                                }
                            />
                        </div>

                        <div className="c-filter-area flex items-center gap-4">
                            {viewMode === 'grid' && (
                                <>
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(
                                                event.target.value
                                            )
                                        }
                                        placeholder="Search by name..."
                                        className="form-control w-[220px]"
                                        style={{
                                            backgroundImage:
                                                'none'
                                        }}
                                    />

                                    <select
                                        className="form-control w-[160px]"
                                        value={sortBy}
                                        onChange={(event) =>
                                            setSortBy(
                                                event.target.value
                                            )
                                        }
                                    >
                                        <option value="A-Z">
                                            Sort by A–Z
                                        </option>

                                        <option value="Z-A">
                                            Sort by Z–A
                                        </option>
                                    </select>
                                </>
                            )}

                            <ToggleViewButton
                                viewMode={viewMode}
                                setViewMode={setViewMode}
                            />
                        </div>
                    </div>

                    <CustomSelect
                        data={institutes}
                        config={config}
                        label="Select an Institute"
                        onSelect={handleInstituteSelect}
                        value={selectedInstitute}
                    />

                    {selectedInstitute && (
                        <div className="flex flex-col gap-1 items-start my-2 mb-6">
                            <span className="text-xs text-gray-500">
                                Showing students of
                            </span>

                            <span className="bg-blue-500/90 text-white px-3 py-1 rounded-md text-sm font-medium">
                                {selectedInstitute.label}
                            </span>
                        </div>
                    )}

                    {viewMode !== 'grid' ? (
                        <SimpleTable
                            loading={dataFetching}
                            data={sortedStudents}
                            label="All Students"
                            columns={studentTableColumns}
                            onView={(student) => {
                                setEachStudent(student);
                                setIsModalOpen(true);
                            }}
                            onEdit={(student) =>
                                navigate(
                                    `/admin/edit-student/${student.id}`
                                )
                            }
                            onDelete={(student) =>
                                handleDeleteClick(student.id)
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-5">
                            {dataFetching ? (
                                <div
                                    role="status"
                                    className="flex items-center justify-center col-span-full py-10"
                                >
                                    <FiLoader className="w-7 h-7 text-blue-600 animate-spin" />

                                    <span className="sr-only">
                                        Loading...
                                    </span>
                                </div>
                            ) : sortedStudents.length > 0 ? (
                                sortedStudents.map(
                                    (student) => (
                                        <StudentCard
                                            key={student.id}
                                            student={student}
                                            onViewDetails={() => {
                                                setEachStudent(
                                                    student
                                                );

                                                setIsModalOpen(
                                                    true
                                                );
                                            }}
                                            onEdit={() =>
                                                navigate(
                                                    `/admin/edit-student/${student.id}`
                                                )
                                            }
                                            onDelete={() =>
                                                handleDeleteClick(
                                                    student.id
                                                )
                                            }
                                        />
                                    )
                                )
                            ) : (
                                <div className="text-gray-500 col-span-full text-center py-10 text-sm">
                                    {selectedInstitute?.value
                                        ? 'No Student found.'
                                        : 'Please select an institute to view students.'}
                                </div>
                            )}
                        </div>
                    )}

                    {sortedStudents.length > 0 && (
                        <Pagination
                            currentPage={currentPage}
                            totalItems={totalItems}
                            itemsPerPage={itemsPerPage}
                            onPageChange={handlePageChange}
                        />
                    )}

                    <ViewDetailsModal
                        data={eachStudent}
                        isOpen={isModalOpen}
                        onClose={() =>
                            setIsModalOpen(false)
                        }
                    />

                    <ConfirmationModal
                        isOpen={showConfirmModal}
                        title="Delete Student"
                        message="Are you sure you want to delete this student?"
                        onConfirm={confirmDelete}
                        onCancel={() => {
                            setShowConfirmModal(false);
                            setSelectedStudentId(null);
                        }}
                    />

                    {bulkUploadOpen && (
                        <BulkUpload
                            type="student"
                            isOpen={bulkUploadOpen}
                            onClose={() =>
                                setBulkUploadOpen(false)
                            }
                            onFileUpload={
                                handleBulkStudentUpload
                            }
                        />
                    )}
                </>
            )}
        </RootLayout>
    );
}

export default AllStudents;