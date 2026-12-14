import { VITE_BASE_URL } from "../../config/configuration";

import { apiCall } from "../apiCall";

export const fetchStudentPri = async (instituteId) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-pri/${instituteId}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentPlatformAveragePri = async (
    instituteId
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-platform-average-pri/${instituteId}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentGlobalYearPlatformAveragePri =
    async () => {
        const token =
            localStorage.getItem("access_token");

        try {
            const data = await apiCall({
                url: `${VITE_BASE_URL}/dashboard/student-global-year-platform-average-pri`,
                method: "GET",
                token,
            });

            return data;
        } catch (error) {
            throw error;
        }
    };

export const fetchStudentSectionComparison = async (
    instituteId
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-subject-comparison/${instituteId}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentGlobalSectionComparison =
    async () => {
        const token =
            localStorage.getItem("access_token");

        try {
            const data = await apiCall({
                url: `${VITE_BASE_URL}/dashboard/student-global-subject-comparison`,
                method: "GET",
                token,
            });

            return data;
        } catch (error) {
            throw error;
        }
    };

export const fetchStudentPerformanceTimeLine = async (
    instituteId
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-performance-timeline/${instituteId}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentGlobalPerformanceTimeLine =
    async () => {
        const token =
            localStorage.getItem("access_token");

        try {
            const data = await apiCall({
                url: `${VITE_BASE_URL}/dashboard/student-global-performance-timeline`,
                method: "GET",
                token,
            });

            return data;
        } catch (error) {
            throw error;
        }
    };

export const fetchNonCodingSubjects = async (
    instituteId = null
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const url =
            instituteId !== null &&
                instituteId !== undefined &&
                String(instituteId).trim() !== ""
                ? `${VITE_BASE_URL}/dashboard/non-coding-subjects/${instituteId}`
                : `${VITE_BASE_URL}/dashboard/non-coding-subjects`;

        const data = await apiCall({
            url,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentSubjectPerformance = async (
    instituteId,
    subjectName
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-subject-performance/${instituteId}/${encodeURIComponent(
                subjectName
            )}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentGlobalSubjectPerformance =
    async (subjectName) => {
        const token =
            localStorage.getItem("access_token");

        try {
            const data = await apiCall({
                url: `${VITE_BASE_URL}/dashboard/student-global-subject-performance/${encodeURIComponent(
                    subjectName
                )}`,
                method: "GET",
                token,
            });

            return data;
        } catch (error) {
            throw error;
        }
    };

export const fetchStudentAssessmentTimeline = async (
    instituteId
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-assessment-timeline/${instituteId}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentGlobalAssessmentTimeline =
    async () => {
        const token =
            localStorage.getItem("access_token");

        try {
            const data = await apiCall({
                url: `${VITE_BASE_URL}/dashboard/student-global-assessment-timeline`,
                method: "GET",
                token,
            });

            return data;
        } catch (error) {
            throw error;
        }
    };

export const fetchStudentExamSubjectPerformance = async (
    examId
) => {
    const token =
        localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-exam-subject-performance/${examId}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentGlobalExamSubjectPerformance =
    async (examId) => {
        const token =
            localStorage.getItem("access_token");

        try {
            const data = await apiCall({
                url: `${VITE_BASE_URL}/dashboard/student-global-exam-subject-performance/${examId}`,
                method: "GET",
                token,
            });

            return data;
        } catch (error) {
            throw error;
        }
    };

export const fetchStudentSelfPriInTen = async () => {
    const token = localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-self-pri-in-ten`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const fetchStudentSubjectWriteups = async (primarySubject) => {
    const token = localStorage.getItem("access_token");

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/dashboard/student-subject-writeups?primary_subject=${encodeURIComponent(
                primarySubject
            )}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};