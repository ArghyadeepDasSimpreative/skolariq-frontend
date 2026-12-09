import React, { useMemo, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import TableInterviewStudent from "../../../components/TableInterviewStudent";
import Spinner from "../../../components/Spinner";
import ErrorComponent from "../../../components/ErrorComponent";
import { FaEye, FaDownload } from "react-icons/fa";
import { toast } from "react-toastify";
import { fetchStudentInterviews, downloadTranscript } from "../../../api/aiInterview/studentInterviewApi";


const formatToIST = (rawDate) => {
  if (!rawDate) return "--";
  const localString = rawDate.replace("Z", "");
  const date = new Date(localString);
  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  };
  return date.toLocaleString("en-IN", options).replace(",", "");
};

function StudentAIInterviews() {
  const navigate = useNavigate();
  const location = useLocation();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");

  const tableColumns = [
    { key: "interview_type", label: "Interview Type" },
    { key: "start_time", label: "Start Time" },
    { key: "end_time", label: "End Time" },
    { key: "practice_count", label: "Practice" },
    { key: "final_count", label: "Final" },
    { key: "progress", label: "Progress" },
    { key: "status", label: "Status" }
  ];

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const response = await fetchStudentInterviews();
        const rows = response?.data || [];
        setInterviews(rows);
      } catch (error) {
        setErrorMessage(
          error?.message || "Failed to load AI interviews. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [location.state?.refresh]);


  const filteredInterviews = useMemo(() => {
    let result = [...interviews];
    if (selectedFilter !== "All") {
      result = result.filter((item) => item.status === selectedFilter);
    }
    if (searchTerm.trim()) {
      result = result.filter((item) =>
        item.interview_type?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return result;
  }, [interviews, selectedFilter, searchTerm]);

  const handleStart = (item, attempt) => {
    const sessionId = attempt?.ai_session_id;
    if (attempt?.raw_status === "InProgress" && sessionId) {
      navigate(`/student/ai-interview/${sessionId}`);
      return;
    }
    navigate(`/student/ai-interviews/${item.id}/resume`);
  };

  const handleView = () => {
    toast.info("Interview details page coming soon.");
  };

  const handleDownloadTranscript = async (attempt) => {
    try {
      const blob = await downloadTranscript(attempt.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transcript_${attempt.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Transcript downloaded.");
    } catch (error) {
      toast.error(error?.message || "Failed to download transcript.");
    }
  };

  const buildAttempts = (item) => {
    if (Array.isArray(item.attempts) && item.attempts.length) {
      const inProgress = item.attempts.find((a) => a.status === "InProgress");
      const nextNotStarted = item.attempts.find((a) => a.status === "NotStarted");
      const activeId = inProgress?.id || nextNotStarted?.id;

      return item.attempts.map((attempt) => ({
        ...attempt,
        raw_status: attempt.status,
        status:
          attempt.status === "Completed"
            ? "Completed"
            : attempt.id === activeId
            ? "Active"
            : "Locked"
      }));
    }

    const attempts = [];
    const practiceCount = Number(item.practice_count || 0);
    const finalCount = Number(item.final_count || 0);
    let step = 1;

    for (let i = 1; i <= practiceCount; i += 1) {
      attempts.push({
        step,
        label: `Practice ${i}`,
        status:
          item.current_step > step
            ? "Completed"
            : item.current_step === step
            ? "Active"
            : "Locked"
      });
      step += 1;
    }

    for (let i = 1; i <= finalCount; i += 1) {
      attempts.push({
        step,
        label: `Final ${i}`,
        status:
          item.current_step > step
            ? "Completed"
            : item.current_step === step
            ? "Active"
            : "Locked"
      });
      step += 1;
    }

    return attempts;
  };

  if (loading) {
    return (
      <RootLayout title="AI Interviews">
        <div role="status" className="flex items-center justify-center col-span-full py-10">
          <Spinner />
        </div>
      </RootLayout>
    );
  }

  if (errorMessage) {
    return (
      <RootLayout title="AI Interviews">
        <ErrorComponent message={errorMessage} />
      </RootLayout>
    );
  }

  return (
    <RootLayout title="AI Interviews">
      <div className="flex items-center justify-between c-filter-sec mb-4">
        <h2 className="c-page-heading">&nbsp;</h2>
        <div className="c-filter-area flex items-center gap-2">
          <input
            type="text"
            placeholder="Search interview type..."
            className="form-control w-[200px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="form-control w-[150px]"
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
          >
            {["All", "Scheduled", "InProgress", "Completed", "Cancelled", "Expired"].map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <TableInterviewStudent
        columns={tableColumns}
        data={filteredInterviews.map((item) => ({
          ...item,
          start_time: formatToIST(item.start_time),
          end_time: formatToIST(item.end_time),
          progress:
            item.total_steps && item.current_step
              ? `${item.current_step}/${item.total_steps}`
              : "--",
          status: item.status || "Scheduled"
        }))}
        actions={[
          {
            key: "details",
            label: "Details",
            icon: <span className="text-[10px] font-semibold">Details</span>,
            handler: handleView,
            tooltip: "Show Attempts"
          },
          {
            key: "view",
            label: "Start",
            icon: <FaEye />,
            handler: (item) => {
              const attempts = item.attempts || [];
              const active = attempts.find((a) => a.status === "InProgress" || a.raw_status === "InProgress");
              const next = attempts.find((a) => a.status === "NotStarted" || a.raw_status === "NotStarted");
              const attempt = active || next;
              handleStart(item, attempt);
            },
            tooltip: "Start Interview"
          }
        ]}
        renderExpandedRow={(item) => {
          const attempts = buildAttempts(item);
          if (!attempts.length) {
            return <div className="text-sm text-gray-600">No attempts configured.</div>;
          }

          return (
            <div className="space-y-3">
              <div className="text-sm font-semibold text-gray-800">Attempts</div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-gray-600">
                    <tr>
                      <th className="px-3 py-2 text-left">Step</th>
                      <th className="px-3 py-2 text-left">Type</th>
                      <th className="px-3 py-2 text-left">Status</th>
                      <th className="px-3 py-2 text-left">Action</th>
                      <th className="px-3 py-2 text-left">Transcript</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((attempt) => (
                      <tr key={attempt.step} className="border-t border-gray-200">
                        <td className="px-3 py-2">{attempt.step}</td>
                        <td className="px-3 py-2">{attempt.label}</td>
                        <td className="px-3 py-2">{attempt.status}</td>
                        <td className="px-3 py-2">
                          <button
                            onClick={() => handleStart(item, attempt)}
                            className={`px-3 py-1 rounded text-xs font-semibold ${
                              attempt.status === "Active"
                                ? "bg-blue-600 text-white"
                                : "bg-gray-200 text-gray-500 cursor-not-allowed"
                            }`}
                            disabled={attempt.status !== "Active"}
                          >
                            {attempt.raw_status === "InProgress" ? "Resume" : "Start"}
                          </button>
                        </td>
                        <td className="px-3 py-2">
                          {attempt.raw_status === "Completed" ? (
                            <button
                              onClick={() => handleDownloadTranscript(attempt)}
                              className="px-3 py-1 rounded text-xs font-semibold bg-emerald-600 text-white"
                            >
                              <span className="inline-flex items-center gap-1">
                                <FaDownload />
                                Download
                              </span>
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">--</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }}
      />

    </RootLayout>
  );
}

export default StudentAIInterviews;
