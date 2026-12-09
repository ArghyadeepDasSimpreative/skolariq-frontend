import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const createInstituteAdminUser = async (payload) => {
    try {
        const token = localStorage.getItem('access_token');
        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/create-institute-admin`,
            method: 'POST',
            data: payload,
            token
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const verifyStudentsByInstituteAdmin = async (payload) => {
    try {
        const token = localStorage.getItem('access_token');
        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/verify-students`,
            method: 'POST',
            data: payload,
            token
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const getInstituteStudentsByInstituteAdmin = async ({
    institute_id,
    page = 1,
    limit = 10,
    search = '',
    verification_status = '',
}) => {
    const token = localStorage.getItem('access_token');
    try {
        const queryParams = new URLSearchParams();

        queryParams.append('page', page);
        queryParams.append('limit', limit);

        if (search) {
            queryParams.append('search', search);
        }

        if (verification_status) {
            queryParams.append(
                'verification_status',
                verification_status
            );
        }

        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/students/${institute_id}?${queryParams.toString()}`,
            method: 'GET',
            token
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const getInstituteAdminDashboardCounts = async (institute_id) => {
    try {
        const token = localStorage.getItem('access_token');

        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/dashboard-counts/${institute_id}`,
            method: 'GET',
            token
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const createInstituteStream = async (institute_id, payload) => {
    try {
        const token = localStorage.getItem('access_token');

        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/streams/${institute_id}`,
            method: 'POST',
            token,
            data: payload
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const getInstituteStreams = async (institute_id) => {
    try {
        const token = localStorage.getItem('access_token');

        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/streams/${institute_id}`,
            method: 'GET',
            token
        });

        return data;
    } catch (error) {
        throw error;
    }
};

export const toggleInstituteStreamStatus = async (
    institute_id,
    stream_id
) => {
    try {
        const token = localStorage.getItem('access_token');

        const data = await apiCall({
            url: `${VITE_BASE_URL}/admin-institute/streams/${institute_id}/${stream_id}/status`,
            method: 'PUT',
            token
        });

        return data;
    } catch (error) {
        throw error;
    }
};