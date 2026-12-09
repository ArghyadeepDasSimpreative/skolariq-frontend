import React, { useState } from "react";
import RootLayout from "../../../components/RootLayout";
import InputField from "../../../components/InputField";
import Button from "../../../components/Button";
import { createRealCourse } from "../../../api/institute/instituteApi";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const CreateCoursePageAdmin = () => {
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Course name is required.");
      return;
    }
    setLoading(true);
    try {
      const res = await createRealCourse(form);
      if (res.success) {
        toast.success("Course created!");
        setForm({ name: "", description: "" });
        navigate(-1); // Go back or change to navigate("/admin/courses")
      } else {
        toast.error(res.message || "Failed to create course.");
      }
    } catch {
      toast.error("Failed to create course!");
    }
    setLoading(false);
  };

  return (
    <RootLayout title={"Create Course"}>
      <div className="w-full mt-5 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-bold mb-6">Create Course</h2>
        <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-lg">
          <InputField
            label="Course Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter course name"
          />
          <InputField
            label="Description"
            name="description"
            value={form.description}
            onChange={handleChange}
            isTextarea
            placeholder="Enter description"
          />
          <div className="flex justify-start">
            <Button
              label="Create"
              type="submit"
              variant="primary"
              isLoading={loading}
            />
          </div>
        </form>
      </div>
    </RootLayout>
  );
};

export default CreateCoursePageAdmin;
