// (imports remain unchanged)
import { useState } from "react";
import Button from "../../../components/Button";
import RootLayout from "../../../components/RootLayout";
import CustomSelect from "../../../components/Select";
import TextEditor from "../../../components/TextEditor";
import InputField from "../../../components/InputField";
import { createCodingQuestion } from "../../../api/question/questionApi";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";

const TeacherCreateChallenges = () => {
  const navigate = useNavigate();

  const [questionData, setQuestionData] = useState({
    questionText: "",
    difficulty: "",
    description: "",
    languages: [],
    inputType: "",
    outputType: "",
    marks: "",
    testCases: [{ input: "", expected_output: "" }],
  });

  const [submitLoading, setSubmitLoading] = useState(false);

  const difficultyLevels = [
    { label: "Easy", value: "easy" },
    { label: "Medium", value: "medium" },
    { label: "Hard", value: "hard" },
  ];

  const languageOptions = [
    { label: "C", value: "C" },
    { label: "C++", value: "C++" },
    { label: "Java", value: "Java" },
    { label: "Python", value: "Python" },
    { label: "JavaScript", value: "JavaScript" },
  ];

  const inputOutputTypes = [
    { label: "String", value: "string" },
    { label: "Integer", value: "integer" },
    { label: "Array of Strings", value: "string[]" },
    { label: "Array of Integers", value: "integer[]" },
    { label: "Boolean", value: "boolean" },
  ];

  const handleChangeTestCase = (index, field, value) => {
    const updatedTestCases = [...questionData.testCases];
    updatedTestCases[index] = {
      ...updatedTestCases[index],
      [field]: value,
    };
    setQuestionData({ ...questionData, testCases: updatedTestCases });
  };

  const handleAddTestCase = () => {
    if (questionData.testCases.length >= 10) {
      toast.warn("Maximum 10 test cases allowed");
      return;
    }
    setQuestionData({
      ...questionData,
      testCases: [...questionData.testCases, { input: "", expected_output: "" }],
    });
  };

  const validateType = (value, type) => {
    if (value === null || value.trim() === "") return false;
    try {
      const parsed = JSON.parse(value);
      switch (type) {
        case "string": return typeof parsed === "string";
        case "integer": return Number.isInteger(parsed);
        case "boolean": return typeof parsed === "boolean";
        case "string[]": return Array.isArray(parsed) && parsed.every(item => typeof item === "string");
        case "integer[]": return Array.isArray(parsed) && parsed.every(item => Number.isInteger(item));
        default: return false;
      }
    } catch {
      if (type === "string") return typeof value === "string";
      if (type === "integer") return Number.isInteger(Number(value));
      if (type === "boolean") return value === "true" || value === "false";
      if (type === "string[]" || type === "integer[]") return /^\[.*\]$/.test(value);
      return false;
    }
  };

  const handleSubmit = async () => {
    setSubmitLoading(true);

    let institute_id = JSON.parse(localStorage.getItem('userData'))?.institute_id;

    const finalPayload = {
      ...questionData,
      languages: questionData.languages.map((lang) => lang.value).join(","),
      institute_id
    };

    if (
      !finalPayload.questionText ||
      !finalPayload.difficulty ||
      !finalPayload.description ||
      !finalPayload.languages ||
      !finalPayload.inputType ||
      !finalPayload.outputType ||
      !finalPayload.marks
    ) {
      toast.error("Please fill all required fields");
      setSubmitLoading(false);
      return;
    }

    const errors = [];
    finalPayload.testCases.forEach((testCase, index) => {
      const inputValid = validateType(testCase.input, finalPayload.inputType);
      const outputValid = validateType(testCase.expected_output, finalPayload.outputType);

      if (!testCase.input || !testCase.expected_output) {
        errors.push(`Test case ${index + 1}: input or output cannot be empty`);
      } else if (!inputValid || !outputValid) {
        errors.push(
          `Test case ${index + 1}: ${!inputValid ? "Invalid input" : ""}${!inputValid && !outputValid ? ", " : ""}${!outputValid ? "Invalid output" : ""}`
        );
      }
    });

    if (errors.length > 0) {
      toast.error("Validation Failed:\n" + errors.join("\n"));
      setSubmitLoading(false);
      return;
    }

    try {
      await createCodingQuestion(finalPayload);
      toast.success("Successfully created coding question");
      navigate("/admin/challenges");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create coding question");
    } finally {
      setSubmitLoading(false);
    }
  };

  const getPlaceholder = (field) => {
    const type = field === "input" ? questionData.inputType : questionData.outputType;
    switch (type) {
      case "string": return '"example string"';
      case "integer": return '42';
      case "boolean": return 'true / false';
      case "string[]": return '["a", "b", "c"]';
      case "integer[]": return '[1, 2, 3]';
      default: return '';
    }
  };

  const deleteTestCase = (index) => {
    if(questionData.testCases.length < 2) {
      toast.error("There should be at least one test case");
      return;
    }
  const updatedTestCases = questionData.testCases.filter((_, i) => i !== index);
  setQuestionData({ ...questionData, testCases: updatedTestCases });
};


  return (
    <RootLayout title="Create Challenges">
      <div className="w-full py-6 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <div className="w-full">
            <TextEditor
              label="Question Text"
              value={questionData.questionText}
              onChange={(val) => setQuestionData({ ...questionData, questionText: val })}
            />
            <InputField
              label="Description"
              isTextarea
              value={questionData.description}
              onChange={(e) => setQuestionData({ ...questionData, description: e.target.value })}
            />
            <InputField
              label="Marks per test case"
              value={questionData.marks}
              onChange={(e) => setQuestionData({ ...questionData, marks: e.target.value })}
            />
          </div>

          <div className="w-full space-y-4">
            <CustomSelect
              label="Select Difficulty"
              data={difficultyLevels}
              config={{ key: "value", label: "label" }}
              defaultValue={difficultyLevels.find(d => d.value === questionData.difficulty)}
              onSelect={(selected) => setQuestionData({ ...questionData, difficulty: selected.value })}
            />

            <CustomSelect
              label="Select Languages"
              isMulti
              data={languageOptions}
              config={{ key: "value", label: "label" }}
              defaultValue={questionData.languages}
              onSelect={(selected) => setQuestionData({ ...questionData, languages: selected })}
            />

            <CustomSelect
              label="Input Type"
              data={inputOutputTypes.filter(item => item.value !== "boolean")}
              config={{ key: "value", label: "label" }}
              defaultValue={inputOutputTypes.find(t => t.value === questionData.inputType)}
              onSelect={(selected) => setQuestionData({ ...questionData, inputType: selected.value })}
            />

            <CustomSelect
              label="Output Type"
              data={inputOutputTypes}
              config={{ key: "value", label: "label" }}
              defaultValue={inputOutputTypes.find(t => t.value === questionData.outputType)}
              onSelect={(selected) => setQuestionData({ ...questionData, outputType: selected.value })}
            />
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-md font-semibold text-gray-800">
              Test Cases ({questionData.testCases.length}/10)
            </label>
            <button
              onClick={handleAddTestCase}
              className="flex items-center gap-2 text-md font-medium text-blue-600 border border-blue-600 px-4 py-2 rounded hover:bg-blue-600 hover:text-white transition-all duration-200 cursor-pointer"
            >
              <FiPlus className="text-lg" />
              Add Test Case
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {questionData.testCases.map((tc, index) => (
              <div key={index} className="p-3 border border-gray-400 rounded bg-slate-50 space-y-2">
                <div className="flex justify-between w-full">
                  <h4 className="text-sm font-bold text-gray-700">Test Case {index + 1}</h4>
                  <button className="bg-red-500 text-white hover:bg-red-300 hover:text-red-500 transition-all duration-300 cursor-pointer px-1 py-2 rounded-sm" onClick={()=>deleteTestCase(index)}>
                    <FaRegTrashAlt />
                  </button>
                </div>
                <InputField
                  label="Input"
                  placeholder={getPlaceholder("input")}
                  value={tc.input}
                  onChange={(e) => handleChangeTestCase(index, "input", e.target.value)}
                />
                <InputField
                  label="Expected Output"
                  placeholder={getPlaceholder("output")}
                  value={tc.expected_output}
                  onChange={(e) => handleChangeTestCase(index, "expected_output", e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Button label="Submit" onClick={handleSubmit} isLoading={submitLoading} />
        </div>
      </div>
    </RootLayout>
  );
};

export default TeacherCreateChallenges;
