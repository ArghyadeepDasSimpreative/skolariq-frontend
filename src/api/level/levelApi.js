import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const fetchLevel = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/all-levels`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteLevel = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/delete-expertise/${id}`,
      method: 'DELETE',
      token,
    });
    return data;
  } catch (error) {
    // console.log("jijiji", error)
    throw error;
  }
};