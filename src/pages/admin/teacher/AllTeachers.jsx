import React, { useState, useEffect } from 'react';
import MenuSidebar from '../../../components/MenuSidebar';
import Button from '../../../components/Button';
import { FiPlusCircle } from 'react-icons/fi';
import { MdUpload } from "react-icons/md";
import Card from '../../../components/Card';
import teacherImage from '../../../assets/teacher.png';
import Header from '../../../components/Header';
import { useNavigate } from 'react-router-dom';
import { fetchTeachers, deleteTeacher } from '../../../api/teacher/teacherApi';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../../components/ConfirmationModal';
import { VITE_IMG_BASE_URL } from "../../../config/configuration";
import Pagination from '../../../components/Pagination';
import ViewDetailsModal from '../../../components/ViewDetailsModal';
import RootLayout from '../../../components/RootLayout';
import BulkUpload from '../../../components/BulkUpload';
import { uploadBulkTeachers } from '../../../api/bulkUpload/bulkUploadApi';
import TableAdmin from '../../../components/TableAdmin';
import { render } from 'katex';
import ToggleViewButton from '../../../components/ToggleViewButton';
import TableStudent from '../../../components/TableStudent';
import SimpleTable from '../../../components/SimpleTable';
import Spinner from '../../../components/Spinner';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import CustomSelect from '../../../components/Select';
import ErrorComponent from '../../../components/ErrorComponent';

function AllTeachers() {
    const navigate = useNavigate();
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [selectedTeacherId, setSelectedTeacherId] = useState(null);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('A-Z');
    const [dataFetching, setDataFetching] = useState(false);
    const [teachers, setTeachers] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [eachTeacher, setEachTeacher] = useState({});

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(12); // You can change this value based on your needs
    const [totalItems, setTotalItems] = useState(0); // Total number of items

    const [bulkUploasdOpen, setBulkUploadOpen] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [institutes, setInstitutes] = useState([]);
    const [selectedInstitute, setSelectedInstitute] = useState(null);
    const [error, setError] = useState("");

    const [viewMode, setViewMode] = useState('grid');

    const config = { label: 'name', key: 'child_institute_id' };

    // Fetch data when the component mounts or when the page changes
    const fetchData = async (instituteId) => {
        try {
            setError("");
            setDataFetching(true);
            const data = await fetchTeachers(currentPage, itemsPerPage, instituteId);
            const { rows, count } = data?.data?.allTutors || {};
            // let responseData = rows.filter(row => row.institute_id == instituteId);
            let responseData = rows;
            setTeachers(responseData || []);
            setTotalItems(responseData.length || 0);
            setDataFetching(false);
        } catch (error) {
            setError(error.message);
            toast.error('Failed to fetch teachers');
            setDataFetching(false);
        }
    };

    const fetchInstitutesWithAPI = async () => {
        try {
            setPageLoading(false);
            const response = await fetchInstitutes();
            if (response.success) {
                setInstitutes([{ name: "All institutes", child_institute_id: 0 }, ...response.data.rows]);
            } else {
                toast.error(response.message || 'Failed to fetch institutes');
            }
        } catch (error) {
            toast.error(error?.message || 'An error occurred while fetching institutes');
        }
        finally {
            setPageLoading(false);
        }
    }

    const handleInstituteSelect = (institute) => {
        console.log("Selected Institute:", institute);
        setSelectedInstitute(institute);
        if (institute) {
            fetchData(institute.value);
        } else {
            setTeachers([]);
        }
    }

    useEffect(() => {
        fetchInstitutesWithAPI();
    }, []); // Fetch institutes on component mount


    useEffect(() => {
        setDataFetching(true);
        fetchData();
    }, [currentPage]); // Dependency on currentPage to refetch when page changes

    // Filter by search text
    const filteredTeachers = teachers.filter((teacher) =>
        (teacher.first_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (teacher.last_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (teacher.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (teacher.phone?.toLowerCase() || '').includes(search.toLowerCase())
    );

    // Sort based on dropdown value
    const sortedTeachers = [...filteredTeachers].sort((a, b) => {
        const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
        const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();

        if (sortBy === 'A-Z') {
            return nameA.localeCompare(nameB);
        } else {
            return nameB.localeCompare(nameA);
        }
    });

    const handleDeleteClick = (id) => {
        setSelectedTeacherId(id);
        setShowConfirmModal(true);
    };

    const confirmDelete = () => {
        deleteTeacher(selectedTeacherId)
            .then(() => {
                toast.success('Teacher deleted successfully');
                setTeachers((prev) =>
                    prev.filter((teacher) => teacher.id !== selectedTeacherId)
                );
                setShowConfirmModal(false);
            })
            .catch((error) => {
                console.error('Error deleting teacher:', error);
                toast.error('Failed to delete teacher');
                setShowConfirmModal(false);
            });
    };

    // Handle page change
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber); // Update the current page state
    };


    const handleBulkTeacherUpload = async (file) => {
        if (!file) return { success: false, message: 'No file selected.' };

        try {
            const response = await uploadBulkTeachers(file);
            if (response.success) {
                return {
                    success: true,
                    message: response.message,
                    missingFields: response.missingFields || []
                };
            } else {
                return {
                    success: false,
                    message: response.message || 'Failed to upload bulk teachers.',
                    missingFields: response.missingFields || []
                };
            }
        } catch (error) {
            return {
                success: false,
                message: error?.message || 'An error occurred while uploading bulk teachers.',
                missingFields: error?.missingFields || []
            };
        } finally {
            fetchData();
        }
    };

    const teacherTableColumns = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', render: (row) => `${row.first_name} ${row.last_name}` },
        { key: 'email', label: 'Email' },
        { key: 'phone_number', label: 'Phone Number' },
        { key: 'gender', label: 'Gender' },
        { key: 'address', label: 'Address' },
        { key: 'department', label: 'Department' }
    ];


    return (
        <RootLayout title="Settings">
            {
                pageLoading ? <div className='flex items-center justify-center h-screen'><Spinner /></div>
                    :
                    error ? <ErrorComponent message={error} />
                    :
                    <>
                        <div className='flex flex-col w-full'>
                            {/* Filter & Search Section */}
                            <div className='flex items-center justify-between c-filter-sec'>
                                <div className='flex items-center gap-4'>
                                    <Button
                                        type="button"
                                        label="Add Teacher"
                                        variant="secondary"
                                        icon={<FiPlusCircle size={24} />}
                                        className='c-add-teacher-btn'
                                        onClick={() => navigate('/admin/add-teacher')}
                                    />
                                    <Button
                                        type="button"
                                        label="Teachers Bulk Upload"
                                        variant="secondary"
                                        icon={<MdUpload size={24} />}
                                        className='c-add-teacher-btn'
                                        onClick={() => setBulkUploadOpen(true)}
                                    />
                                </div>
                                <div className='c-filter-area flex items-center gap-4'>
                                    {viewMode == "grid" &&
                                        <><input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search by name..."
                                            className="form-control w-[220px]"
                                            style={{ backgroundImage: 'none' }}
                                        />
                                            <select
                                                className='form-control w-[160px]'
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value)}
                                            >
                                                <option value="A-Z">Sort by A–Z</option>
                                                <option value="Z-A">Sort by Z–A</option>
                                            </select>
                                        </>
                                    }
                                    <ToggleViewButton viewMode={viewMode} setViewMode={setViewMode} />

                                </div>
                            </div>
                            <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} value={selectedInstitute}/>
                            {selectedInstitute && (
                                <div className='flex flex-col gap-2 items-start my-2 mb-6'>
                                    <span className='text-sm'>Showing teachers of</span>
                                    <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-lg">
                                        {selectedInstitute.label}
                                    </span>
                                </div>
                            )}
                            {
                                viewMode !== "grid" ?


                                    <SimpleTable loading={dataFetching} data={sortedTeachers} label="All Teachers" columns={teacherTableColumns} onView={(teacher) => {
                                        setEachTeacher(teacher);
                                        setIsModalOpen(true);
                                    }
                                    } onEdit={(teacher) => navigate(`/admin/edit-teacher/${teacher.id}`)} onDelete={(teacher) => handleDeleteClick(teacher.id)} />
                                    :
                                    <>

                                        <div className={viewMode == "grid" ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-6 mt-4" : "flex mt-4"}>
                                            {dataFetching ? (
                                                <div role="status" className="flex items-center justify-center col-span-full py-10">
                                                    <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                                    </svg>
                                                    <span className="sr-only">Loading...</span>
                                                </div>
                                            ) : (

                                                sortedTeachers.length > 0 ? (
                                                    sortedTeachers.map((teacher) => (
                                                        <Card
                                                            key={teacher.id}
                                                            role="teacher"
                                                            image={teacher?.profile_pic ? VITE_IMG_BASE_URL + teacher?.profile_pic : teacherImage}
                                                            name={teacher.first_name + ' ' + teacher.last_name}
                                                            subject={teacher.department}
                                                            email={teacher.email}
                                                            phone={teacher.phone_number}
                                                            showButton={true}
                                                            onViewDetails={() => {
                                                                setEachTeacher(teacher);
                                                                setIsModalOpen(true);
                                                            }
                                                            }
                                                            isActions={true}
                                                            onDelete={() => handleDeleteClick(teacher.id)}
                                                            onEdit={() => navigate(`/admin/edit-teacher/${teacher.id}`)}
                                                        />
                                                    ))
                                                ) : (
                                                    <div className="text-gray-500 col-span-full text-center py-10">
                                                        {/* {selectedInstitute?.value ? "No teacher found. " : "Please select an institute to view teachers."} */}
                                                        No teacher found.
                                                    </div>
                                                )
                                            )}
                                        </div>
                                        {/* Pagination Component */}
                                    </>
                            }
                        </div>
                        {
                            sortedTeachers.length > 0 && <Pagination
                                currentPage={currentPage}
                                totalItems={totalItems}
                                itemsPerPage={itemsPerPage}
                                onPageChange={handlePageChange}
                            />
                        }

                        {bulkUploasdOpen && (
                            <BulkUpload
                            type='teacher'
                                isOpen={bulkUploasdOpen}
                                onClose={() => setBulkUploadOpen(false)}
                                onFileUpload={handleBulkTeacherUpload}
                            />
                        )}
                        <ConfirmationModal
                            isOpen={showConfirmModal}
                            title="Delete Teacher"
                            message="Are you sure you want to delete this teacher?"
                            onConfirm={confirmDelete}
                            onCancel={() => setShowConfirmModal(false)}
                        />
                        <ViewDetailsModal
                            data={eachTeacher}
                            isOpen={isModalOpen}
                            onClose={() => setIsModalOpen(false)}
                        /></>
            }
        </RootLayout>
    );
}

export default AllTeachers;
