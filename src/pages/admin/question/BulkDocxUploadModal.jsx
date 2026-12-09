import { useState } from "react";
import Button from "../../../components/Button";
import Spinner from "../../../components/Spinner";
import { toast } from "react-toastify";
import { uploadBulkQuestion } from "../../../api/question/questionApi";

const BulkDocxUploadModal = ({ onClose, onSuccess }) => {
  const [docxFile, setDocxFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!docxFile) {
      toast.error("Please select a DOCX file");
      return;
    }

    const formData = new FormData();
    formData.append("docxFile", docxFile);

    try {
      setLoading(true);
      const res = await uploadBulkQuestion(formData);
      console.log(res)
      toast.success(`Questions uploaded successfully. Uploaded count: ${res.count}`);
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">DOCX Question Bulk Upload</h2>

      <input
        type="file"
        accept=".docx"
        onChange={(e) => setDocxFile(e.target.files[0])}
        className="border rounded px-3 py-2"
      />

      <div className="flex justify-end gap-2 mt-4">
        <Button label="Cancel" variant="outline" onClick={onClose} />
        <Button
          label={loading ? <Spinner size="sm" /> : "Upload"}
          variant="primary"
          onClick={handleUpload}
          disabled={loading}
        />
      </div>
    </div>
  );
};

export default BulkDocxUploadModal;
