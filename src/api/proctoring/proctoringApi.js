import { apiCall } from "../apiCall";
import { VITE_BASE_URL } from "../../config/configuration";

export const proctoringLogin = async (proctorToken) => {
    try {
        if (!proctorToken) {
            throw new Error("Proctoring token is required.");
        }

        const data = await apiCall({
            url: `${VITE_BASE_URL}/proctoring/login`,
            method: "POST",
            data: {
                token: proctorToken,
            },
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const updateProctorHeartbeat = async ({
    schedule_id,
    exam_id,
    proctor_session_id,
}) => {
    const token = localStorage.getItem("access_token");

    try {
        if (!schedule_id) {
            throw new Error("Schedule ID is required.");
        }

        if (!exam_id) {
            throw new Error("Exam ID is required.");
        }

        if (!proctor_session_id) {
            throw new Error(
                "Proctor session ID is required."
            );
        }

        if (!token) {
            throw new Error(
                "Student access token is missing."
            );
        }

        const data = await apiCall({
            url: `${VITE_BASE_URL}/proctoring/heartbeat/${schedule_id}`,
            method: "POST",
            token,
            data: {
                exam_id,
                proctor_session_id,
            },
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const getProctorHeartbeatStatus = async (
    schedule_id
) => {
    const token = localStorage.getItem("access_token");

    try {
        if (!schedule_id) {
            throw new Error("Schedule ID is required.");
        }

        if (!token) {
            throw new Error(
                "Student access token is missing."
            );
        }

        const data = await apiCall({
            url: `${VITE_BASE_URL}/proctoring/status/${schedule_id}`,
            method: "GET",
            token,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const createProctorSessionToken = async ({
    exam_id,
    schedule_id,
    slot_id,
}) => {

    const token = localStorage.getItem(
        "access_token"
    );

    try {

        if (!exam_id) {
            throw new Error(
                "Exam ID is required."
            );
        }

        if (!schedule_id) {
            throw new Error(
                "Schedule ID is required."
            );
        }

        if (!slot_id) {
            throw new Error(
                "Slot ID is required."
            );
        }

        if (!token) {
            throw new Error(
                "Student access token is missing."
            );
        }


        const data = await apiCall({

            url: `${VITE_BASE_URL}/proctoring/create-session`,

            method: "POST",

            token,

            data: {
                exam_id,
                schedule_id,
                slot_id,
            },

        });


        return data;


    } catch (error) {

        throw error;

    }

};

export const generateProctorToken = async ({
    test_id,
    schedule_id,
}) => {
    const token = localStorage.getItem(
        "access_token"
    );

    try {
        if (!test_id) {
            throw new Error(
                "Test ID is required."
            );
        }

        if (!schedule_id) {
            throw new Error(
                "Schedule ID is required."
            );
        }

        if (!token) {
            throw new Error(
                "Student access token is missing."
            );
        }

        const data = await apiCall({
            url: `${VITE_BASE_URL}/proctoring/generate-token`,
            method: "POST",
            token,
            data: {
                test_id,
                schedule_id,
            },
        });

        return data;

    } catch (error) {
        throw error;
    }
};
export const fetchStudentProctoringViolations = async ({
    student_id,
    schedule_id,
}) => {
    const token = localStorage.getItem(
        "access_token"
    );

    try {
        if (!student_id) {
            throw new Error(
                "Student ID is required."
            );
        }

        if (!schedule_id) {
            throw new Error(
                "Schedule ID is required."
            );
        }

        if (!token) {
            throw new Error(
                "Student access token is missing."
            );
        }

        const data = await apiCall({
            url: `${VITE_BASE_URL}/proctoring/violations/${student_id}/${schedule_id}`,
            method: "GET",
            token,
        });

        return data;

    } catch (error) {
        throw error;
    }
};