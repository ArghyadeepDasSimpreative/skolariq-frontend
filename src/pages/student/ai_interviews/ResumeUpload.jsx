import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import { toast } from "react-toastify";
import { fetchStudentInterviewById, saveStudentResume } from "../../../api/aiInterview/studentInterviewApi";

const AI_BASE_URL = import.meta.env.VITE_AI_INTERVIEW_URL;

// Maps assessment interview types to AI backend prompt file names
const INTERVIEW_TYPE_MAP = {
  software_engineer_entry: "abc_fresher_basic",
  hr_evaluation_entry: "opt_fresher_basic"
};

const toAiInterviewType = (type) => INTERVIEW_TYPE_MAP[type] || type || "abc_fresher_basic";

function ResumeUpload() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [resumeFile, setResumeFile] = useState(null);
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const hasExistingResume = Boolean(interview?.resume_url);

  useEffect(() => {
    if (!id) {
      navigate("/student/ai-interviews");
    }
  }, [id, navigate]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const response = await fetchStudentInterviewById(id);
        setInterview(response?.data || null);
      } catch {
        toast.error("Failed to load interview details.");
        navigate("/student/ai-interviews");
      } finally {
        setLoading(false);
      }
    };

    if (id) load();
  }, [id, navigate]);

  const handleFileChange = (e) => {
    setResumeFile(e.target.files?.[0] || null);
  };

  const handleStartInterview = async () => {
    if (!resumeFile && !hasExistingResume) {
      toast.error("Please upload your resume first.");
      return;
    }

    setIsUploading(true);
    try {
      if (resumeFile) {
        const formData = new FormData();
        formData.append("file", resumeFile);
        formData.append("user_id", String(JSON.parse(localStorage.getItem("userData"))?.user_id || ""));
        formData.append("interview_type", toAiInterviewType(interview?.interview_type));
        if (interview?.resume_url)      formData.append("old_resume_url", interview.resume_url);
        if (interview?.start_time)      formData.append("start_date", interview.start_time);
        if (interview?.end_time)        formData.append("end_date", interview.end_time);
        if (interview?.duration_minutes)      formData.append("duration", String(interview.duration_minutes));
        else if (interview?.question_count)   formData.append("question_count", String(interview.question_count));
        else                                  formData.append("duration", "30");

        const response = await fetch(`${AI_BASE_URL}/api/v1/service/interview/upload`, {
          method: "POST",
          body: formData
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Resume upload failed.");

        await saveStudentResume(id, {
          interview_id: data.interview_id,
          resume_url: data.resume_url
        });

        navigate(`/student/ai-interview/${data.interview_id}`);
        return;
      }

      if (hasExistingResume) {
        const formData = new FormData();
        formData.append("resume_url", interview.resume_url);
        formData.append("user_id", String(JSON.parse(localStorage.getItem("userData"))?.user_id || ""));
        formData.append("interview_type", toAiInterviewType(interview?.interview_type));
        if (interview?.start_time)      formData.append("start_date", interview.start_time);
        if (interview?.end_time)        formData.append("end_date", interview.end_time);
        if (interview?.duration_minutes)      formData.append("duration", String(interview.duration_minutes));
        else if (interview?.question_count)   formData.append("question_count", String(interview.question_count));
        else                                  formData.append("duration", "30");

        const response = await fetch(`${AI_BASE_URL}/api/v1/service/interview/start`, {
          method: "POST",
          body: formData
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.detail || "Failed to start interview.");

        await saveStudentResume(id, {
          interview_id: data.interview_id,
          resume_url: data.resume_url
        });

        navigate(`/student/ai-interview/${data.interview_id}`);
        return;
      }

      toast.error("Please upload your resume to start a new session.");
    } catch (err) {
      toast.error(err.message || "Failed to upload resume.");
    } finally {
      setIsUploading(false);
    }
  };

  if (loading) {
    return (
      <RootLayout title="AI Interview">
        <div className="flex items-center justify-center h-[40vh]">
          <span>Loading...</span>
        </div>
      </RootLayout>
    );
  }

  return (
    <RootLayout title="AI Interview">
      {/* Full-screen overlay while uploading — prevents the Suspense Fallback flash */}
      {isUploading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "linear-gradient(135deg, #0c1117 0%, #0a0f14 60%, #080c11 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            color: "#e6edf6"
          }}
        >
          <svg
            style={{ animation: "spin 1s linear infinite", width: 48, height: 48, color: "#3b82f6" }}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
          <p style={{ fontSize: 18, fontWeight: 600 }}>Setting up your interview…</p>
          <p style={{ fontSize: 13, color: "#94a3b8" }}>This may take a few seconds</p>
        </div>
      )}

      <div className="w-full">
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-slate-50 p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="mt-3 text-2xl font-semibold text-gray-900">Resume Verification</h2>
              <p className="mt-2 text-sm text-gray-600">
                {hasExistingResume
                  ? "Your resume is already on file. You can start now or upload a new one to replace it."
                  : `Upload your resume before starting ${interview?.interview_type || "your interview"}.`}
              </p>
            </div>
            {hasExistingResume && (
              <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                Resume on file
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Upload Resume</h3>
            <span className="text-xs text-gray-500">PDF or DOCX</span>
          </div>

          {hasExistingResume && (
            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              A resume is already saved in your profile. If you upload a new file, it will replace the previous one.
            </div>
          )}

          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/40 px-4 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 5 17 10" />
                <line x1="12" y1="5" x2="12" y2="20" />
              </svg>
            </div>
            <span className="mt-3 text-sm font-medium text-gray-700">
              {resumeFile ? "File selected" : "Click to upload your resume"}
            </span>
            <span className="mt-1 text-xs text-gray-500">
              {resumeFile ? resumeFile.name : "Max 5MB recommended"}
            </span>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
              disabled={isUploading}
            />
          </label>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button
              label="Back"
              variant="secondary"
              onClick={() => navigate("/student/ai-interviews")}
              disabled={isUploading}
            />
            <Button
              label={isUploading ? "Setting up…" : resumeFile ? "Upload & Start" : "Start Interview"}
              onClick={handleStartInterview}
              disabled={isUploading || (!resumeFile && !hasExistingResume)}
            />
          </div>
        </div>
      </div>
    </RootLayout>
  );
}

export default ResumeUpload;
