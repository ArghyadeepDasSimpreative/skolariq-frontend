import { apiCall } from '../apiCall';
import { VITE_BASE_URL } from "../../config/configuration";

export const fetchQuestions = async (payload) => {
  // console.log("payoad is ", payload)
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/all-questions`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createQuestion = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/create-question`,
      method: 'post',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createQuestionInBulk = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/create-question`,
      method: 'POST',
      token,
      data: payload,
      isFormData: true
    });
    return data;
  } catch (error) {
    // console.log("erororororor", error.response)
    throw error;
  }
};

export const deleteQuestion = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/delete-question/${id}`,
      method: 'delete',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}


export const getQuestionDetails = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/get-question/${id}`,
      method: 'get',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateQuestion = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/edit-question`,
      method: 'post',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getBatchesOfQuestion = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: "${VITE_BASE_URL}/question/batches/",
      method: 'get',
      token
    });
    return data;
  }

  catch (error) {
    throw error;
  }
};

export const getQuestionCountUnderBatch = async (batchId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/batches/${batchId}/count`,
      method: 'get',
      token
    });
    return data;
  }
  catch (error) {
    throw error;
  }
};

export const deleteQuestionsUnderBatch = async (batchId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/batches/${batchId}`,
      method: 'delete',
      token
    });
    return data;
  }
  catch (error) {
    throw error;
  }
};

export const fetchCodingQuestions = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/code-questions`,
      method: 'get',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchPracticeCodingQuestions = async ({ page = 1, limit = 6, institute_id, language = null, } = {}) => {
  const token = localStorage.getItem('access_token');

  try {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    params.append('institute_id', institute_id.toString());

    if (language) {
      params.append('language', language);
    }

    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/practice-code-questions?${params.toString()}`,
      method: 'get',
      token,
    });

    return data;
  } catch (error) {
    console.error('Fetch practice questions error:', error);
    throw error;
  }
};


export const fetchCodingQuestionTypes = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/coding-question-types`,
      method: 'get',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const uploadBulkQuestion = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/upload`,
      method: 'post',
      token,
      data: payload,
      isFormData: true
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const reportQuestion = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/student-report-question`,
      method: 'post',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const recordCheatingHistory = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/cheating-history`,
      method: 'post',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createCodingQuestion = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/add-code-questions`,
      method: 'post',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getCodingQuestions = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/code-questions`,
      method: 'get',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteCodingQuestions = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/delete-code-question/${id}`,
      method: 'delete',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getCodingQuestionDetails = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/get-code-question/${id}`,
      method: 'get',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateCodingQuestion = async (payload) => {
  console.log(payload)
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/edit-code-questions`,
      method: 'PUT',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const createPsycometricQuestion = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/psycometric-questions`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getPsycometricQuestions = async (institutedId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: institutedId ? `${VITE_BASE_URL}/question/psycometric-questions` : `${VITE_BASE_URL}/question/psycometric-questions/?institute-id=${institutedId}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const deletePsycometricQuestion = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/psycometric-questions/${id}`,
      method: 'DELETE',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getPsycometricQuestionDetails = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/psycometric-questions/${id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updatePsycometricQuestion = async (id, payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/psycometric-questions/${id}`,
      method: 'PUT',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getQuestionDetailsInBulk = async (ids) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/bulk-details?question-ids=${ids}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getQuestionsByBatch = async (id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/batches/${id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const uploadHTMLQuestionbank = async (formData) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/upload-html-question-bank`,
      method: 'POST',
      data: formData,
      isFormData: true,
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const toggleQuestionStatus = async (
  questionId
) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/toggle-status/${questionId}`,
      method: "PUT",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const editQuestionByUpload = async (questionId, formData) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/edit-question-by-upload/${questionId}`,
      method: "PUT",
      data: formData,
      isFormData: true,
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getQuestionVersions = async (questionId) => {
  const token = localStorage.getItem("access_token");

  try {
    return await apiCall({
      url: `${VITE_BASE_URL}/question/get-question-versions/${questionId}`,
      method: "GET",
      token,
    });
  } catch (error) {
    console.error("Error fetching question versions:", error);
    throw error;
  }
};

export const createRuleSet = async (payload) => {
  const token = localStorage.getItem("access_token");

  try {
    return await apiCall({
      url: `${VITE_BASE_URL}/question/create-rule-set`,
      method: "POST",
      token,
      data: payload,
    });
  } catch (error) {
    console.error("Error creating rule set:", error);
    throw error;
  }
};

export const getDifficulties = async () => {
  const token = localStorage.getItem("access_token");

  try {
    return await apiCall({
      url: `${VITE_BASE_URL}/question/get-difficulties`,
      method: "GET",
      token,
    });
  } catch (error) {
    console.error("Error fetching difficulties:", error);
    throw error;
  }
};

export const fetchRuleSetList = async ({
  page = 1,
  limit = 10,
  institute_id,
  created_by,
  set_name,
  set_uuid,
} = {}) => {
  const token = localStorage.getItem("access_token");

  try {
    const params = new URLSearchParams();

    params.append("page", page);
    params.append("limit", limit);

    if (
      institute_id !== undefined &&
      institute_id !== null &&
      String(institute_id).trim() !== ""
    ) {
      params.append(
        "institute_id",
        institute_id
      );
    }

    if (
      created_by !== undefined &&
      created_by !== null &&
      String(created_by).trim() !== ""
    ) {
      params.append(
        "created_by",
        created_by
      );
    }

    if (
      set_name !== undefined &&
      set_name !== null &&
      String(set_name).trim() !== ""
    ) {
      params.append(
        "set_name",
        set_name.trim()
      );
    }

    if (
      set_uuid !== undefined &&
      set_uuid !== null &&
      String(set_uuid).trim() !== ""
    ) {
      params.append(
        "set_uuid",
        set_uuid.trim()
      );
    }

    const data = await apiCall({
      url: `${VITE_BASE_URL}/question/get-rule-set-list?${params.toString()}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    console.error(
      "❌ Error fetching rule sets:",
      error
    );

    throw (
      error?.response?.data || {
        success: false,
        message:
          "Failed to fetch rule sets.",
      }
    );
  }
};

export const checkQuestionAvailability = async (payload) => {
  const token = localStorage.getItem("access_token");

  try {
    return await apiCall({
      url: `${VITE_BASE_URL}/question/check-question-availability`,
      method: "POST",
      token,
      data: payload,
    });
  } catch (error) {
    console.error("Error checking question availability:", error);
    throw error;
  }
};

export const fetchPsycometricAnswers = async () => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/psycometric-data/answers`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    console.error("Error fetching psychometric answers:", error);
    throw error;
  }
};