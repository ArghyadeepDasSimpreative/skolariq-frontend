import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const fetchTeachers = async (currentPage, itemsPerPage, teacherId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/all-child-institute-users?page=${currentPage}&limit=${itemsPerPage}&institute_id=${teacherId || ''} `,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createTeacher = async (formData) => {
  const token = localStorage.getItem('access_token');

  try {
    const payload = {
      tutors: [formData], // wrap the formData inside a tutors array
    };

    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/add-teacher`,
      method: 'POST',
      data: payload,
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getTeacherById = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/get-child-instituteuser/${id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const updateTeacher = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {

    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/update-child-instituteuser`,
      method: 'POST',
      data: payload,
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const deleteTeacher = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/delete-child-instituteuser/${id}`,
      method: 'DELETE',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
}
