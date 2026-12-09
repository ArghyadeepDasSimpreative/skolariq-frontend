import React, { useState } from 'react';
import { reportQuestion } from '../../../api/question/questionApi';
import Button from '../../../components/Button';
import { toast } from 'react-toastify';

const ReportModal = ({ questionId, onClose }) => {
  const [reportText, setReportText] = useState('');
  const [error, setError] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setSubmitLoading(true);
      if (reportText.trim()) {
        let payload = {
          question_id: questionId,
          student_id: JSON.parse(localStorage.getItem("userData")).user_id,
          reports: reportText
        }
        const response = await reportQuestion(payload);
        if (response.success) {
          onClose();
          toast.success("Your report is submitted successfully.");
        }
        // console.log(payload)
      } else {
        setError('Please describe the problem before submitting.');
      }
    }
    catch (err) {
      setError(err.message);
    }
    finally {
      setSubmitLoading(false);
    }

  };


  const handleReportText = (value) => {
    setError("")
    setReportText(value);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          Reporting a problem for question #{questionId}
        </h2>
        <textarea
          value={reportText}
          onChange={(e) => handleReportText(e.target.value)}
          placeholder="Describe the issue..."
          className="w-full h-32 border border-gray-300 rounded p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {
          error && <p className='text-red-600 font-semibold mt-2 mb-4'>{error}</p>
        }
        <div className="flex justify-end space-x-2 mt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 cursor-pointer"
          >
            Cancel
          </button>
          <Button label={"Submit"} isLoading={submitLoading} onClick={handleSubmit} />

        </div>

      </div>
    </div>
  );
};

export default ReportModal;
