import { VITE_BASE_URL } from "../../config/configuration";
import { apiCall } from "../apiCall";

export const fetchInstituteStudentExams = async (studentId, instituteId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/all-students-test?user_id=${studentId}&institute_id=${instituteId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getStudentQuestionsPerExam = async (testId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-student-test?test_id=${testId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getStudentSlot = async (testId, scheduleId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-student-slot/${testId}/schedule/${scheduleId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const startStudentExam = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/start-test`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const handleTemporaryAnswerSubmit = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/temporary-answer-submission`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const upsertExamTime = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/upsert-exam-time`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

// export const getAllStudentResultPerSchedule = async(testId, scheduleId) => {
//   const token = localStorage.getItem('access_token');
//   try {
//     const data = await apiCall({
//       url: `${VITE_BASE_URL}/exam/get-exam-result/?test_id=${testId}&schedule_id=${scheduleId}`,
//       method: 'GET',
//       token
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// }

export const getAllStudentResultPerSchedule = async (
  testId,
  scheduleId,
  { page, limit } = {}
) => {
  const token = localStorage.getItem("access_token");

  const params = new URLSearchParams();
  params.set("test_id", testId);
  params.set("schedule_id", scheduleId);
  if (page != null) params.set("page", page);
  if (limit != null) params.set("limit", limit);

  const url = `${VITE_BASE_URL}/exam/get-exam-result/?${params.toString()}`;

  try {
    const data = await apiCall({
      url,
      method: "GET",
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllStudentResult = async ({ page, limit }) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-exam-result-admin/?page=${page}&limit=${limit}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const adminPublishResult = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/publish-exam-result`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const adminPublishResultForParticularStudents = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/publish-exam-result/students`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const adminUnpublishResult = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/unpublish-exam-result`,
      method: 'PUT',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const adminPublishResultAsync = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/publish-exam-result-async`,
      method: 'POST',
      token,
      data: payload,   // payload will contain examId, scheduleId, etc.
    });
    return data;       // expect { success, job_id, status, ... }
  } catch (error) {
    throw error;
  }
};

export const adminGetAsyncResultJobStatus = async (jobId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/result-job-status/${jobId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const adminUnpublishResultAsync = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/unpublish-exam-result-async`,
      method: 'POST',
      token,
      data: payload,   // payload will contain schedule_id (and optionally test_id if you send it)
    });
    return data;       // expect { success, job_id, status, ... }
  } catch (error) {
    throw error;
  }
};

export const adminGetAsyncUnpublishJobStatus = async (jobId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/unpublish-result-job-status/${jobId}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const adminPublishResultAsyncV3 = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/publish-exam-result-async-v3`,
      method: 'POST',
      token,
      data: payload,   // payload will contain examId, scheduleId, etc.
    });
    return data;       // expect { success, job_id, status, ... }
  } catch (error) {
    throw error;
  }
};

export const adminLinkSubscriptionToExam = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/subscription-tests`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getExamsUnderSubscription = async (subscription_id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/subscription-tests/${subscription_id}`,
      method: 'GET',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getParticipationStatus = async (payload) => {
  // console.log("Participation Status Payload:", payload);
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/check-participation`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getSlotsPerSchedule = async (schedule_id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-test-slots/${schedule_id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const addSlotsPerSchedule = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/add-test-slots`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const chooseExamSlot = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/choose-test-slots`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getChosenSlot = async (schedule_id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-chosen-slot/${schedule_id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const updateChosenSlot = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/edit-test-slots/`,
      method: 'PUT',
      data: payload,
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const deleteChosenSlot = async (slot_id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/delete-test-slot/${slot_id}`,
      method: 'DELETE',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const replicateTestSlot = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/replicate-test-slot`,
      method: 'POST',
      token,
      data: payload,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getSlotStudents = async (slot_id) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/get-slot-students/${slot_id}`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getViolationHistory = async ({ student_id, schedule_id }) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/violations/history/${student_id}/${schedule_id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getCurrentServerTime = async () => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/current-time`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getScheduleStudentsWithResultStatus = async (
  schedule_id,
  page = 1,
  limit = 10,
  filters = {} // ✅ New filters parameter
) => {
  const token = localStorage.getItem("access_token");

  // ✅ Build query params
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString()
  });

  // ✅ Add optional filters
  if (filters.exam_status) {
    params.append('exam_status', filters.exam_status);
  }
  if (filters.result) {
    params.append('result', filters.result);
  }

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/schedule/${schedule_id}/students?${params.toString()}`,
      method: "GET",
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};


export const getScheduleReassignementHistoryForStudent = async (student_id, schedule_id) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/reassignment-history/${student_id}/schedule/${schedule_id}`,
      method: 'GET',
      token,
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const calculateAverageAsync = async (payload) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/average-calculation-async`,
      method: 'POST',
      token,
      data: payload
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const getAverageCalculationJobStatus = async (jobId) => {
  const token = localStorage.getItem('access_token');
  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/average-calculation-async/${jobId}/status`,
      method: 'GET',
      token
    });
    return data;
  } catch (error) {
    throw error;
  }
}

export const createResultExcelJob = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/result-excel-job`,
      method: 'POST',
      token,
      data: payload,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getResultExcelJobStatus = async (schedule_id) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/result-excel-job-status?schedule_id=${schedule_id}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getLatestResultExcelJob = async (schedule_id) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/latest-result-excel-job?schedule_id=${schedule_id}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getResultExcelJobStatusByJobId = async (job_id) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/result-excel-job-status/${job_id}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const upsertTestCaseMultiplier = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/test-case-multiplier`,
      method: 'POST',
      token,
      data: payload,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const createAnswerEvent = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/answer-event`,
      method: 'POST',
      token,
      data: payload,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchStudentAnswers = async (
  examId,
  scheduleId,
  studentId
) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/student-answers/${examId}/schedule/${scheduleId}/student/${studentId}`,
      method: 'GET',
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const downloadResultExcelByJobId = async (jobId) => {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${VITE_BASE_URL}/exam/student-report/${jobId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    let message = "Failed to download file";

    try {
      const errorData = await response.json();
      message = errorData?.message || message;
    } catch (e) { }

    throw new Error(message);
  }

  const blob = await response.blob();

  const contentDisposition = response.headers.get("Content-Disposition");

  let fileName = `result-report-${jobId}.xlsx`;

  if (contentDisposition) {
    const fileNameMatch = contentDisposition.match(
      /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
    );

    if (fileNameMatch?.[1]) {
      fileName = fileNameMatch[1].replace(/['"]/g, "");
    }
  }

  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = downloadUrl;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  window.URL.revokeObjectURL(downloadUrl);

  return {
    success: true,
  };
};

export const storeViolations = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/store-violations`,
      method: 'POST',
      token,
      data: payload,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const publishStudentWiseResultAsync = async (payload) => {
  const token = localStorage.getItem('access_token');

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/publish-student-result-async`,
      method: 'POST',
      token,
      data: payload, // { test_id, schedule_id }
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getStudentWiseResultPublishJobStatus = async (jobId) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/student-result-job-status?job_id=${jobId}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getTemporaryTestAnswersByScheduleForStudent = async (schedule_id, student_id) => {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${VITE_BASE_URL}/exam/temp-test-answers/${schedule_id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw result;
  }

  return result;
};

export const getStudentTempAnswers = async (schedule_id, student_id) => {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${VITE_BASE_URL}/exam/student-temp-answers/${schedule_id}/student/${student_id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw result;
  }

  return result;
};

export const getExamBasicDetails = async (test_id) => {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${VITE_BASE_URL}/exam/exam-basic-details/${test_id}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw result;
  }

  return result;
};

export const updateExamBasicDetails = async (test_id, body) => {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${VITE_BASE_URL}/exam/exam-basic-details/${test_id}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw result;
  }

  return result;
};

export const sendExamHeartbeat = async (schedule_id) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/ping/${schedule_id}`,
      method: "POST",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getExamTypeWeightages = async () => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/exam-type-weightages`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getNextUpcomingAssessment = async (instituteId) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/assessments-center/next-upcoming-assessment/${instituteId}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getMyExamStatus = async (instituteId) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/assessments-center/my-exam-status/${instituteId}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getAssessmentCenterSubjects = async (instituteId) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/assessments-center/subjects/${instituteId}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getAssessmentCenterMockTests = async (
  instituteId,
  subjectName
) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/assessments-center/mock-tests/${instituteId}/subject/${encodeURIComponent(subjectName)}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};

export const getAssessmentCenterCompanyPapers = async (instituteId) => {
  const token = localStorage.getItem("access_token");

  try {
    const data = await apiCall({
      url: `${VITE_BASE_URL}/exam/assessments-center/company-papers/${instituteId}`,
      method: "GET",
      token,
    });

    return data;
  } catch (error) {
    throw error;
  }
};