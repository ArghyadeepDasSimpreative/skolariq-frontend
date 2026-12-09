import { useState } from "react";
import RootLayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import InputField from "../../../components/InputField";
import { createCodingLanguage } from "../../../api/languages/languagesApi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function CreateCodingLanguagePage() {
  const [createLoading, setCreateLoading] = useState(false);
  const [error, setError] = useState("");
  const [codingLanguage, setCodingLanguage] = useState({
    language: "",
    template: "",
    language_code: "",
  });

  const navigate = useNavigate();

  async function createCodingLanguageWithAPI() {
    try {
      setCreateLoading(true);
      setError("");

      const { language, template, language_code } = codingLanguage;

      if (!language || !template || !language_code) {
        setError("All fields are required.");
        return;
      }

      const payload = {
        language,
        template,
        language_code,
      };

      const response = await createCodingLanguage(payload);

      if (response.success) {
        toast.success("Coding language created successfully!");
        navigate("/admin/languages");
      } else {
        throw new Error(response.message || "Failed to create language");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error: " + err.message);
    } finally {
      setCreateLoading(false);
    }
  }

  return (
    <RootLayout title="Create Coding Languages Templates">
      <div className="w-full max-w-2xl mt-4 space-y-4 p-4 bg-white rounded shadow">
        <InputField
          label="Language Name"
          placeholder="e.g. Python, JavaScript, C++"
          value={codingLanguage.language}
          onChange={(e) =>
            setCodingLanguage({ ...codingLanguage, language: e.target.value })
          }
        />

        <InputField
          label="Language Code"
          placeholder="e.g. python, js, cpp (used internally)"
          value={codingLanguage.language_code}
          onChange={(e) =>
            setCodingLanguage({
              ...codingLanguage,
              language_code: e.target.value,
            })
          }
        />

        <InputField
          label="Template"
          isTextarea
          placeholder="Write the default template code here..."
          value={codingLanguage.template}
          onChange={(e) =>
            setCodingLanguage({ ...codingLanguage, template: e.target.value })
          }
        />

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <Button
          label="Create Language"
          onClick={createCodingLanguageWithAPI}
          isLoading={createLoading}
        />
      </div>
    </RootLayout>
  );
}
