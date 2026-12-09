import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const getMediaFilesByType = async(fileType) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/image/get-images?type=${fileType}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}