import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const fetchAdminInterviews = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/ai-interviews`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const saveAdminInterviewConfig = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/ai-interviews`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateAdminInterview = async (id, updates) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/ai-interviews/${id}`,
      method: 'PUT',
      data: updates,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteAdminInterview = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/ai-interviews/${id}`,
      method: 'DELETE',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchAdminInterviewById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/ai-interviews/${id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};
