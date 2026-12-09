import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const getAllCodingLanguages = async() => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/practice/session/all-language`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}


export const createCodingLanguage = async(payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/practice/session/add-language`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getCodingLangugageDetails = async(id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/practice/session/get-language/${id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const updateCodingLanguage = async(payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/practice/session/edit-language`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}