import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const fetchDashboardStats = async (institute_id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/dashboard/?institute-id=${institute_id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchDashboardStatsV2 = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/dashboard-v2`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};