import { useEffect, useState } from 'react';
import { fetchRealCourses, deleteRealCourse } from "../../../api/institute/instituteApi";
import TableAdmin from "../../../components/TableAdmin";
import RootLayout from '../../../components/RootLayout';
import Button from "../../../components/Button";
import Swal from 'sweetalert2';
import { FiPlusCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../../components/Spinner';

export default function RealCoursesPage() {
    const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data on mount
  const loadCourses = () => {
    setLoading(true);
    fetchRealCourses()
      .then((response) => {
        setCourses(response.data || []);
      })
      .catch(() => {
        setCourses([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadCourses(); }, []);

  // Table columns
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Course Name' },
    { key: 'description', label: 'Description' },
    {
      key: 'createdAt',
      label: 'Created At',
      render: row => new Date(row.createdAt).toLocaleString()
    },
    {
      key: 'updatedAt',
      label: 'Updated At',
      render: row => new Date(row.updatedAt).toLocaleString()
    }
  ];

  // Edit Handler (navigate/edit modal up to you)
  const handleEdit = (row) => {
    navigate(`/admin/courses/edit/${row.id}`);
  };


  const handleDelete = (row) => {
    Swal.fire({
      title: `Delete "${row.name}"?`,
      text: "This cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    }).then((result) => {
      if(result.isConfirmed) {
        // Call real delete
        deleteRealCourse(row.id)
          .then(() => {
            Swal.fire('Deleted!', 'The course has been deleted.', 'success');
            loadCourses();
          })
          .catch(() =>
            Swal.fire('Error!', 'Failed to delete course.', 'error')
          );
      }
    });
  };

  const handleAdd = () => {

    navigate('/admin/courses/create');
  };

  return (
    <RootLayout title="Courses">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-bold">All Courses</h1>
        <Button
          label="Add Course"
          icon={<FiPlusCircle size={24} />}
          variant="secondary"
          onClick={handleAdd}
        />
      </div>
      {loading ? (
        <div className="h-[40vh] flex justify-center items-center w-full text-center py-12 text-lg text-gray-600"><Spinner /></div>
      ) : (
        <TableAdmin
          columns={columns}
          data={courses}
          editShow={true}
          deleteShow={true}
          viewShow={false}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </RootLayout>
  );
}
