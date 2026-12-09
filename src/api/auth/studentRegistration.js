import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const getInstituteDetailsByRegistrationLink = async (
    url_id,
    password
) => {
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/child-institutes/registration-link/${url_id}/key/${encodeURIComponent(password)}`,
            method: 'GET',
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const sendInstituteRegistrationEmail = async (payload) => {
    // payload: { email, url_id, child_institute_id }
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/student-registration/send-otp`,
            method: 'POST',
            data: payload,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const verifyInstituteRegistrationEmail = async (payload) => {
    // payload: { email, otp, url_id, child_institute_id }
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/student-registration/verify-otp`,
            method: 'POST',
            data: payload,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const requestInstituteRegistrationOtp = async (payload) => {
    // payload: { email, institute_id }
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/student-registration/request-otp`,
            method: 'POST',
            data: payload,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const verifyInstituteRegistrationOtp = async (payload) => {
    // payload: { email, institute_id, otp }
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/student-registration/verify-otp`,
            method: 'POST',
            data: payload,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const registerInstituteStudent = async (payload) => {
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/student-registration/register`,
            method: 'POST',
            data: payload,
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const getRegistrationStreams = async (url_id) => {
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/student-registration/streams/${url_id}`,
            method: 'GET'
        });

        return data;
    } catch (error) {
        throw error;
    }
};