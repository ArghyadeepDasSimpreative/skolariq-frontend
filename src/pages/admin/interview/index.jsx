import { useEffect, useMemo, useState } from "react";
import { FiPlusCircle } from "react-icons/fi";
import { HiOutlineRefresh } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import RootLayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import TableAdmin from "../../../components/TableAdmin";
import ErrorComponent from "../../../components/ErrorComponent";
import Spinner from "../../../components/Spinner";
import {
  deleteAdminInterview,
  fetchAdminInterviews,
} from "../../../api/interview/interviewApi";
import InterviewDetailsPopup from "../../../components/InterviewDetailsPopup";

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

const renderStatusBadge = (status) => {
  const normalized = (status || "Scheduled").toLowerCase();
  const styles = {
    scheduled: "bg-blue-100 text-blue-700 border border-blue-200",
    completed: "bg-green-100 text-green-700 border border-green-200",
    cancelled: "bg-red-100 text-red-600 border border-red-200",
    ongoing: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  };

  const klass =
    styles[normalized] || "bg-gray-100 text-gray-700 border border-gray-200";

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${klass}`}>
      {status || "Scheduled"}
    </span>
  );
};

const columns = [
  {
    key: "instituteName",
    label: "Institute",
    render: (row) => (
      <div className="min-w-[200px] font-medium text-gray-900">
        {row.instituteName}
      </div>
    ),
  },
  {
    key: "interviewType",
    label: "Interview Type",
    render: (row) => (
      <div className="min-w-[180px] text-gray-800">{row.interviewType}</div>
    ),
  },
  { key: "practiceCount", label: "Practice Interviews" },
  { key: "finalCount", label: "Final Interviews" },
  { key: "studentsCount", label: "Students" },
  {
    key: "startDate",
    label: "Start Date",
    render: (row) => (
      <div className="min-w-[170px] text-sm font-medium text-slate-700">
        {formatDateTime(row.startDate)}
      </div>
    ),
  },
  {
    key: "endDate",
    label: "End Date",
    render: (row) => (
      <div className="min-w-[170px] text-sm font-medium text-slate-700">
        {formatDateTime(row.endDate)}
      </div>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => renderStatusBadge(row.status),
  },
];

const mapInterviews = (items = []) =>
  items.map((item) => ({
    id: item.id || item._id,
    instituteName:
      item.institute?.name ||
      item.institute_name ||
      item.institute ||
      "Unknown institute",
    interviewType: item.interview_type || "N/A",
    practiceCount: item.practice_count ?? 0,
    finalCount: item.final_count ?? 0,
    studentsCount:
      item.student_ids?.length ||
      item.students?.length ||
      Number(item.students_count) ||
      0,
    startDate: item.start_time || item.start_date || item.startDate,
    endDate: item.end_time || item.end_date || item.endDate,

    status: item.status || "Scheduled",
    raw: item,
  }));

export default function AdminInterviewListPage() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedInterview, setSelectedInterview] = useState(null);

  const loadInterviews = async () => {
    try {
      setError("");
      const response = await fetchAdminInterviews();
      const records = response?.data || response?.rows || response || [];
      setInterviews(mapInterviews(records));
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || "Failed to load interviews.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadInterviews();
  };

  const handleDelete = async (row) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this interview?"
    );
    if (!confirmed) return;

    try {
      await deleteAdminInterview(row.id);
      setInterviews((prev) =>
        prev.filter((item) => String(item.id) !== String(row.id))
      );
      toast.success("Interview deleted successfully.");
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || "Failed to delete interview.";
      toast.error(message);
    }
  };

  const handleEdit = (row) => {
    const payload = row.raw || row;
    navigate("/admin/interviews/create", {
      state: { interview: payload },
    });
  };

  const handleView = (row) => {
    setSelectedInterview(row);
    setDetailsOpen(true);
  };

  const filteredInterviews = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return interviews;
    return interviews.filter((item) =>
      [
        item.instituteName,
        item.interviewType,
        item.status,
        item.practiceCount,
        item.finalCount,
      ]
        .map((field) => String(field ?? "").toLowerCase())
        .some((value) => value.includes(term))
    );
  }, [interviews, searchTerm]);

  if (loading) {
    return (
      <RootLayout title="AI Interviews">
        <div className="flex justify-center items-center h-[40vh]">
          <Spinner />
        </div>
      </RootLayout>
    );
  }

  return (
    <>
      <RootLayout title="AI Interviews">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
          <div className="border-b border-gray-100 px-6 py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-3 flex-wrap">
                <Button
                  variant="secondary"
                  icon={<HiOutlineRefresh size={18} />}
                  label={refreshing ? "Refreshing..." : "Refresh"}
                  onClick={handleRefresh}
                  disabled={refreshing}
                />
                <Button
                  variant="primary"
                  icon={<FiPlusCircle size={18} />}
                  label="Create Interview"
                  onClick={() => navigate("/admin/interviews/create")}
                />
              </div>
              <input
                type="text"
                placeholder="Search interviews..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-72 rounded-md border border-gray-300 px-4 py-2 text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="px-6 py-6">
            {error ? (
              <ErrorComponent message={error} />
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-[1100px]">
                  <TableAdmin
                    columns={columns}
                    data={filteredInterviews}
                    editShow
                    deleteShow
                    viewShow
                    onEdit={handleEdit}
                    onView={handleView}
                    onDelete={handleDelete}
                    showSearchBox={false}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </RootLayout>
      <InterviewDetailsPopup
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedInterview(null);
        }}
        data={selectedInterview}
      />
    </>
  );
}
