import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import { editRealCourse, fetchRealCourseById } from "../../../api/institute/instituteApi";
import InputField from "../../../components/InputField";
import Button from "../../../components/Button";
import { toast } from "react-toastify";

const EditCoursePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [editLoading, setEditLoading] = useState(false);

  // Load course data
  useEffect(() => {
    setLoading(true);
    fetchRealCourseById(id)
      .then((res) => {
        if (res.success && res.data) {
          setCourse({
            name: res.data.name || "",
            description: res.data.description || ""
          });
        } else {
          toast.error("Course not found!");
          navigate(-1);
        }
      })
      .catch(() => {
        toast.error("Failed to load course!");
        navigate(-1);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line
  }, [id]);

  // Input handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCourse((c) => ({ ...c, [name]: value }));
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const res = await editRealCourse(id, course);
      if (res.success) {
        toast.success("Course updated successfully!");
        navigate(-1); // Go back or use navigate("/courses")
      } else {
        toast.error(res.message || "Failed to update course.");
      }
    } catch {
      toast.error("Failed to update course!");
    }
    setEditLoading(false);
  };

  return (
    <RootLayout title={"Edit Course"}>
      <div className="max-w-xl mt-5 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-bold mb-6">Edit Course</h2>
        {loading ? (
          <div className="text-lg text-center text-gray-600 py-12">Loading...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField
              label="Course Name"
              name="name"
              value={course.name}
              onChange={handleChange}
              placeholder="Enter course name"
            />
            <InputField
              label="Description"
              name="description"
              value={course.description}
              onChange={handleChange}
              isTextarea
              placeholder="Enter description"
            />
            <div className="flex justify-end">
              <Button
                label="Update"
                type="submit"
                variant="primary"
                isLoading={editLoading}
              />
            </div>
          </form>
        )}
      </div>
    </RootLayout>
  );
};

export default EditCoursePage;
