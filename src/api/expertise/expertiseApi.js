import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const addNewExpertise = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/add-expertise`,
      method: 'POST',
      token,
      data:payload
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const getAllExpertise = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/all-expertise`,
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