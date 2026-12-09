import React, { useRef, useState } from 'react';
import { toast } from 'react-toastify';

const BulkUploadModal = ({ isOpen, onClose, onFileUpload, type = "student" }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);

  const allowedTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && allowedTypes.includes(file.type)) {
      setSelectedFile(file);
      setError('');
    } else {
      setSelectedFile(null);
      setError('Only .xlsx, .doc, and .docx files are allowed.');
    }
    setUploadResult(null);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a valid file before submitting.');
      return;
    }
    setUploading(true);
    setError('');
    setUploadResult(null);
    try {
      const result = await onFileUpload(selectedFile);
      // console.log("upload result is ", result)
      setUploading(false);
      setUploadResult(result);
    } catch (err) {
      setUploading(false);
      toast.error(err?.message || 'An unexpected error occurred.');
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setUploadResult(null);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  const getTitle = () => {
    if (type === "student") return "Student Bulk Upload";
    if (type === "teacher") return "Teacher Bulk Upload";
    if (type === "question") return "Question Bulk Upload";
    return "Institute Bulk Upload";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-5 relative border border-gray-300">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-semibold text-gray-900 tracking-wide">
            {getTitle()}
          </h2>
          <button
            onClick={handleClose}
            className="text-base font-semibold bg-red-600 text-white px-3 py-1.5 rounded-lg transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400"
            aria-label="Close Modal"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col items-center mb-4">
          <button
            onClick={handleButtonClick}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 font-medium transition"
            disabled={uploading}
          >
            Choose File
          </button>
          <input
            type="file"
            ref={fileInputRef}
            accept=".xlsx,.doc,.docx"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          {selectedFile && !uploading && (
            <div className="mt-2 text-green-800 font-medium text-sm">
              <span role="img" aria-label="selected">📄</span> {selectedFile.name}
            </div>
          )}

          {error && (
            <div className="mt-2 text-red-600 font-semibold text-xs text-center">
              {error}
            </div>
          )}
        </div>

        <div className="mt-3 flex justify-center gap-4">
          <button
            onClick={handleClose}
            disabled={uploading}
            className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium bg-gray-50 hover:bg-gray-100 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={uploading || !selectedFile}
            className={`px-5 py-2 text-white rounded-lg transition font-semibold shadow ${
              uploading || !selectedFile
                ? 'bg-green-300 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>

        {uploadResult && (
          <div
            className={`mt-6 rounded-lg border px-5 py-4 ${
              uploadResult.success
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-red-500 bg-red-50'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-lg mb-1 text-gray-900">
                  {uploadResult.success ? 'Upload Summary' : 'Upload Failed'}
                </h3>
                <p className="text-sm text-gray-700">
                  {uploadResult.message ||
                    (uploadResult.success
                      ? 'Your file was processed successfully.'
                      : 'There were issues while processing your file.')}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                  uploadResult.success
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {uploadResult.success ? 'Success' : 'Error'}
              </span>
            </div>

            <div className="mt-4 space-y-3 max-h-[30vh] overflow-y-auto pr-1">
              {uploadResult.addedStudents && uploadResult.addedStudents.length > 0 && (
                <div className="border border-emerald-200 bg-white/70 rounded-md px-3 py-2">
                  <p className="font-medium text-xs text-emerald-800 mb-1">
                    New students added ({uploadResult.addedStudents.length})
                  </p>
                  <ul className="list-disc ml-5 text-xs text-emerald-900 space-y-0.5">
                    {uploadResult.addedStudents.map((email, idx) => (
                      <li key={idx}>{email}</li>
                    ))}
                  </ul>
                </div>
              )}

              {uploadResult.updatedStudents && uploadResult.updatedStudents.length > 0 && (
                <div className="border border-sky-200 bg-white/70 rounded-md px-3 py-2">
                  <p className="font-medium text-xs text-sky-800 mb-1">
                    Students updated with new institute ({uploadResult.updatedStudents.length})
                  </p>
                  <ul className="list-disc ml-5 text-xs text-sky-900 space-y-0.5">
                    {uploadResult.updatedStudents.map((u, idx) => (
                      <li key={idx}>
                        {typeof u === 'string' ? u : u.email}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {uploadResult.duplicateEmails && uploadResult.duplicateEmails.length > 0 && (
                <div className="border border-amber-200 bg-white/70 rounded-md px-3 py-2">
                  <p className="font-medium text-xs text-amber-800 mb-1">
                    Duplicate emails (not added) ({uploadResult.duplicateEmails.length})
                  </p>
                  <ul className="list-disc ml-5 text-xs text-amber-900 space-y-0.5">
                    {uploadResult.duplicateEmails.map((item, idx) => {
                      const email =
                        typeof item === 'string'
                          ? item
                          : item?.email || JSON.stringify(item);
                      return <li key={idx}>{email}</li>;
                    })}
                  </ul>
                </div>
              )}

              {uploadResult.missingFields && uploadResult.missingFields.length > 0 && (
                <div className="border border-red-200 bg-white/70 rounded-md px-3 py-2">
                  <p className="font-medium text-xs text-red-800 mb-1">
                    Rows with missing/invalid data ({uploadResult.missingFields.length})
                  </p>
                  <ul className="list-disc ml-5 text-xs text-red-900 space-y-0.5">
                    {uploadResult.missingFields.map((item, idx) => (
                      <li key={idx}>
                        {item.row
                          ? `Row ${item.row}${item.reason ? ` – ${item.reason}` : ''}`
                          : typeof item === 'string'
                          ? item
                          : JSON.stringify(item)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!uploadResult.success &&
                !uploadResult.addedStudents?.length &&
                !uploadResult.updatedStudents?.length &&
                !uploadResult.duplicateEmails?.length &&
                !uploadResult.missingFields?.length && (
                  <p className="text-xs text-red-700">
                    No records were processed. Please verify the template and try again.
                  </p>
                )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-gray-800 text-white text-sm font-semibold rounded-md hover:bg-gray-900 transition focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkUploadModal;
