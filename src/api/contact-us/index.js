import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const postComplainByStudent = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/contact/complain`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const getComplainsAdmin = async (params = {}) => {
  const token = localStorage.getItem('access_token');
  
  // Default params if not provided
  const queryParams = new URLSearchParams({
    page: (params.page || 1).toString(),
    limit: (params.limit || 10).toString(),
    ...params // Merge any additional params
  });

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/contact/complain?${queryParams.toString()}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
};

export const getComplaintById = async (complaintId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/contact/complain/${complaintId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}
