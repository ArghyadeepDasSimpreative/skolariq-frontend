// export const apiCall = async ({ url, method = 'GET', data = null, token = '', isFormData = false }) => {
//     const headers = {};

//     if (!isFormData) {
//         headers['Content-Type'] = 'application/json';
//     }

//     if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//     }

//     const options = {
//         method,
//         headers,
//     };

//     if (data) {
//         options.body = isFormData ? data : JSON.stringify(data);
//     }

//     const response = await fetch(url, options);
//     const result = await response.json();

//     if (!response.ok) {
//         throw result;
//     }

//     return result;
// };

import { toast } from "react-toastify";

export const apiCall = async ({
  url,
  method = "GET",
  data = null,
  token = "",
  isFormData = false,
}) => {
  const headers = {};

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (data) {
    options.body = isFormData ? data : JSON.stringify(data);
  }

  const response = await fetch(url, options);

  // Try to parse JSON safely (may fail on some error responses)
  let result;
  try {
    result = await response.json();
  } catch (e) {
    result = null;
  }

  // 401 / 403 interceptor: show toast, clear storage, redirect to login
  if (response.status === 401) {
    const message =
      (result && (result.message || result.error)) ||
      "Your session is invalid or has expired. Please log in again.";

    

    // Clear auth-related storage
    try {
      localStorage.removeItem("userData");
      localStorage.removeItem("role");
      localStorage.removeItem("access_token");
    } catch (e) {
      // ignore storage errors
    }

    // Hard redirect so app state resets cleanly
    window.location.href = "/login?redirected=unauth";
    toast.error(message);

    // Optionally throw for calling code, but it likely won't run after redirect
    throw result || { status: response.status, message };
  }

  if (!response.ok) {
    // For other error codes, just throw the parsed body if present
    throw result || { status: response.status, message: "Request failed" };
  }

  return result;
};
