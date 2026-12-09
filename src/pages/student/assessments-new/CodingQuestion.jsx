// import { useEffect, useRef, useState } from "react";
// import CodeEditor from "../../../components/CodeEditor";
// import { submitCodingPracticeSession } from "../../../api/practice/practiceApi";
// import ClipLoader from "react-spinners/ClipLoader";
// import { FiPlay, FiRefreshCw } from "react-icons/fi";
// import Swal from "sweetalert2";
// import HtmlRenderer from "../../../components/HtmlRenderer";
// import { scrollToTop } from "../../../utils/scroll";

// export default function CodingQuestion({
//   questionDetails,
//   answerState,
//   setAnswer,
//   section,
// }) {
//   const [runResponse, setRunResponse] = useState(null);
//   const [codeRunLoading, setCodeRunLoading] = useState(false);
//   const [testCaseLoading, setTestCaseLoading] = useState(false);
//   const [activeLanguage, setActiveLanguage] = useState("");
//   const [codePerLanguage, setCodePerLanguage] = useState({});
//   const [customInput, setCustomInput] = useState("");

//   const question_id = questionDetails?.id;

//   const timerRef = useRef(null);
//   const timeSpentRef = useRef(0);
//   const activeLanguageRef = useRef("");
//   const codePerLanguageRef = useRef({});

//   useEffect(() => {
//     activeLanguageRef.current = activeLanguage;
//   }, [activeLanguage]);

//   useEffect(() => {
//     codePerLanguageRef.current = codePerLanguage;
//   }, [codePerLanguage]);

//   const getExistingAnswerEntry = () => {
//     const sectionFound = answerState?.find((s) => s.section_name === section);
//     return sectionFound?.answers?.find((q) => q.question_id === question_id);
//   };

//   const getCurrentCode = () => {
//     const lang = activeLanguageRef.current || activeLanguage;

//     const existing = getExistingAnswerEntry();
//     if (
//       existing &&
//       existing.answer_given !== undefined &&
//       existing.answer_given !== null
//     ) {
//       // use whatever was stored, including ""
//       return existing.answer_given;
//     }

//     const fromLocal = codePerLanguageRef.current[lang];
//     if (fromLocal !== undefined && fromLocal !== null) {
//       return fromLocal;
//     }

//     return "";
//   };

//   // Initialize per-question: language, templates, timeSpent, initial answer
//   useEffect(() => {
//     // console.log("Initializing question:", question_id);
//     if (!questionDetails?.language || !question_id) return;

//     // Clear any previous timer for the old question
//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//       timerRef.current = null;
//     }

//     const langs = questionDetails.language
//       .split(",")
//       .map((l) => l.trim().toLowerCase());

//     const parsedTemplates = JSON.parse(questionDetails.code_template || "[]");
//     const langMap = {};
//     parsedTemplates.forEach((t) => {
//       if (t.language) {
//         langMap[t.language.toLowerCase()] = t.template;
//       }
//     });

//     // console.log("AVAILABLE LANGAGES", langs);

//     let initialLang = langs[0];
//     let initialCode = langMap[initialLang] ?? "";

//     const existing = getExistingAnswerEntry();

//     // console.log("Existing answer entry:", existing);

//     if (existing) {
//       // use stored language if present, else fallback to detected langs[0]
//       const storedLang = (existing.language || initialLang).toLowerCase();
//       initialLang = storedLang;

//       // if an answer is stored (can be ""), respect it
//       if (
//         existing.answer_given !== undefined &&
//         existing.answer_given !== null
//       ) {
//         initialCode = existing.answer_given;
//       } else {
//         // otherwise use the template for that stored language
//         initialCode = langMap[storedLang] ?? "";
//       }

//       timeSpentRef.current =
//         typeof existing.timeSpent === "number" ? existing.timeSpent : 0;
//     } else {
//       timeSpentRef.current = 0; // start from 0 for a fresh question
//     }

//     // set active language to either stored language or first language
//     setActiveLanguage(initialLang);

//     // prime codePerLanguage with templates + whatever initial code we have
//     setCodePerLanguage({
//       ...langMap,
//       [initialLang]: initialCode,
//     });

//     scrollToTop();

//     // Push initial answer so timer ticks always have a valid answer
//     setAnswer({
//       question_id,
//       question_name: questionDetails.question_text,
//       answer_given: initialCode,
//       language: initialLang,
//       timeSpent: timeSpentRef.current,
//     });

//     setRunResponse(null);
//     setCustomInput("");

//     // Start a fresh interval for THIS question only
//     timerRef.current = setInterval(() => {
//       timeSpentRef.current += 1;

//       const currentCode = getCurrentCode();

//       setAnswer({
//         question_id,
//         question_name: questionDetails.question_text,
//         answer_given: currentCode,
//         language: activeLanguageRef.current,
//         timeSpent: timeSpentRef.current,
//       });
//     }, 1000);

//     // Cleanup when this question unmounts / id changes
//     return () => {
//       if (timerRef.current) {
//         clearInterval(timerRef.current);
//         timerRef.current = null;
//       }
//     };
//     // question_id is derived from questionDetails, so key on id
//   }, [questionDetails?.id]);

//   const handleRunCode = async () => {
//     try {
//       setCodeRunLoading(true);
//       const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;
//       const payload = {
//         user_id: student_id,
//         language: activeLanguage,
//         sourceCode: getCurrentCode(),
//         type: "input",
//         input: convertToNewlineSeparated(customInput),
//       };
//       const response = await submitCodingPracticeSession(payload);
//       if (response.success) {
//         let message = Array.isArray(response.data)
//           ? response.data.join("\n")
//           : typeof response.data === "string"
//             ? response.data
//             : JSON.stringify(response.data);
//         setRunResponse({ message: message || "No output", type: "success" });
//       } else {
//         throw new Error(response.message);
//       }
//     } catch (err) {
//       setRunResponse({
//         message: `❌ Error executing code: ${err.message}`,
//         type: "error",
//       });
//     } finally {
//       setCodeRunLoading(false);
//     }
//   };

//   const handleCodeChange = ({ answer, language }) => {
//     setCodePerLanguage((prev) => ({ ...prev, [language]: answer }));
//     setActiveLanguage(language);
//     setAnswer({
//       question_id,
//       question_name: questionDetails.question_text,
//       answer_given: answer, // can be ""
//       language,
//       timeSpent: timeSpentRef.current,
//     });
//   };

//   const runInitialTestCases = async () => {
//     try {
//       setTestCaseLoading(true);
//       const payload = {
//         question_id,
//         language: activeLanguage,
//         sourceCode: getCurrentCode(),
//         type: "testcases",
//         user_id: JSON.parse(localStorage.getItem("userData")).user_id,
//       };
//       const response = await submitCodingPracticeSession(payload);
//       if (response.success) {
//         setRunResponse({ type: "testcases", result: response.data.summary });
//       } else {
//         throw new Error(response.message || "Failed to run test cases");
//       }
//     } catch (err) {
//       setRunResponse({
//         message: `❌ Test case run failed. ${err.message}`,
//         type: "error",
//       });
//     } finally {
//       setTestCaseLoading(false);
//     }
//   };

//   const handleRestoreTemplate = () => {
//     Swal.fire({
//       title: "Reset code?",
//       text: "This will reset your code to the base template for the current language.",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       cancelButtonColor: "#3085d6",
//       confirmButtonText: "Yes, reset",
//       cancelButtonText: "Cancel",
//     }).then((result) => {
//       if (result.isConfirmed) {
//         const parsedTemplates = JSON.parse(
//           questionDetails.code_template || "[]"
//         );
//         const template =
//           parsedTemplates.find(
//             (t) => t.language.toLowerCase() === activeLanguage
//           )?.template || "";
//         setCodePerLanguage((prev) => ({
//           ...prev,
//           [activeLanguage]: template,
//         }));
//         setAnswer({
//           question_id,
//           question_name: questionDetails.question_text,
//           answer_given: template,
//           language: activeLanguage,
//           timeSpent: timeSpentRef.current,
//         });
//         setRunResponse(null);
//         setCustomInput("");
//         Swal.fire({
//           title: "Template Reset!",
//           text: "Your code has been restored.",
//           icon: "success",
//           timer: 1200,
//           showConfirmButton: false,
//         });
//       }
//     });
//   };

//   const convertToNewlineSeparated = (input) => {
//     try {
//       if (Array.isArray(input)) return input.map(String).join("\n");
//       const parsed = JSON.parse(input);
//       if (Array.isArray(parsed)) return parsed.map(String).join("\n");
//     } catch { }
//     return String(input)
//       .split(/[\s,]+/)
//       .map((s) => s.trim())
//       .filter((s) => s.length > 0)
//       .join("\n");
//   };

//   const isRunDisabled = customInput.trim().length === 0 || codeRunLoading;

//   useEffect(() => {
//     console.log("ACTIVE LANGUAGE MOVEDDDDDDDDDDDDDDDDDD:", activeLanguage);
//   }, [activeLanguage]);

//   return (
//     <div className="w-full h-full flex gap-4 overflow-hidden">
//       {/* Left: Question Panel */}
//       <div className="w-1/4 min-w-0 bg-gray-800 border border-gray-700 rounded-xl flex flex-col overflow-hidden">
//         <div className="px-4 py-3 border-b border-gray-700 shrink-0">
//           <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
//             Question
//           </h2>
//         </div>
//         <div className="flex-1 overflow-y-auto px-4 py-3 text-gray-300 text-sm leading-relaxed">
//           <HtmlRenderer html={questionDetails?.question_text} />
//         </div>
//       </div>

//       {/* Right: Scrollable panel */}
//       <div className="w-3/4 min-w-0 overflow-y-auto">
//         <div className="flex flex-col gap-4 pb-4">
//           {/* Editor Card */}
//           <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
//             <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-700 bg-gray-800">
//               <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
//                 Code Editor
//               </span>
//               <div className="relative group">
//                 <button
//                   onClick={handleRestoreTemplate}
//                   className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
//                 >
//                   <FiRefreshCw size={12} />
//                   Reset
//                 </button>
//                 <div className="absolute top-full right-0 mt-2 z-20 hidden group-hover:block bg-gray-950 border border-gray-700 text-gray-300 text-xs px-3 py-2 rounded-lg w-56 shadow-2xl pointer-events-none">
//                   Resets code to the base template.{" "}
//                   <span className="text-red-400 font-semibold">
//                     All changes will be lost.
//                   </span>
//                 </div>
//               </div>
//             </div>
//             <CodeEditor
//               value={getCurrentCode()}
//               onChange={handleCodeChange}
//               selectedLanguages={questionDetails.language
//                 .split(",")
//                 .map((l) => l.trim().toLowerCase())}
//               activeLanguage={activeLanguage}
//               height="350px"
//               questionId={question_id}
//               languageTemplates={questionDetails.code_template}
//               theme="dark"
//             />
//           </div>

//           {/* Custom Input Card */}
//           <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
//             <div className="px-4 py-2.5 border-b border-gray-700 bg-gray-800">
//               <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
//                 Custom Input
//               </span>
//             </div>
//             <div className="px-4 py-3">
//               <textarea
//                 placeholder="Enter stdin input here..."
//                 rows={4}
//                 className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all duration-200"
//                 value={customInput}
//                 onChange={(e) => setCustomInput(e.target.value)}
//               />
//             </div>
//           </div>

//           {/* Action Buttons */}
//           <div className="flex items-center justify-end gap-2">
//             <button
//               onClick={handleRunCode}
//               disabled={isRunDisabled}
//               className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isRunDisabled
//                   ? "bg-blue-900/30 text-blue-400/40 cursor-not-allowed"
//                   : "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
//                 }`}
//             >
//               {codeRunLoading ? (
//                 <>
//                   <ClipLoader size={13} color="#93c5fd" /> Running...
//                 </>
//               ) : (
//                 <>
//                   <FiPlay size={13} /> Run Code
//                 </>
//               )}
//             </button>
//             <button
//               onClick={runInitialTestCases}
//               disabled={testCaseLoading}
//               className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${testCaseLoading
//                   ? "bg-green-900/30 text-green-400/40 cursor-not-allowed"
//                   : "bg-green-600 hover:bg-green-500 text-white cursor-pointer"
//                 }`}
//             >
//               {testCaseLoading ? (
//                 <>
//                   <ClipLoader size={13} color="#86efac" /> Running Tests...
//                 </>
//               ) : (
//                 <>
//                   <FiPlay size={13} /> Run Test Cases
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Output Panel */}
//           <div className="bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
//             <div className="px-4 py-2.5 border-b border-gray-700 bg-gray-900">
//               <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
//                 Output
//               </span>
//             </div>
//             <div className="px-4 py-3 min-h-[100px]">
//               {runResponse ? (
//                 runResponse.type === "testcases" ? (
//                   <div className="text-sm text-green-400">
//                     {runResponse.result}
//                   </div>
//                 ) : (
//                   <pre
//                     className={`font-mono text-md whitespace-pre-wrap break-words ${runResponse.type === "success"
//                         ? "text-green-400"
//                         : "text-red-400"
//                       }`}
//                   >
//                     {runResponse.message}
//                   </pre>
//                 )
//               ) : (
//                 <span className="text-gray-600 italic text-xs">
//                   Run your code or test cases to see output here.
//                 </span>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import { useEffect, useRef, useState } from "react";
import CodeEditor from "../../../components/CodeEditor";
import { submitCodingPracticeSession } from "../../../api/practice/practiceApi";
import ClipLoader from "react-spinners/ClipLoader";
import { FiPlay, FiRefreshCw } from "react-icons/fi";
import Swal from "sweetalert2";
import HtmlRenderer from "../../../components/HtmlRenderer";
import { scrollToTop } from "../../../utils/scroll";

export default function CodingQuestion({
  questionDetails,
  answerState,
  setAnswer,
  section,
}) {
  const [runResponse, setRunResponse] = useState(null);
  const [outputLoading, setOutputLoading] = useState(false); // unified loading for output panel
  const [codeRunLoading, setCodeRunLoading] = useState(false);
  const [testCaseLoading, setTestCaseLoading] = useState(false);
  const [activeLanguage, setActiveLanguage] = useState("");
  const [codePerLanguage, setCodePerLanguage] = useState({});
  const [customInput, setCustomInput] = useState("");

  const question_id = questionDetails?.id;

  const timerRef = useRef(null);
  const timeSpentRef = useRef(0);
  const activeLanguageRef = useRef("");
  const codePerLanguageRef = useRef({});

  useEffect(() => {
    activeLanguageRef.current = activeLanguage;
  }, [activeLanguage]);

  useEffect(() => {
    codePerLanguageRef.current = codePerLanguage;
  }, [codePerLanguage]);

  const getExistingAnswerEntry = () => {
    const sectionFound = answerState?.find((s) => s.section_name === section);
    return sectionFound?.answers?.find((q) => q.question_id === question_id);
  };

  const getCurrentCode = () => {
    const lang = activeLanguageRef.current || activeLanguage;
    const existing = getExistingAnswerEntry();
    if (existing && existing.answer_given !== undefined && existing.answer_given !== null) {
      return existing.answer_given;
    }
    const fromLocal = codePerLanguageRef.current[lang];
    if (fromLocal !== undefined && fromLocal !== null) {
      return fromLocal;
    }
    return "";
  };

  useEffect(() => {
    if (!questionDetails?.language || !question_id) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const langs = questionDetails.language
      .split(",")
      .map((l) => l.trim().toLowerCase());

    const parsedTemplates = JSON.parse(questionDetails.code_template || "[]");
    const langMap = {};
    parsedTemplates.forEach((t) => {
      if (t.language) {
        langMap[t.language.toLowerCase()] = t.template;
      }
    });

    let initialLang = langs[0];
    let initialCode = langMap[initialLang] ?? "";

    const existing = getExistingAnswerEntry();

    if (existing) {
      const storedLang = (existing.language || initialLang).toLowerCase();
      initialLang = storedLang;
      if (existing.answer_given !== undefined && existing.answer_given !== null) {
        initialCode = existing.answer_given;
      } else {
        initialCode = langMap[storedLang] ?? "";
      }
      timeSpentRef.current =
        typeof existing.timeSpent === "number" ? existing.timeSpent : 0;
    } else {
      timeSpentRef.current = 0;
    }

    setActiveLanguage(initialLang);
    setCodePerLanguage({ ...langMap, [initialLang]: initialCode });
    scrollToTop();

    setAnswer({
      question_id,
      // question_name: questionDetails.question_text,
      question_name: null,
      answer_given: initialCode,
      language: initialLang,
      timeSpent: timeSpentRef.current,
    });

    setRunResponse(null);
    setOutputLoading(false);
    setCustomInput("");

    timerRef.current = setInterval(() => {
      timeSpentRef.current += 1;
      const currentCode = getCurrentCode();
      setAnswer({
        question_id,
        // question_name: questionDetails.question_text,
        question_name: null,
        answer_given: currentCode,
        language: activeLanguageRef.current,
        timeSpent: timeSpentRef.current,
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [questionDetails?.id]);

  // ✅ Matches practice screen's handleRunCode exactly
  const handleRunCode = async () => {
    const code = getCurrentCode();
    if (!code) return;
    try {
      setCodeRunLoading(true);
      setOutputLoading(true);
      setRunResponse(null);
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;

      const payload = {
        user_id: student_id,
        language: activeLanguage,
        sourceCode: code,
        type: "self-test",
        singleTestCase: {
          input: customInput,
          expected_output: "",
        },
      };

      const response = await submitCodingPracticeSession(payload);

      if (response.success) {
        const result = response.data;
        if (result?.error) {
          setRunResponse({ type: "error", message: result.error });
        } else {
          setRunResponse({
            type: "success",
            message: result?.actualOutput ?? result?.compiled_output ?? "No output",
          });
        }
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      setRunResponse({
        type: "error",
        message: `❌ Error executing code: ${err.message}`,
      });
    } finally {
      setCodeRunLoading(false);
      setOutputLoading(false);
    }
  };

  const handleCodeChange = ({ answer, language }) => {
    setCodePerLanguage((prev) => ({ ...prev, [language]: answer }));
    setActiveLanguage(language);
    setAnswer({
      question_id,
      // question_name: questionDetails.question_text,
      question_name: null,
      answer_given: answer,
      language,
      timeSpent: timeSpentRef.current,
    });
  };

  // ✅ Matches practice screen's handleRunAllTestCases pattern
  const runInitialTestCases = async () => {
    try {
      setTestCaseLoading(true);
      setOutputLoading(true);
      setRunResponse(null);

      const payload = {
        question_id,
        language: activeLanguage,
        sourceCode: getCurrentCode(),
        type: "testcases",
        user_id: JSON.parse(localStorage.getItem("userData")).user_id,
      };

      const response = await submitCodingPracticeSession(payload);

      if (response.success) {
        setRunResponse({ type: "testcases", result: response.data.summary });
      } else {
        throw new Error(response.message || "Failed to run test cases");
      }
    } catch (err) {
      setRunResponse({
        type: "error",
        message: `❌ Test case run failed. ${err.message}`,
      });
    } finally {
      setTestCaseLoading(false);
      setOutputLoading(false);
    }
  };

  const handleRestoreTemplate = () => {
    Swal.fire({
      title: "Reset code?",
      text: "This will reset your code to the base template for the current language.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, reset",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        const parsedTemplates = JSON.parse(questionDetails.code_template || "[]");
        const template =
          parsedTemplates.find(
            (t) => t.language.toLowerCase() === activeLanguage
          )?.template || "";
        setCodePerLanguage((prev) => ({ ...prev, [activeLanguage]: template }));
        setAnswer({
          question_id,
          // question_name: questionDetails.question_text,
          question_name: null,
          answer_given: template,
          language: activeLanguage,
          timeSpent: timeSpentRef.current,
        });
        setRunResponse(null);
        setOutputLoading(false);
        setCustomInput("");
        Swal.fire({
          title: "Template Reset!",
          text: "Your code has been restored.",
          icon: "success",
          timer: 1200,
          showConfirmButton: false,
        });
      }
    });
  };

  // ✅ Both buttons disabled when either operation is in flight
  const isAnyLoading = codeRunLoading || testCaseLoading;
  const isRunDisabled = customInput.trim().length === 0 || isAnyLoading;
  const isTestDisabled = isAnyLoading;

  return (
    <div className="w-full h-full flex gap-4 overflow-hidden">
      {/* Left: Question Panel */}
      <div className="w-1/4 min-w-0 bg-gray-800 border border-gray-700 rounded-xl flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-700 shrink-0">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Question
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3 text-gray-300 text-sm leading-relaxed">
          <HtmlRenderer html={questionDetails?.question_text} />
        </div>
      </div>

      {/* Right: Scrollable panel */}
      <div className="w-3/4 min-w-0 overflow-y-auto">
        <div className="flex flex-col gap-4 pb-4">
          {/* Editor Card */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-700 bg-gray-800">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                Code Editor
              </span>
              <div className="relative group">
                <button
                  onClick={handleRestoreTemplate}
                  className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                >
                  <FiRefreshCw size={12} />
                  Reset
                </button>
                <div className="absolute top-full right-0 mt-2 z-20 hidden group-hover:block bg-gray-950 border border-gray-700 text-gray-300 text-xs px-3 py-2 rounded-lg w-56 shadow-2xl pointer-events-none">
                  Resets code to the base template.{" "}
                  <span className="text-red-400 font-semibold">
                    All changes will be lost.
                  </span>
                </div>
              </div>
            </div>
            <CodeEditor
              value={getCurrentCode()}
              onChange={handleCodeChange}
              selectedLanguages={questionDetails.language
                .split(",")
                .map((l) => l.trim().toLowerCase())}
              activeLanguage={activeLanguage}
              height="350px"
              questionId={question_id}
              languageTemplates={questionDetails.code_template}
              theme="dark"
            />
          </div>

          {/* Custom Input Card */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-700 bg-gray-800">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                Custom Input(std input, one per line)
              </span>
            </div>
            <div className="px-4 py-3">
              <textarea
                placeholder="Enter stdin input here..."
                rows={4}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all duration-200"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={handleRunCode}
              disabled={isRunDisabled}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isRunDisabled
                  ? "bg-blue-900/30 text-blue-400/40 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
              }`}
            >
              {codeRunLoading ? (
                <>
                  <ClipLoader size={13} color="#93c5fd" /> Running...
                </>
              ) : (
                <>
                  <FiPlay size={13} /> Run Code
                </>
              )}
            </button>
            <button
              onClick={runInitialTestCases}
              disabled={isTestDisabled}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isTestDisabled
                  ? "bg-green-900/30 text-green-400/40 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-500 text-white cursor-pointer"
              }`}
            >
              {testCaseLoading ? (
                <>
                  <ClipLoader size={13} color="#86efac" /> Running Tests...
                </>
              ) : (
                <>
                  <FiPlay size={13} /> Run Test Cases
                </>
              )}
            </button>
          </div>

          {/* Output Panel */}
          <div className="bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
            <div className={`px-4 py-2.5 border-b bg-gray-900 transition-colors ${
              runResponse?.type === "error" ? "border-red-900/60" : "border-gray-700"
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                  Output
                </span>
                {runResponse?.type === "error" && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30">
                    Error
                  </span>
                )}
              </div>
            </div>
            <div className="px-4 py-3 min-h-[100px]">
              {/* ✅ Loading state matches practice screen */}
              {outputLoading ? (
                <span className="text-amber-300 animate-pulse text-sm font-mono">
                  ...please wait
                </span>
              ) : runResponse ? (
                runResponse.type === "testcases" ? (
                  <div className="text-sm text-green-400">{runResponse.result}</div>
                ) : (
                  <pre
                    className={`font-mono text-sm whitespace-pre-wrap break-words ${
                      runResponse.type === "success" ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {runResponse.message}
                  </pre>
                )
              ) : (
                <span className="text-gray-600 italic text-xs">
                  Run your code or test cases to see output here.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}