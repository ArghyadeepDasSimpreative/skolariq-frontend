// import { useState, useEffect } from 'react';
// import Button from '../../../components/Button';
// import { FiPlusCircle } from 'react-icons/fi';
// import { MdUpload } from "react-icons/md";
// import Card from '../../../components/Card';
// import teacherImage from '../../../assets/teacher.png';
// import { useNavigate } from 'react-router-dom';
// import { fetchStudents, deleteStudent } from '../../../api/student/studentApi';
// import { toast } from 'react-toastify';
// import ConfirmationModal from '../../../components/ConfirmationModal';
// import { VITE_IMG_BASE_URL } from "../../../config/configuration";
// import Pagination from '../../../components/Pagination';
// import ViewDetailsModal from '../../../components/ViewDetailsModal';
// import RootLayout from '../../../components/RootLayout';
// import BulkUpload from '../../../components/BulkUpload';
// import { uploadBulkStudents } from '../../../api/bulkUpload/bulkUploadApi';
// import ToggleViewButton from '../../../components/ToggleViewButton';
// import SimpleTable from '../../../components/SimpleTable';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import CustomSelect from '../../../components/Select';
// import Spinner from '../../../components/Spinner';
// import ErrorComponent from '../../../components/ErrorComponent';

// function AllStudents() {
//     const navigate = useNavigate();
//     const [showConfirmModal, setShowConfirmModal] = useState(false);
//     const [selectedStudentId, setSelectedStudentId] = useState(null);
//     const [search, setSearch] = useState('');
//     const [sortBy, setSortBy] = useState('A-Z');
//     const [dataFetching, setDataFetching] = useState(false);
//     const [students, setStudents] = useState([]);

//     const [isModalOpen, setIsModalOpen] = useState(false);
//     const [eachStudent, setEachStudent] = useState({});

//     const [currentPage, setCurrentPage] = useState(1);
//     const [itemsPerPage] = useState(12);
//     const [totalItems, setTotalItems] = useState(0);
//     const [viewMode, setViewMode] = useState("grid");
//     const [institutes, setInstitutes] = useState([]);
//     const [selectedInstitute, setSelectedInstitute] = useState(null);
//     const [error, setError] = useState("");


//     const handleInstituteSelect = (institute) => {
//         setCurrentPage(1);

//         console.log("Selected Institute:", institute);
//         setSelectedInstitute(institute);
//         if (institute) {
//             console.log("selected institute us ", institute)
//             fetchData(institute);
//         } else {
//             setStudents([]);
//         }
//     }

//     useEffect(() => {
//         fetchInstitutesWithAPI();
//     }, []);


//     const [bulkUploasdOpen, setBulkUploadOpen] = useState(false);
//     const [pageLoading, setPageLoading] = useState(true);

//     const config = { label: 'name', key: 'child_institute_id' };

//     const studentTableColumns = [
//         { key: 'id', label: 'ID' },
//         { key: 'name', label: 'Name', render: (row) => `${row.first_name} ${row.last_name}` },
//         { key: 'email', label: 'Email' },
//         { key: 'phone_number', label: 'Phone Number' },
//         { key: 'gender', label: 'Gender' },
//         { key: 'address', label: 'Address' },
//         { key: 'department', label: 'Department' },
//         { key: 'expertise', label: 'Expertise' },
//     ];

//     const fetchInstitutesWithAPI = async () => {
//         try {
//             setPageLoading(false);
//             const response = await fetchInstitutes();
//             if (response.success) {
//                 setInstitutes([{ name: "All institutes", child_institute_id: 0 },...response.data.rows]);
//             } else {
//                 toast.error(response.message || 'Failed to fetch institutes');
//             }
//         } catch (error) {
//             toast.error(error?.message || 'An error occurred while fetching institutes');
//         }
//         finally {
//             setPageLoading(false);
//         }
//     }

//     const fetchData = async (institute) => {
//         try {
//             console.log("institue is ", institute)
//             setSelectedInstitute(institute)
//             setError("");
//             setDataFetching(true);
//             const data = await fetchStudents(currentPage, itemsPerPage, institute?.value);
//             const { rows, count } = data?.data?.allStudents || {};
//             console.log("all studnets length is ", rows?.length, " and data is ", data)
//             console.log("rows are ", rows, " and institue id is ", institute?.value)
//             let responseData = [];

//             // if (institute?.value === 0) {
//                 responseData = rows;
//             // } else {
//             //     responseData = rows.filter(row => row.institute_id == institute?.value);
//             // }

//             setStudents(responseData || []);
//             setTotalItems(count || 0);
//             setDataFetching(false);
//         } catch (error) {
//             toast.error('Failed to fetch students');
//             setDataFetching(false);
//             setError(error.message)
//         }
//     };


//     useEffect(() => {
//         setDataFetching(true);
//         // fetchInstitutesWithAPI();
//         fetchData(selectedInstitute);
//     }, [currentPage]);

//     useEffect(function(){
//         console.log("selected institute is ", selectedInstitute)
//     })


//     const filteredStudents = students.filter((student) =>
//         (student.first_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
//         (student.last_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
//         (student.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
//         (student.phone?.toLowerCase() || '').includes(search.toLowerCase())
//     );

//     const sortedStudents = [...filteredStudents].sort((a, b) => {
//         const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
//         const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();

//         if (sortBy === 'A-Z') {
//             return nameA.localeCompare(nameB);
//         } else {
//             return nameB.localeCompare(nameA);
//         }
//     });

//     const handleDeleteClick = (id) => {
//         setSelectedStudentId(id);
//         setShowConfirmModal(true);
//     };

//     const confirmDelete = () => {
//         deleteStudent(selectedStudentId)
//             .then(() => {
//                 toast.success('Student deleted successfully');
//                 setStudents((prev) =>
//                     prev.filter((student) => student.id !== selectedStudentId)
//                 );
//                 setShowConfirmModal(false);
//             })
//             .catch((error) => {
//                 console.error('Error deleting student:', error);
//                 toast.error('Failed to delete student');
//                 setShowConfirmModal(false);
//             });
//     };

//     const handlePageChange = (pageNumber) => {
//         setCurrentPage(pageNumber); // Update the current page state
//     };


//     const handleBulkStudentUpload = async (file) => {
//         if (!file) return { success: false, message: 'No file selected.' };

//         try {
//             const response = await uploadBulkStudents(file);
//             if (response.success) {
//                 return {
//                     success: true,
//                     message: response.message,
//                     missingFields: response.missingFields || []
//                 };
//             } else {
//                 return {
//                     success: false,
//                     message: response.message || 'Failed to upload bulk students.',
//                     missingFields: response.missingFields || [],
//                     duplicateEmails: response.duplicateEmails || []
//                 };
//             }
//         } catch (error) {
//             return {
//                 success: false,
//                 message: error?.message || 'An error occurred while uploading bulk students.',
//                 missingFields: error?.missingFields || []
//             };
//         } finally {
//             fetchData();
//         }
//     };

//     return (
//         <RootLayout title="All Students">
//             {
//                 pageLoading ? <div className='flex items-center justify-center h-screen'><Spinner /></div>
//                     :

//                          error ? <ErrorComponent message={error} />
//                                             :
//                                              <>
//                         <div className='flex items-center justify-between c-filter-sec'>
//                             <div className='flex items-center gap-4'>
//                                 <Button
//                                     type="button"
//                                     label="Add Student"
//                                     variant="secondary"
//                                     icon={<FiPlusCircle size={24} />}
//                                     className='c-add-teacher-btn'
//                                     onClick={() => navigate('/admin/add-student')}
//                                 />
//                                 <Button
//                                     type="button"
//                                     label="Students Bulk Upload"
//                                     variant="secondary"
//                                     icon={<MdUpload size={24} />}
//                                     className='c-add-teacher-btn'
//                                     onClick={() => setBulkUploadOpen(true)}
//                                 />
//                             </div>
//                             <div className='c-filter-area flex items-center gap-4'>
//                                 {viewMode == "grid" &&
//                                     <><input
//                                         type="text"
//                                         value={search}
//                                         onChange={(e) => setSearch(e.target.value)}
//                                         placeholder="Search by name..."
//                                         className="form-control w-[220px]"
//                                         style={{ backgroundImage: 'none' }}
//                                     />
//                                         <select
//                                             className='form-control w-[160px]'
//                                             value={sortBy}
//                                             onChange={(e) => setSortBy(e.target.value)}
//                                         >
//                                             <option value="A-Z">Sort by A–Z</option>
//                                             <option value="Z-A">Sort by Z–A</option>
//                                         </select>
//                                     </>
//                                 }
//                                 <ToggleViewButton viewMode={viewMode} setViewMode={setViewMode} />
//                             </div>
//                         </div>
//                         <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} value={selectedInstitute}/>
//                         {selectedInstitute && (
//                             <div className='flex flex-col gap-2 items-start my-2 mb-6'>
//                                 <span className='text-sm'>Showing students of</span>
//                                 <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-lg">
//                                     {selectedInstitute.label}
//                                 </span>
//                             </div>
//                         )}
//                         {
//                             viewMode !== "grid" ?
//                                 <SimpleTable loading={dataFetching} data={sortedStudents} label="All Students" columns={studentTableColumns} onView={(teacher) => {
//                                     setEachStudent(teacher);
//                                     setIsModalOpen(true);
//                                 }
//                                 } onEdit={(student) => navigate(`/admin/edit-student/${student.id}`)} onDelete={(student) => handleDeleteClick(student.id)} />
//                                 :
//                                 <>
//                                     <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-6">
//                                         {dataFetching ? (
//                                             <div role="status" className="flex items-center justify-center col-span-full py-10">
//                                                 <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
//                                                     <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
//                                                     <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
//                                                 </svg>
//                                                 <span className="sr-only">Loading...</span>
//                                             </div>
//                                         ) : (

//                                             sortedStudents.length > 0 ? (
//                                                 sortedStudents.map((student) => (
//                                                     <Card
//                                                         key={student.id}
//                                                         role="teacher"
//                                                         image={student?.profile_pic ? VITE_IMG_BASE_URL + student?.profile_pic : teacherImage}
//                                                         name={student.first_name + ' ' + student.last_name}
//                                                         email={student.email}
//                                                         phone={student.phone_number}
//                                                         subject={student.student_additional_data?.department?.name || 'N/A'}
//                                                         showButton={true}
//                                                         onViewDetails={() => {
//                                                             setEachStudent(student);
//                                                             setIsModalOpen(true);
//                                                         }
//                                                         }
//                                                         isActions={true}
//                                                         onDelete={() => handleDeleteClick(student.id)}
//                                                         onEdit={() => navigate(`/admin/edit-student/${student.id}`)}
//                                                     />
//                                                 ))
//                                             ) : (
//                                                 <div className="text-gray-500 col-span-full text-center py-10">
//                                                     {selectedInstitute?.value ? "No Student found. " : "Please select an institute to view students."}
//                                                 </div>
//                                             )
//                                         )}
//                                     </div>
//                                 </>
//                         }
//                         {
//                             sortedStudents?.length > 0 &&
//                             <Pagination
//                                 currentPage={currentPage}
//                                 totalItems={totalItems}
//                                 itemsPerPage={itemsPerPage}
//                                 onPageChange={handlePageChange}
//                             />
//                         }
//                         <ViewDetailsModal
//                             data={eachStudent}
//                             isOpen={isModalOpen}
//                             onClose={() => setIsModalOpen(false)}
//                         />
//                         <ConfirmationModal
//                             isOpen={showConfirmModal}
//                             title="Delete Student"
//                             message="Are you sure you want to delete this student?"
//                             onConfirm={confirmDelete}
//                             onCancel={() => setShowConfirmModal(false)}
//                         />
//                         {bulkUploasdOpen && (
//                             <BulkUpload
//                             type='student'
//                                 isOpen={bulkUploasdOpen}
//                                 onClose={() => setBulkUploadOpen(false)}
//                                 onFileUpload={handleBulkStudentUpload}
//                             />
//                         )}
//                     </>

//             }

//         </RootLayout>
//     );
// }

// export default AllStudents;

import { useState, useEffect } from 'react';
import Button from '../../../components/Button';
import { FiPlusCircle } from 'react-icons/fi';
import { MdUpload } from "react-icons/md";
import Card from '../../../components/Card';
import teacherImage from '../../../assets/teacher.png';
import { useNavigate } from 'react-router-dom';
import { fetchStudents, deleteStudent } from '../../../api/student/studentApi';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../../components/ConfirmationModal';
import { VITE_IMG_BASE_URL } from "../../../config/configuration";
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

function AllStudents() {
  const navigate = useNavigate();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('A-Z');
  const [dataFetching, setDataFetching] = useState(false);
  const [students, setStudents] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eachStudent, setEachStudent] = useState({});

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [viewMode, setViewMode] = useState("grid");
  const [institutes, setInstitutes] = useState([]);
  const [selectedInstitute, setSelectedInstitute] = useState(null);
  const [error, setError] = useState("");

  const [bulkUploasdOpen, setBulkUploadOpen] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const config = { label: 'name', key: 'child_institute_id' };

  const studentTableColumns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name', render: (row) => `${row.first_name} ${row.last_name}` },
    { key: 'email', label: 'Email' },
    { key: 'phone_number', label: 'Phone Number' },
    { key: 'gender', label: 'Gender' },
    { key: 'address', label: 'Address' },
    { key: 'department', label: 'Department' },
    { key: 'expertise', label: 'Expertise' },
  ];

  const handleInstituteSelect = (institute) => {
    setCurrentPage(1);
    setSelectedInstitute(institute);
    if (institute) {
      fetchData(institute);
    } else {
      setStudents([]);
    }
  };

  useEffect(() => {
    fetchInstitutesWithAPI();
  }, []);

  const fetchInstitutesWithAPI = async () => {
    try {
      setPageLoading(true);
      const response = await fetchInstitutes();
      if (response.success) {
        setInstitutes([{ name: "All institutes", child_institute_id: 0 }, ...response.data.rows]);
      } else {
        toast.error(response.message || 'Failed to fetch institutes');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while fetching institutes');
    } finally {
      setPageLoading(false);
    }
  };

  const fetchData = async (institute) => {
    try {
      setSelectedInstitute(institute);
      setError("");
      setDataFetching(true);
      const data = await fetchStudents(currentPage, itemsPerPage, institute?.value);
      const { rows, count } = data?.data?.allStudents || {};
      let responseData = rows || [];

      setStudents(responseData);
      setTotalItems(count || 0);
      setDataFetching(false);
    } catch (error) {
      toast.error('Failed to fetch students');
      setDataFetching(false);
      setError(error.message);
    }
  };

  useEffect(() => {
    setDataFetching(true);
    fetchData(selectedInstitute);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  useEffect(function () {
    console.log("selected institute is ", selectedInstitute);
  });

  const filteredStudents = students.filter((student) =>
    (student.first_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (student.last_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (student.email?.toLowerCase() || '').includes(search.toLowerCase()) ||
    (student.phone?.toLowerCase() || '').includes(search.toLowerCase())
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
    const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();

    if (sortBy === 'A-Z') {
      return nameA.localeCompare(nameB);
    } else {
      return nameB.localeCompare(nameA);
    }
  });

  const handleDeleteClick = (id) => {
    setSelectedStudentId(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = () => {
    deleteStudent(selectedStudentId)
      .then(() => {
        toast.success('Student deleted successfully');
        setStudents((prev) =>
          prev.filter((student) => student.id !== selectedStudentId)
        );
        setShowConfirmModal(false);
      })
      .catch((error) => {
        console.error('Error deleting student:', error);
        toast.error('Failed to delete student');
        setShowConfirmModal(false);
      });
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleBulkStudentUpload = async (file) => {
    if (!file) return { success: false, message: 'No file selected.' };

    try {
      const response = await uploadBulkStudents(file);
      if (response.success) {
        return {
          success: true,
          message: response.message,
          missingFields: response.missingFields || []
        };
      } else {
        return {
          success: false,
          message: response.message || 'Failed to upload bulk students.',
          missingFields: response.missingFields || [],
          duplicateEmails: response.duplicateEmails || []
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error?.message || 'An error occurred while uploading bulk students.',
        missingFields: error?.missingFields || []
      };
    } finally {
      fetchData(selectedInstitute);
    }
  };

  return (
    <RootLayout title="All Students">
      {
        pageLoading ? (
          <div className='flex items-center justify-center h-screen'>
            <Spinner />
          </div>
        ) : (
          error ? (
            <ErrorComponent message={error} />
          ) : (
            <>
              <div className='flex items-center justify-between c-filter-sec'>
                <div className='flex items-center gap-4'>
                  <Button
                    type="button"
                    label="Add Student"
                    variant="secondary"
                    icon={<FiPlusCircle size={20} />}
                    className='c-add-teacher-btn'
                    onClick={() => navigate('/admin/add-student-new')}
                  />
                  <Button
                    type="button"
                    label="Students Bulk Upload"
                    variant="secondary"
                    icon={<MdUpload size={20} />}
                    className='c-add-teacher-btn'
                    onClick={() => setBulkUploadOpen(true)}
                  />
                </div>
                <div className='c-filter-area flex items-center gap-4'>
                  {viewMode === "grid" && (
                    <>
                      <input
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
                  )}
                  <ToggleViewButton viewMode={viewMode} setViewMode={setViewMode} />
                </div>
              </div>

              <CustomSelect
                data={institutes}
                config={config}
                label={"Select an Institute"}
                onSelect={handleInstituteSelect}
                value={selectedInstitute}
              />

              {selectedInstitute && (
                <div className='flex flex-col gap-1 items-start my-2 mb-6'>
                  <span className='text-xs text-gray-500'>Showing students of</span>
                  <span className="bg-blue-500/90 text-white px-3 py-1 rounded-md text-sm font-medium">
                    {selectedInstitute.label}
                  </span>
                </div>
              )}

              {viewMode !== "grid" ? (
                <SimpleTable
                  loading={dataFetching}
                  data={sortedStudents}
                  label="All Students"
                  columns={studentTableColumns}
                  onView={(teacher) => {
                    setEachStudent(teacher);
                    setIsModalOpen(true);
                  }}
                  onEdit={(student) => navigate(`/admin/edit-student/${student.id}`)}
                  onDelete={(student) => handleDeleteClick(student.id)}
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-5">
                    {dataFetching ? (
                      <div role="status" className="flex items-center justify-center col-span-full py-10">
                        <svg aria-hidden="true" className="w-7 h-7 text-gray-200 animate-spin fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                          <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                        </svg>
                        <span className="sr-only">Loading...</span>
                      </div>
                    ) : (
                      sortedStudents.length > 0 ? (
                        sortedStudents.map((student) => {
                          const isIncomplete =
                            student.registration_incomplete || student.profile_incomplete;

                          const displayName = isIncomplete
                            ? "N/A"
                            : `${student.first_name || ''} ${student.last_name || ''}`.trim() || "N/A";

                          const subjectText = isIncomplete
                            ? "Registration incomplete"
                            : (student.student_additional_data?.department?.name || 'N/A');

                          // Single-layer card container, no nested borders
                          const containerClasses = isIncomplete
                            ? "bg-amber-50/60 ring-1 ring-amber-200 hover:ring-amber-300"
                            : "bg-white ring-1 ring-slate-200 hover:ring-slate-300";

                          return (
                            <div
                              key={student.id}
                              className={`rounded-xl p-3 transition-all duration-150 shadow-sm hover:shadow-md ${containerClasses}`}
                            >
                              <Card
                                role="teacher"
                                image={student?.profile_pic ? VITE_IMG_BASE_URL + student?.profile_pic : teacherImage}
                                name={displayName}
                                email={student.email}
                                phone={student.phone_number}
                                subject={subjectText}
                                showButton={true}
                                onViewDetails={() => {
                                  setEachStudent(student);
                                  setIsModalOpen(true);
                                }}
                                isActions={true}
                                onDelete={() => handleDeleteClick(student.id)}
                                onEdit={() => navigate(`/admin/edit-student/${student.id}`)}
                              />
                              {isIncomplete && (
                                <div className="mt-2">
                                  <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-800 text-[11px] font-medium px-2 py-0.5">
                                    Registration incomplete
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-gray-500 col-span-full text-center py-10 text-sm">
                          {selectedInstitute?.value ? "No Student found." : "Please select an institute to view students."}
                        </div>
                      )
                    )}
                  </div>
                </>
              )}

              {sortedStudents?.length > 0 && (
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
                onClose={() => setIsModalOpen(false)}
              />

              <ConfirmationModal
                isOpen={showConfirmModal}
                title="Delete Student"
                message="Are you sure you want to delete this student?"
                onConfirm={confirmDelete}
                onCancel={() => setShowConfirmModal(false)}
              />

              {bulkUploasdOpen && (
                <BulkUpload
                  type='student'
                  isOpen={bulkUploasdOpen}
                  onClose={() => setBulkUploadOpen(false)}
                  onFileUpload={handleBulkStudentUpload}
                />
              )}
            </>
          )
        )
      }
    </RootLayout>
  );
}

export default AllStudents;
