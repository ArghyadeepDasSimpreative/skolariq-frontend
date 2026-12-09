import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const fetchAllRules = async () => {
    const token = localStorage.getItem('access_token');
    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/exam/get-rules`,
            method: 'GET',
            token,
        });
        return data;
    } catch (error) {
        throw error;
    }
};