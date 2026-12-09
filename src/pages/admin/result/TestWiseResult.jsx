import RootLayout from "../../../components/RootLayout";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { FiExternalLink } from "react-icons/fi";
import {
  getAllStudentResultPerSchedule,
  createResultExcelJob,
  getResultExcelJobStatus,
  getResultExcelJobStatusByJobId,
  downloadResultExcelByJobId,
} from "../../../api/exam/examApi";
import Button from "../../../components/Button";
import ModalComponent from "../../../components/Modal";
import ResultExcelGenerationModal from "./ResultExcelGenerationModal";
import Spinner from "../../../components/Spinner";
import NestedMarksTable from "./NestedMarksTableV2";
import { toast } from "react-toastify";

const DEFAULT_LIMIT = 20;
const POLL_INTERVAL_MS = 5000;

const TestWiseResultsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const schedule_id = searchParams.get("schedule_id");
  const test_id = searchParams.get("test_id");
  const pageFromQuery = Number(searchParams.get("page") || 1) || 1;

  const [loading, setLoading] = useState(true);
  const [studentsResults, setStudentsResults] = useState([]);
  const [showExcelModal, setShowExcelModal] = useState(false);
  const [resultDisplayData, setResultDisplayData] = useState(null);
  const [showResultPreview, setShowResultPreview] = useState(false);
  const [aptitudeResults, setAptitudeResults] = useState([]);
  const [excelJobLoading, setExcelJobLoading] = useState(false);
  const [excelDownloadLoading, setExcelDownloadLoading] = useState(false);

  const [page, setPage] = useState(pageFromQuery);
  const [limit] = useState(DEFAULT_LIMIT);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [job, setJob] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [isMonitoringOpen, setIsMonitoringOpen] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    const p = Number(searchParams.get("page") || 1) || 1;
    setPage(p);
  }, [searchParams]);

  const fetchResults = useCallback(async () => {
    if (!test_id || !schedule_id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const response = await getAllStudentResultPerSchedule(test_id, schedule_id, {
        page,
        limit,
      });

      if (response?.success) {
        const data = response.data || [];
        setStudentsResults(data);

        setAptitudeResults(
          data.map((item) => ({
            student: item.student.first_name + item.student.last_name,
            enrollment_number: item.student.enrollment_number,
            department: item.student.department?.name,
            course: item.student.course?.name,
            email: item.student.email,
            phone_number: item.student.phone_number,
            stream: item.student.stream,
            responses: [
              ...item.aptitudeResultsGrouped,
              ...item.codingResultsGrouped,
              ...item.psychometricResultsGrouped,
            ],
            violation_counts: item.violation_counts || {},
            time_spent: item.participation_info?.time_spent_minutes,
            slot_info: item.slot_info || {},
          }))
        );

        const pagination = response.pagination || {};
        setTotal(pagination.total || data.length);
        setTotalPages(pagination.totalPages || 1);
      } else {
        setStudentsResults([]);
        setTotal(0);
        setTotalPages(1);
      }
    } catch (e) {
      console.error(e);
      setStudentsResults([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [test_id, schedule_id, page, limit]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  useEffect(() => {
    async function fetchJob() {
      if (!test_id || !schedule_id) {
        setJob(null);
        setJobStatus(null);
        return;
      }

      try {
        const res = await getResultExcelJobStatus(schedule_id);

        if (res?.success && res.data) {
          setJob(res.data);
          setJobStatus(res.data);
        } else {
          setJob(null);
          setJobStatus(null);
        }
      } catch (err) {
        console.error("Failed to fetch result excel job status:", err);
        setJob(null);
        setJobStatus(null);
      }
    }

    fetchJob();
  }, [test_id, schedule_id]);

  const handleResultPreview = (data) => {
    setResultDisplayData(data);
    setShowResultPreview(true);
  };

  const handleCreateExcelJob = async () => {
    if (!test_id || !schedule_id) {
      toast.error("Missing test or schedule information.");
      return;
    }

    try {
      setExcelJobLoading(true);

      const response = await createResultExcelJob({
        test_id,
        schedule_id,
      });

      if (response?.success) {
        toast.success("Result excel job created successfully.");
        setJob(response.data || null);
        setJobStatus(response.data || null);
        setIsMonitoringOpen(true);
        setIsPolling(true);
      } else {
        toast.error(response?.message || "Failed to create result excel job.");
      }
    } catch (error) {
      console.error("Failed to create result excel job:", error);
      toast.error("Failed to create result excel job. Please try again.");
    } finally {
      setExcelJobLoading(false);
    }
  };

  const handleOpenMonitor = () => {
    if (!job) {
      toast.error("No result excel job found to monitor.");
      return;
    }

    setIsMonitoringOpen(true);

    if ((jobStatus?.status || job?.status) !== "completed") {
      setIsPolling(true);
    }
  };

  const handleCloseMonitor = () => {
    setIsMonitoringOpen(false);
    setIsPolling(false);
  };

  useEffect(() => {
    if (!job?.id || !isPolling) return;

    let intervalId = null;

    const poll = async () => {
      try {
        const res = await getResultExcelJobStatusByJobId(job.id);

        if (res?.success && res.data) {
          setJob(res.data);
          setJobStatus(res.data);

          if (res.data.status === "completed") {
            setIsPolling(false);
            if (intervalId) clearInterval(intervalId);
            await fetchResults();
          } else if (res.data.status === "failed") {
            setIsPolling(false);
            if (intervalId) clearInterval(intervalId);
          }
        }
      } catch (err) {
        console.error("Error polling job status:", err);
      }
    };

    poll();
    intervalId = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [job?.id, isPolling, fetchResults]);

  const handleDownloadExcelReport = async () => {
    const jobId = jobStatus?.id || job?.id;

    if (!jobId) {
      toast.error("No completed excel job found.");
      return;
    }

    if ((jobStatus?.status || job?.status) !== "completed") {
      toast.error("Excel report is not ready yet.");
      return;
    }

    try {
      setExcelDownloadLoading(true);
      await downloadResultExcelByJobId(jobId);
      toast.success("Excel download started.");
    } catch (error) {
      console.error("Failed to download excel report:", error);
      toast.error(error?.message || "Failed to download excel report.");
    } finally {
      setExcelDownloadLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;

    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    setSearchParams(params);
  };

  const handleViewStudent = (studentId) => {
    navigate(
      `/admin/results/test/${test_id}/schedule/${schedule_id}/student/${studentId}`
    );
  };

  if (loading) {
    return (
      <RootLayout title="Reports">
        <div className="p-10 text-center flex justify-center items-center h-[30vh]">
          <Spinner />
        </div>
      </RootLayout>
    );
  }

  if (!studentsResults.length) {
    return (
      <RootLayout title="Reports">
        <div className="p-10 text-center text-slate-500">
          No data to display
        </div>
      </RootLayout>
    );
  }

  const aptitudeSections = {};
  studentsResults.forEach((stu) => {
    stu.aptitudeResultsGrouped?.forEach((sec) => {
      if (!aptitudeSections[sec.section_name]) {
        aptitudeSections[sec.section_name] = new Set();
      }

      sec.answers.forEach((ans) => {
        ["level1", "level2", "level3", "level4"].forEach((l) => {
          if (ans[l]) aptitudeSections[sec.section_name].add(ans[l]);
        });
      });
    });
  });

  const codingSections = {};
  studentsResults.forEach((stu) => {
    stu.codingResultsGrouped?.forEach((sec) => {
      if (!codingSections[sec.section_name]) {
        codingSections[sec.section_name] = new Set();
      }

      sec.answers.forEach((ans) => {
        if (ans.question_id) {
          codingSections[sec.section_name].add(ans.question_id);
        }
      });
    });
  });

  const psychometricSections = {};
  studentsResults.forEach((stu) => {
    stu.psychometricResultsGrouped?.forEach((sec) => {
      if (!psychometricSections[sec.section_name]) {
        psychometricSections[sec.section_name] = new Set();
      }

      sec.answers.forEach((ans) => {
        (ans.traits || "Unknown")
          .split(",")
          .map((t) => t.trim() || "Unknown")
          .forEach((trait) => psychometricSections[sec.section_name].add(trait));
      });
    });
  });

  const PaginationBar = () => {
    if (totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-between mt-4 text-sm">
        <div className="text-xs sm:text-sm text-slate-600">
          Page <span className="font-semibold text-indigo-600">{page}</span> of{" "}
          <span className="font-semibold">{totalPages}</span> • Total students:{" "}
          <span className="font-semibold">{total}</span>
        </div>

        <div className="flex gap-2">
          <Button
            label="Prev"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
          />

          <Button
            label="Next"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    );
  };

  const statusText = jobStatus?.status || job?.status || "not_started";
  const progress = jobStatus?.progress ?? job?.progress ?? 0;
  const totalStudents = jobStatus?.total_students ?? job?.total_students ?? 0;
  const processedStudents =
    jobStatus?.processed_students ?? job?.processed_students ?? 0;
  const isCompleted = statusText === "completed";

  return (
    <RootLayout title="Reports">
      <ModalComponent
        isOpen={isMonitoringOpen}
        onClose={handleCloseMonitor}
        maxWidth="lg"
      >
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-semibold text-slate-800">
              Result Excel Job Status
            </h2>

            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${statusText === "completed"
                ? "bg-emerald-50 text-emerald-700"
                : statusText === "failed"
                  ? "bg-rose-50 text-rose-700"
                  : "bg-amber-50 text-amber-700"
                }`}
            >
              {statusText.toUpperCase()}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs sm:text-sm text-slate-600">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${statusText === "failed"
                  ? "bg-rose-500"
                  : statusText === "completed"
                    ? "bg-emerald-500"
                    : "bg-indigo-500"
                  }`}
                style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
              />
            </div>

            <div className="flex justify-between text-xs sm:text-sm text-slate-500 mt-1">
              <span>
                Processed:{" "}
                <span className="font-medium text-slate-700">
                  {processedStudents}
                </span>
              </span>

              <span>
                Total:{" "}
                <span className="font-medium text-slate-700">
                  {totalStudents}
                </span>
              </span>
            </div>
          </div>

          {isCompleted && (
            <div className="pt-2">
              <Button
                label={
                  excelDownloadLoading
                    ? "Downloading..."
                    : "Download Report Excel"
                }
                onClick={handleDownloadExcelReport}
                disabled={excelDownloadLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          )}

          {jobStatus?.error_message && (
            <div className="mt-2 text-xs sm:text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-md px-3 py-2">
              Error: {jobStatus.error_message}
            </div>
          )}

          <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-xs sm:text-sm">
            <div className="text-slate-500">
              Last updated:{" "}
              <span className="font-medium text-slate-700">
                {jobStatus?.updatedAt
                  ? new Date(jobStatus.updatedAt).toLocaleString()
                  : "-"}
              </span>
            </div>
          </div>
        </div>
      </ModalComponent>

      <ModalComponent
        isOpen={showExcelModal}
        onClose={() => setShowExcelModal(false)}
      >
        <ResultExcelGenerationModal
          sections={{ aptitudeSections, codingSections, psychometricSections }}
          setResultDisplayData={handleResultPreview}
          onClose={() => setShowExcelModal(false)}
        />
      </ModalComponent>

      <ModalComponent
        isOpen={showResultPreview}
        onClose={() => setShowResultPreview(false)}
        maxWidth="6xl"
      >
        <NestedMarksTable
          studentsData={aptitudeResults}
          filteredSectionNames={resultDisplayData}
        />
      </ModalComponent>

      <div className="w-full flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs sm:text-sm text-slate-600">
          Showing page{" "}
          <span className="font-semibold text-indigo-600">{page}</span> of{" "}
          <span className="font-semibold">{totalPages}</span>{" "}
          <span className="mx-1">•</span>
          <span className="text-slate-500">{total} total students</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            label={
              excelJobLoading ? "Creating Job..." : "Create Result Excel Job"
            }
            onClick={handleCreateExcelJob}
            disabled={excelJobLoading || !test_id || !schedule_id}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          />

          <Button
            label="Monitor Job Status"
            onClick={handleOpenMonitor}
            disabled={!job}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          />

          {isCompleted && (
            <Button
              label={
                excelDownloadLoading
                  ? "Downloading..."
                  : "Download Report Excel"
              }
              onClick={handleDownloadExcelReport}
              disabled={excelDownloadLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            />
          )}

          <Button
            label="Generate Excel"
            onClick={() => setShowExcelModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm px-4 py-2 rounded-md shadow-sm"
          />
        </div>
      </div>

      <PaginationBar />

      <div className="p-4 space-y-8">
        {Object.entries(aptitudeSections).map(([sectionName, levels]) => {
          const levelArray = Array.from(levels);

          return (
            <div key={sectionName}>
              <h2 className="text-base font-semibold mb-2 text-indigo-700">
                {sectionName} (Aptitude)
              </h2>

              <div className="overflow-auto border border-slate-100 p-2 bg-white rounded-lg shadow-sm">
                <table className="min-w-full text-xs text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr className="text-gray-700">
                      <th className="text-left py-2 px-3">Name</th>
                      <th className="text-left py-2 px-3">Dept</th>
                      <th className="text-left py-2 px-3">Stream</th>
                      <th className="text-left py-2 px-3">Enrollment</th>
                      <th className="text-left py-2 px-3">Email</th>
                      {levelArray.map((level) => (
                        <th key={level} className="py-2 px-3 text-center">
                          {level}
                        </th>
                      ))}
                      <th className="py-2 px-3 text-center">Total</th>
                      <th className="py-2 px-3 text-center">View</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {studentsResults.map((stu) => {
                      const secData = stu.aptitudeResultsGrouped?.find(
                        (s) => s.section_name === sectionName
                      );

                      const answers = secData?.answers || [];

                      const totalsPerLevel = levelArray.map((level) =>
                        answers
                          .filter((ans) =>
                            [
                              ans.level1,
                              ans.level2,
                              ans.level3,
                              ans.level4,
                            ].includes(level)
                          )
                          .reduce((a, ans) => a + (ans.marks_obtained || 0), 0)
                      );

                      const totalScore = answers.reduce(
                        (a, b) => a + (b.marks_obtained || 0),
                        0
                      );

                      const s = stu.student;

                      return (
                        <tr
                          key={s.id}
                          className="odd:bg-slate-50/40 hover:bg-indigo-50/40 transition"
                        >
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.first_name} {s.last_name}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.department?.name || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.stream || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap text-[11px] text-slate-600">
                            {s.enrollment_number || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap text-[11px] text-slate-600">
                            {s.email || "-"}
                          </td>

                          {totalsPerLevel.map((mark, i) => (
                            <td key={i} className="py-1 px-3 text-center">
                              {mark}
                            </td>
                          ))}

                          <td className="py-1 px-3 text-center font-semibold text-indigo-700">
                            {totalScore}
                          </td>

                          <td className="py-1 px-3 text-center">
                            <button
                              onClick={() => handleViewStudent(s.id)}
                              title="View student result"
                              className="inline-flex items-center justify-center w-7 h-7 rounded-md text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 active:bg-indigo-100 transition-colors duration-150"
                            >
                              <FiExternalLink size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {Object.entries(codingSections).map(([sectionName, qidSet]) => {
          const qids = Array.from(qidSet);

          return (
            <div key={sectionName}>
              <h2 className="text-base font-semibold mb-2 text-sky-700">
                {sectionName} (Coding)
              </h2>

              <div className="overflow-auto border border-slate-100 p-2 bg-white rounded-lg shadow-sm">
                <table className="min-w-full text-xs text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr className="text-gray-700">
                      <th className="text-left py-2 px-3">Name</th>
                      <th className="text-left py-2 px-3">Dept</th>
                      <th className="text-left py-2 px-3">Stream</th>
                      <th className="text-left py-2 px-3">Enrollment</th>
                      <th className="text-left py-2 px-3">Email</th>
                      {qids.map((_, i) => (
                        <th key={i} className="py-2 px-3 text-center">
                          {`Q${i + 1}`}
                        </th>
                      ))}
                      <th className="py-2 px-3 text-center">Total</th>
                      <th className="py-2 px-3 text-center">View</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {studentsResults.map((stu) => {
                      const secData = stu.codingResultsGrouped?.find(
                        (s) => s.section_name === sectionName
                      );

                      const answers = secData?.answers || [];

                      const marksByQ = qids.map((qid) =>
                        answers
                          .filter((a) => a.question_id === qid)
                          .reduce((a, b) => a + (b.marks_obtained || 0), 0)
                      );

                      const total = answers.reduce(
                        (a, b) => a + (b.marks_obtained || 0),
                        0
                      );

                      const s = stu.student;

                      return (
                        <tr
                          key={s.id}
                          className="odd:bg-slate-50/40 hover:bg-sky-50/40 transition"
                        >
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.first_name} {s.last_name}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.department?.name || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.stream || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap text-[11px] text-slate-600">
                            {s.enrollment_number || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap text-[11px] text-slate-600">
                            {s.email || "-"}
                          </td>

                          {marksByQ.map((marks, i) => (
                            <td key={i} className="py-1 px-3 text-center">
                              {marks}
                            </td>
                          ))}

                          <td className="py-1 px-3 font-semibold text-center text-sky-700">
                            {total}
                          </td>

                          <td className="py-1 px-3 text-center">
                            <button
                              onClick={() => handleViewStudent(s.id)}
                              title="View student result"
                              className="inline-flex items-center justify-center w-7 h-7 rounded-md text-sky-500 hover:text-sky-700 hover:bg-sky-50 active:bg-sky-100 transition-colors duration-150"
                            >
                              <FiExternalLink size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {Object.entries(psychometricSections).map(([sectionName, traits]) => {
          const traitsArr = Array.from(traits);

          return (
            <div key={sectionName}>
              <h2 className="text-base font-semibold mb-2 text-emerald-700">
                {sectionName} (Psychometric)
              </h2>

              <div className="overflow-auto border border-slate-100 p-2 bg-white rounded-lg shadow-sm">
                <table className="min-w-full text-xs text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr className="text-gray-700">
                      <th className="text-left py-2 px-3">Name</th>
                      <th className="text-left py-2 px-3">Dept</th>
                      <th className="text-left py-2 px-3">Stream</th>
                      <th className="text-left py-2 px-3">Enrollment</th>
                      <th className="text-left py-2 px-3">Email</th>
                      {traitsArr.map((trait) => (
                        <th key={trait} className="py-2 px-3 text-center">
                          {trait}
                        </th>
                      ))}
                      <th className="py-2 px-3 text-center">Total</th>
                      <th className="py-2 px-3 text-center">View</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {studentsResults.map((stu) => {
                      const secData = stu.psychometricResultsGrouped?.find(
                        (s) => s.section_name === sectionName
                      );

                      const answers = secData?.answers || [];

                      const traitScores = traitsArr.map((trait) =>
                        answers
                          .filter((ans) =>
                            ans.traits
                              ?.split(",")
                              .map((t) => t.trim())
                              .includes(trait)
                          )
                          .reduce((a, b) => a + (b.marks_obtained || 0), 0)
                      );

                      const total = answers.reduce(
                        (a, b) => a + (b.marks_obtained || 0),
                        0
                      );

                      const s = stu.student;

                      return (
                        <tr
                          key={s.id}
                          className="odd:bg-slate-50/40 hover:bg-emerald-50/40 transition"
                        >
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.first_name} {s.last_name}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.department?.name || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap">
                            {s.stream || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap text-[11px] text-slate-600">
                            {s.enrollment_number || "-"}
                          </td>
                          <td className="py-1 px-3 whitespace-nowrap text-[11px] text-slate-600">
                            {s.email || "-"}
                          </td>

                          {traitScores.map((score, i) => (
                            <td key={i} className="py-1 px-3 text-center">
                              {score}
                            </td>
                          ))}

                          <td className="py-1 px-3 font-semibold text-center text-emerald-700">
                            {total}
                          </td>

                          <td className="py-1 px-3 text-center">
                            <button
                              onClick={() => handleViewStudent(s.id)}
                              title="View student result"
                              className="inline-flex items-center justify-center w-7 h-7 rounded-md text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 active:bg-emerald-100 transition-colors duration-150"
                            >
                              <FiExternalLink size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <div className="px-4 pb-4">
        <PaginationBar />
      </div>
    </RootLayout>
  );
};

export default TestWiseResultsPage;