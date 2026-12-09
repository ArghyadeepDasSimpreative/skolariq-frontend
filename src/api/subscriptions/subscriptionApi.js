import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const getAllSubscriptions = async () => {
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-user-subscriptions/all`,
      method: 'GET'
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const upgradeSubscription = async (payload) => {
  try {
    // const token = localStorage.getItem('access_token');
    const data = await apiCall({
      url: `${VITE_BASE_URL}/retail-user-subscriptions/upgrade`,
      method: 'POST',
      data: payload,
      // token
    });
    return data;
  } catch (error) {
    throw error;
  }
};