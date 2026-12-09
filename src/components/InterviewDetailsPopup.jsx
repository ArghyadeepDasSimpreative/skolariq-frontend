import React from "react";

const formatDateTime = (value) => {
  if (!value) return "--";
  try {
    return new Date(value).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return value;
  }
};

const InfoBlock = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
      {label}
    </span>
    <span className="text-base font-semibold text-gray-900">{value || "--"}</span>
  </div>
);

const InterviewDetailsPopup = ({ open, onClose, data }) => {
  if (!open || !data) return null;

  const interview = data.raw || data;
  const instituteName =
    interview.institute?.name ||
    interview.institute_name ||
    data.instituteName ||
    "Not specified";

  const studentsRaw =
    interview.students ||
    interview.student_details ||
    interview.student_ids ||
    [];

  const students = Array.isArray(studentsRaw) ? studentsRaw : [];

  const studentLabels = students.map((student) => {
    if (typeof student === "object") {
      return (
        student.name ||
        student.user_name ||
        `${student.first_name || ""} ${student.last_name || ""}`.trim() ||
        student.email ||
        student.id
      );
    }
    return student;
  });

  const handleBackdrop = (event) => {
    if (event.target === event.currentTarget) {
      onClose?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
      onClick={handleBackdrop}
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-gray-200 max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h2 className="text-2xl font-semibold text-blue-700">
            Interview Details
          </h2>
          <button
            onClick={onClose}
            className="text-3xl text-gray-500 hover:text-red-600 leading-none"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-gray-800">
          <div className="grid gap-6 md:grid-cols-2">
            <InfoBlock label="Institute" value={instituteName} />
            <InfoBlock
              label="Interview Type"
              value={
                interview.interview_type ||
                interview.interviewType ||
                "Not specified"
              }
            />
            <InfoBlock
              label="Status"
              value={interview.status || "Scheduled"}
            />
            <InfoBlock
              label="Duration"
              value={
                interview.duration ||
                  interview.duration_minutes
                  ? `${interview.duration || interview.duration_minutes} minutes`
                  : interview.questions || interview.question_count
                    ? `${interview.questions || interview.question_count} questions`
                    : "Not configured"
              }

            />
            <InfoBlock
              label="Practice Interviews"
              value={
                String(
                  interview.practice_count ??
                  interview.practiceCount ??
                  "0"
                ) || "0"
              }
            />
            <InfoBlock
              label="Final Interviews"
              value={
                String(interview.final_count ?? interview.finalCount ?? "0") ||
                "0"
              }
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <InfoBlock
              label="Start Date & Time"
              value={formatDateTime(
                interview.start_time ||
                interview.start_date ||
                interview.startDate
              )}

            />
            <InfoBlock
              label="End Date & Time"
              value={formatDateTime(
                interview.end_time || interview.end_date || interview.endDate
              )}

            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Assigned Students
            </p>
            {studentLabels.length ? (
              <div className="flex flex-wrap gap-2">
                {studentLabels.map((label, index) => (
                  <span
                    key={`${label}-${index}`}
                    className="px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-xs font-medium text-gray-700"
                  >
                    {label}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No students attached to this interview yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewDetailsPopup;
