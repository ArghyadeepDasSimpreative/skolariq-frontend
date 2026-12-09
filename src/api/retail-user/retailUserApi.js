import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const studentRegisterOtpSend = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/send-otp`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const studentSelfRegister = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/register`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const studentRegisterOtpVerify = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/verify-otp`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const studentAdditionalInfoOtpSend = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/additional-info/send-otp`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const studentAdditionalInfoOtpVerify = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/additional-info/verify-otp`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateStudentAdditionalInfo = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/additional-info`,
      method: 'PUT',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getSubscriptionStatus = async (encryptedId) => {
  const token = localStorage.getItem('access_token');
  let payload = { encryptedId };
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-users/students/check-subscription`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};