import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import { HiOutlineRefresh } from "react-icons/hi";

import RootLayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import InputField from "../../../components/InputField";
import MultiSelectDropdown from "../../../components/MultiSelectDropdown";
import { fetchInstitutes } from "../../../api/institute/instituteApi";
import { fetchStudentsByinstituteId } from "../../../api/student/studentApi";
import {
  fetchAdminInterviewById,
  saveAdminInterviewConfig,
  updateAdminInterview,
} from "../../../api/interview/interviewApi";

const INTERVIEW_TYPES = [
  { value: "software_engineer_entry", label: "Software Engineer (Entry Level)" },
  { value: "hr_evaluation_entry", label: "Human Resource Evaluation (Entry Level)" }
];

const DURATION_OPTIONS = [
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "45", label: "45 minutes" }
];

const QUESTION_OPTIONS = [
  { value: "10", label: "10 Questions" },
  { value: "20", label: "20 Questions" },
  { value: "30", label: "30 Questions" }
];

const INTERVIEW_COUNT_OPTIONS = [
  { value: "1", label: "1 Interview" },
  { value: "2", label: "2 Interviews" },
  { value: "3", label: "3 Interviews" },
  { value: "4", label: "4 Interviews" },
  { value: "5", label: "5 Interviews" }
];

const initialFormState = {
  interviewType: INTERVIEW_TYPES[0].value,
  duration: "",
  questions: "",
  instituteId: "",
  practiceInterviews: "1",
  finalInterviews: "1"
};

const fieldClasses =
  "c-input-fld w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

const toDatetimeLocal = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function CreateInterviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formValues, setFormValues] = useState(initialFormState);
  const [institutes, setInstitutes] = useState([]);
  const [students, setStudents] = useState([]);
  const [institutesLoading, setInstitutesLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detailInterview, setDetailInterview] = useState(null);
  const editingSource = location.state?.interview;
  const editingInterview = useMemo(() => {
    if (!editingSource) return null;
    return editingSource.raw || editingSource;
  }, [editingSource]);
  const isEditMode = Boolean(editingInterview?.id);

  useEffect(() => {
    let ignore = false;

    const loadInstitutes = async () => {
      try {
        setInstitutesLoading(true);
        const response = await fetchInstitutes();
        if (ignore) return;
        setInstitutes(response?.data?.rows || []);
      } catch (error) {
        if (!ignore) {
          toast.error(error?.message || "Failed to fetch institutes.");
        }
      } finally {
        if (!ignore) {
          setInstitutesLoading(false);
        }
      }
    };

    loadInstitutes();
    return () => {
      ignore = true;
    };
  }, []);

  const loadStudents = async (instituteId, preselectedIds = []) => {
    if (!instituteId) {
      setStudents([]);
      return;
    }

    try {
      setStudentsLoading(true);
      const response = await fetchStudentsByinstituteId(instituteId);
      const rows = response?.data?.rows || [];
      const formatted = rows.map((student) => ({
        id: student.id,
        name: `${student.first_name || ""} ${student.last_name || ""}`.trim() || student.email,
        email: student.email
      }));
      setStudents(formatted);

      if (preselectedIds.length) {
        const normalized = preselectedIds.map((id) => String(id));
        const matched = formatted
          .filter((student) => normalized.includes(String(student.id)))
          .map((student) => student.id);
        setSelectedStudentIds(matched);
      }
    } catch (error) {
      toast.error(error?.message || "Failed to fetch students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    if (!editingInterview) return;

    const loadDetails = async () => {
      try {
        const response = await fetchAdminInterviewById(editingInterview.id);
        setDetailInterview(response?.data || null);
      } catch (error) {
        toast.error(error?.message || "Failed to load interview details.");
      }
    };

    loadDetails();
  }, [editingInterview]);

  useEffect(() => {
    if (!editingInterview) return;

    const instituteId =
      editingInterview.institute_id ||
      editingInterview.institute?.child_institute_id ||
      editingInterview.institute?.id ||
      editingInterview.instituteId ||
      "";


    setFormValues({
      interviewType: editingInterview.interview_type || INTERVIEW_TYPES[0].value,
      duration: editingInterview.duration || editingInterview.duration_minutes || "",
      questions: editingInterview.questions || editingInterview.question_count || "",
      instituteId,
      practiceInterviews: String(
        editingInterview.practice_count ?? editingInterview.practiceCount ?? "1"
      ),
      finalInterviews: String(
        editingInterview.final_count ?? editingInterview.finalCount ?? "1"
      ),
    });


    setStartDateTime(
      toDatetimeLocal(
        detailInterview?.start_time ||
        editingInterview.start_time ||
        detailInterview?.start_date ||
        editingInterview.start_date ||
        editingInterview.startDate ||
        ""
      )
    );
    setEndDateTime(
      toDatetimeLocal(
        detailInterview?.end_time ||
        editingInterview.end_time ||
        detailInterview?.end_date ||
        editingInterview.end_date ||
        editingInterview.endDate ||
        ""
      )
    );


    const preselected =
      detailInterview?.student_ids ||
      detailInterview?.students ||
      editingInterview.student_ids ||
      editingInterview.students ||
      editingInterview.studentIds ||
      [];
    const normalized = preselected.map((student) =>
      typeof student === "object"
        ? student.student?.id || student.student_id || student.id
        : student
    );
    setSelectedStudentIds(normalized);

    if (instituteId) {
      loadStudents(instituteId, normalized);
    }
  }, [editingInterview, detailInterview]);

  const handleInstituteChange = (value) => {
    setFormValues((prev) => ({ ...prev, instituteId: value }));
    setSelectedStudentIds([]);
    setStudents([]);
    if (value) {
      loadStudents(value);
    }
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleDurationChange = (value) => {
    setFormValues((prev) => ({ ...prev, duration: value, questions: value ? "" : prev.questions }));
  };

  const handleQuestionChange = (value) => {
    setFormValues((prev) => ({ ...prev, questions: value, duration: value ? "" : prev.duration }));
  };

  const resetForm = () => {
    setFormValues(initialFormState);
    setStudents([]);
    setSelectedStudentIds([]);
    setStartDateTime("");
    setEndDateTime("");
  };

  const handleSubmit = async () => {
    if (!formValues.instituteId) {
      toast.error("Select an institute before submitting.");
      return;
    }
    if (!formValues.interviewType) {
      toast.error("Select an interview type before submitting.");
      return;
    }
    if (!selectedStudentIds.length) {
      toast.error("Select at least one student.");
      return;
    }
    if (!startDateTime || !endDateTime) {
      toast.error("Provide both start and end date/time.");
      return;
    }
    if (!formValues.duration && !formValues.questions) {
      toast.error("Select either duration or number of questions.");
      return;
    }

    const selectedInstitute =
      institutes.find(
        (inst) =>
          String(inst.child_institute_id) === String(formValues.instituteId)
      ) ||
      (editingInterview?.institute_id
        ? {
          child_institute_id:
            editingInterview.institute?.id ||
            editingInterview.institute_id ||
            editingInterview.institute?.child_institute_id,
          name:
            editingInterview.institute?.name ||
            editingInterview.institute_name ||
            "",
        }
        : null);

    const payload = {
      institute_id: formValues.instituteId,
      student_ids: selectedStudentIds,
      interview_type: formValues.interviewType,
      duration: formValues.duration || null,
      questions: formValues.questions || null,
      practice_count: Number(formValues.practiceInterviews),
      final_count: Number(formValues.finalInterviews),
      start_date: startDateTime,
      end_date: endDateTime,
      institute_name: selectedInstitute?.name || "",
      institute: selectedInstitute
        ? {
          id: selectedInstitute.child_institute_id,
          name: selectedInstitute.name,
        }
        : undefined,
    };

    try {
      setIsSubmitting(true);
      const response = isEditMode
        ? await updateAdminInterview(editingInterview.id, payload)
        : await saveAdminInterviewConfig(payload);
      if (response?.success) {
        toast.success(
          isEditMode
            ? "Interview updated successfully."
            : "Interview request saved successfully."
        );
        resetForm();
        navigate("/admin/interviews");
      } else {
        toast.error(response?.message || "Failed to save interview.");
      }
    } catch (error) {
      const conflictIds = error?.conflict_student_ids || error?.response?.data?.conflict_student_ids;
if (Array.isArray(conflictIds) && conflictIds.length) {
  const names = students 
    .filter((s) => conflictIds.includes(s.id))
    .map((s) => s.name || s.email || s.id);
  toast.error(`These students already have this interview type: ${names.join(", ")}`);
} else {
  toast.error(error?.message || "Failed to save interview.");
}

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RootLayout title={isEditMode ? "Edit Interview" : "Create Interview"}>
      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-900">Configure Interview</h2>
            <p className="text-sm text-gray-500">
              Pick the interview recipe, institute, and student before launching the AI interviewer.
            </p>
          </div>

          <div className="px-6 py-6 space-y-6">
            <div className="grid gap-5">
              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">
                  Institute
                  {institutesLoading && <span className="ml-2 text-xs text-gray-400">(Loading...)</span>}
                </label>
                <select
                  className={fieldClasses}
                  value={formValues.instituteId}
                  onChange={(e) => handleInstituteChange(e.target.value)}
                  disabled={institutesLoading}
                >
                  <option value="">Select Institute</option>
                  {institutes.map((institute) => (
                    <option key={institute.child_institute_id} value={institute.child_institute_id}>
                      {institute.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">Interview Type</label>
                <select
                  className={fieldClasses}
                  value={formValues.interviewType}
                  onChange={(e) => handleFieldChange("interviewType", e.target.value)}
                >
                  {INTERVIEW_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">Duration</label>
                <select
                  className={fieldClasses}
                  value={formValues.duration}
                  onChange={(e) => handleDurationChange(e.target.value)}
                  disabled={Boolean(formValues.questions)}
                >
                  <option value="">Select Duration</option>
                  {DURATION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {formValues.questions && (
                  <p className="text-xs text-amber-600">Clear number of questions to enable duration.</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">Questions</label>
                <select
                  className={fieldClasses}
                  value={formValues.questions}
                  onChange={(e) => handleQuestionChange(e.target.value)}
                  disabled={Boolean(formValues.duration)}
                >
                  <option value="">Select Number of Questions</option>
                  {QUESTION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {formValues.duration && (
                  <p className="text-xs text-amber-600">Clear duration to enable question count.</p>
                )}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">Practice Interviews</label>
                <select
                  className={fieldClasses}
                  value={formValues.practiceInterviews}
                  onChange={(e) => handleFieldChange("practiceInterviews", e.target.value)}
                >
                  {INTERVIEW_COUNT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">Final Interviews</label>
                <select
                  className={fieldClasses}
                  value={formValues.finalInterviews}
                  onChange={(e) => handleFieldChange("finalInterviews", e.target.value)}
                >
                  {INTERVIEW_COUNT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <InputField
                  label="Start Date & Time"
                  name="interview_start"
                  type="datetime-local"
                  value={startDateTime}
                  onChange={(e) => setStartDateTime(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <InputField
                  label="End Date & Time"
                  name="interview_end"
                  type="datetime-local"
                  value={endDateTime}
                  onChange={(e) => setEndDateTime(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-5">
              <div className="flex flex-col gap-2">
                <label className="c-input-label font-semibold text-gray-700">
                  Students
                  {studentsLoading && <span className="ml-2 text-xs text-gray-400">(Loading...)</span>}
                </label>
                <MultiSelectDropdown
                  label=""
                  options={students}
                  value={selectedStudentIds}
                  onChange={setSelectedStudentIds}
                  showSelectAll
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-4 border-t border-gray-100 pt-4">
              <Button
                label="Reset Filters"
                variant="secondary"
                icon={<HiOutlineRefresh size={18} />}
                onClick={resetForm}
              />
              <Button
                label={
                  isSubmitting
                    ? isEditMode
                      ? "Updating..."
                      : "Submitting..."
                    : isEditMode
                      ? "Update Interview"
                      : "Submit Interview"
                }
                onClick={handleSubmit}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>
      </div>
    </RootLayout>
  );
}
