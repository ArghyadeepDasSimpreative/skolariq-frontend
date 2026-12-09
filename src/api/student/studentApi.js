import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

// Fetch all students with pagination
export const fetchStudents = async (currentPage, itemsPerPage, instituteId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/all-child-institute-users?page=${currentPage}&limit=${itemsPerPage}&institute_id=${instituteId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchStudentsByinstituteId = async (instituteId, examId) => {
  const token = localStorage.getItem('access_token');

  if (!instituteId) throw new Error("instituteId is required");

  try {
    let url = `${VITE_BASE_URL}/child-institutes/get-institute-students?institute_id=${instituteId}`;
    
    if (examId) {
      url += `&exam_id=${examId}`;
    }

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

export const getStudentDetailsV2 = async (params = {}) => {
  const token = localStorage.getItem('access_token');

  // params can contain { id, email }
  const { id, email } = params;

  const searchParams = new URLSearchParams();
  if (id) searchParams.append('id', id);
  if (email) searchParams.append('email', email);

  const queryString = searchParams.toString();
  const url = queryString
    ? `${VITE_BASE_URL}/child-institute-users/get-student?${queryString}`
    : `${VITE_BASE_URL}/child-institute-users/get-student`;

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

export const fetchStudentsForTest = async (instituteId, examId) => {
  const token = localStorage.getItem('access_token');

  if (!instituteId) throw new Error("instituteId is required");

  try {
    let url = `${VITE_BASE_URL}/child-institutes/get-test-students?institute_id=${instituteId}`;
    
    if (examId) {
      url += `&exam_id=${examId}`;
    }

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


// Create a new student
export const createStudent = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const payload = {
      students: [formData], // Assuming API expects an array of students
    };

    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/add-student`,
      method: 'POST',
      data: payload,
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const upsertStudent = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
   

    const data = await apiCall({
      url: `${VITE_BASE_URL}/child-institutes/upsert-student`,
      method: 'POST',
      data: payload,
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

// Get a student by ID
export const getStudentById = async (id) => {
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
};

// Update a student
export const updateStudent = async (payload) => {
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
};

// Delete a student
export const deleteStudent = async (id) => {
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
};
