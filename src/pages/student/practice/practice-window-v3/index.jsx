// import { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import { BsPlay } from "react-icons/bs";
// import { ImSpinner2 } from "react-icons/im";
// import { toast } from "react-toastify";

// import CodeEditor from "../../../../components/CodeEditor";
// import PracticeQuestionDetails from "./PracticeQuestionDetails";
// import OutputTerminal from "./OutputTerminal";
// import Spinner from "../../../../components/Spinner";
// import { submitCodingPracticeSession } from "../../../../api/practice/practiceApi";
// import { getCodingQuestionDetails } from "../../../../api/question/questionApi";

// const PracticeWindowV3 = () => {
//   const { id } = useParams();
//   const [loading, setLoading] = useState(true);
//   const [questionDetails, setQuestionDetails] = useState(null);
//   const [codingText, setCodingText] = useState("");
//   const [customInput, setCustomInput] = useState("");
//   const [outputText, setOutputText] = useState("");
//   const [outputError, setOutputError] = useState(false);
//   const [outputLoading, setOutputLoading] = useState(false);
//   const [selectedLanguage, setSelectedLanguage] = useState("");
//   const [runLoading, setRunLoading] = useState(false);
//   const [runAllLoading, setRunAllLoading] = useState(false);

//   const fetchQuestion = async () => {
//     try {
//       setLoading(true);
//       const res = await getCodingQuestionDetails(id);
//       const data = res.data;

//       const testCases = [];
//       for (let i = 1; i <= 10; i++) {
//         const testCase = data[`test_case${i}`];
//         if (testCase) {
//           try {
//             const parsed = JSON.parse(testCase);
//             if (parsed.input && parsed.expected_output) {
//               testCases.push({ input: parsed.input, output: parsed.expected_output });
//             }
//           } catch { }
//         }
//       }

//       const tagsArray = data.language
//         ? data.language.toLowerCase().split(",").map((l) => l.trim())
//         : [];

//       let parsedTemplates = [];
//       try {
//         parsedTemplates = JSON.parse(data.code_template);
//       } catch {
//         parsedTemplates = [];
//       }

//       const templatesMap = {};
//       parsedTemplates.forEach((t) => {
//         templatesMap[t.language.toLowerCase()] = t.template;
//       });

//       setQuestionDetails({
//         name: data.question,
//         details: data.description,
//         difficulty: data.difficulty,
//         inputType: data.inputType,
//         tags: tagsArray,
//         testCases: testCases.map((tc) => ({
//           input: tc.input,
//           expected_output: tc.output,
//         })),
//         templates: templatesMap,
//         code_template: data.code_template,
//       });

//       const firstLang = tagsArray[0]?.toLowerCase() || "";
//       setSelectedLanguage(firstLang);
//       setCodingText(templatesMap[firstLang] || "");
//     } catch (err) {
//       toast.error("Failed to load question details");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (id) fetchQuestion();
//   }, [id]);

//   const handleRunCode = async () => {
//     if (!codingText) {
//       toast.error("Please add some code to test the output.");
//       return;
//     }
//     try {
//       setRunLoading(true);
//       setOutputLoading(true);
//       setOutputError(false);
//       const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;

//       const payload = {
//         user_id: student_id,
//         language: selectedLanguage,
//         sourceCode: codingText,
//         type: "self-test",
//         singleTestCase: {
//           input: customInput,
//           expected_output: "",
//         },
//       };

//       const response = await submitCodingPracticeSession(payload);

//       if (response.success) {
//         const result = response.data;
//         // If the runner returned an error field, treat it as an error
//         if (result?.error) {
//           setOutputError(true);
//           setOutputText(result.error);
//         } else {
//           setOutputError(false);
//           setOutputText(result?.actualOutput ?? result?.compiled_output ?? "No output");
//         }
//       } else {
//         throw new Error(response.message);
//       }
//     } catch (err) {
//       toast.error("Error executing code: " + err.message);
//       setOutputError(true);
//       setOutputText(err.message || "Code execution error.");
//     } finally {
//       setRunLoading(false);
//       setOutputLoading(false);
//     }
//   };

//   const handleRunAllTestCases = async () => {
//     if (!codingText) {
//       toast.error("Please add some code to run the test cases.");
//       return;
//     }
//     try {
//       setRunAllLoading(true);
//       setOutputLoading(true);
//       setOutputError(false);
//       const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;

//       const payload = {
//         user_id: student_id,
//         language: selectedLanguage,
//         sourceCode: codingText,
//         type: "testcases",
//         testCases: questionDetails.testCases,
//       };

//       const response = await submitCodingPracticeSession(payload);
//       if (response.success) {
//         const formattedOutput = Array.isArray(response.data)
//           ? response.data
//               .map((res, i) => {
//                 const tc = questionDetails.testCases[i];
//                 return (
//                   `Test Case ${i + 1}:\n` +
//                   `Input:\n${tc.input}\n` +
//                   `Expected:\n${tc.expected_output}\n` +
//                   `Output:\n${res.actualOutput || "No output"}\n` +
//                   `Result: ${res.passed ? "✅ Passed" : "❌ Failed"}`
//                 );
//               })
//               .join("\n-------------------\n")
//           : "No test case output received.";
//         setOutputText(formattedOutput);
//       } else {
//         throw new Error("Failed to run all test cases");
//       }
//     } catch (err) {
//       toast.error("Error running test cases: " + err.message);
//       setOutputError(true);
//       setOutputText("Test case execution error.");
//     } finally {
//       setRunAllLoading(false);
//       setOutputLoading(false);
//     }
//   };

//   if (loading || !questionDetails) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-[#050816]">
//         <Spinner />
//       </div>
//     );
//   }

//   return (
//     <div className="h-screen w-full bg-[#050816] text-gray-100 flex overflow-hidden">
//       <div className="flex flex-col md:flex-row w-full max-w-7xl mx-auto py-4 px-2 md:px-4 gap-3 md:gap-4 min-h-0">

//         {/* Left column — problem details */}
//         <div className="w-full md:w-[20%] min-h-0 flex flex-col">
//           <PracticeQuestionDetails questionDetails={questionDetails} />
//         </div>

//         {/* Middle column — code editor */}
//         <div className="w-full md:w-[55%] min-h-0 flex flex-col bg-black/60 border border-gray-800 rounded-xl overflow-hidden">
//           <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gradient-to-r from-slate-900 to-black flex-shrink-0">
//             <div className="text-xs uppercase tracking-widest text-gray-400">Editor</div>
//             <div className="text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
//               Practice Mode
//             </div>
//           </div>
//           <div className="flex-1 min-h-0">
//             <CodeEditor
//               value={codingText}
//               onChange={({ answer, language }) => {
//                 setCodingText(answer);
//                 setSelectedLanguage(language);
//               }}
//               selectedLanguages={questionDetails.tags}
//               activeLanguage={selectedLanguage}
//               languageTemplates={questionDetails.code_template}
//               height="100%"
//             />
//           </div>
//         </div>

//         {/* Right column — controls + output */}
//         <div className="w-full md:w-[25%] min-h-0 flex flex-col gap-3 md:gap-4">

//           {/* Controls card */}
//           <div className="flex-shrink-0 bg-black/60 border border-gray-800 rounded-xl p-4 flex flex-col gap-3">
//             <div className="flex items-center justify-between mb-1">
//               <span className="text-xs uppercase tracking-widest text-gray-400">Controls</span>
//               <span className="text-[10px] text-gray-500">
//                 {selectedLanguage || "select language"}
//               </span>
//             </div>

//             <div className="flex flex-col sm:flex-row gap-2">
//               <button
//                 className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
//                   selectedLanguage
//                     ? "bg-emerald-600 hover:bg-emerald-500 text-white"
//                     : "bg-emerald-900/40 text-emerald-700 cursor-not-allowed"
//                 }`}
//                 onClick={handleRunCode}
//                 disabled={!selectedLanguage || runLoading}
//               >
//                 {runLoading ? (
//                   <ImSpinner2 className="animate-spin text-sm" />
//                 ) : (
//                   <BsPlay className="text-sm" />
//                 )}
//                 <span>Run</span>
//               </button>

//               <button
//                 className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
//                   selectedLanguage
//                     ? "bg-slate-700 hover:bg-slate-600 text-white"
//                     : "bg-slate-800/60 text-slate-500 cursor-not-allowed"
//                 }`}
//                 onClick={handleRunAllTestCases}
//                 disabled={!selectedLanguage || runAllLoading}
//               >
//                 {runAllLoading ? (
//                   <ImSpinner2 className="animate-spin text-sm" />
//                 ) : (
//                   <BsPlay className="text-sm" />
//                 )}
//                 <span>Run Tests</span>
//               </button>
//             </div>

//             <div className="mt-1">
//               <p className="text-xs text-gray-400 mb-1">
//                 Custom Input{" "}
//                 <span className="text-[10px] text-gray-500">(stdin, one per line)</span>
//               </p>
//               <textarea
//                 placeholder={
//                   questionDetails.inputType?.toLowerCase() === "integer[]"
//                     ? "e.g. 2 3"
//                     : "Enter input here"
//                 }
//                 rows={5}
//                 className="w-full px-3 py-2 rounded-md bg-[#0b1020] border border-gray-700 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/70 focus:border-emerald-500/70 transition-all resize-none"
//                 value={customInput}
//                 onChange={(e) => setCustomInput(e.target.value)}
//               />
//             </div>
//           </div>

//           {/* Output terminal */}
//           <div className="flex-1 min-h-0">
//             <OutputTerminal output={outputText} loading={outputLoading} isError={outputError} />
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default PracticeWindowV3;

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BsPlay } from "react-icons/bs";
import { ImSpinner2 } from "react-icons/im";

import CodeEditor from "../../../../components/CodeEditor";
import PracticeQuestionDetails from "./PracticeQuestionDetails";
import OutputTerminal from "./OutputTerminal";
import Spinner from "../../../../components/Spinner";
import { submitCodingPracticeSession } from "../../../../api/practice/practiceApi";
import { getCodingQuestionDetails } from "../../../../api/question/questionApi";

const PracticeWindowV3 = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [questionDetails, setQuestionDetails] = useState(null);
  const [codingText, setCodingText] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [outputText, setOutputText] = useState("");
  const [outputError, setOutputError] = useState(false);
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
              testCases.push({ input: parsed.input, output: parsed.expected_output });
            }
          } catch {}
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
      // keep a generic error in terminal instead of toast
      setOutputError(true);
      setOutputText("Failed to load question details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchQuestion();
  }, [id]);

  const getLoggedInUserId = () => {
    try {
      const raw = localStorage.getItem("userData");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.user_id || null;
    } catch {
      return null;
    }
  };

  const validateCommonFields = ({ student_id, language, sourceCode, type }) => {
    const errors = [];

    if (!student_id) {
      errors.push(
        "Looks like your data stored in the browser is tampered or missing. Please login again and continue."
      );
    }

    if (!language) {
      errors.push("No coding language is selected. Please select a language.");
    }

    if (!sourceCode || sourceCode.trim().length === 0) {
      errors.push("Source code is empty. Please write some code before running.");
    }

    if (!type) {
      errors.push("Invalid request type for code execution.");
    }

    if (errors.length > 0) {
      setOutputError(true);
      setOutputLoading(false);
      setOutputText(errors.join("\n"));
      return false;
    }

    return true;
  };

  const handleRunCode = async () => {
    const student_id = getLoggedInUserId();
    const language = selectedLanguage;
    const sourceCode = codingText;
    const type = "self-test";

    // validate and show all errors in terminal
    const isValid = validateCommonFields({
      student_id,
      language,
      sourceCode,
      type,
    });
    if (!isValid) return;

    try {
      setRunLoading(true);
      setOutputLoading(true);
      setOutputError(false);

      const payload = {
        user_id: student_id,
        language,
        sourceCode,
        type,
        singleTestCase: {
          input: customInput,
          expected_output: "",
        },
      };

      const response = await submitCodingPracticeSession(payload);

      if (response.success) {
        const result = response.data;
        if (result?.error) {
          setOutputError(true);
          setOutputText(result.error);
        } else {
          setOutputError(false);
          setOutputText(
            result?.actualOutput ?? result?.compiled_output ?? "No output"
          );
        }
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setOutputError(true);
      setOutputText(
        err?.message ? `Error executing code: ${err.message}` : "Code execution error."
      );
    } finally {
      setRunLoading(false);
      setOutputLoading(false);
    }
  };

  const handleRunAllTestCases = async () => {
    const student_id = getLoggedInUserId();
    const language = selectedLanguage;
    const sourceCode = codingText;
    const type = "testcases";

    const isValid = validateCommonFields({
      student_id,
      language,
      sourceCode,
      type,
    });
    if (!isValid) return;

    if (!questionDetails?.testCases || questionDetails.testCases.length === 0) {
      setOutputError(true);
      setOutputText("No test cases are configured for this question.");
      return;
    }

    try {
      setRunAllLoading(true);
      setOutputLoading(true);
      setOutputError(false);

      const payload = {
        user_id: student_id,
        language,
        sourceCode,
        type,
        testCases: questionDetails.testCases,
      };

      const response = await submitCodingPracticeSession(payload);
      if (response.success) {
        const formattedOutput = Array.isArray(response.data)
          ? response.data
              .map((res, i) => {
                const tc = questionDetails.testCases[i];
                return (
                  `Test Case ${i + 1}:\n` +
                  `Input:\n${tc.input}\n` +
                  `Expected:\n${tc.expected_output}\n` +
                  `Output:\n${res.actualOutput || "No output"}\n` +
                  `Result: ${res.passed ? "✅ Passed" : "❌ Failed"}`
                );
              })
              .join("\n-------------------\n")
          : "No test case output received.";
        setOutputText(formattedOutput);
      } else {
        throw new Error("Failed to run all test cases");
      }
    } catch (err) {
      setOutputError(true);
      setOutputText(
        err?.message
          ? `Error running test cases: ${err.message}`
          : "Test case execution error."
      );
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
    <div className="h-screen w-full bg-[#050816] text-gray-100 flex overflow-hidden">
      <div className="flex flex-col md:flex-row w-full max-w-7xl mx-auto py-4 px-2 md:px-4 gap-3 md:gap-4 min-h-0">
        {/* Left column — problem details */}
        <div className="w-full md:w-[20%] min-h-0 flex flex-col">
          <PracticeQuestionDetails questionDetails={questionDetails} />
        </div>

        {/* Middle column — code editor */}
        <div className="w-full md:w-[55%] min-h-0 flex flex-col bg-black/60 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gradient-to-r from-slate-900 to-black flex-shrink-0">
            <div className="text-xs uppercase tracking-widest text-gray-400">
              Editor
            </div>
            <div className="text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/40">
              Practice Mode
            </div>
          </div>
          <div className="flex-1 min-h-0">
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

        {/* Right column — controls + output */}
        <div className="w-full md:w-[25%] min-h-0 flex flex-col gap-3 md:gap-4">
          {/* Controls card */}
          <div className="flex-shrink-0 bg-black/60 border border-gray-800 rounded-xl p-4 flex flex-col gap-3">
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
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  selectedLanguage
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
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  selectedLanguage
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

            <div className="mt-1">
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
                className="w-full px-3 py-2 rounded-md bg-[#0b1020] border border-gray-700 text-xs text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/70 focus:border-emerald-500/70 transition-all resize-none"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
            </div>
          </div>

          {/* Output terminal */}
          <div className="flex-1 min-h-0">
            <OutputTerminal
              output={outputText}
              loading={outputLoading}
              isError={outputError}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeWindowV3;