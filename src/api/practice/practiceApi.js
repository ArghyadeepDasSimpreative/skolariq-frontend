import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const submitCodingPracticeSession = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/practice/session/practice-session`,
      method: 'POST',
      token,
      data: payload,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const checkCodeSyntax = async (payload) => {
  const token = localStorage.getItem('access_token');
  // console.log("from the inside log is ", payload)
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/practice/session/syntax-check`,
      method: 'POST',
      token,
      data: payload,
    });
    return data;
  } catch (error) {
    throw error;
  }
};