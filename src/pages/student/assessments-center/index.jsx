import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getNextUpcomingAssessment,
    getMyExamStatus,
    getAssessmentCenterSubjects,
    getAssessmentCenterMockTests,
    getAssessmentCenterCompanyPapers,
    getStudentWiseResultPublishJobStatus,
    publishStudentWiseResultAsync,
} from "../../../api/exam/examApi";

import RootLayout from "../../../components/RootLayout";
import SlotsModalNew from "./SlotsModal";

const RESUME_STATUS_POLL_INTERVAL = 5000;

const getNullableNumber = (value) => {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

const isTruthy = (value) =>
    value === true ||
    value === 1 ||
    value === "1" ||
    String(value ?? "").trim().toLowerCase() === "true";

const normalizeStatus = (assessment) =>
    String(
        assessment?.status ||
        assessment?.status_label ||
        assessment?.statusLabel ||
        ""
    )
        .trim()
        .toLowerCase();

const isMockAssessment = (assessment) =>
    isTruthy(assessment?.is_mock_test) ||
    isTruthy(assessment?.isMockTest) ||
    String(
        assessment?.exam_type ||
        assessment?.assessment_type ||
        ""
    )
        .trim()
        .toLowerCase()
        .replace(/-/g, "_") === "mock_test";

const getSelectedInstituteId = () => {
    try {
        const raw = localStorage.getItem("userData");

        if (!raw) return null;

        const data = JSON.parse(raw);

        return (
            data?.selectedInstituteId ||
            data?.selected_institute_id ||
            null
        );
    } catch (error) {
        console.error("Unable to read selected institute:", error);
        return null;
    }
};

const getAssessmentKey = (assessment) => {
    const testId =
        assessment?.test_id ??
        assessment?.exam_id ??
        assessment?.id ??
        "";

    const scheduleId =
        assessment?.schedule_id ??
        assessment?.scheduleId ??
        "";

    return `${testId}-${scheduleId}`;
};

const getResumeSeconds = (assessment) => {
    if (
        !assessment ||
        isMockAssessment(assessment) ||
        !isTruthy(assessment?.is_resuming)
    ) {
        return null;
    }

    return getNullableNumber(
        assessment?.remaining_resume_seconds ??
        assessment?.resume_seconds_remaining ??
        assessment?.remainingResumeSeconds
    );
};

const formatResumeTime = (value) => {
    const total = Math.max(0, Math.floor(Number(value) || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;

    const pad = (number) => String(number).padStart(2, "0");

    return hours > 0
        ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
        : `${pad(minutes)}:${pad(seconds)}`;
};

const getDateLabel = (value, short = false) => {
    const match = String(value || "").match(
        /^(\d{4})-(\d{2})-(\d{2})/
    );

    if (!match) return "";

    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const month = months[Number(match[2]) - 1];

    return short
        ? `${Number(match[3])} ${month}`
        : `${Number(match[3])} ${month} ${match[1]}`;
};

const getTimeLabel = (value) => {
    const match = String(value || "").match(
        /^\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/
    );

    return match ? `${match[1]}:${match[2]} IST` : "";
};

const getRelativeLabel = (value) => {
    const days = getNullableNumber(value);

    if (days === null || days < 0) return "";
    if (days === 0) return "today";
    if (days === 1) return "in 1 day";

    return `in ${days} days`;
};

const formatAssessmentType = (value) =>
    String(value || "Assessment")
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

const getStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
        case "completed":
            return "bg-[#d5f4ea] text-[#007e69]";
        case "upcoming":
            return "bg-[#e3efff] text-[#1769d2]";
        case "missed":
            return "bg-[#ffe2dc] text-[#e25842]";
        case "ongoing":
            return "bg-[#fff0c7] text-[#9a6b00]";
        case "terminated":
        case "suspended":
            return "bg-[#ffe0e0] text-[#c44242]";
        default:
            return "bg-[#edf1f1] text-[#637475]";
    }
};

const isResultPublished = (assessment) => {
    if (!assessment) return false;

    const value =
        assessment?.result_published ??
        assessment?.result?.published ??
        assessment?.report_available ??
        assessment?.result_available ??
        false;

    return isTruthy(value);
};

const isExplicitMockResultPublished = (assessment) =>
    isTruthy(
        assessment?.result_published ??
        assessment?.result?.published ??
        false
    );

const getResultPercentage = (assessment) =>
    getNullableNumber(
        assessment?.result_percentage ??
        assessment?.result?.percentage ??
        null
    );

const AssessmentsCenter = () => {
    const navigate = useNavigate();

    const [instituteId, setInstituteId] = useState(
        getSelectedInstituteId
    );

    const [assessmentData, setAssessmentData] = useState(null);
    const [examStatusData, setExamStatusData] = useState(null);
    const [mockTestData, setMockTestData] = useState(null);
    const [companyPapersData, setCompanyPapersData] = useState(null);

    const [subjectFilters, setSubjectFilters] = useState([
        {
            name: "All",
            label: "All",
            value: "all",
            type: "all",
        },
    ]);

    const [selectedSubject, setSelectedSubject] = useState("All");

    const [loading, setLoading] = useState(true);
    const [statusLoading, setStatusLoading] = useState(true);
    const [subjectsLoading, setSubjectsLoading] = useState(true);
    const [mockLoading, setMockLoading] = useState(true);
    const [companyPapersLoading, setCompanyPapersLoading] = useState(true);

    const [error, setError] = useState("");
    const [mockError, setMockError] = useState("");
    const [companyPapersError, setCompanyPapersError] = useState("");

    const [modalType, setModalType] = useState(null);
    const [slotsModalOpen, setSlotsModalOpen] = useState(false);
    const [selectedTestDetails, setSelectedTestDetails] =
        useState(null);

    const [refreshVersion, setRefreshVersion] = useState(0);
    const [resumeTimers, setResumeTimers] = useState({});

    const [resultJobModalOpen, setResultJobModalOpen] =
        useState(false);
    const [resultJobLoading, setResultJobLoading] =
        useState(false);
    const [resultJobStatus, setResultJobStatus] =
        useState(null);
    const [resultJobMessage, setResultJobMessage] =
        useState("");
    const [resultJobId, setResultJobId] = useState(null);
    const [resultJobTest, setResultJobTest] = useState(null);
    const [canViewResult, setCanViewResult] = useState(false);

    useEffect(() => {
        const syncInstitute = () => {
            const latestId = getSelectedInstituteId();

            setInstituteId((previous) =>
                String(previous || "") === String(latestId || "")
                    ? previous
                    : latestId
            );
        };

        window.addEventListener("storage", syncInstitute);
        window.addEventListener("focus", syncInstitute);

        return () => {
            window.removeEventListener("storage", syncInstitute);
            window.removeEventListener("focus", syncInstitute);
        };
    }, []);

    useEffect(() => {
        let active = true;

        const fetchAssessmentData = async () => {
            if (!instituteId) {
                if (active) {
                    setAssessmentData(null);
                    setExamStatusData(null);
                    setError("No institute is currently selected.");
                    setLoading(false);
                    setStatusLoading(false);
                }

                return;
            }

            try {
                setLoading(true);
                setStatusLoading(true);
                setError("");

                const [nextResponse, statusResponse] =
                    await Promise.all([
                        getNextUpcomingAssessment(instituteId),
                        getMyExamStatus(instituteId),
                    ]);

                if (!active) return;

                const nextData =
                    nextResponse?.data ?? nextResponse ?? null;

                const statusData =
                    statusResponse?.data ?? statusResponse ?? null;

                setAssessmentData(nextData);
                setExamStatusData(statusData);

                const timers = {};

                Object.values(statusData?.groups || {}).forEach(
                    (group) => {
                        const assessments = Array.isArray(
                            group?.assessments
                        )
                            ? group.assessments
                            : [];

                        assessments.forEach((assessment) => {
                            const seconds = getResumeSeconds(assessment);

                            if (seconds !== null) {
                                timers[getAssessmentKey(assessment)] =
                                    Math.max(0, seconds);
                            }
                        });
                    }
                );

                const nextAssessment = nextData?.next_assessment;
                const nextSeconds = getResumeSeconds(nextAssessment);

                if (nextAssessment && nextSeconds !== null) {
                    timers[getAssessmentKey(nextAssessment)] =
                        Math.max(0, nextSeconds);
                }

                setResumeTimers(timers);
            } catch (err) {
                if (!active) return;

                console.error(
                    "Error fetching assessment center:",
                    err
                );

                setError(
                    err?.message ||
                    "Unable to load assessment details."
                );
            } finally {
                if (active) {
                    setLoading(false);
                    setStatusLoading(false);
                }
            }
        };

        fetchAssessmentData();

        return () => {
            active = false;
        };
    }, [instituteId, refreshVersion]);

    useEffect(() => {
        if (!instituteId) return undefined;

        let active = true;

        const pollExamStatus = async () => {
            try {
                const response = await getMyExamStatus(instituteId);

                if (!active) return;

                const data = response?.data ?? response ?? null;

                if (!data) return;

                setExamStatusData(data);

                const nextTimers = {};

                Object.values(data?.groups || {}).forEach((group) => {
                    const assessments = Array.isArray(
                        group?.assessments
                    )
                        ? group.assessments
                        : [];

                    assessments.forEach((assessment) => {
                        const seconds = getResumeSeconds(assessment);

                        if (seconds !== null) {
                            nextTimers[getAssessmentKey(assessment)] =
                                Math.max(0, seconds);
                        }
                    });
                });

                setResumeTimers((previous) => {
                    const merged = {
                        ...previous,
                        ...nextTimers,
                    };

                    Object.keys(previous).forEach((key) => {
                        if (
                            !Object.prototype.hasOwnProperty.call(
                                nextTimers,
                                key
                            ) &&
                            Number(previous[key]) <= 0
                        ) {
                            delete merged[key];
                        }
                    });

                    return merged;
                });
            } catch (err) {
                console.error("Assessment status polling failed:", err);
            }
        };

        pollExamStatus();

        const interval = setInterval(
            pollExamStatus,
            RESUME_STATUS_POLL_INTERVAL
        );

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [instituteId]);

    useEffect(() => {
        const interval = setInterval(() => {
            setResumeTimers((previous) => {
                const keys = Object.keys(previous);

                if (!keys.length) return previous;

                const next = {};
                let changed = false;

                keys.forEach((key) => {
                    const current = getNullableNumber(previous[key]);

                    if (current === null) return;

                    const updated = Math.max(0, current - 1);
                    next[key] = updated;

                    if (current !== updated) changed = true;
                });

                return changed ? next : previous;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        let active = true;

        const fetchSubjects = async () => {
            if (!instituteId) {
                if (active) {
                    setSubjectFilters([
                        {
                            name: "All",
                            label: "All",
                            value: "all",
                            type: "all",
                        },
                    ]);
                    setSubjectsLoading(false);
                }

                return;
            }

            try {
                setSubjectsLoading(true);
                setSelectedSubject("All");

                const response =
                    await getAssessmentCenterSubjects(instituteId);

                if (!active) return;

                const payload = response?.data ?? response ?? null;

                const filters = Array.isArray(payload?.filters)
                    ? payload.filters
                    : [];

                const hasAll = filters.some(
                    (filter) =>
                        String(
                            filter?.name || filter?.label || ""
                        )
                            .trim()
                            .toLowerCase() === "all"
                );

                setSubjectFilters(
                    hasAll
                        ? filters
                        : [
                            {
                                name: "All",
                                label: "All",
                                value: "all",
                                type: "all",
                            },
                            ...filters,
                        ]
                );
            } catch (err) {
                if (!active) return;

                console.error("Unable to fetch subjects:", err);

                setSubjectFilters([
                    {
                        name: "All",
                        label: "All",
                        value: "all",
                        type: "all",
                    },
                ]);
            } finally {
                if (active) setSubjectsLoading(false);
            }
        };

        fetchSubjects();

        return () => {
            active = false;
        };
    }, [instituteId]);

    useEffect(() => {
        let active = true;

        const fetchMockTests = async () => {
            if (!instituteId || !selectedSubject) {
                if (active) {
                    setMockTestData(null);
                    setMockLoading(false);
                }

                return;
            }

            try {
                setMockLoading(true);
                setMockError("");

                const response = await getAssessmentCenterMockTests(
                    instituteId,
                    selectedSubject
                );

                if (!active) return;

                setMockTestData(
                    response?.data ?? response ?? null
                );
            } catch (err) {
                if (!active) return;

                console.error("Unable to fetch mock tests:", err);

                setMockTestData(null);
                setMockError(
                    err?.message || "Unable to load mock challenges."
                );
            } finally {
                if (active) setMockLoading(false);
            }
        };

        fetchMockTests();

        return () => {
            active = false;
        };
    }, [instituteId, selectedSubject, refreshVersion]);

    useEffect(() => {
        let active = true;

        const fetchCompanyPapers = async () => {
            if (!instituteId) {
                setCompanyPapersData(null);
                setCompanyPapersLoading(false);
                return;
            }

            try {
                setCompanyPapersLoading(true);
                setCompanyPapersError("");

                const response = await getAssessmentCenterCompanyPapers(instituteId);

                if (!active) return;

                if (response?.success === false) {
                    throw new Error(response?.message || "Unable to load company papers.");
                }

                const payload = response?.data ?? response ?? null;

                if (payload?.success === false) {
                    throw new Error(payload?.message || "Unable to load company papers.");
                }

                setCompanyPapersData(payload);
            } catch (err) {
                if (!active) return;

                console.error("Unable to fetch company papers:", err);
                setCompanyPapersData(null);
                setCompanyPapersError(err?.message || "Unable to load company papers.");
            } finally {
                if (active) setCompanyPapersLoading(false);
            }
        };

        fetchCompanyPapers();

        return () => {
            active = false;
        };
    }, [instituteId, refreshVersion]);

    const student =
        assessmentData?.student ||
        examStatusData?.student ||
        null;

    const nextAssessment =
        assessmentData?.next_assessment || null;

    const groups = examStatusData?.groups || {};

    const gradedAssessmentCount = Number(
        assessmentData?.graded_assessment_count ??
        examStatusData?.summary?.graded ??
        0
    );

    const sections = Array.isArray(
        nextAssessment?.sections
    )
        ? nextAssessment.sections
        : [];

    const sectionCount = Number(
        nextAssessment?.section_count ?? sections.length
    );

    const firstName = student?.first_name?.trim() || "";

    const mockAssessments = Array.isArray(
        mockTestData?.assessments
    )
        ? mockTestData.assessments
        : [];

    const companyPapers = Array.isArray(companyPapersData?.assessments)
        ? companyPapersData.assessments
        : [];

    const totalCompanyPapers =
        getNullableNumber(companyPapersData?.total_mock_tests) ??
        companyPapers.length;

    const companyAttemptLimit = getNullableNumber(
        companyPapersData?.attempt_limit_per_test ??
        companyPapersData?.attempt_limit
    );

    const companyAttemptsRemaining = getNullableNumber(
        companyPapersData?.attempts_remaining
    );

    const isDemoCompanyInstitute = isTruthy(
        companyPapersData?.is_demo_institute ??
        companyPapersData?.isDemoInstitute ??
        companyPapers.find(
            (assessment) => assessment?.is_demo_institute !== undefined
        )?.is_demo_institute ??
        false
    );

    const isDemoInstitute = isTruthy(
        mockTestData?.is_demo_institute ??
        mockTestData?.isDemoInstitute ??
        mockAssessments.find(
            (assessment) =>
                assessment?.is_demo_institute !== undefined
        )?.is_demo_institute ??
        false
    );

    const isDemoMock = (assessment) => {
        const flag =
            assessment?.is_demo_institute ??
            assessment?.isDemoInstitute;

        return flag === null || flag === undefined
            ? isDemoInstitute
            : isTruthy(flag);
    };

    const totalMockTests =
        getNullableNumber(mockTestData?.total_mock_tests) ??
        mockAssessments.length;

    const filteredMockCount =
        getNullableNumber(mockTestData?.filtered_count) ??
        mockAssessments.length;

    const mockAttemptLimit = getNullableNumber(
        mockTestData?.attempt_limit_per_test ??
        mockTestData?.attempt_limit
    );

    const mockAttemptsRemaining = getNullableNumber(
        mockTestData?.attempts_remaining
    );

    const isNextAssessmentMock =
        isMockAssessment(nextAssessment);

    const isNextDemoMock =
        isNextAssessmentMock &&
        isDemoMock(nextAssessment);

    const nextMockAttemptsUsed = getNullableNumber(
        nextAssessment?.attempts_used ??
        nextAssessment?.attempts_done
    );

    const nextMockAttemptLimit = getNullableNumber(
        nextAssessment?.attempt_limit
    );

    const nextMockAttemptsRemaining = getNullableNumber(
        nextAssessment?.attempts_remaining
    );

    const nextMockCanStart =
        isNextDemoMock ||
        nextMockAttemptsRemaining === null ||
        nextMockAttemptsRemaining > 0;

    const gradedDescription = useMemo(() => {
        const words = [
            "zero", "one", "two", "three", "four", "five",
            "six", "seven", "eight", "nine", "ten",
        ];

        if (gradedAssessmentCount === 1) {
            return (
                "Your one graded assessment decides your overall rating. " +
                "Everything else — practice sets and section mocks — " +
                "is yours to use freely as preparation."
            );
        }

        if (gradedAssessmentCount > 1) {
            const count =
                words[gradedAssessmentCount] ??
                gradedAssessmentCount;

            return (
                `Your ${count} graded assessments decide your overall rating. ` +
                "Everything else — practice sets and section mocks — " +
                "is yours to use freely as preparation."
            );
        }

        return "";
    }, [gradedAssessmentCount]);

    const getLiveResumeSeconds = (assessment) => {
        const local = getNullableNumber(
            resumeTimers[getAssessmentKey(assessment)]
        );

        return local !== null
            ? local
            : getResumeSeconds(assessment);
    };

    const buildSlotTestDetails = (assessment) => ({
        ...assessment,
        test_id: assessment?.test_id ?? assessment?.exam_id,
        exam_id: assessment?.exam_id ?? assessment?.test_id,
        schedule_id: assessment?.schedule_id,
        name: assessment?.name || "Assessment",

        is_company_papers:
            isTruthy(assessment?.is_company_papers) ||
            String(assessment?.exam_type || "")
                .trim()
                .toLowerCase() === "company_papers" ||
            companyPapers.some(
                (paper) =>
                    String(paper?.test_id ?? paper?.exam_id) ===
                    String(assessment?.test_id ?? assessment?.exam_id) &&
                    String(paper?.schedule_id) ===
                    String(assessment?.schedule_id)
            ),

        start_time:
            assessment?.start_time ??
            assessment?.start_date ??
            assessment?.raw_start_time,

        end_time:
            assessment?.end_time ??
            assessment?.end_date ??
            assessment?.raw_end_time,

        raw_start_time:
            assessment?.raw_start_time ??
            assessment?.start_time ??
            assessment?.start_date,

        raw_end_time:
            assessment?.raw_end_time ??
            assessment?.end_time ??
            assessment?.end_date,

        is_resuming:
            assessment?.is_resuming ??
            assessment?.resuming ??
            0,

        remaining_resume_seconds: getLiveResumeSeconds(assessment),
    });

    const handleOpenSlots = (assessment) => {
        if (!assessment?.schedule_id) return;

        setSelectedTestDetails(
            buildSlotTestDetails(assessment)
        );

        setSlotsModalOpen(true);
    };

    const closeSlotsModal = () => {
        setSlotsModalOpen(false);
        setSelectedTestDetails(null);
    };

    const handleViewResult = (assessment) => {
        const testId =
            assessment?.test_id ?? assessment?.exam_id;

        const scheduleId = assessment?.schedule_id;

        if (!testId || !scheduleId) return;

        navigate(
            `/student/exam/result/${testId}/schedule/${scheduleId}`
        );
    };

    const resetResultJobModal = () => {
        setResultJobStatus(null);
        setResultJobMessage("");
        setResultJobId(null);
        setResultJobTest(null);
        setCanViewResult(false);
        setResultJobLoading(false);
    };

    const closeResultJobModal = () => {
        setResultJobModalOpen(false);
        resetResultJobModal();
    };

    const handleMockResult = async (assessment) => {
        const testId =
            assessment?.test_id ?? assessment?.exam_id;

        const scheduleId = assessment?.schedule_id;

        if (!testId || !scheduleId) return;

        if (isExplicitMockResultPublished(assessment)) {
            handleViewResult(assessment);
            return;
        }

        try {
            setResultJobModalOpen(true);
            setResultJobLoading(true);
            setResultJobTest(assessment);
            setCanViewResult(false);
            setResultJobStatus("starting");
            setResultJobMessage(
                "Preparing your result. Please wait..."
            );

            const response =
                await publishStudentWiseResultAsync({
                    test_id: testId,
                    schedule_id: scheduleId,
                });

            const alreadyPublished =
                isTruthy(response?.view_result) ||
                isTruthy(response?.data?.already_published) ||
                isTruthy(response?.already_published);

            if (alreadyPublished) {
                setResultJobStatus("completed");
                setCanViewResult(true);
                setResultJobMessage(
                    response?.message ||
                    "Your result is already available."
                );
                setRefreshVersion((previous) => previous + 1);
                return;
            }

            const jobId =
                response?.data?.job_id ??
                response?.job_id ??
                null;

            const success =
                response?.success === 1 ||
                response?.success === true;

            if (success && jobId) {
                setResultJobId(jobId);
                setResultJobStatus(
                    response?.data?.status ||
                    response?.status ||
                    "queued"
                );
                setResultJobMessage(
                    response?.message ||
                    "Your result is being prepared."
                );
                return;
            }

            if (
                success &&
                (
                    response?.data?.status === "completed" ||
                    response?.status === "completed"
                )
            ) {
                setResultJobStatus("completed");
                setCanViewResult(true);
                setResultJobMessage(
                    response?.message || "Your result is ready."
                );
                setRefreshVersion((previous) => previous + 1);
                return;
            }

            setResultJobStatus("failed");
            setResultJobMessage(
                response?.message ||
                "Could not start result preparation."
            );
        } catch (err) {
            console.error("Unable to publish mock result:", err);
            setResultJobStatus("failed");
            setResultJobMessage(
                err?.message ||
                "Could not start result preparation."
            );
        } finally {
            setResultJobLoading(false);
        }
    };

    useEffect(() => {
        if (
            !resultJobModalOpen ||
            !resultJobId ||
            canViewResult
        ) {
            return undefined;
        }

        let checking = false;

        const interval = setInterval(async () => {
            if (checking) return;

            checking = true;

            try {
                const response =
                    await getStudentWiseResultPublishJobStatus(
                        resultJobId
                    );

                const status =
                    response?.data?.status ??
                    response?.status ??
                    null;

                setResultJobStatus(status);

                if (status === "completed") {
                    clearInterval(interval);
                    setCanViewResult(true);
                    setResultJobMessage(
                        "Your result is ready. You can view it now."
                    );
                    setRefreshVersion((previous) => previous + 1);
                } else if (status === "failed") {
                    clearInterval(interval);
                    setCanViewResult(false);
                    setResultJobMessage(
                        response?.data?.error_message ||
                        response?.error_message ||
                        "Result preparation failed."
                    );
                } else {
                    setResultJobMessage(
                        "Your result is still being prepared. Please wait..."
                    );
                }
            } catch (err) {
                clearInterval(interval);
                setResultJobStatus("failed");
                setCanViewResult(false);
                setResultJobMessage(
                    err?.message ||
                    "Could not check result status."
                );
            } finally {
                checking = false;
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [
        resultJobModalOpen,
        resultJobId,
        canViewResult,
    ]);

    const handleStartMockAssessment = (assessment) => {
        const testId =
            assessment?.test_id ?? assessment?.exam_id;

        const scheduleId = assessment?.schedule_id;

        if (!testId || !scheduleId) return;

        const startTime =
            assessment?.raw_start_time ??
            assessment?.start_time ??
            assessment?.start_date ??
            "";

        const endTime =
            assessment?.raw_end_time ??
            assessment?.end_time ??
            assessment?.end_date ??
            "";

        navigate(
            `/student/assessment/participate/${testId}/schedule/${scheduleId}` +
            `?start_time=${encodeURIComponent(startTime)}` +
            `&end_time=${encodeURIComponent(endTime)}` +
            `&schedule_id=${scheduleId}&is_mock=true`
        );
    };

    const handleDownloadProctorApp = () => {
        const link = document.createElement("a");
        link.href = "/SkolariqProctorSetupV4.exe";
        link.download = "SkolariqProctorSetupV4.exe";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderResumeTimer = (
        assessment,
        compact = false
    ) => {
        if (
            isMockAssessment(assessment) ||
            normalizeStatus(assessment) !== "ongoing" ||
            !isTruthy(assessment?.is_resuming)
        ) {
            return null;
        }

        const seconds = getLiveResumeSeconds(assessment);

        if (seconds === null || seconds <= 0) return null;

        return (
            <div
                className={`inline-flex items-center gap-1.5 rounded-full border border-[#e7cb79] bg-[#fff8df] font-semibold text-[#896500] ${compact
                    ? "px-[8px] py-[4px] text-[9px]"
                    : "px-[9px] py-[5px] text-[10px]"
                    }`}
                title="Time remaining to resume this assessment"
            >
                <span className="relative flex h-[6px] w-[6px]">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c99820] opacity-60" />
                    <span className="relative inline-flex h-[6px] w-[6px] rounded-full bg-[#b3830e]" />
                </span>
                <span>
                    Resume in {formatResumeTime(seconds)}
                </span>
            </div>
        );
    };

    const renderAssessmentAction = (assessment) => {
        const status = normalizeStatus(assessment);
        const published = isResultPublished(assessment);
        const percentage = getResultPercentage(assessment);
        const resuming = isTruthy(assessment?.is_resuming);

        if (status === "upcoming") {
            return (
                <button
                    type="button"
                    onClick={() => handleOpenSlots(assessment)}
                    className="inline-flex items-center justify-center rounded-[6px] border border-[#8ed6cb] bg-[#edfaf7] px-3 py-[7px] text-[12px] font-semibold text-[#007766] transition hover:bg-[#dff6f1]"
                >
                    Start ↗
                </button>
            );
        }

        if (status === "ongoing") {
            return (
                <div className="flex flex-col items-end gap-1.5">
                    {renderResumeTimer(assessment)}
                    <button
                        type="button"
                        onClick={() => handleOpenSlots(assessment)}
                        className={`inline-flex items-center justify-center rounded-[6px] border px-3 py-[7px] text-[12px] font-semibold transition ${resuming
                            ? "border-[#d9bd62] bg-[#fff5d5] text-[#896500] hover:bg-[#ffefbd]"
                            : "border-[#e7cb79] bg-[#fff8df] text-[#8b6600] hover:bg-[#fff1c4]"
                            }`}
                    >
                        {resuming ? "Resume ↗" : "Continue ↗"}
                    </button>
                </div>
            );
        }

        if (status === "completed") {
            if (!published) {
                return (
                    <span className="text-[12px] font-medium text-[#8a9c9d]">
                        Result pending
                    </span>
                );
            }

            return (
                <button
                    type="button"
                    onClick={() => handleViewResult(assessment)}
                    className="inline-flex min-h-[30px] items-center justify-center gap-[7px] whitespace-nowrap rounded-[7px] border border-[#8edfd2] bg-[#eafaf6] px-[11px] py-[6px] text-[11px] font-semibold leading-none text-[#006b61] hover:bg-[#ddf6f1]"
                >
                    {percentage !== null && (
                        <span className="font-bold text-[#003b3e]">
                            {percentage}%
                        </span>
                    )}
                    Report ↗
                </button>
            );
        }

        if (status === "missed") {
            return (
                <span className="text-[12px] text-[#91a2a4]">
                    Not attempted
                </span>
            );
        }

        if (
            status === "terminated" ||
            status === "suspended"
        ) {
            return (
                <span className="text-[12px] text-[#91a2a4]">
                    Not available
                </span>
            );
        }

        return (
            <span className="text-[12px] text-[#91a2a4]">—</span>
        );
    };

    const renderAssessmentRow = (assessment, index) => {
        const itemSections = Array.isArray(
            assessment?.sections
        )
            ? assessment.sections
            : [];

        const statusBadge = (
            <span
                className={`inline-flex shrink-0 rounded-full px-[11px] py-[5px] text-[11px] font-semibold ${getStatusStyle(
                    assessment?.status
                )}`}
            >
                {assessment?.status_label ||
                    formatAssessmentType(assessment?.status)}
            </span>
        );

        const sectionBadges = itemSections.map(
            (section, sectionIndex) => (
                <span
                    key={`${section}-${sectionIndex}`}
                    className="rounded-[4px] border border-[#c9e0dd] bg-[#edf6f5] px-[8px] py-[5px] text-[10px] leading-none text-[#437173]"
                >
                    {section}
                </span>
            )
        );

        return (
            <div
                key={`${assessment?.schedule_id}-${assessment?.exam_id}-${index}`}
                className="border-t border-[#d8e9e7] first:border-t-0"
            >
                <div className="hidden min-h-[76px] grid-cols-[2.05fr_0.78fr_1.35fr_0.9fr_1fr] items-center gap-4 px-4 py-3 md:grid">
                    <div className="min-w-0">
                        <div className="truncate text-[14px] font-semibold text-[#003b3e]">
                            {assessment?.name || "Assessment"}
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-[#617577]">
                            {assessment?.duration_minutes != null && (
                                <span>
                                    {assessment.duration_minutes} min
                                </span>
                            )}
                            {assessment?.is_proctored && (
                                <span>· proctored</span>
                            )}
                        </div>

                        <div className="mt-1.5">
                            {renderResumeTimer(assessment, true)}
                        </div>
                    </div>

                    <div>
                        <div className="text-[11px] font-medium text-[#1f4649]">
                            {getDateLabel(assessment?.start_date)}
                        </div>
                        <div className="mt-[3px] text-[10px] text-[#839596]">
                            {getTimeLabel(assessment?.start_date)}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                        {sectionBadges}
                    </div>

                    <div>{statusBadge}</div>

                    <div className="text-right">
                        {renderAssessmentAction(assessment)}
                    </div>
                </div>

                <div className="p-4 md:hidden">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <div className="text-[14px] font-semibold leading-5 text-[#003b3e]">
                                {assessment?.name || "Assessment"}
                            </div>

                            <div className="mt-1 text-[11px] text-[#687b7d]">
                                {assessment?.duration_minutes != null &&
                                    `${assessment.duration_minutes} min`}
                                {assessment?.is_proctored &&
                                    " · proctored"}
                            </div>

                            <div className="mt-1.5">
                                {renderResumeTimer(assessment, true)}
                            </div>
                        </div>

                        {statusBadge}
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-4">
                        <div>
                            <div className="text-[11px] font-medium text-[#244a4c]">
                                {getDateLabel(assessment?.start_date)}
                            </div>
                            <div className="mt-[3px] text-[10px] text-[#849697]">
                                {getTimeLabel(assessment?.start_date)}
                            </div>
                        </div>

                        <div className="text-right">
                            {renderAssessmentAction(assessment)}
                        </div>
                    </div>

                    {itemSections.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                            {sectionBadges}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderAssessmentGroup = ({
        group,
        title,
        description,
        accentClass,
        countText,
    }) => {
        const assessments = Array.isArray(
            group?.assessments
        )
            ? group.assessments
            : [];

        if (!assessments.length) return null;

        return (
            <section className="mt-7 sm:mt-8">
                <div className="mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <div
                            className={`h-[22px] w-[3px] rounded-full ${accentClass}`}
                        />
                        <h2 className="text-[17px] font-semibold text-[#00383b] sm:text-[18px]">
                            {title}
                        </h2>
                        <span className="text-[11px] tracking-[0.07em] text-[#809395]">
                            {countText || `${assessments.length} total`}
                        </span>
                    </div>

                    {description && (
                        <p className="ml-[11px] mt-1 text-[12px] leading-[1.55] text-[#6d8183]">
                            {description}
                        </p>
                    )}
                </div>

                <div className="overflow-hidden rounded-[8px] border border-[#c9e0dd] bg-white">
                    <div className="hidden grid-cols-[2.05fr_0.78fr_1.35fr_0.9fr_1fr] gap-4 border-b border-[#c9e0dd] bg-[#eaf5f3] px-4 py-[10px] text-[10px] font-medium uppercase tracking-[0.09em] text-[#70898a] md:grid">
                        <div>Assessment</div>
                        <div>Date</div>
                        <div>Sections</div>
                        <div>Status</div>
                        <div className="text-right">Action</div>
                    </div>

                    {assessments.map(renderAssessmentRow)}
                </div>
            </section>
        );
    };

    const renderMockCard = (assessment, index, options = {}) => {
        const companyPaper = options.companyPaper === true;

        const localDemoInstitute = companyPaper
            ? isDemoCompanyInstitute
            : isDemoInstitute;

        const assessmentDemoFlag =
            assessment?.is_demo_institute ??
            assessment?.isDemoInstitute;

        const demo =
            assessmentDemoFlag === null ||
                assessmentDemoFlag === undefined
                ? localDemoInstitute
                : isTruthy(assessmentDemoFlag);

        const defaultAttemptLimit = companyPaper
            ? companyAttemptLimit
            : mockAttemptLimit;

        const status = normalizeStatus(assessment);

        const attemptsUsed = getNullableNumber(
            assessment?.attempts_used ??
            assessment?.attempts_done ??
            assessment?.attempt_count ??
            (companyPaper
                ? assessment?.company_paper_attempt_counts?.total_count
                : null) ??
            assessment?.mock_test_attempt_counts?.total_count ??
            assessment?.MOCK_TEST_ATTEMPT_COUNTt_counts?.total_count
        );

        const attemptLimit = getNullableNumber(
            assessment?.attempt_limit ??
            assessment?.max_attempts ??
            defaultAttemptLimit
        );

        let attemptsRemaining = getNullableNumber(
            assessment?.attempts_remaining
        );

        if (
            attemptsRemaining === null &&
            attemptsUsed !== null &&
            attemptLimit !== null
        ) {
            attemptsRemaining = Math.max(
                0,
                attemptLimit - attemptsUsed
            );
        }

        const participationStatus = getNullableNumber(
            assessment?.participation_status
        );

        const hasActiveAttempt =
            status === "ongoing" &&
            participationStatus === 1;

        const hasAvailableNewAttempt =
            demo ||
            attemptsRemaining === null ||
            attemptsRemaining > 0;

        const canEnterMock =
            demo ||
            hasActiveAttempt ||
            hasAvailableNewAttempt;

        const hasAttempted =
            (attemptsUsed !== null && attemptsUsed > 0) ||
            participationStatus !== null ||
            isTruthy(assessment?.participated);

        const explicitlyPublished = companyPaper
            ? isTruthy(
                assessment?.result_published ??
                assessment?.result?.published ??
                false
            )
            : isExplicitMockResultPublished(assessment);

        const percentage =
            companyPaper && !explicitlyPublished
                ? null
                : getResultPercentage(assessment);

        const completedAttempts = getNullableNumber(
            assessment?.attempts_completed ??
            (companyPaper
                ? assessment?.company_paper_attempt_counts?.completed_count
                : null) ??
            assessment?.mock_test_attempt_counts?.completed_count ??
            assessment?.MOCK_TEST_ATTEMPT_COUNTt_counts?.completed_count
        );

        const unfinishedAttempts = getNullableNumber(
            assessment?.attempts_not_completed ??
            (companyPaper
                ? assessment?.company_paper_attempt_counts?.not_completed_count
                : null) ??
            assessment?.mock_test_attempt_counts?.not_completed_count ??
            assessment?.MOCK_TEST_ATTEMPT_COUNTt_counts?.not_completed_count
        );

        let actionLabel = "Start ↗";

        if (companyPaper) {
            actionLabel = hasAttempted
                ? "Retake · Select slot ↗"
                : "Select slot ↗";
        } else if (hasActiveAttempt) {
            actionLabel = "Continue ↗";
        } else if (hasAttempted) {
            actionLabel = demo
                ? "Try again ↗"
                : "Retake ↗";
        }

        let availabilityLabel = "Available";
        let availabilityStyle =
            "bg-[#eaf3f1] text-[#315f5e]";

        if (demo) {
            availabilityLabel = hasActiveAttempt
                ? "In progress"
                : "Unlimited attempts";

            availabilityStyle = hasActiveAttempt
                ? "bg-[#fff0c7] text-[#936700]"
                : "bg-[#e9edff] text-[#4247a3]";
        } else if (hasActiveAttempt) {
            availabilityLabel = "In progress";
            availabilityStyle =
                "bg-[#fff0c7] text-[#936700]";
        } else if (hasAttempted && hasAvailableNewAttempt) {
            availabilityLabel = "Retake available";
            availabilityStyle =
                "bg-[#e7f6ff] text-[#176a8f]";
        } else if (!hasAvailableNewAttempt) {
            availabilityLabel = "Attempts used";
            availabilityStyle =
                "bg-[#edf0f0] text-[#6b797a]";
        }

        return (
            <div
                key={`${assessment?.schedule_id}-${assessment?.exam_id}-${index}`}
                className={`flex min-h-[166px] flex-col rounded-[8px] border px-[14px] py-[13px] ${demo
                    ? "border-[#c5d0f3] bg-gradient-to-br from-white via-[#fafbff] to-[#f0f3ff] shadow-[0_2px_10px_rgba(55,65,140,0.05)]"
                    : "border-[#c9dfdc] bg-white"
                    }`}
            >
                <div className="flex items-center justify-between gap-3">
                    <span
                        className={`max-w-[62%] truncate rounded-[4px] border px-[8px] py-[5px] text-[10px] leading-none ${demo
                            ? "border-[#d7dafa] bg-[#f1f2ff] text-[#5655a3]"
                            : "border-[#a9ded6] bg-[#edfaf7] text-[#318276]"
                            }`}
                    >
                        {companyPaper
                            ? "Company Paper"
                            : assessment?.subject_name || "Mock Test"}
                    </span>

                    <span
                        className={`shrink-0 rounded-full px-[10px] py-[5px] text-[10px] font-semibold ${availabilityStyle}`}
                    >
                        {availabilityLabel}
                    </span>
                </div>

                <div className="mt-[10px]">
                    <h3 className="text-[14px] font-semibold leading-[1.3] text-[#00383b]">
                        {assessment?.name ||
                            (companyPaper
                                ? "Company Paper"
                                : "Mock Test")}
                    </h3>

                    <div className="mt-[5px] flex flex-wrap items-center gap-1 text-[11px] text-[#657a7c]">
                        {assessment?.duration_minutes != null && (
                            <span>
                                {assessment.duration_minutes} min
                            </span>
                        )}

                        {assessment?.duration_minutes != null &&
                            assessment?.total_questions != null && (
                                <span>·</span>
                            )}

                        {assessment?.total_questions != null && (
                            <span>
                                {assessment.total_questions} questions
                            </span>
                        )}
                    </div>

                    {demo ? (
                        <div className="mt-[9px] flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#d8defb] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#4b55a4]">
                                <span className="text-[14px] leading-none">
                                    ∞
                                </span>
                                Unlimited practice
                            </span>

                            {attemptsUsed !== null && (
                                <span className="rounded-full bg-[#f0f2fa] px-2 py-1 text-[10px] font-medium text-[#66708d]">
                                    {attemptsUsed}{" "}
                                    {attemptsUsed === 1
                                        ? "attempt"
                                        : "attempts"}{" "}
                                    made
                                </span>
                            )}
                        </div>
                    ) : (
                        (attemptsUsed !== null ||
                            attemptsRemaining !== null) && (
                            <div className="mt-[7px] flex flex-wrap items-center gap-1.5 text-[10px] font-medium">
                                {attemptsUsed !== null && (
                                    <span className="rounded-full bg-[#f0f5f4] px-2 py-1 text-[#50696b]">
                                        {attemptsUsed} done
                                    </span>
                                )}

                                {attemptsRemaining !== null && (
                                    <span
                                        className={`rounded-full px-2 py-1 ${attemptsRemaining > 0
                                            ? "bg-[#e8f8f2] text-[#08785f]"
                                            : "bg-[#f2eeee] text-[#8a5c5c]"
                                            }`}
                                    >
                                        {attemptsRemaining} left
                                    </span>
                                )}

                                {attemptLimit !== null && (
                                    <span className="text-[#8a9a9c]">
                                        of {attemptLimit}
                                    </span>
                                )}
                            </div>
                        )
                    )}

                    {(completedAttempts !== null ||
                        unfinishedAttempts !== null) && (
                            <div className="mt-1 text-[9px] text-[#859698]">
                                {completedAttempts !== null && (
                                    <span>
                                        {completedAttempts} completed
                                    </span>
                                )}

                                {completedAttempts !== null &&
                                    unfinishedAttempts !== null && (
                                        <span> · </span>
                                    )}

                                {unfinishedAttempts !== null && (
                                    <span>
                                        {unfinishedAttempts} incomplete
                                    </span>
                                )}
                            </div>
                        )}
                </div>

                <div
                    className={`my-[11px] h-px ${demo ? "bg-[#e0e4f4]" : "bg-[#dbe9e7]"
                        }`}
                />

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                        {percentage !== null && (
                            <span className="text-[12px] font-semibold text-[#003b3e]">
                                {percentage}%
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                        {companyPaper ? (
                            hasAttempted && (
                                explicitlyPublished ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleViewResult(assessment)
                                        }
                                        className="shrink-0 rounded-[5px] border border-[#9bded4] bg-[#ecfbf8] px-[10px] py-[6px] text-[11px] font-semibold text-[#006b61] transition hover:bg-[#e2f8f4]"
                                    >
                                        View result ↗
                                    </button>
                                ) : (
                                    <span className="shrink-0 rounded-[5px] border border-[#dce5e4] bg-[#f4f7f7] px-[10px] py-[6px] text-[11px] font-medium text-[#7b898a]">
                                        Not published
                                    </span>
                                )
                            )
                        ) : (
                            hasAttempted && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        explicitlyPublished
                                            ? handleViewResult(assessment)
                                            : handleMockResult(assessment)
                                    }
                                    className="shrink-0 rounded-[5px] border border-[#9bded4] bg-[#ecfbf8] px-[10px] py-[6px] text-[11px] font-semibold text-[#006b61] transition hover:bg-[#e2f8f4]"
                                >
                                    {explicitlyPublished
                                        ? "View result ↗"
                                        : "Publish result ↗"}
                                </button>
                            )
                        )}

                        {canEnterMock ? (
                            <button
                                type="button"
                                onClick={() =>
                                    companyPaper
                                        ? handleOpenSlots(assessment)
                                        : handleStartMockAssessment(assessment)
                                }
                                className={`shrink-0 rounded-[5px] border px-[11px] py-[6px] text-[11px] font-semibold transition ${demo
                                    ? hasActiveAttempt
                                        ? "border-[#e5c86f] bg-[#fff8df] text-[#896500] hover:bg-[#fff0be]"
                                        : "border-[#555dc0] bg-[#535ac0] text-white hover:bg-[#434ba9]"
                                    : hasActiveAttempt
                                        ? "border-[#e5c86f] bg-[#fff8df] text-[#896500] hover:bg-[#fff0be]"
                                        : hasAttempted
                                            ? "border-[#8dbedb] bg-[#eef8ff] text-[#14658e] hover:bg-[#e1f3ff]"
                                            : "border-[#90dccc] bg-[#edfbf7] text-[#007965] hover:bg-[#ddf7f0]"
                                    }`}
                            >
                                {actionLabel}
                            </button>
                        ) : (
                            !hasAttempted && (
                                <span className="text-[10px] text-[#8a9b9d]">
                                    No attempts left
                                </span>
                            )
                        )}

                        {!demo &&
                            !canEnterMock &&
                            hasAttempted && (
                                <span className="text-[10px] font-medium text-[#879799]">
                                    No attempts left
                                </span>
                            )}
                    </div>
                </div>
            </div>
        );
    };

    const renderCompanyPapers = () => (
        <section className="mt-7 sm:mt-8">
            <div className="mb-3">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="h-[22px] w-[3px] rounded-full bg-[#d18a22]" />
                    <h2 className="text-[17px] font-semibold text-[#00383b] sm:text-[18px]">
                        Company Papers
                    </h2>
                    {!companyPapersLoading && !companyPapersError && (
                        <span className="text-[11px] tracking-[0.07em] text-[#809395]">
                            {totalCompanyPapers} total
                            {isDemoCompanyInstitute
                                ? " · unlimited attempts"
                                : companyAttemptLimit !== null
                                    ? ` · ${companyAttemptLimit} ${companyAttemptLimit === 1 ? "attempt" : "attempts"} each`
                                    : ""}
                        </span>
                    )}
                </div>
                <p className="ml-[11px] mt-1 text-[12px] leading-[1.55] text-[#6d8183]">
                    Prepare with company-specific papers, track your attempts, and review
                    results using the same experience as mock challenges.
                </p>
                {isDemoCompanyInstitute && !companyPapersLoading && (
                    <div className="ml-[11px] mt-2 rounded-[8px] border border-[#d8def9] bg-[#f3f5ff] px-3.5 py-3">
                        <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-white text-[23px] font-semibold text-[#565cc0]">
                                ∞
                            </div>
                            <div>
                                <div className="text-[12px] font-semibold text-[#38458f]">
                                    Unlimited company paper practice
                                </div>
                                <p className="mt-1 text-[11px] leading-[1.6] text-[#626c94]">
                                    You can attempt these papers as often as you like.
                                    Previous attempts do not restrict new attempts.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {!companyPapersLoading && !companyPapersError && companyPapers.length > 0 && (
                <div className="mb-3 text-right text-[10px] text-[#809294] sm:text-[11px]">
                    Showing {companyPapers.length} of {totalCompanyPapers}
                    {!isDemoCompanyInstitute && companyAttemptsRemaining !== null &&
                        ` · ${companyAttemptsRemaining} ${companyAttemptsRemaining === 1 ? "attempt" : "attempts"} remaining`}
                </div>
            )}

            {companyPapersLoading && (
                <div className="grid grid-cols-1 gap-[11px] md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-[166px] animate-pulse rounded-[8px] border border-[#c9dfdc] bg-white p-3.5"
                        >
                            <div className="flex justify-between">
                                <div className="h-5 w-20 rounded bg-[#e4efed]" />
                                <div className="h-5 w-24 rounded-full bg-[#e4efed]" />
                            </div>
                            <div className="mt-4 h-4 w-[55%] rounded bg-[#e4efed]" />
                            <div className="mt-2 h-3 w-[40%] rounded bg-[#edf3f2]" />
                            <div className="mt-3 h-5 w-[52%] rounded bg-[#edf3f2]" />
                            <div className="mt-4 h-px bg-[#e4efed]" />
                            <div className="mt-3 flex justify-between">
                                <div className="h-3 w-14 rounded bg-[#edf3f2]" />
                                <div className="h-6 w-20 rounded bg-[#e4efed]" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!companyPapersLoading && companyPapersError && (
                <div role="alert" className="rounded-[8px] border border-[#e2c5c5] bg-white px-4 py-4 text-[12px] text-[#a43d3d]">
                    {companyPapersError}
                </div>
            )}

            {!companyPapersLoading && !companyPapersError && companyPapers.length > 0 && (
                <div className="grid grid-cols-1 gap-[11px] md:grid-cols-2 xl:grid-cols-3">
                    {companyPapers.map((assessment, index) =>
                        renderMockCard(assessment, index, { companyPaper: true })
                    )}
                </div>
            )}

            {!companyPapersLoading && !companyPapersError && companyPapers.length === 0 && (
                <div className="rounded-[8px] border border-[#c9dfdc] bg-white px-4 py-6 text-center">
                    <p className="text-[13px] font-medium text-[#315759]">
                        No company papers are currently assigned to you.
                    </p>
                </div>
            )}
        </section>
    );

    const renderMockChallenges = () => (
        <section className="mt-7 sm:mt-8">
            <div>
                <div className="flex flex-wrap items-center gap-2">
                    <div
                        className={`h-[22px] w-[3px] rounded-full ${isDemoInstitute
                            ? "bg-[#6064c7]"
                            : "bg-[#2e9d57]"
                            }`}
                    />

                    <h2 className="text-[17px] font-semibold text-[#00383b] sm:text-[18px]">
                        Mock challenges
                    </h2>

                    {!mockLoading && (
                        <span className="text-[11px] tracking-[0.07em] text-[#809395]">
                            {totalMockTests} total
                            {isDemoInstitute ? (
                                " · unlimited attempts"
                            ) : (
                                mockAttemptLimit !== null && (
                                    <>
                                        {" · "}
                                        {mockAttemptLimit}{" "}
                                        {mockAttemptLimit === 1
                                            ? "attempt"
                                            : "attempts"}{" "}
                                        each
                                    </>
                                )
                            )}
                        </span>
                    )}
                </div>

                {isDemoInstitute ? (
                    <div className="ml-[11px] mt-2 rounded-[8px] border border-[#d8def9] bg-[#f3f5ff] px-3.5 py-3">
                        <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-white text-[23px] font-semibold text-[#565cc0]">
                                ∞
                            </div>
                            <div>
                                <div className="text-[12px] font-semibold text-[#38458f]">
                                    Unlimited mock practice
                                </div>
                                <p className="mt-1 text-[11px] leading-[1.6] text-[#626c94]">
                                    Practice and retake your mock tests as
                                    many times as you like. Your previous
                                    attempts will not restrict new attempts.
                                    You can also view your result after
                                    completing a mock test.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className="ml-[11px] mt-1 text-[12px] leading-[1.55] text-[#6d8183]">
                        Practice freely within your available attempts.
                        After an attempt, you can view your result and
                        retake the mock while attempts remain.
                    </p>
                )}
            </div>

            <div className="mt-3.5 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="-mx-1 overflow-x-auto px-1 pb-1">
                    <div className="flex min-w-max items-center gap-[7px]">
                        {subjectsLoading ? (
                            <>
                                {[46, 74, 88, 94].map((width) => (
                                    <div
                                        key={width}
                                        style={{ width }}
                                        className="h-[32px] animate-pulse rounded-full bg-[#dceae8]"
                                    />
                                ))}
                            </>
                        ) : (
                            subjectFilters.map((filter, index) => {
                                const filterName = String(
                                    filter?.name ||
                                    filter?.label ||
                                    "All"
                                ).trim();

                                const active =
                                    filterName.toLowerCase() ===
                                    String(selectedSubject)
                                        .trim()
                                        .toLowerCase();

                                return (
                                    <button
                                        key={`${filter?.type}-${filter?.id}-${filterName}-${index}`}
                                        type="button"
                                        onClick={() =>
                                            setSelectedSubject(filterName)
                                        }
                                        className={`h-[32px] whitespace-nowrap rounded-full border px-[14px] text-[11px] font-medium transition ${active
                                            ? "border-[#00698e] bg-[#00698e] text-white"
                                            : "border-[#bfdad7] bg-white text-[#16494d] hover:border-[#90c5bf] hover:bg-[#f8fcfb]"
                                            }`}
                                    >
                                        {filter?.label || filterName}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {!mockLoading && !mockError && (
                    <div className="shrink-0 text-[10px] text-[#809294] sm:text-[11px]">
                        Showing {filteredMockCount} of {totalMockTests}
                        {!isDemoInstitute &&
                            mockAttemptsRemaining !== null && (
                                <>
                                    {" · "}
                                    {mockAttemptsRemaining}{" "}
                                    {mockAttemptsRemaining === 1
                                        ? "attempt"
                                        : "attempts"}{" "}
                                    remaining
                                </>
                            )}
                    </div>
                )}
            </div>

            {mockLoading && (
                <div className="mt-3.5 grid grid-cols-1 gap-[11px] md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-[166px] animate-pulse rounded-[8px] border border-[#c9dfdc] bg-white p-3.5"
                        >
                            <div className="flex justify-between">
                                <div className="h-5 w-20 rounded bg-[#e4efed]" />
                                <div className="h-5 w-24 rounded-full bg-[#e4efed]" />
                            </div>
                            <div className="mt-4 h-4 w-[55%] rounded bg-[#e4efed]" />
                            <div className="mt-2 h-3 w-[40%] rounded bg-[#edf3f2]" />
                            <div className="mt-3 h-5 w-[52%] rounded bg-[#edf3f2]" />
                            <div className="mt-4 h-px bg-[#e4efed]" />
                            <div className="mt-3 flex justify-between">
                                <div className="h-3 w-14 rounded bg-[#edf3f2]" />
                                <div className="h-6 w-20 rounded bg-[#e4efed]" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!mockLoading && mockError && (
                <div className="mt-3.5 rounded-[8px] border border-[#e2c5c5] bg-white px-4 py-4 text-[12px] text-[#a43d3d]">
                    {mockError}
                </div>
            )}

            {!mockLoading &&
                !mockError &&
                mockAssessments.length > 0 && (
                    <div className="mt-3.5 grid grid-cols-1 gap-[11px] md:grid-cols-2 xl:grid-cols-3">
                        {mockAssessments.map(renderMockCard)}
                    </div>
                )}

            {!mockLoading &&
                !mockError &&
                mockAssessments.length === 0 && (
                    <div className="mt-3.5 rounded-[8px] border border-[#c9dfdc] bg-white px-4 py-6 text-center">
                        <p className="text-[13px] font-medium text-[#315759]">
                            No mock challenges found for {selectedSubject}.
                        </p>
                        <p className="mt-1 text-[11px] text-[#829496]">
                            Try selecting another subject.
                        </p>
                    </div>
                )}
        </section>
    );

    return (
        <RootLayout title="Assessments Center">
            <div className="min-h-full bg-[#eef8f7] px-4 py-4 sm:px-5 sm:py-5 lg:px-5">
                <div className="mx-auto w-full">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        {loading || statusLoading ? (
                            <div className="min-w-0 flex-1 animate-pulse">
                                <div className="h-[32px] w-[260px] max-w-[75%] rounded-[6px] bg-[#d7e8e6]" />
                                <div className="mt-3 h-[14px] w-[560px] max-w-[90%] rounded-[5px] bg-[#deedeb]" />
                                <div className="mt-2 h-[14px] w-[390px] max-w-[70%] rounded-[5px] bg-[#deedeb]" />
                            </div>
                        ) : student ? (
                            <div className="min-w-0">
                                <h1 className="text-[25px] font-bold leading-[1.2] text-[#00383b] sm:text-[27px]">
                                    Good to see you
                                    {firstName ? `, ${firstName}` : ""}
                                </h1>
                                <p className="mt-2 max-w-[720px] text-[13px] leading-[1.6] text-[#415d60] sm:text-[14px]">
                                    {gradedDescription}
                                </p>
                            </div>
                        ) : (
                            <h1 className="text-[25px] font-bold text-[#00383b]">
                                Assessments Center
                            </h1>
                        )}

                        <div className="flex shrink-0 flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={handleDownloadProctorApp}
                                disabled={false}
                                className="h-[36px] rounded-[7px] border border-[#c3dcda] bg-white px-4 text-[12px] font-medium text-[#003d45] hover:bg-[#f7fbfb] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
                            >
                                Download Skolariq Proctoring App
                            </button>

                            <button
                                type="button"
                                onClick={() => setModalType("rules")}
                                disabled={!nextAssessment}
                                className="h-[36px] rounded-[7px] border border-[#c3dcda] bg-white px-4 text-[12px] font-medium text-[#003d45] hover:bg-[#f7fbfb] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[13px]"
                            >
                                Exam rules
                            </button>
                        </div>
                    </div>

                    {loading && (
                        <div className="mt-6 overflow-hidden rounded-[10px] bg-gradient-to-r from-[#075382] via-[#076f87] to-[#078676] px-5 py-6">
                            <div className="animate-pulse">
                                <div className="h-3 w-28 rounded bg-white/20" />
                                <div className="mt-4 h-5 w-56 rounded bg-white/20" />
                                <div className="mt-3 h-3.5 w-44 rounded bg-white/20" />
                                <div className="mt-7 flex gap-2">
                                    <div className="h-5 w-16 rounded bg-white/20" />
                                    <div className="h-5 w-20 rounded bg-white/20" />
                                    <div className="h-5 w-20 rounded bg-white/20" />
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="mt-6 rounded-[8px] border border-[#e2c5c5] bg-white px-4 py-4 text-[13px] text-[#a43d3d]">
                            {error}
                        </div>
                    )}

                    {!loading && !error && nextAssessment && (
                        <div className="mt-6 overflow-hidden rounded-[10px] bg-gradient-to-r from-[#075382] via-[#076d87] to-[#078777] px-5 py-5 text-white sm:px-6 sm:py-6">
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-[#9dd3ee] sm:text-[11px]">
                                        <span>NEXT UP</span>
                                        <span>•</span>
                                        <span>
                                            {String(
                                                nextAssessment?.exam_type ||
                                                "Assessment"
                                            )
                                                .replace(/[_-]/g, " ")
                                                .toUpperCase()}
                                        </span>
                                    </div>

                                    <h2 className="mt-2.5 break-words text-[20px] font-bold leading-[1.2] text-white sm:text-[22px]">
                                        {nextAssessment?.name || "Assessment"}
                                    </h2>

                                    <div className="mt-2 flex flex-wrap items-center text-[12px] leading-5 text-[#e1f2f7] sm:text-[13px]">
                                        {nextAssessment?.duration_minutes != null && (
                                            <span>
                                                {nextAssessment.duration_minutes} minutes
                                            </span>
                                        )}

                                        {nextAssessment?.duration_minutes != null &&
                                            sectionCount > 0 && (
                                                <span className="mx-1">·</span>
                                            )}

                                        {sectionCount > 0 && (
                                            <span>
                                                {sectionCount}{" "}
                                                {sectionCount === 1
                                                    ? "section"
                                                    : "sections"}
                                            </span>
                                        )}

                                        {isNextAssessmentMock && (
                                            isNextDemoMock ? (
                                                <span className="ml-2 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white">
                                                    ∞ Unlimited attempts
                                                </span>
                                            ) : (
                                                (nextMockAttemptsUsed !== null ||
                                                    nextMockAttemptsRemaining !== null) && (
                                                    <span className="ml-2">
                                                        ·{" "}
                                                        {nextMockAttemptsUsed !== null
                                                            ? `${nextMockAttemptsUsed} done`
                                                            : ""}
                                                        {nextMockAttemptsUsed !== null &&
                                                            nextMockAttemptsRemaining !== null
                                                            ? " · "
                                                            : ""}
                                                        {nextMockAttemptsRemaining !== null
                                                            ? `${nextMockAttemptsRemaining} left`
                                                            : ""}
                                                        {nextMockAttemptLimit !== null
                                                            ? ` of ${nextMockAttemptLimit}`
                                                            : ""}
                                                    </span>
                                                )
                                            )
                                        )}
                                    </div>

                                    {!isNextAssessmentMock &&
                                        renderResumeTimer(nextAssessment)}
                                </div>

                                <div className="shrink-0 sm:min-w-[135px] sm:text-right">
                                    <div className="text-[22px] font-bold leading-none tracking-[0.02em] text-white sm:text-[24px]">
                                        {getDateLabel(
                                            nextAssessment?.start_date,
                                            true
                                        )}
                                    </div>
                                    <div className="mt-2 text-[11px] leading-4 text-[#bde1e8] sm:text-[12px]">
                                        {getTimeLabel(nextAssessment?.start_date)}
                                        {getTimeLabel(nextAssessment?.start_date) &&
                                            getRelativeLabel(
                                                nextAssessment?.days_until
                                            ) &&
                                            " · "}
                                        {getRelativeLabel(
                                            nextAssessment?.days_until
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                                <div className="flex min-w-0 flex-wrap gap-[5px]">
                                    {sections.map((section, index) => (
                                        <span
                                            key={`${section}-${index}`}
                                            className="rounded-[4px] bg-[#227ba6] px-[9px] py-[6px] text-[10px] leading-none text-white sm:text-[11px]"
                                        >
                                            {section}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setModalType("instructions")
                                        }
                                        className="w-full shrink-0 rounded-[7px] border border-white/30 bg-white/10 px-4 py-[9px] text-[12px] font-semibold text-white hover:bg-white/20 sm:w-auto sm:text-[13px]"
                                    >
                                        View instructions
                                    </button>

                                    {isNextAssessmentMock ? (
                                        <button
                                            type="button"
                                            disabled={!nextMockCanStart}
                                            onClick={() =>
                                                handleStartMockAssessment(
                                                    nextAssessment
                                                )
                                            }
                                            className="w-full shrink-0 rounded-[7px] bg-white px-4 py-[9px] text-[12px] font-semibold text-[#064b68] shadow-sm hover:bg-[#f4fbfb] disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto sm:min-w-[130px] sm:text-[13px]"
                                        >
                                            {nextMockCanStart
                                                ? nextMockAttemptsUsed > 0
                                                    ? isNextDemoMock
                                                        ? "Try again ↗"
                                                        : "Retake mock ↗"
                                                    : "Start mock ↗"
                                                : "No attempts left"}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleOpenSlots(nextAssessment)
                                            }
                                            className="w-full shrink-0 rounded-[7px] bg-white px-4 py-[9px] text-[12px] font-semibold text-[#064b68] shadow-sm hover:bg-[#f4fbfb] sm:w-auto sm:min-w-[130px] sm:text-[13px]"
                                        >
                                            {isTruthy(nextAssessment?.is_resuming)
                                                ? "Resume assessment ↗"
                                                : "Start assessment ↗"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && !error && !nextAssessment && (
                        <div className="mt-6 rounded-[9px] border border-[#d1e5e3] bg-white px-5 py-5">
                            <h2 className="text-[17px] font-semibold text-[#00383b]">
                                No upcoming assessments
                            </h2>
                            <p className="mt-1.5 text-[12px] leading-5 text-[#597072] sm:text-[13px]">
                                There are currently no upcoming assessments
                                assigned to you for this institute.
                            </p>
                        </div>
                    )}

                    {!statusLoading && !error && (
                        <div>
                            {renderAssessmentGroup({
                                group: groups?.practice,
                                title: "Practice Papers",
                                countText: `${groups?.practice?.total ?? 0
                                    } total · not counted`,
                                description:
                                    "Full-length mirrors of the graded papers. Scores are kept only to show your improvement.",
                                accentClass: "bg-[#00a98f]",
                            })}

                            {renderAssessmentGroup({
                                group: groups?.graded,
                                title: "Graded Papers",
                                countText: `${groups?.graded?.total ?? 0
                                    } total · counts toward rating`,
                                description:
                                    "Complete your graded papers for your final rating.",
                                accentClass: "bg-[#1475d1]",
                            })}

                            {renderAssessmentGroup({
                                group: groups?.non_weighted,
                                title: "University / Corporate Tests",
                                countText: `${groups?.non_weighted?.total ??
                                    groups?.non_weighted?.assessments?.length ??
                                    0
                                    } total · not counted toward rating`,
                                description:
                                    "University and corporate assessments assigned for academic evaluation, placements, recruitment, or skill assessment. These tests do not contribute to your overall performance rating.",
                                accentClass: "bg-[#899899]",
                            })}
                        </div>
                    )}

                    {!error && renderCompanyPapers()}

                    {!error && renderMockChallenges()}

                    <div className="pb-8" />
                </div>

                {modalType && nextAssessment && (
                    <div
                        className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/45 p-4"
                        onClick={() => setModalType(null)}
                    >
                        <div
                            className="max-h-[85vh] w-full max-w-[620px] overflow-hidden rounded-[10px] bg-white shadow-2xl"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="flex items-start justify-between border-b border-[#e4eeee] px-5 py-4">
                                <div className="min-w-0 pr-4">
                                    <h3 className="text-[18px] font-semibold text-[#00383b]">
                                        {modalType === "rules"
                                            ? "Exam rules"
                                            : "Assessment instructions"}
                                    </h3>
                                    <p className="mt-1 truncate text-[12px] text-[#6a7e80]">
                                        {nextAssessment?.name}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setModalType(null)}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[22px] leading-none text-[#596d6f] hover:bg-[#edf5f4]"
                                    aria-label="Close"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="max-h-[60vh] overflow-y-auto px-5 py-4 text-[13px] leading-6 text-[#40595b]">
                                {nextAssessment?.assessment_information ? (
                                    <div
                                        className="[&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5"
                                        dangerouslySetInnerHTML={{
                                            __html:
                                                nextAssessment.assessment_information,
                                        }}
                                    />
                                ) : (
                                    <p>
                                        No information has been provided for
                                        this assessment.
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end border-t border-[#e4eeee] px-5 py-3">
                                <button
                                    type="button"
                                    onClick={() => setModalType(null)}
                                    className="rounded-[7px] bg-[#075c72] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#064e61]"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {slotsModalOpen && selectedTestDetails && (
                    <div
                        className="fixed inset-0 z-[1100] flex items-center justify-center bg-[#001d20]/50 p-4 backdrop-blur-[1px]"
                        onClick={closeSlotsModal}
                    >
                        <div
                            className="w-full max-w-[620px]"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <SlotsModalNew
                                closeModal={closeSlotsModal}
                                onClose={closeSlotsModal}
                                test={selectedTestDetails}
                                is_resuming={isTruthy(
                                    selectedTestDetails?.is_resuming
                                )}
                                remaining_resume_seconds={
                                    selectedTestDetails?.remaining_resume_seconds ??
                                    null
                                }
                            />
                        </div>
                    </div>
                )}

                {resultJobModalOpen && (
                    <div
                        className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#001d20]/55 p-4 backdrop-blur-[2px]"
                        onClick={
                            resultJobLoading
                                ? undefined
                                : closeResultJobModal
                        }
                    >
                        <div
                            className="w-full max-w-[440px] overflow-hidden rounded-[12px] bg-white shadow-2xl"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="px-6 py-7 text-center sm:px-8">
                                <div
                                    className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${canViewResult
                                        ? "bg-[#e5f8f0]"
                                        : resultJobStatus === "failed"
                                            ? "bg-[#fff0ee]"
                                            : "bg-[#eaf4ff]"
                                        }`}
                                >
                                    {canViewResult ? (
                                        <span className="text-[30px] font-bold text-[#11936f]">
                                            ✓
                                        </span>
                                    ) : resultJobStatus === "failed" ? (
                                        <span className="text-[29px] font-bold text-[#d3564c]">
                                            !
                                        </span>
                                    ) : (
                                        <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-[#1976b7] border-t-transparent" />
                                    )}
                                </div>

                                <h3 className="text-[19px] font-semibold text-[#00383b]">
                                    {canViewResult
                                        ? "Result ready"
                                        : resultJobStatus === "failed"
                                            ? "Result preparation failed"
                                            : "Preparing result"}
                                </h3>

                                <p
                                    className={`mt-2 text-[13px] leading-6 ${resultJobStatus === "failed"
                                        ? "text-[#b44d47]"
                                        : "text-[#607678]"
                                        }`}
                                >
                                    {resultJobMessage ||
                                        "Please wait while we prepare your result."}
                                </p>

                                {resultJobStatus && (
                                    <div className="mt-4">
                                        <span className="inline-flex rounded-full bg-[#f0f5f4] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-[#617678]">
                                            {resultJobStatus}
                                        </span>
                                    </div>
                                )}

                                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                                    {canViewResult && resultJobTest && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleViewResult(resultJobTest)
                                            }
                                            className="rounded-[7px] bg-[#076c76] px-5 py-2.5 text-[12px] font-semibold text-white hover:bg-[#055c65]"
                                        >
                                            View result ↗
                                        </button>
                                    )}

                                    {!resultJobLoading &&
                                        (resultJobStatus === "failed" ||
                                            canViewResult) && (
                                            <button
                                                type="button"
                                                onClick={closeResultJobModal}
                                                className="rounded-[7px] border border-[#c5d9d7] bg-white px-5 py-2.5 text-[12px] font-semibold text-[#355b5e] hover:bg-[#f6fbfa]"
                                            >
                                                Close
                                            </button>
                                        )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </RootLayout>
    );
};

export default AssessmentsCenter;

