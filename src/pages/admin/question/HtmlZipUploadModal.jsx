import { useState } from "react";
import Button from "../../../components/Button";
import { toast } from "react-toastify";
import { getQuestionCountUnderBatch } from "../../../api/question/questionApi";

import {
  FiUploadCloud,
  FiFileText,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";

const HtmlZipUploadModal = ({ uploadApi, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [batchId, setBatchId] = useState("");
  const [loading, setLoading] = useState(false);
  const [questionCount, setQuestionCount] = useState(null);
  const [uploadErrors, setUploadErrors] = useState([]);

  /* ================= FETCH COUNT ================= */
  const fetchQuestionCount = async (id) => {
    try {
      const res = await getQuestionCountUnderBatch(id);
      if (res.success) setQuestionCount(res.question_count);
      else setQuestionCount(null);
    } catch {
      setQuestionCount(null);
    }
  };

  const handleBatchIdChange = (e) => {
    const value = e.target.value.toUpperCase();
    setBatchId(value);

    if (value) fetchQuestionCount(value);
    else setQuestionCount(null);
  };

  /* ================= FILE ================= */
  const handleFileChange = (selectedFile) => {
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".zip")) {
      toast.error("Only ZIP file allowed");
      return;
    }

    setUploadErrors([]);
    setFile(selectedFile);
  };

  /* ================= UPLOAD ================= */
  const handleUpload = async () => {
    if (!file) return toast.error("Please select ZIP file");
    if (!batchId) return toast.error("Batch ID required");

    const formData = new FormData();
    formData.append("htmlZip", file);
    formData.append("batch_id", batchId);

    try {
      setLoading(true);
      setUploadErrors([]);

      const res = await uploadApi(formData);

      if (res?.success === false && res?.errors) {
        setUploadErrors(res.errors);
        toast.error("Some questions failed validation");
        return;
      }

      toast.success("Questions uploaded successfully");
      onSuccess();
      onClose();
    } catch (err) {
      const apiError = err;

      if (apiError?.errors) {
        setUploadErrors(apiError.errors);
        toast.error("Upload completed with errors");
      } else {
        toast.error(apiError?.message || "Upload failed");
      }
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="flex flex-col w-full max-w-xl max-h-[80vh]">

      {/* HEADER */}
      <div className="pb-3 border-b border-gray-200">
        <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
          <FiUploadCloud className="text-blue-600" />
          Upload HTML Question ZIP
        </h2>
      </div>

      {/* BODY (SCROLL SAFE AREA) */}
      <div className="flex flex-col gap-5 py-4 overflow-hidden">

        {/* Batch ID */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Batch ID
          </label>

          <input
            type="text"
            value={batchId}
            onChange={handleBatchIdChange}
            placeholder="Enter Batch ID"
            className="
              mt-1 w-full px-3 py-2
              rounded-md
              border border-gray-300
              focus:ring-2 focus:ring-blue-500
              outline-none
            "
          />

          {questionCount !== null && (
            <p className="text-sm text-green-600 mt-2 flex items-center gap-2">
              <FiCheckCircle size={16} />
              Existing Questions: <strong>{questionCount}</strong>
            </p>
          )}
        </div>

        {/* Upload Area */}
        <div
          className="
            border border-gray-300
            rounded-lg
            p-6
            text-center
            cursor-pointer
            hover:border-blue-500
            transition
            bg-gray-50
          "
          onClick={() => document.getElementById("zipInput").click()}
        >
          <input
            id="zipInput"
            type="file"
            accept=".zip"
            hidden
            onChange={(e) => handleFileChange(e.target.files[0])}
          />

          {!file ? (
            <div className="flex flex-col items-center gap-2 text-gray-600">
              <FiUploadCloud size={32} className="text-blue-500" />
              <p className="font-medium">Select ZIP file</p>
              <span className="text-xs text-gray-400">
                HTML questions archive
              </span>
            </div>
          ) : (
            <div className="flex justify-center items-center gap-2 text-green-600">
              <FiFileText size={20} />
              <span className="font-medium">{file.name}</span>
            </div>
          )}
        </div>

        {/* ERROR LIST — FIXED HEIGHT SCROLL */}
        {uploadErrors.length > 0 && (
          <div className="flex flex-col border border-red-200 rounded-lg overflow-hidden">

            <div className="bg-red-50 px-3 py-2 flex items-center gap-2 text-red-700 font-medium">
              <FiAlertCircle />
              Validation Errors
            </div>

            <div className="max-h-52 overflow-y-auto p-3 space-y-3 bg-white">
              {uploadErrors.map((qErr, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-md p-3"
                >
                  <p className="font-semibold text-sm text-red-600">
                    Question #{qErr.questionNum}
                  </p>

                  <ul className="list-disc ml-5 text-sm text-gray-700 mt-1">
                    {qErr.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className="flex justify-end gap-3 pt-3 border-t border-gray-200">
        <Button label="Cancel" variant="outline" onClick={onClose} />

        <Button
          label={loading ? "Uploading..." : "Upload"}
          variant="primary"
          onClick={handleUpload}
          disabled={!file || !batchId || loading}
        />
      </div>
    </div>
  );
};

export default HtmlZipUploadModal;