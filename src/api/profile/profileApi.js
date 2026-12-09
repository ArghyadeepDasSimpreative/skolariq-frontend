import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const getProfile = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/profile`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const resetPassword = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/reset-password`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateProfileImage = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/profile-image`,
      method: 'POST',
      data: payload,
      token,
      isFormData: true,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateProfile = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/profile`,
      method: 'PUT',
      token,
      data: payload,
    });

    return data;
  } catch (error) {
    throw error;
  }
};