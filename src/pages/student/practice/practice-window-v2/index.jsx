import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BsPlay } from "react-icons/bs";
import { ImSpinner2 } from "react-icons/im";
import { toast } from "react-toastify";

import CodeEditor from "../../../../components/CodeEditor";
import PracticeQuestionDetails from "./PracticeQuestionDetails";
import OutputTerminal from "./OutputTerminal";
import Spinner from "../../../../components/Spinner";
import { submitCodingPracticeSession } from "../../../../api/practice/practiceApi";
import { getCodingQuestionDetails } from "../../../../api/question/questionApi";

const PracticeWindowV2 = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [questionDetails, setQuestionDetails] = useState(null);
  const [codingText, setCodingText] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [outputText, setOutputText] = useState("");
  const [outputLoading, setOutputLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [runLoading, setRunLoading] = useState(false);
  const [runAllLoading, setRunAllLoading] = useState(false);

  const fetchQuestion = async () => {
    try {
      setLoading(true);
      const res = await getCodingQuestionDetails(id);
      const data = res.data;

      const testCases = [];
      for (let i = 1; i <= 10; i++) {
        const testCase = data[`test_case${i}`];
        if (testCase) {
          try {
            const parsed = JSON.parse(testCase);
            if (parsed.input && parsed.expected_output) {
              testCases.push({
                input: parsed.input,
                output: parsed.expected_output,
              });
            }
          } catch { }
        }
      }

      const tagsArray = data.language
        ? data.language.toLowerCase().split(",").map((l) => l.trim())
        : [];

      let parsedTemplates = [];
      try {
        parsedTemplates = JSON.parse(data.code_template);
      } catch {
        parsedTemplates = [];
      }

      const templatesMap = {};
      parsedTemplates.forEach((t) => {
        templatesMap[t.language.toLowerCase()] = t.template;
      });

      setQuestionDetails({
        name: data.question,
        details: data.description,
        difficulty: data.difficulty,
        inputType: data.inputType,
        tags: tagsArray,
        testCases: testCases.map((tc) => ({
          input: tc.input,
          expected_output: tc.output,
        })),
        templates: templatesMap,
        code_template: data.code_template,
      });

      const firstLang = tagsArray[0]?.toLowerCase() || "";
      setSelectedLanguage(firstLang);
      setCodingText(templatesMap[firstLang] || "");
    } catch (err) {
      toast.error("Failed to load question details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchQuestion();
  }, [id]);

  const convertToNewlineSeparated = (input) => {
    try {
      if (Array.isArray(input)) return input.map(String).join("\n");
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) return parsed.map(String).join("\n");
    } catch { }
    return String(input)
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .join("\n");
  };

  const handleRunCode = async () => {
    try {
      setRunLoading(true);
      setOutputLoading(true);
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;
      const payload = {
        user_id: student_id,
        language: selectedLanguage,
        sourceCode: codingText,
        type: "input",
        input: convertToNewlineSeparated(customInput),
      };
      if (!codingText) {
        toast.error("Please add some code to test the output.")
        return;
      }
      const response = await submitCodingPracticeSession(payload);
      if (response.success) setOutputText(response.data || "No output");
      else throw new Error(response.message);
    } catch (err) {
      toast.error("Error executing code: " + err.message);
      setOutputText(err.message || "Code execution error.");
    } finally {
      setRunLoading(false);
      setOutputLoading(false);
    }
  };

  const handleRunAllTestCases = async () => {
    try {
      setRunAllLoading(true);
      setOutputLoading(true);
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;
      if (!codingText) {
        toast.error("Please add some code to run the test cases.")
        return;
      }
      const payload = {
        user_id: student_id,
        language: selectedLanguage,
        sourceCode: codingText,
        type: "testcases",
        testCases: questionDetails.testCases,
      };
      const response = await submitCodingPracticeSession(payload);
      if (response.success) {
        const formattedOutput = Array.isArray(response.data)
          ? response.data
            .map((res, i) => {
              const tc = questionDetails.testCases[i];
              return `Test Case ${i + 1}:\nInput:\n${tc.input}\nExpected:\n${tc.expected_output
                }\nOutput:\n${res.actualOutput || "No output"}\nResult: ${res.passed ? "✅ Passed" : "❌ Failed"
                }`;
            })
            .join("\n-------------------\n")
          : "No test case output received.";
        setOutputText(formattedOutput);
      } else throw new Error("Failed to run all test cases");
    } catch (err) {
      toast.error("Error running test cases: " + err.message);
      setOutputText("Test case execution error.");
    } finally {
      setRunAllLoading(false);
      setOutputLoading(false);
    }
  };

  if (loading || !questionDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050816]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050816] text-gray-100 flex">
      <div className="flex flex-col md:flex-row w-full max-w-7xl mx-auto py-4 px-2 md:px-4 gap-3 md:gap-4">
        {/* Left: md ~ 2/10, full width on mobile */}
        <div className="w-full md:w-[20%] flex">
          <PracticeQuestionDetails questionDetails={questionDetails} />
        </div>

        {/* Middle: md ~ 6/10 */}
        <div className="w-full md:w-[55%] flex flex-col bg-black/60 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gradient-to-r from-slate-900 to-black">
            <div className="text-xs uppercase tracking-widest text-gray-400">
              Editor
            </div>
            <div className="text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
              Practice Mode
            </div>
          </div>
          <div className="flex-1 min-h-[50vh] md:min-h-0">
            <CodeEditor
              value={codingText}
              onChange={({ answer, language }) => {
                setCodingText(answer);
                setSelectedLanguage(language);
              }}
              selectedLanguages={questionDetails.tags}
              activeLanguage={selectedLanguage}
              languageTemplates={questionDetails.code_template}
              height="100%"
            />
          </div>
        </div>

        {/* Right: md ~ 2/10 */}
        <div className="w-full md:w-[25%] flex flex-col gap-3 md:gap-4">
          {/* Controls + custom input */}
          <div className="bg-black/60 border border-gray-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs uppercase tracking-widest text-gray-400">
                Controls
              </span>
              <span className="text-[10px] text-gray-500">
                {selectedLanguage || "select language"}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${selectedLanguage
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "bg-emerald-900/40 text-emerald-700 cursor-not-allowed"
                  }`}
                onClick={handleRunCode}
                disabled={!selectedLanguage || runLoading}
              >
                {runLoading ? (
                  <ImSpinner2 className="animate-spin text-sm" />
                ) : (
                  <BsPlay className="text-sm" />
                )}
                <span>Run</span>
              </button>
              <button
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${selectedLanguage
                    ? "bg-slate-700 hover:bg-slate-600 text-white"
                    : "bg-slate-800/60 text-slate-500 cursor-not-allowed"
                  }`}
                onClick={handleRunAllTestCases}
                disabled={!selectedLanguage || runAllLoading}
              >
                {runAllLoading ? (
                  <ImSpinner2 className="animate-spin text-sm" />
                ) : (
                  <BsPlay className="text-sm" />
                )}
                <span>Run Tests</span>
              </button>
            </div>

            <div className="mt-4">
              <p className="text-xs text-gray-400 mb-1">
                Custom Input{" "}
                <span className="text-[10px] text-gray-500">
                  (stdin, one per line)
                </span>
              </p>
              <textarea
                placeholder={
                  questionDetails.inputType?.toLowerCase() === "integer[]"
                    ? "e.g. 2 3"
                    : "Enter input here"
                }
                rows={5}
                className="w-full px-3 py-2 rounded-md bg-[#0b1020] border border-gray-700 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/70 focus:border-emerald-500/70 transition-all"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
            </div>
          </div>

          {/* Output */}
          <div className="flex-1 min-h-[220px]">
            <OutputTerminal output={outputText} loading={outputLoading} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeWindowV2;
