import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const uploadImage = async (file, type) => {
    const formData = new FormData();
    formData.append('file', file);
    if (type) {
        formData.append("type", type);
    }

    const token = localStorage.getItem('access_token');

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/image/upload`,
            method: 'POST',
            data: formData,
            token,
            isFormData: true, // this tells apiCall not to set Content-Type
        });
        return data;
    } catch (error) {
        throw error;
    }
};
