import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const handleSeeResult = async (testId, scheduleId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/all-students-test-result?test_id=${testId}&schedule_id=${scheduleId}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const handleSeeStudentWiseResult = async (testId, scheduleId, studentId, start_time, end_time) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/student-test-result?test_id=${testId}&schedule_id=${scheduleId}&student_id=${studentId}&start_time=${start_time}&end_time=${end_time}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const handleSeeStudentWiseResultForAdmin = async (testId, scheduleId, studentId, start_time, end_time) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/student-test-result-admin?test_id=${testId}&schedule_id=${scheduleId}&student_id=${studentId}&start_time=${start_time}&end_time=${end_time}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const handleGenerateResultURL = async (scheduleId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/dynamic-url?schedule_id=${scheduleId}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const checkResultByURL = async (url, password) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-report`,
      method: 'POST',
      token,
      data: {
        data: url,
        password: password
      }
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getMockStudentResultOnDemand = async (scheduleId) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/mock-result/${scheduleId}`,
      method: 'GET',
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};





