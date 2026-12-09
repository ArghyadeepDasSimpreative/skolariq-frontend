import { useState, useMemo, useEffect, useRef } from 'react';
import TableStudent from '../../../components/TableStudentV2';
import { FaEye, FaClipboardList } from 'react-icons/fa';
import RootLayout from '../../../components/RootLayout';
import {
    fetchInstituteStudentExams,
    getStudentWiseResultPublishJobStatus,
    publishStudentWiseResultAsync
} from '../../../api/exam/examApi';
import Spinner from '../../../components/Spinner';
import { useNavigate } from 'react-router-dom';
import ModalComponent from '../../../components/Modal';
import ResultModal from '../assessments/ResultModal';
import SlotsModalNew from './SlotsModal';
import ErrorComponent from '../../../components/ErrorComponent';
import { toast } from 'react-toastify';
import { FiAlertCircle } from "react-icons/fi";

export const formatToIST = (rawDate) => {
    if (!rawDate) return null;
    const localString = rawDate.replace('Z', '');
    const date = new Date(localString);
    const options = {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    };
    return date.toLocaleString('en-IN', options).replace(',', '');
};

function MyTests() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('All');
    const [sortOrder, setSortOrder] = useState('none');
    const [examinations, setExaminations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [resultModalOpen, setResultModalOpen] = useState(false);
    const [resultDetails, setResultDetails] = useState(null);
    const [slotsModalOpen, setSlotsModalOpen] = useState(false);
    const [selectedTestDetails, setSelectedTestDetails] = useState(null);
    const [errorMessage, setErrorMessage] = useState(null);
    const [examCompletedModalOpen, setExamCompletedModalOpen] = useState(false);

    const [resultJobModalOpen, setResultJobModalOpen] = useState(false);
    const [resultJobLoading, setResultJobLoading] = useState(false);
    const [resultJobStatus, setResultJobStatus] = useState(null);
    const [resultJobMessage, setResultJobMessage] = useState('');
    const [resultJobId, setResultJobId] = useState(null);
    const [resultJobTest, setResultJobTest] = useState(null);
    const [canViewResult, setCanViewResult] = useState(false);

    const [allSlots, setAllSlots] = useState([]);

    const examPollRef = useRef(null);
    const navigate = useNavigate();

    const statusMap = {
        0: 'Upcoming',
        1: 'Ongoing',
        2: 'Completed',
        3: 'Expired',
        4: 'Mock Test',
        5: 'Terminated'
    };

    const tableColumns = [
        { key: 'name', label: 'Assessment Name' },
        { key: 'start_time', label: 'Start Time' },
        { key: 'end_time', label: 'End Time' },
        { key: 'duration', label: 'Duration (min)' },
        { key: 'total_marks', label: 'Marks' },
        { key: 'status', label: 'Status' }
    ];

    const isTruthy = (value) => value === true || value === 1 || value === '1' || value === 'true';

    const goToResultPage = (test) => {
        navigate(`/student/exam/result/${test.test_id}/schedule/${test.schedule_id}`);
    };

    const resetResultJobModal = () => {
        setResultJobStatus(null);
        setResultJobMessage('');
        setResultJobId(null);
        setResultJobTest(null);
        setCanViewResult(false);
        setResultJobLoading(false);
    };

    const handleReport = async (test) => {
        if (!test?.is_mock_test) { goToResultPage(test); return; }
        try {
            setResultJobModalOpen(true);
            setResultJobLoading(true);
            setResultJobTest(test);
            setCanViewResult(false);
            setResultJobStatus('starting');
            setResultJobMessage('Preparing your result. Please wait...');
            const response = await publishStudentWiseResultAsync({
                test_id: test.test_id,
                schedule_id: test.schedule_id
            });
            if (response?.view_result || response?.data?.already_published) {
                setResultJobStatus('completed');
                setCanViewResult(true);
                setResultJobMessage(response?.message || 'Your result is already available. You can view it now.');
                return;
            }
            if (response?.success === 1 && response?.data?.job_id) {
                setResultJobId(response.data.job_id);
                setResultJobStatus(response.data.status || 'queued');
                setResultJobMessage(response?.message || 'Your result is being prepared.');
                return;
            }
            setResultJobStatus('failed');
            setResultJobMessage(response?.message || 'Could not start result preparation.');
            toast.error(response?.message || 'Could not start result preparation.');
        } catch (error) {
            setResultJobStatus('failed');
            setResultJobMessage(error?.message || 'Could not start result preparation.');
            toast.error(error?.message || 'Could not start result preparation.');
        } finally {
            setResultJobLoading(false);
        }
    };

    useEffect(() => {
        if (!resultJobModalOpen || !resultJobId || canViewResult) return;
        const interval = setInterval(async () => {
            try {
                const response = await getStudentWiseResultPublishJobStatus(resultJobId);
                const status = response?.data?.status;
                setResultJobStatus(status || null);
                if (status === 'completed') { clearInterval(interval); setCanViewResult(true); setResultJobMessage('Your result is ready. You can view it now.'); }
                else if (status === 'failed') { clearInterval(interval); setCanViewResult(false); setResultJobMessage(response?.data?.error_message || 'Result preparation failed.'); }
                else { setResultJobMessage('Your result is still being prepared. Please wait...'); }
            } catch (error) { clearInterval(interval); setResultJobStatus('failed'); setCanViewResult(false); setResultJobMessage(error?.message || 'Could not check result status.'); }
        }, 3000);
        return () => clearInterval(interval);
    }, [resultJobModalOpen, resultJobId, canViewResult]);

    const handleView = (test) => {
        if (test?.is_mock_test) {
            navigate(`/student/assessment/participate/${test.test_id}/schedule/${test.schedule_id}?start_time=${test.raw_start_time || test.start_time}&end_time=${test.raw_end_time || test.end_time}&schedule_id=${test.schedule_id}&is_mock=true`);
            return;
        }
        setSelectedTestDetails(test);
        setSlotsModalOpen(true);
    };

    const filteredTests = useMemo(() => {
        let result = [...examinations];
        if (selectedFilter !== 'All') result = result.filter((t) => t.status === selectedFilter);
        if (searchTerm.trim() !== '') result = result.filter((t) => t.name.toLowerCase().includes(searchTerm.toLowerCase()));
        result.sort((a, b) => {
            const nameA = a.name.toLowerCase(), nameB = b.name.toLowerCase();
            if (sortOrder === 'A-Z') return nameA.localeCompare(nameB);
            if (sortOrder === 'Z-A') return nameB.localeCompare(nameA);
            return 0;
        });
        return result;
    }, [searchTerm, selectedFilter, sortOrder, examinations]);

    // ── Mock-test-only attempt counts ─────────────────────────────────────
    // Passed straight through from the API's `mock_test_attempt_counts` key
    // (present only on mock test entries — see allStudentsTest controller).
    // Defaulted to a zeroed shape when absent so TableStudent's capsule
    // rendering never has to guess at missing sub-fields.
    const normalizeMockAttemptCounts = (raw) => ({
        total_count: raw?.total_count ?? 0,
        not_completed_count: raw?.not_completed_count ?? 0,
        completed_count: raw?.completed_count ?? 0,
    });

    const formatExaminations = (data = []) => data.map(item => ({
        test_id: item.test_id,
        name: item.name,
        start_time: formatToIST(item.start_time),
        end_time: formatToIST(item.end_time),
        raw_start_time: item.start_time,
        raw_end_time: item.end_time,
        duration: item.duration,
        total_marks: item.total_marks,
        status: isTruthy(item.is_mock_test) ? 'Mock Test' : statusMap[item.status] || 'Unknown',
        schedule_id: item.schedule_id,
        participation_status: item.participation_status,
        is_mock_test: isTruthy(item.is_mock_test) ? 1 : 0,
        is_resuming: isTruthy(item.is_resuming) ? 1 : 0,
        remaining_resume_seconds: item.remaining_resume_seconds ?? null,
        latest_resume_event_time: item.latest_resume_event_time ?? null,
        // Only meaningful when is_mock_test is true; TableStudent shows "N/A"
        // for non-mock rows regardless of this value.
        mock_test_attempt_counts: isTruthy(item.is_mock_test)
            ? normalizeMockAttemptCounts(item.mock_test_attempt_counts)
            : null
    }));

    const fetchExaminations = async ({ silent = false } = {}) => {
        try {
            if (!silent) { setLoading(true); setErrorMessage(null); }
            const userData = JSON.parse(localStorage.getItem('userData') || '{}');
            const institute_id = userData.selectedInstituteId;
            const student_id = userData.user_id;
            const response = await fetchInstituteStudentExams(student_id, institute_id);
            const formatted = formatExaminations(response?.data || []);
            setExaminations(formatted);
        } catch (err) { if (!silent) { setErrorMessage(err?.message || 'Error loading your assessments.'); } }
        finally { if (!silent) setLoading(false); }
    };

    useEffect(() => { fetchExaminations({ silent: false }); }, []);

    useEffect(() => {
        examPollRef.current = setInterval(() => { fetchExaminations({ silent: true }); }, 5000);
        return () => { if (examPollRef.current) clearInterval(examPollRef.current); };
    }, []);

    useEffect(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            const examCompleted = params.get('exam-completed');
            if (examCompleted?.toLowerCase() === 'true') { setExamCompletedModalOpen(true); }
        } catch { }
    }, []);

    const filterOptions = ['All', 'Ongoing', 'Upcoming', 'Completed', 'Expired', 'Mock Test', 'Terminated'];

    if (loading) return (<RootLayout title="My Assessments"><div className="flex flex-col justify-center items-center h-[40vh] gap-4"><Spinner /><p className="text-gray-600">Loading your tests...</p></div></RootLayout>);
    if (errorMessage) return (<RootLayout title="My Assessments"><ErrorComponent message={errorMessage} /></RootLayout>);

    return (
        <RootLayout title="My Assessments">
            <>
                <ModalComponent isOpen={examCompletedModalOpen}>
                    <div className="p-7 sm:p-8 max-w-md">
                        <div className="flex flex-col items-center text-center">
                            <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                                <span className="text-emerald-600 text-3xl">✓</span>
                            </div>
                            <h3 className="text-xl font-semibold text-slate-900 mb-3">Your exam is completed</h3>
                            <p className="text-sm sm:text-base text-slate-600 mb-7">Your assessment has been submitted successfully. Click OK to go back to your assessments and see the updated status.</p>
                            <button type="button" className="px-7 py-2.5 text-sm sm:text-base rounded-md bg-blue-600 text-white font-medium shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" onClick={() => { window.location.href = '/student/my-tests'; }}>OK</button>
                        </div>
                    </div>
                </ModalComponent>

                <ModalComponent isOpen={resultModalOpen} onClose={() => setResultModalOpen(false)}>
                    <ResultModal resultDetails={resultDetails} />
                </ModalComponent>

                <ModalComponent isOpen={slotsModalOpen} onClose={() => setSlotsModalOpen(false)}>
                    <SlotsModalNew
                        onClose={() => setSlotsModalOpen(false)}
                        test={selectedTestDetails}
                        is_resuming={selectedTestDetails?.is_resuming === 1}
                        remaining_resume_seconds={selectedTestDetails?.remaining_resume_seconds}
                        onProceed={() => handleView(selectedTestDetails)}
                    />
                </ModalComponent>

                {/* ── Result publication job modal (mock tests) ─────────────────── */}
                <ModalComponent
                    isOpen={resultJobModalOpen}
                    onClose={() => {
                        setResultJobModalOpen(false);
                        resetResultJobModal();
                    }}
                >
                    <div className="p-7 sm:p-8 max-w-md w-full">
                        <div className="flex flex-col items-center text-center">
                            <div
                                className={`mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full ${canViewResult
                                    ? 'bg-emerald-50'
                                    : resultJobStatus === 'failed'
                                        ? 'bg-red-50'
                                        : 'bg-blue-50'
                                    }`}
                            >
                                {canViewResult ? (
                                    <span className="text-emerald-600 text-3xl">✓</span>
                                ) : resultJobStatus === 'failed' ? (
                                    <span className="text-red-600 text-3xl">!</span>
                                ) : (
                                    <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                )}
                            </div>

                            <h3 className="text-xl font-semibold text-slate-900 mb-3">
                                {canViewResult
                                    ? 'Result Ready'
                                    : resultJobStatus === 'failed'
                                        ? 'Result Preparation Failed'
                                        : 'Preparing Result'}
                            </h3>

                            {resultJobStatus === "failed" ? (
                                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 mb-4">
                                    <div className="flex-shrink-0 mt-0.5">
                                        <FiAlertCircle className="w-5 h-5 text-red-500" />
                                    </div>

                                    <div>
                                        <p className="text-sm sm:text-base font-semibold text-red-700">
                                            Something went wrong
                                        </p>


                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm sm:text-base text-slate-600 mb-4">
                                    {resultJobMessage || "Please wait while we prepare your result."}
                                </p>
                            )}

                            {resultJobStatus && (
                                <div className="mb-6">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                        Status: {resultJobStatus}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-center gap-3">
                                {canViewResult && resultJobTest && (
                                    <button
                                        type="button"
                                        className="px-5 py-2.5 text-sm rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700"
                                        onClick={() => goToResultPage(resultJobTest)}
                                    >
                                        View Result
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </ModalComponent>

                {/* TableStudent rendering and filters remain unchanged */}
                <div className="flex items-center justify-between c-filter-sec mb-4">
                    <h2 className="c-page-heading">&nbsp;</h2>
                    <div className="c-filter-area flex items-center gap-2">
                        {/* <span className="text-xs text-gray-400 italic whitespace-nowrap">⟳ Auto-refreshing every 5s</span> */}
                        <input type="text" placeholder="Search test name..." className="form-control w-[180px]" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        <select className="form-control w-[130px]" value={selectedFilter} onChange={(e) => setSelectedFilter(e.target.value)}>
                            {filterOptions.map(opt => (<option key={opt} value={opt}>{opt}</option>))}
                        </select>
                        <select className="form-control w-[130px]" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                            <option value="none">Not Sorted</option>
                            <option value="A-Z">Sort A-Z</option>
                            <option value="Z-A">Sort Z-A</option>
                        </select>
                    </div>
                </div>

                <TableStudent columns={tableColumns} data={filteredTests} onEdit={handleReport} onView={handleView} actions={[
                    { key: 'view', label: 'View', icon: <FaEye />, handler: handleView, tooltip: 'Start Mock Test' },
                    { key: 'report', label: 'View Report', icon: <FaClipboardList />, handler: handleReport, tooltip: 'View Test Result' }
                ]} />
            </>
        </RootLayout>
    );
}

export default MyTests;