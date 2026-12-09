import React, { useState, useMemo, useEffect } from 'react';
import TableTeacher from '../../../components/TableTeacher';
import Button from '../../../components/Button';
import { FiPlusCircle } from 'react-icons/fi';
import { fetchAssessments, activeInactiveAssessment, getAssessmentById, getSheduleAssessment, cloneAssessment } from '../../../api/assessment/assessmentApi';
import { formatDateTime } from '../../../utils/formatDateTime';
import RootLayout from '../../../components/RootLayout';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import AssessmentDetailsPopup from '../../../components/AssessmentDetailsPopup';
import SchedulePopup from '../../../components/SchedulePopup';

function CreatedTests() {
    const { userData } = useSelector((state) => state.auth);
    const navigate = useNavigate();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isSheduleModalOpen, setSheduleModalOpen] = useState(false);
    const [selectedAssessment, setSelectedAssessment] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('All');
    const [sortOrder, setSortOrder] = useState('');
    const [testData, setTestData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scheduleData, setScheduleData] = useState({});

    // Map status codes to status text
    const statusMap = {
        0: 'Upcoming',
        1: 'Ongoing',
        2: 'Completed',
        3: 'Cancelled'
    };

    // Fetch test data using useEffect
    const getAssessments = async () => {
        try {
            const response = await fetchAssessments({
                institute_id: userData.selectedInstituteId,
                user_id: userData.user_id,
            });
            if (Array.isArray(response?.data)) {
                // Map status to text before setting the state
                const updatedData = response.data.map(test => ({
                    ...test,
                    status: statusMap[test.status] || 'Unknown',  // Default to 'Unknown' if status is undefined
                    duration: `${test.duration} minutes`
                }));
                setTestData(updatedData);  // Store the fetched data
            }
        } catch (error) {
            console.error('Error fetching assessments:', error);
        } finally {
            setLoading(false);  // Set loading to false after data fetch completes
        }
    };


    useEffect(() => {
        getAssessments();
    }, []);

    const tableColumns = [
        { key: 'name', label: 'Name' },
        { key: 'total_marks', label: 'Total Marks' },
        { key: 'duration', label: 'Duration (mins)' },
        { key: 'enrolled_students_no', label: 'Enrolled Students' },
        { key: 'status', label: 'Status' }
    ];

    // All unique status values for filter dropdown
    const filterOptions = ['All', ...new Set(testData.map(t => t.status))];

    // Handle table actions
    const handleEdit = (test) => {
        navigate(`/teacher/edit-test/${test.test_id}`);  // Navigate to edit page with test ID
    };

    const handleView = async (test) => {
        await getAssessmentById(test.test_id).then((response) => {
            if (response?.success) {
                setSelectedAssessment(response.data[0]);  // Set selected assessment data
                setModalOpen(true);  // Open the modal
            } else {
                toast.error("Failed to fetch assessment details!");
            }
        }
        ).catch((error) => {
            console.error("Error fetching assessment details:", error);
            toast.error("Error fetching assessment details!");
        });
    };

    const handleSchedule = async (test) => {
        try {
            const response = await getSheduleAssessment(test.test_id);
            if (response?.success) {
                setScheduleData(response.data);
                setSheduleModalOpen(true);
            } else {
                toast.error("Failed to fetch schedule details!!!");
            }
        } catch (error) {
            console.error("Error fetching schedule details:", error);
            toast.error(error.message || "Error fetching schedule details!");
        }
    };

    const handelDuplicate = async (test) => {
        const toastId = toast.loading("Duplicating Assessment...");
        try {
            const response = await cloneAssessment(test.test_id);
            if (response?.success) {
                toast.update(toastId, {
                    render: "Assessment duplicated successfully!",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000,
                    closeOnClick: true,
                    draggable: true,
                });
                // Optionally, you can refresh the test data here
                getAssessments();
                navigate(`/teacher/edit-test/${response.data.test_id}`);
            } else {
                toast.update(toastId, {
                    render: "Failed to duplicate Assessment!",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000,
                    closeOnClick: true,
                    draggable: true,
                });
            }
        } catch (error) {
            console.error("Error duplicating Assessment:", error);
            toast.update(toastId, {
                render: "Failed to duplicate Assessment!",
                type: "error",
                isLoading: false,
                autoClose: 3000,
                closeOnClick: true,
                draggable: true,
            });
        }
    };


    // Filter + Search + Sort logic
    const filteredTests = useMemo(() => {
        let result = [...testData];

        // Apply filter
        if (selectedFilter !== 'All') {
            result = result.filter(t => t.status === selectedFilter);
        }

        // Apply search
        if (searchTerm.trim() !== '') {
            result = result.filter(t =>
                t.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply sorting only if sortOrder is A-Z or Z-A
        if (sortOrder === 'A-Z') {
            result.sort((a, b) => {
                const nameA = a.name.toLowerCase();
                const nameB = b.name.toLowerCase();
                return nameA.localeCompare(nameB);
            });
        } else if (sortOrder === 'Z-A') {
            result.sort((a, b) => {
                const nameA = a.name.toLowerCase();
                const nameB = b.name.toLowerCase();
                return nameB.localeCompare(nameA);
            });
        }
        // If sortOrder === 'normal', do nothing — use the original API order

        return result;
    }, [searchTerm, selectedFilter, sortOrder, testData]);

    return (
        <RootLayout title="All Assessment">

            {/* Search + Filter + Sort UI */}
            <div className="flex items-center justify-between c-filter-sec mb-4">
                <Button
                    type="button"
                    label="Add Assessment"
                    variant="secondary"
                    icon={<FiPlusCircle size={24} />}
                    className='c-add-teacher-btn'
                    onClick={() => {
                        navigate('/teacher/create-test');
                    }}
                />
                <div className="c-filter-area flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Search test name..."
                        className="form-control w-[180px]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ backgroundImage: 'none' }}
                    />
                    <select
                        className="form-control w-[130px]"
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                    >
                        {filterOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                    <select
                        className="form-control w-[130px]"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                    >
                        <option value="">Sort By</option>
                        <option value="A-Z">Sort A-Z</option>
                        <option value="Z-A">Sort Z-A</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div role="status" className="flex items-center justify-center col-span-full py-10">
                    <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                    </svg>
                    <span className="sr-only">Loading...</span>
                </div>
            ) : (
                <>
                    <TableTeacher
                        columns={tableColumns}
                        data={filteredTests}
                        onEdit={handleEdit}
                        onView={handleView}
                        onSchedule={handleSchedule}
                        onDuplicate={handelDuplicate}
                        onToggleStatus={async (item, isActive) => {
                            const status = isActive ? 1 : 0;
                            const updatedFormData = {
                                test_id: item.test_id,
                                isActive: status
                            };

                            const toastId = toast.loading(`${isActive ? 'Activating' : 'Deactivating'} test...`);

                            try {
                                const response = await activeInactiveAssessment(updatedFormData);

                                if (response?.success) {
                                    toast.update(toastId, {
                                        render: `Test ${isActive ? 'activated' : 'deactivated'} successfully!`,
                                        type: "success",
                                        isLoading: false,
                                        autoClose: 3000,
                                        closeOnClick: true,
                                        draggable: true,
                                    });
                                } else {
                                    toast.update(toastId, {
                                        render: `Failed to ${isActive ? 'activate' : 'deactivate'} Assessment!`,
                                        type: "error",
                                        isLoading: false,
                                        autoClose: 3000,
                                        closeOnClick: true,
                                        draggable: true,
                                    });
                                }
                            } catch (error) {
                                console.error("Error updating status:", error);
                                toast.update(toastId, {
                                    render: `Failed to ${isActive ? 'activate' : 'deactivate'} Assessment!`,
                                    type: "error",
                                    isLoading: false,
                                    autoClose: 3000,
                                    closeOnClick: true,
                                    draggable: true,
                                });
                            }
                        }}
                    />
                    <AssessmentDetailsPopup open={isModalOpen} onClose={() => setModalOpen(false)} data={selectedAssessment} />
                    <SchedulePopup
                        isOpen={isSheduleModalOpen}
                        data={scheduleData}
                        onClose={() => setSheduleModalOpen(false)}
                    //onSave={handleSave}
                    />
                </>
            )}
        </RootLayout>
    );
}

export default CreatedTests;
