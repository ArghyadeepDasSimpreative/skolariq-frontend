import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const fetchTraits = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/psycometric-data/traits`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createTraits = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/psycometric-data/traits`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchPsycometricAnswers = async () => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/psycometric-data/answers`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const upsertPsychometricTraitsRemarks = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/psycometric-data/traits/remarks`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getRemarksById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/psycometric-data/traits/remarks/${id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};