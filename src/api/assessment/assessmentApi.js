import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const fetchAssessments = async (params = {}) => {
  const token = localStorage.getItem('access_token');
  // Convert params object to query string
  const query = new URLSearchParams(params).toString();
  const url = `${VITE_BASE_URL}/exam/all-test${query ? `?${query}` : ''}`;

  try {
    const data = await apiCall({
      url,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
};

export const activeInactiveAssessment = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/test-activation`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}


export const fetchQuestions = async (params = {}) => {
  const token = localStorage.getItem('access_token');

  // Filter out empty values
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== undefined && value !== null && value !== '')
  );

  try {
    const queryString = new URLSearchParams(filteredParams).toString();
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/all-questions?${queryString}`,
      method: 'GET',
      token,
    });

    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
};

export const createAssessmentQuestionsBank = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/select-questions`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const createAssessment = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/create-test`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const getQuestionById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/get-question/${id}`,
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

export const getAssessmentById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-test?test_id=${id}`,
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

export const updateAssessment = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/update-test`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const getSheduleAssessment = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-scheduled-test/${id}`,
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

export const sheduleAssessment = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/test-scheduling`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
};

export const getStudentsForSchedule = async (examId, scheduleId) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/test-scheduling/${examId}/schedule/${scheduleId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong';
    throw new Error(errorMessage);
  }
};

export const addStudentsToSchedule = async (scheduleId, payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/test-scheduling/${scheduleId}/students`,
      method: 'PUT',
      data: payload, // e.g. { students: [1,2,3] }
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
};




export const deleteScheduleById = async (id, testId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/delete-test-scheduling?schedule_id=${id}&parent_test_id=${testId}`,
      method: 'DELETE',
      token,
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const cloneAssessment = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/clone-test/${id}`,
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

export const resetShedule = async ({ student_id, schedule_id }) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/reset-schedule`,
      method: 'POST',
      token,
      data: {
        student_id,
        schedule_id,
      },
    });
    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message || error?.message || 'Something went wrong';
    throw new Error(errorMessage);
  }
}

export const getNotScheduledStudentsBySchedule = async (schedule_id) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/not-scheduled-students/${schedule_id}`,
      method: 'GET',
      token,
    });

    return data;
  } catch (error) {
    const errorMessage =
      error?.response?.data?.message ||
      error?.message ||
      'Failed to fetch not scheduled students';

    throw new Error(errorMessage);
  }
};





