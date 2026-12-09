import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const fetchStreams = async (currentPage, itemsPerPage, instituteId) => {
  
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/all-streams`,
      method: 'GET',
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const addStream = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/all-child-institute-users?page=${currentPage}&limit=${itemsPerPage}&institute_id=${instituteId}`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};