import { useEffect, useId, useState } from "react";
import { toast } from "react-toastify";
import {
    FiAlertCircle,
    FiCheckCircle,
    FiFileText,
    FiRefreshCw,
    FiUploadCloud,
} from "react-icons/fi";

import Button from "../../../components/Button";
import { editQuestionByUpload } from "../../../api/question/questionApi";

const EditQuestionUploadModal = ({ question, onClose, onSuccess }) => {
    const inputId = useId();

    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploadErrors, setUploadErrors] = useState([]);
    const [batchId, setBatchId] = useState("");

    const questionId = Number(question?.question_id);

    useEffect(() => {
        setFile(null);
        setLoading(false);
        setUploadErrors([]);
        setBatchId("");
    }, [question]);

    const handleFileChange = (selectedFile) => {
        if (!selectedFile) return;

        if (!selectedFile.name.toLowerCase().endsWith(".zip")) {
            toast.error("Only ZIP files are allowed.");
            return;
        }

        setUploadErrors([]);
        setFile(selectedFile);
    };

    const handleUpload = async () => {
        if (!Number.isInteger(questionId) || questionId <= 0) {
            toast.error("Invalid question selected.");
            return;
        }

        if (!file) {
            toast.error("Please select a ZIP file.");
            return;
        }

        if (!batchId || batchId.trim() === "") {
            toast.error("Batch ID is required.");
            return;
        }

        const formData = new FormData();
        formData.append("htmlZip", file);
        formData.append("batch_id", batchId.toUpperCase()); // always uppercase

        try {
            setLoading(true);
            setUploadErrors([]);

            const response = await editQuestionByUpload(questionId, formData);

            if (response?.success === false) {
                if (Array.isArray(response.errors)) {
                    setUploadErrors(response.errors);
                }
                toast.error(response.message || "Failed to update question.");
                return;
            }

            toast.success(response?.message || "Question updated successfully.");

            if (onSuccess) {
                await onSuccess();
            }

            onClose();
        } catch (err) {
            const apiErrors = err?.errors || err?.response?.data?.errors;
            if (Array.isArray(apiErrors)) {
                setUploadErrors(apiErrors);
            }
            toast.error(
                err?.response?.data?.message || err?.message || "Question update failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col w-full max-w-xl max-h-[80vh]">

            {/* Header */}
            <div className="border-b border-gray-200 pb-3">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                    <FiRefreshCw className="text-blue-600" />
                    Replace Question Using HTML ZIP
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Existing Question ID: <span className="font-semibold">{questionId}</span>
                </p>
            </div>

            {/* Body */}
            <div className="flex flex-col gap-5 py-4 overflow-y-auto">

                {/* Batch ID Input */}
                <div className="flex flex-col gap-2">
                    <label htmlFor={`${inputId}-batch`} className="font-medium text-gray-700">
                        Batch ID
                    </label>
                    <input
                        id={`${inputId}-batch`}
                        type="text"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value.toUpperCase())} // force uppercase
                        className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Enter Batch ID"
                    />
                </div>

                {/* Warning */}
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
                    <div className="flex items-start gap-3">
                        <FiAlertCircle className="text-xl text-amber-600 mt-0.5 shrink-0" />
                        <div>
                            <p className="font-semibold text-amber-800">Important Notice</p>
                            <p className="text-sm text-amber-700 mt-1 leading-6">
                                This upload will replace the existing question and answer.
                                The previous version will be automatically archived.
                                <br /><br />
                                If this question has already been used in a test whose results have been published,
                                this updated version will NOT affect those published results.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Upload Area */}
                <div
                    className="border border-gray-300 rounded-lg bg-gray-50 p-6 text-center cursor-pointer hover:border-blue-500 transition"
                    onClick={() => document.getElementById(`${inputId}-zip`)?.click()}
                >
                    <input
                        id={`${inputId}-zip`}
                        type="file"
                        hidden
                        accept=".zip"
                        onChange={(e) => handleFileChange(e.target.files[0])}
                    />
                    {!file ? (
                        <div className="flex flex-col items-center gap-2 text-gray-600">
                            <FiUploadCloud size={34} className="text-blue-500" />
                            <p className="font-medium">Select HTML ZIP File</p>
                            <span className="text-xs text-gray-400">
                                The ZIP should contain exactly one standalone question or one grouped question.
                            </span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 text-green-600">
                            <FiCheckCircle size={30} />
                            <div className="flex items-center gap-2">
                                <FiFileText size={18} />
                                <span className="font-medium">{file.name}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Validation Errors */}
                {uploadErrors.length > 0 && (
                    <div className="border border-red-200 rounded-lg overflow-hidden">
                        <div className="bg-red-50 px-3 py-2 flex items-center gap-2 text-red-700 font-medium">
                            <FiAlertCircle />
                            Validation Errors
                        </div>
                        <div className="max-h-56 overflow-y-auto p-3 space-y-3 bg-white">
                            {uploadErrors.map((qErr, index) => (
                                <div key={index} className="border rounded-md p-3">
                                    <p className="font-semibold text-sm text-red-600">Question #{qErr.questionNum}</p>
                                    <ul className="list-disc ml-5 mt-1 text-sm text-gray-700">
                                        {qErr.errors.map((error, i) => <li key={i}>{error}</li>)}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 pt-3 flex justify-end gap-3">
                <Button
                    label="Cancel"
                    variant="outline"
                    onClick={onClose}
                    disabled={loading}
                />
                <Button
                    label={loading ? "Updating..." : "Update Question"}
                    variant="primary"
                    onClick={handleUpload}
                    disabled={!file || !batchId || loading} // ensure batch ID required
                />
            </div>
        </div>
    );
};

export default EditQuestionUploadModal;