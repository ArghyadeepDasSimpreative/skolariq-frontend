import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

// export const uploadBulkStudents = async (file) => {
//     const formData = new FormData();
//     formData.append('file', file);

//     const token = localStorage.getItem('access_token');

//     try {
//         const data = await apiCall({
//             url: `${VITE_BASE_URL}/child-institutes/add-student`,
//             method: 'POST',
//             data: formData,
//             token,
//             isFormData: true,
//         });
//         return data; // Expected: { success: true/false, message: '', missingFields: [] }
//     } catch (error) {
//         return {
//             success: false,
//             message: error?.message || 'An unexpected error occurred during upload.',
//             missingFields: error?.missingFields || [],
//         };
//     }
// };

export const uploadBulkStudents = async (file, examId) => {
  const formData = new FormData();
  formData.append('file', file);
  if(examId) formData.append('examId', examId);

  const token = localStorage.getItem('access_token');

  try {
    const response = await fetch(
      `${VITE_BASE_URL}/child-institutes/add-student`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type for FormData; browser will handle it
        },
        body: formData,
      }
    );

    const data = await response.json();

    return data; // Returns the full backend response object

  } catch (error) {
    // If fetch fails or JSON parse error, always return safe fallback keys
    return {
      success: false,
      message: error?.message || 'An unexpected error occurred during upload.',
      addedStudents: [],
      updatedStudents: [],
      duplicateEmails: [],
      missingFields: [],
    };
  }
};


export const uploadBulkInstitutes = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('access_token');

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/child-institutes/add-child-institute`,
            method: 'POST',
            data: formData,
            token,
            isFormData: true,
        });
        return data; // Expected: { success: true/false, message: '', missingFields: [] }
    } catch (error) {
        return {
            success: false,
            message: error?.message || 'An unexpected error occurred during upload.',
            missingFields: error?.missingFields || [],
        };
    }
};

export const uploadBulkTeachers = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('access_token');

    try {
        const data = await apiCall({
            url: `${VITE_BASE_URL}/child-institutes/bulk-add-teacher`,
            method: 'POST',
            data: formData,
            token,
            isFormData: true,
        });
        return data; // Expected: { success: true/false, message: '', missingFields: [] }
    } catch (error) {
        return {
            success: false,
            message: error?.message || 'An unexpected error occurred during upload.',
            missingFields: error?.missingFields || [],
        };
    }
};


