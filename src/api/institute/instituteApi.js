import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const fetchInstitutes = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/all-child-institutes`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createInstitute = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/add-child-institute`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteInstitute = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/delete-child-institute/${id}`,
      method: 'DELETE',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
}
export const updateInstitute = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/edit-child-institute`,
      method: 'POST',
      data: formData,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};
export const fetchInstituteById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/get-child-institute/${id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchRealCourses = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/all-courses`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteRealCourse = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/delete-course/${id}`,
      method: 'DELETE',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchRealCourseById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/get-course/${id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createRealCourse = async (coursePayload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/create-course`,
      method: 'POST',
      data: coursePayload,
      token,
      contentType: 'application/json'
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const editRealCourse = async (id, updatePayload) => {
  // console.log("Editing course with ID:", id, "Payload:", updatePayload);
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/edit-course/${id}`,
      method: 'PUT',
      data: updatePayload,
      token,
      contentType: 'application/json'
    });
    return data;
  } catch (error) {
    throw error;
  }
};




export const fetchRealDepartments = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institute-users/all-departments`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const upsertInstituteRegistrationLink = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/upsert-institute-registration-link`,
      method: 'POST',
      token,
      data: payload,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const viewInstituteRegistrationLink = async (child_institute_id) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/view-institute-registration-link?child_institute_id=${child_institute_id}`,
      method: 'GET',
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

