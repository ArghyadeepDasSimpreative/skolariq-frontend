import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getCodingLangugageDetails, updateCodingLanguage } from '../../../api/languages/languagesApi';
import RootLayout from '../../../components/RootLayout';
import { toast } from 'react-toastify';
import Spinner from '../../../components/Spinner';
import ErrorComponent from '../../../components/ErrorComponent';
import InputField from '../../../components/InputField';
import Button from '../../../components/Button';

export default function EditCodingLanguage() {
  const { id } = useParams();
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState(null);

  const [formData, setFormData] = useState({
    language_id: id,
    language: "",
    template: "",
    language_code: ""
  });

  const fetchLangugaeDetails = async () => {
    try {
      setPageLoading(true);
      const { data } = await getCodingLangugageDetails(id);
      console.log("response dtaa is", data);

      setLanguage(data);
      setFormData({
        language_id: data.id || id,
        language: data.language || "",
        template: data.template || "",
        language_code: data.language_code || ""
      });

      console.log({
        language_id: data.id,
        language: data.language
      });
    } catch (err) {
      console.error(err);
      setError("Failed to fetch language details");
      toast.error("Failed to fetch language details");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchLangugaeDetails();
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    try {
      setPageLoading(true);
      const payload = {
        language_id: id,
        ...formData
      };

      const response = await updateCodingLanguage(payload);

      console.log("Update response:", response);

      toast.success("Language updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update language");
    } finally {
      setPageLoading(false);
    }
  };

  return (
    <RootLayout title="Edit Coding Languages Template">
      {pageLoading && <Spinner />}
      {error && <ErrorComponent message={error} />}

      {language && !pageLoading && !error && (
        <div className="flex flex-col gap-4 w-[600px]">
          <InputField
            label="Language Name"
            value={formData.language}
            onChange={(e) => handleChange("language", e.target.value)}
          />

          <InputField
            label="Language Code (to be used internally)"
            value={formData.language_code}
            onChange={(e) => handleChange("language_code", e.target.value)}
          />

          <div className="flex flex-col">
            <label className="text-sm font-semibold mb-1">Template</label>
            <textarea
              rows={8}
              value={formData.template}
              onChange={(e) => handleChange("template", e.target.value)}
              className="border rounded-md p-2 text-sm mb-4"
            />
          </div>

          <Button
            onClick={handleUpdate}
            label="Update Language"
            className="w-[200px]"
          />
        </div>
      )}
    </RootLayout>
  );
}
