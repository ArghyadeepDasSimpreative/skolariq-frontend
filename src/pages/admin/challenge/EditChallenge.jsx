// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import RootLayout from "../../../components/RootLayout";
// import InputField from "../../../components/InputField";
// import Button from "../../../components/Button";
// import CustomSelect from "../../../components/Select";
// import TextEditor from "../../../components/TextEditor";
// import Spinner from "../../../components/Spinner";
// import { toast } from "react-toastify";
// import { FiPlus } from "react-icons/fi";
// import { FaRegTrashAlt } from "react-icons/fa";
// import { getDifficulties } from "../../../api/question/questionApi";

// import {
//   getCodingQuestionDetails,
//   updateCodingQuestion,
//   fetchCodingQuestionTypes,
// } from "../../../api/question/questionApi";
// import { fetchInstitutes } from "../../../api/institute/instituteApi";
// import { getAllCodingLanguages } from "../../../api/languages/languagesApi";
// import { getAllSubscriptions } from "../../../api/subscriptions/subscriptionApi";

// export default function AdminEditChallenge() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [loading, setLoading] = useState(true);
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [institutes, setInstitutes] = useState([]);
//   const [languageOptions, setLanguageOptions] = useState([]);
//   const [codingQuestionTypeOptions, setCodingQuestionTypeOptions] = useState([]);

//   const [questionData, setQuestionData] = useState({
//     institute_id: "",
//     questionText: "",
//     question_title: "",
//     difficulty: "",
//     description: "",
//     languages: [],
//     marks: "",
//     testCases: [
//       { input: "", expected_output: "" },
//       { input: "", expected_output: "" },
//     ],
//     tags: ["default"],
//     code_question_types: null,
//     isPracticeQuestion: false,
//     subscription_id: "", // NEW
//   });

//   const [languageTemplates, setLanguageTemplates] = useState({});
//   const [newTag, setNewTag] = useState("");

//   // subscription-related state
//   const [subscriptions, setSubscriptions] = useState([]);
//   const [isPersonalSubscription, setIsPersonalSubscription] = useState(false);
//   const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);

//   const difficultyLevels = [
//     { label: "Easy", value: "easy" },
//     { label: "Medium", value: "medium" },
//     { label: "Hard", value: "hard" },
//   ];

//   // Initial Data
//   const fetchInitialData = async () => {
//     try {
//       setLoading(true);
//       const [instRes, langRes, codeTypeRes] = await Promise.all([
//         fetchInstitutes(),
//         getAllCodingLanguages(),
//         fetchCodingQuestionTypes(),
//       ]);
//       if (instRes.success) setInstitutes(instRes.data.rows);
//       if (langRes.success)
//         setLanguageOptions(
//           langRes.data.rows.map((l) => ({
//             label: l.language,
//             value: l.language,
//           }))
//         );
//       if (codeTypeRes.status === "success")
//         setCodingQuestionTypeOptions(codeTypeRes.data);
//     } catch (err) {
//       console.error(err);
//       toast.error("Error fetching initial data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Load subscriptions for an institute
//   const loadSubscriptionsForInstitute = async (
//     instituteId,
//     preselectedSubscriptionId
//   ) => {
//     const inst = institutes.find(
//       (i) => i.child_institute_id === instituteId
//     );
//     const personalFlag = !!inst?.is_personal_subscription;
//     setIsPersonalSubscription(personalFlag);

//     if (!personalFlag) {
//       setSubscriptions([]);
//       setQuestionData((prev) => ({
//         ...prev,
//         subscription_id: "",
//       }));
//       return;
//     }

//     try {
//       setSubscriptionsLoading(true);
//       const res = await getAllSubscriptions(instituteId);
//       if (res.success) {
//         setSubscriptions(res.data || []);
//         if (preselectedSubscriptionId) {
//           setQuestionData((prev) => ({
//             ...prev,
//             subscription_id: String(preselectedSubscriptionId),
//           }));
//         }
//       } else {
//         setSubscriptions([]);
//         toast.error("Failed to load subscriptions");
//       }
//     } catch (e) {
//       console.error(e);
//       setSubscriptions([]);
//       toast.error("Error fetching subscriptions");
//     } finally {
//       setSubscriptionsLoading(false);
//     }
//   };

//   // Fetch Challenge
//   const fetchChallenge = async () => {
//     try {
//       setLoading(true);
//       const res = await getCodingQuestionDetails(id);
//       const data = res.data;

//       const testCases = [];
//       for (let i = 1; i <= 10; i++) {
//         const field = data[`test_case${i}`];
//         if (field) {
//           try {
//             testCases.push(JSON.parse(field));
//           } catch {
//             testCases.push({ input: "", expected_output: "" });
//           }
//         }
//       }

//       const templates = {};
//       try {
//         JSON.parse(data.code_template || "[]").forEach((t) => {
//           templates[t.language] = t.template;
//         });
//       } catch { }

//       const codeType =
//         codingQuestionTypeOptions.find(
//           (t) => t.id === data.code_question_type_id
//         ) || null;

//       const instituteId = data.institute_id || "";

//       setQuestionData((prev) => ({
//         ...prev,
//         institute_id: instituteId,
//         questionText: data.question || "",
//         question_title: data.question_title || "",
//         description: data.description || "",
//         difficulty: data.difficulty || "",
//         marks: data.marks || "",
//         languages: (data.language || "")
//           .split(",")
//           .filter(Boolean)
//           .map((l) => ({ label: l, value: l })),
//         testCases:
//           testCases.length > 0
//             ? testCases
//             : [
//               { input: "", expected_output: "" },
//               { input: "", expected_output: "" },
//             ],
//         tags: data.tags ? data.tags.split(",") : ["default"],
//         code_question_types: codeType
//           ? { value: codeType.id, label: codeType.name }
//           : null,
//         isPracticeQuestion: !!data.is_practice_question,
//         subscription_id: data.subscription_id
//           ? String(data.subscription_id)
//           : "",
//       }));
//       setLanguageTemplates(templates);

//       if (instituteId) {
//         await loadSubscriptionsForInstitute(instituteId, data.subscription_id);
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to fetch challenge details");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchInitialData();
//   }, []);

//   useEffect(() => {
//     if (id && codingQuestionTypeOptions.length && institutes.length) {
//       fetchChallenge();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [id, codingQuestionTypeOptions, institutes]);

//   const handleInstituteSelect = async (value) => {
//     const selectedId = value.value;
//     setQuestionData((prev) => ({
//       ...prev,
//       institute_id: selectedId,
//       subscription_id: "",
//     }));
//     await loadSubscriptionsForInstitute(selectedId, null);
//   };

//   // Tag Handlers
//   const handleAddTag = () => {
//     const trimmed = newTag.trim();
//     if (!trimmed) return;
//     if (questionData.tags.includes(trimmed)) {
//       toast.warn("Tag already exists");
//       return;
//     }
//     setQuestionData((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
//     setNewTag("");
//   };

//   const handleDeleteTag = (index) => {
//     if (questionData.tags.length <= 1) {
//       toast.error("At least one tag is required");
//       return;
//     }
//     const updated = questionData.tags.filter((_, i) => i !== index);
//     setQuestionData((prev) => ({ ...prev, tags: updated }));
//   };

//   // Test Cases
//   const handleChangeTestCase = (index, field, value) => {
//     const updated = [...questionData.testCases];
//     updated[index][field] = value;
//     setQuestionData((prev) => ({ ...prev, testCases: updated }));
//   };

//   const handleAddTestCase = () => {
//     if (questionData.testCases.length >= 10) {
//       toast.warn("Maximum 10 test cases allowed");
//       return;
//     }
//     setQuestionData((prev) => ({
//       ...prev,
//       testCases: [...prev.testCases, { input: "", expected_output: "" }],
//     }));
//   };

//   const handleDeleteTestCase = (index) => {
//     if (questionData.testCases.length <= 2) {
//       toast.error("At least 2 test cases required");
//       return;
//     }
//     const updated = questionData.testCases.filter((_, i) => i !== index);
//     setQuestionData((prev) => ({ ...prev, testCases: updated }));
//   };

//   // Submit
//   const handleSubmit = async () => {
//     const errors = [];

//     if (!questionData.institute_id) errors.push("Select an institute");
//     if (!questionData.questionText.trim())
//       errors.push("Question text is required");
//     if (!questionData.difficulty) errors.push("Select difficulty level");
//     if (!questionData.marks) errors.push("Enter marks");
//     if (!questionData.code_question_types)
//       errors.push("Select a code question type");

//     questionData.testCases.forEach((tc, idx) => {
//       if (!tc.input || !tc.expected_output)
//         errors.push(`Test case ${idx + 1}: input/output cannot be empty`);
//     });

//     questionData.languages.forEach((lang) => {
//       if (!languageTemplates[lang.value]?.trim())
//         errors.push(`Template missing for ${lang.label}`);
//     });

//     if (isPersonalSubscription && !questionData.subscription_id) {
//       errors.push("Please select a subscription");
//     }

//     if (errors.length) {
//       toast.error(errors.join("\n"));
//       return;
//     }

//     const payload = {
//       question_id: id,
//       questionText: questionData.questionText,
//       question_title: questionData.question_title,
//       description: questionData.description,
//       difficulty: questionData.difficulty,
//       marks: questionData.marks,
//       languages: questionData.languages.map((l) => l.value).join(","),
//       code_template: JSON.stringify(
//         questionData.languages.map((lang) => ({
//           language: lang.value,
//           template: languageTemplates[lang.value],
//         }))
//       ),
//       testCases: questionData.testCases,
//       tags: questionData.tags.join(","),
//       codeQuestionTypeId: questionData.code_question_types?.value || null,
//       institute_id: questionData.institute_id,
//       is_practice_question: questionData.isPracticeQuestion,
//     };

//     if (questionData.subscription_id !== "") {
//       payload.subscription_id = questionData.subscription_id;
//     }

//     try {
//       setSubmitLoading(true);
//       await updateCodingQuestion(payload);
//       toast.success("Coding challenge updated successfully");
//       navigate(-1);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to update challenge");
//     } finally {
//       setSubmitLoading(false);
//     }
//   };

//   if (loading)
//     return (
//       <RootLayout title="Edit Coding Challenge">
//         <div className="flex h-[30vh] items-center justify-center bg-white">
//           <Spinner />
//         </div>
//       </RootLayout>
//     );

//   const instituteConfig = { key: "child_institute_id", label: "name" };
//   const subscriptionConfig = { key: "id", label: "name" };

//   const selectedInstituteOption = questionData.institute_id
//     ? {
//       value: questionData.institute_id,
//       label:
//         institutes.find(
//           (inst) => inst.child_institute_id === questionData.institute_id
//         )?.name || "",
//     }
//     : null;

//   const selectedSubscriptionOption = questionData.subscription_id
//     ? {
//       value: Number(questionData.subscription_id),
//       label:
//         subscriptions.find(
//           (s) => s.id === Number(questionData.subscription_id)
//         )?.name || "",
//     }
//     : null;

//   return (
//     <RootLayout title="Edit Coding Challenge">
//       <div className="w-full px-4 py-6 bg-white">
//         <div className="max-w-6xl mx-auto space-y-6">
//           {/* Header */}
//           {/* <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
//             <div>
//               <h1 className="text-xl font-semibold text-slate-900">
//                 Edit Coding Challenge
//               </h1>
//               <p className="text-sm text-slate-500 mt-1">
//                 Modify metadata, templates, and test cases for this coding
//                 question.
//               </p>
//             </div>
//           </div> */}

//           {/* Institute + Subscription selector */}
//           <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
//             <CustomSelect
//               data={institutes}
//               config={instituteConfig}
//               label="Select Institute"
//               value={selectedInstituteOption}
//               onSelect={handleInstituteSelect}
//               width="100%"
//             />
//             {!questionData.institute_id && (
//               <p className="mt-3 inline-flex items-center text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
//                 Please select an institute to edit challenge details.
//               </p>
//             )}

//             {questionData.institute_id && isPersonalSubscription && (
//               <div>
//                 <CustomSelect
//                   data={subscriptions}
//                   config={subscriptionConfig}
//                   label="Subscription"
//                   value={selectedSubscriptionOption}
//                   onSelect={(selected) =>
//                     setQuestionData((prev) => ({
//                       ...prev,
//                       subscription_id: selected ? selected.value : "",
//                     }))
//                   }
//                   width="100%"
//                   isMulti={false}
//                   isDisabled={subscriptionsLoading}
//                 />
//                 {subscriptionsLoading && (
//                   <p className="mt-2 text-xs text-slate-500">
//                     Loading subscriptions...
//                   </p>
//                 )}
//               </div>
//             )}
//           </div>

//           {questionData.institute_id ? (
//             <>
//               {/* Main layout */}
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
//                 {/* Left column */}
//                 <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
//                   <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
//                     Question Details
//                   </h2>

//                   <InputField
//                     label="Question Title"
//                     value={questionData.question_title}
//                     onChange={(e) =>
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         question_title: e.target.value,
//                       }))
//                     }
//                     placeholder="Enter question title"
//                   />

//                   <TextEditor
//                     label="Question Text"
//                     value={questionData.questionText}
//                     onChange={(val) =>
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         questionText: val,
//                       }))
//                     }
//                   />

//                   <InputField
//                     label="Description"
//                     isTextarea
//                     value={questionData.description}
//                     onChange={(e) =>
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         description: e.target.value,
//                       }))
//                     }
//                   />

//                   <InputField
//                     label="Marks per test case"
//                     value={questionData.marks}
//                     onChange={(e) =>
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         marks: e.target.value,
//                       }))
//                     }
//                   />

//                   {/* Practice Question Checkbox */}
//                   <div className="flex items-center pt-2">
//                     <input
//                       type="checkbox"
//                       id="practice-checkbox"
//                       checked={questionData.isPracticeQuestion}
//                       onChange={(e) =>
//                         setQuestionData((prev) => ({
//                           ...prev,
//                           isPracticeQuestion: e.target.checked,
//                         }))
//                       }
//                       className="h-4 w-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
//                     />
//                     <label
//                       htmlFor="practice-checkbox"
//                       className="ml-2 text-sm text-slate-700"
//                     >
//                       Mark as practice challenge
//                     </label>
//                   </div>

//                   {/* Tags */}
//                   <div>
//                     <label className="block text-sm font-medium text-slate-800">
//                       Tags
//                     </label>
//                     <div className="flex flex-wrap gap-2 mt-2">
//                       {questionData.tags.map((tag, idx) => (
//                         <div
//                           key={idx}
//                           className="bg-slate-100 text-slate-700 px-2 py-1 rounded-full flex items-center gap-1 text-xs"
//                         >
//                           {tag}
//                           <button
//                             type="button"
//                             onClick={() => handleDeleteTag(idx)}
//                             className="text-slate-500 hover:text-red-500"
//                           >
//                             <FaRegTrashAlt size={12} />
//                           </button>
//                         </div>
//                       ))}
//                     </div>
//                     <div className="flex flex-col sm:flex-row gap-2 mt-2">
//                       <input
//                         type="text"
//                         value={newTag}
//                         onChange={(e) => setNewTag(e.target.value)}
//                         placeholder="Add new tag"
//                         className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
//                         onKeyDown={(e) => {
//                           if (e.key === "Enter") {
//                             e.preventDefault();
//                             handleAddTag();
//                           }
//                         }}
//                       />
//                       <button
//                         type="button"
//                         onClick={handleAddTag}
//                         className="bg-sky-600 text-white px-3 py-2 rounded-md flex items-center gap-1 text-sm font-medium hover:bg-sky-700"
//                       >
//                         <FiPlus />
//                         Add
//                       </button>
//                     </div>
//                   </div>

//                   {/* Code Question Type */}
//                   <CustomSelect
//                     label="Code Question Type"
//                     data={codingQuestionTypeOptions}
//                     config={{ key: "id", label: "name" }}
//                     defaultValue={questionData.code_question_types}
//                     onSelect={(selected) =>
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         code_question_types: selected || null,
//                       }))
//                     }
//                     width="100%"
//                   />
//                 </div>

//                 {/* Right column */}
//                 <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
//                   <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
//                     Configuration
//                   </h2>

//                   <CustomSelect
//                     label="Difficulty"
//                     data={difficultyLevels}
//                     config={{ key: "value", label: "label" }}
//                     defaultValue={difficultyLevels.find(
//                       (d) => d.value === questionData.difficulty
//                     )}
//                     onSelect={(selected) =>
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         difficulty: selected.value,
//                       }))
//                     }
//                     width="100%"
//                   />

//                   <CustomSelect
//                     label="Languages"
//                     isMulti
//                     data={languageOptions}
//                     config={{ key: "value", label: "label" }}
//                     defaultValue={questionData.languages}
//                     onSelect={(selected) => {
//                       setQuestionData((prev) => ({
//                         ...prev,
//                         languages: selected || [],
//                       }));
//                       const newTemplates = { ...languageTemplates };
//                       (selected || []).forEach((lang) => {
//                         if (!newTemplates[lang.value]) newTemplates[lang.value] =
//                           "";
//                       });
//                       Object.keys(newTemplates).forEach((key) => {
//                         if (!selected?.find((l) => l.value === key)) {
//                           delete newTemplates[key];
//                         }
//                       });
//                       setLanguageTemplates(newTemplates);
//                     }}
//                     width="100%"
//                   />

//                   {questionData.languages.length > 0 && (
//                     <div className="pt-2 space-y-4">
//                       <h3 className="text-sm font-semibold text-slate-800">
//                         Code Templates per Language
//                       </h3>
//                       {questionData.languages.map((lang, idx) => (
//                         <div key={idx} className="space-y-1">
//                           <label className="block text-sm font-medium text-slate-700">
//                             {lang.label}
//                           </label>
//                           <textarea
//                             className="w-full border border-slate-300 rounded-md p-2 font-mono text-sm h-40 resize-none focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
//                             value={languageTemplates[lang.value]}
//                             onChange={(e) =>
//                               setLanguageTemplates((prev) => ({
//                                 ...prev,
//                                 [lang.value]: e.target.value,
//                               }))
//                             }
//                             placeholder={`Enter template for ${lang.label}`}
//                           />
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Test Cases */}
//               <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 mt-6 shadow-sm">
//                 <div className="flex items-center justify-between mb-2">
//                   <div>
//                     <label className="block text-sm font-semibold text-slate-800 uppercase tracking-wide">
//                       Test Cases ({questionData.testCases.length}/10)
//                     </label>
//                     <p className="text-xs text-slate-500 mt-1">
//                       Provide at least two test cases. Maximum 10 allowed.
//                     </p>
//                   </div>
//                   <button
//                     onClick={handleAddTestCase}
//                     className="text-sm font-medium text-sky-700 border border-sky-600 px-3 py-2 rounded-md flex items-center gap-1 hover:bg-sky-600 hover:text-white"
//                   >
//                     <FiPlus />
//                     Add Test Case
//                   </button>
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                   {questionData.testCases.map((tc, idx) => (
//                     <div
//                       key={idx}
//                       className="p-3 border border-slate-200 rounded-lg bg-slate-50 space-y-2"
//                     >
//                       <div className="flex justify-between items-center">
//                         <h4 className="font-bold text-sm text-slate-800">
//                           Test Case {idx + 1}
//                         </h4>
//                         <button
//                           className="text-red-500 hover:text-red-700"
//                           onClick={() => handleDeleteTestCase(idx)}
//                         >
//                           <FaRegTrashAlt />
//                         </button>
//                       </div>
//                       <InputField
//                         label="Input"
//                         isTextarea
//                         value={tc.input}
//                         onChange={(e) =>
//                           handleChangeTestCase(idx, "input", e.target.value)
//                         }
//                       />
//                       <InputField
//                         label="Expected Output"
//                         isTextarea
//                         value={tc.expected_output}
//                         onChange={(e) =>
//                           handleChangeTestCase(
//                             idx,
//                             "expected_output",
//                             e.target.value
//                           )
//                         }
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Submit */}
//               <div className="flex justify-end mt-6">
//                 <div className="w-full md:w-auto">
//                   <Button
//                     label="Save Changes"
//                     onClick={handleSubmit}
//                     isLoading={submitLoading}
//                   />
//                 </div>
//               </div>
//             </>
//           ) : null}
//         </div>
//       </div>
//     </RootLayout>
//   );
// }

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import InputField from "../../../components/InputField";
import Button from "../../../components/Button";
import CustomSelect from "../../../components/Select";
import TextEditor from "../../../components/TextEditor";
import Spinner from "../../../components/Spinner";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";

import {
  getDifficulties,
  getCodingQuestionDetails,
  updateCodingQuestion,
  fetchCodingQuestionTypes,
} from "../../../api/question/questionApi";
import { fetchInstitutes } from "../../../api/institute/instituteApi";
import { getAllCodingLanguages } from "../../../api/languages/languagesApi";
import { getAllSubscriptions } from "../../../api/subscriptions/subscriptionApi";

export default function AdminEditChallenge() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [institutes, setInstitutes] = useState([]);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [codingQuestionTypeOptions, setCodingQuestionTypeOptions] = useState([]);
  const [difficultyOptions, setDifficultyOptions] = useState([]);

  const [questionData, setQuestionData] = useState({
    institute_id: "",
    questionText: "",
    question_title: "",
    difficulty: "",
    description: "",
    languages: [],
    marks: "",
    testCases: [
      { input: "", expected_output: "" },
      { input: "", expected_output: "" },
    ],
    tags: ["default"],
    code_question_types: null,
    isPracticeQuestion: false,
    subscription_id: "",
  });

  const [languageTemplates, setLanguageTemplates] = useState({});
  const [newTag, setNewTag] = useState("");

  const [subscriptions, setSubscriptions] = useState([]);
  const [isPersonalSubscription, setIsPersonalSubscription] = useState(false);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);

  const getArrayFromResponse = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data?.rows)) return response.data.rows;
    if (Array.isArray(response?.data?.data)) return response.data.data;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.rows)) return response.rows;
    return [];
  };

  const normalizeId = (value) => {
    if (value === undefined || value === null || value === "") {
      return "";
    }

    const numericValue = Number(value);

    return Number.isNaN(numericValue)
      ? String(value)
      : numericValue;
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      const [
        instRes,
        langRes,
        codeTypeRes,
        difficultyRes,
      ] = await Promise.all([
        fetchInstitutes(),
        getAllCodingLanguages(),
        fetchCodingQuestionTypes(),
        getDifficulties(),
      ]);

      const instituteRows = getArrayFromResponse(instRes);
      const languageRows = getArrayFromResponse(langRes);
      const codeTypeRows = getArrayFromResponse(codeTypeRes);
      const difficultyRows = getArrayFromResponse(difficultyRes);

      setInstitutes(instituteRows);

      setLanguageOptions(
        languageRows.map((language) => ({
          label: language.language,
          value: language.language,
        }))
      );

      setCodingQuestionTypeOptions(codeTypeRows);

      setDifficultyOptions(
        difficultyRows
          .filter(
            (difficulty) =>
              difficulty &&
              difficulty.id !== undefined &&
              difficulty.id !== null
          )
          .map((difficulty) => ({
            ...difficulty,
            id: normalizeId(difficulty.id),
            name:
              difficulty.name ||
              difficulty.label ||
              `Difficulty ${difficulty.id}`,
          }))
      );
    } catch (err) {
      console.error("Error fetching initial data:", err);
      toast.error("Error fetching initial data");
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptionsForInstitute = async (
    instituteId,
    preselectedSubscriptionId
  ) => {
    const normalizedInstituteId = normalizeId(instituteId);

    const institute = institutes.find(
      (item) =>
        String(item.child_institute_id) ===
        String(normalizedInstituteId)
    );

    const personalFlag = Boolean(
      institute?.is_personal_subscription
    );

    setIsPersonalSubscription(personalFlag);

    if (!personalFlag) {
      setSubscriptions([]);
      setQuestionData((prev) => ({
        ...prev,
        subscription_id: "",
      }));
      return;
    }

    try {
      setSubscriptionsLoading(true);

      const response = await getAllSubscriptions(
        normalizedInstituteId
      );

      if (response?.success) {
        const subscriptionRows = getArrayFromResponse(response);

        setSubscriptions(subscriptionRows);

        setQuestionData((prev) => ({
          ...prev,
          subscription_id:
            preselectedSubscriptionId !== undefined &&
              preselectedSubscriptionId !== null &&
              preselectedSubscriptionId !== ""
              ? String(preselectedSubscriptionId)
              : prev.subscription_id,
        }));
      } else {
        setSubscriptions([]);
        toast.error("Failed to load subscriptions");
      }
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      setSubscriptions([]);
      toast.error("Error fetching subscriptions");
    } finally {
      setSubscriptionsLoading(false);
    }
  };

  const fetchChallenge = async () => {
    try {
      setLoading(true);

      const response = await getCodingQuestionDetails(id);
      const data =
        response?.data?.data ||
        response?.data ||
        response;

      if (!data) {
        throw new Error("Code question data was not returned");
      }

      const testCases = [];

      for (let index = 1; index <= 10; index += 1) {
        const field = data[`test_case${index}`];

        if (!field) continue;

        if (typeof field === "object") {
          testCases.push({
            input: field.input ?? "",
            expected_output:
              field.expected_output ??
              field.expectedOutput ??
              "",
          });
          continue;
        }

        try {
          const parsed = JSON.parse(field);

          testCases.push({
            input: parsed?.input ?? "",
            expected_output:
              parsed?.expected_output ??
              parsed?.expectedOutput ??
              "",
          });
        } catch {
          testCases.push({
            input: "",
            expected_output: "",
          });
        }
      }

      const templates = {};

      try {
        const parsedTemplates =
          typeof data.code_template === "string"
            ? JSON.parse(data.code_template || "[]")
            : data.code_template || [];

        if (Array.isArray(parsedTemplates)) {
          parsedTemplates.forEach((template) => {
            if (template?.language) {
              templates[template.language] =
                template.template || "";
            }
          });
        }
      } catch (error) {
        console.error(
          "Unable to parse code templates:",
          error
        );
      }

      const selectedCodeTypeId =
        data.code_question_type_id ??
        data.codeQuestionTypeId ??
        null;

      const selectedCodeType =
        codingQuestionTypeOptions.find(
          (type) =>
            String(type.id) ===
            String(selectedCodeTypeId)
        ) || null;

      const instituteId = normalizeId(
        data.institute_id
      );

      const difficultyId = normalizeId(
        data.difficulty_id ??
        data.difficultyDetails?.id ??
        data.difficulty
      );

      setQuestionData((prev) => ({
        ...prev,
        institute_id: instituteId,
        questionText: data.question || "",
        question_title: data.question_title || "",
        description: data.description || "",
        difficulty: difficultyId,
        marks:
          data.marks !== undefined &&
            data.marks !== null
            ? data.marks
            : "",
        languages: String(data.language || "")
          .split(",")
          .map((language) => language.trim())
          .filter(Boolean)
          .map((language) => ({
            label: language,
            value: language,
          })),
        testCases:
          testCases.length > 0
            ? testCases
            : [
              {
                input: "",
                expected_output: "",
              },
              {
                input: "",
                expected_output: "",
              },
            ],
        tags: data.tags
          ? String(data.tags)
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
          : ["default"],
        code_question_types: selectedCodeType
          ? {
            value: normalizeId(selectedCodeType.id),
            label: selectedCodeType.name,
          }
          : null,
        isPracticeQuestion: Boolean(
          data.is_practice_question
        ),
        subscription_id:
          data.subscription_id !== undefined &&
            data.subscription_id !== null &&
            data.subscription_id !== ""
            ? String(data.subscription_id)
            : "",
      }));

      setLanguageTemplates(templates);

      if (instituteId) {
        await loadSubscriptionsForInstitute(
          instituteId,
          data.subscription_id
        );
      }
    } catch (err) {
      console.error(
        "Failed to fetch challenge details:",
        err
      );
      toast.error("Failed to fetch challenge details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (
      id &&
      codingQuestionTypeOptions.length > 0 &&
      institutes.length > 0 &&
      difficultyOptions.length > 0
    ) {
      fetchChallenge();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    id,
    codingQuestionTypeOptions,
    institutes,
    difficultyOptions,
  ]);

  const handleInstituteSelect = async (selected) => {
    const selectedId = normalizeId(
      selected?.value ??
      selected?.child_institute_id ??
      selected?.id
    );

    setQuestionData((prev) => ({
      ...prev,
      institute_id: selectedId,
      subscription_id: "",
    }));

    await loadSubscriptionsForInstitute(
      selectedId,
      null
    );
  };

  const handleDifficultySelect = (selected) => {
    const selectedDifficultyId = normalizeId(
      selected?.value ??
      selected?.id
    );

    setQuestionData((prev) => ({
      ...prev,
      difficulty: selectedDifficultyId,
    }));
  };

  const handleAddTag = () => {
    const trimmedTag = newTag.trim();

    if (!trimmedTag) return;

    if (questionData.tags.includes(trimmedTag)) {
      toast.warn("Tag already exists");
      return;
    }

    setQuestionData((prev) => ({
      ...prev,
      tags: [...prev.tags, trimmedTag],
    }));

    setNewTag("");
  };

  const handleDeleteTag = (index) => {
    if (questionData.tags.length <= 1) {
      toast.error("At least one tag is required");
      return;
    }

    const updatedTags = questionData.tags.filter(
      (_, tagIndex) => tagIndex !== index
    );

    setQuestionData((prev) => ({
      ...prev,
      tags: updatedTags,
    }));
  };

  const handleChangeTestCase = (
    index,
    field,
    value
  ) => {
    const updatedTestCases =
      questionData.testCases.map(
        (testCase, testCaseIndex) =>
          testCaseIndex === index
            ? {
              ...testCase,
              [field]: value,
            }
            : testCase
      );

    setQuestionData((prev) => ({
      ...prev,
      testCases: updatedTestCases,
    }));
  };

  const handleAddTestCase = () => {
    if (questionData.testCases.length >= 10) {
      toast.warn("Maximum 10 test cases allowed");
      return;
    }

    setQuestionData((prev) => ({
      ...prev,
      testCases: [
        ...prev.testCases,
        {
          input: "",
          expected_output: "",
        },
      ],
    }));
  };

  const handleDeleteTestCase = (index) => {
    if (questionData.testCases.length <= 2) {
      toast.error("At least 2 test cases required");
      return;
    }

    const updatedTestCases =
      questionData.testCases.filter(
        (_, testCaseIndex) =>
          testCaseIndex !== index
      );

    setQuestionData((prev) => ({
      ...prev,
      testCases: updatedTestCases,
    }));
  };

  const handleSubmit = async () => {
    const errors = [];

    if (!questionData.institute_id) {
      errors.push("Select an institute");
    }

    if (!questionData.questionText.trim()) {
      errors.push("Question text is required");
    }

    if (
      questionData.difficulty === "" ||
      questionData.difficulty === null ||
      questionData.difficulty === undefined
    ) {
      errors.push("Select difficulty level");
    }

    if (
      questionData.marks === "" ||
      questionData.marks === null ||
      questionData.marks === undefined
    ) {
      errors.push("Enter marks");
    }

    if (!questionData.code_question_types) {
      errors.push("Select a code question type");
    }

    questionData.testCases.forEach(
      (testCase, index) => {
        if (
          !String(testCase.input || "").trim() ||
          !String(
            testCase.expected_output || ""
          ).trim()
        ) {
          errors.push(
            `Test case ${index + 1
            }: input/output cannot be empty`
          );
        }
      }
    );

    questionData.languages.forEach(
      (language) => {
        if (
          !String(
            languageTemplates[language.value] || ""
          ).trim()
        ) {
          errors.push(
            `Template missing for ${language.label}`
          );
        }
      }
    );

    if (
      isPersonalSubscription &&
      !questionData.subscription_id
    ) {
      errors.push("Please select a subscription");
    }

    if (errors.length > 0) {
      toast.error(errors.join("\n"));
      return;
    }

    const payload = {
      question_id: id,
      questionText: questionData.questionText,
      question_title: questionData.question_title,
      description: questionData.description,
      difficulty: normalizeId(
        questionData.difficulty
      ),
      difficulty_id: normalizeId(
        questionData.difficulty
      ),
      marks: questionData.marks,
      languages: questionData.languages
        .map((language) => language.value)
        .join(","),
      code_template: JSON.stringify(
        questionData.languages.map(
          (language) => ({
            language: language.value,
            template:
              languageTemplates[
              language.value
              ] || "",
          })
        )
      ),
      testCases: questionData.testCases,
      tags: questionData.tags.join(","),
      codeQuestionTypeId:
        questionData.code_question_types
          ?.value || null,
      institute_id: questionData.institute_id,
      is_practice_question:
        questionData.isPracticeQuestion,
    };

    if (questionData.subscription_id !== "") {
      payload.subscription_id =
        questionData.subscription_id;
    }

    try {
      setSubmitLoading(true);

      await updateCodingQuestion(payload);

      toast.success(
        "Coding challenge updated successfully"
      );

      navigate(-1);
    } catch (err) {
      console.error(
        "Failed to update challenge:",
        err
      );

      toast.error(
        err?.response?.data?.message ||
        "Failed to update challenge"
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <RootLayout title="Edit Coding Challenge">
        <div className="flex h-[30vh] items-center justify-center bg-white">
          <Spinner />
        </div>
      </RootLayout>
    );
  }

  const instituteConfig = {
    key: "child_institute_id",
    label: "name",
  };

  const subscriptionConfig = {
    key: "id",
    label: "name",
  };

  const difficultyConfig = {
    key: "id",
    label: "name",
  };

  const selectedInstituteOption =
    questionData.institute_id
      ? {
        value: questionData.institute_id,
        label:
          institutes.find(
            (institute) =>
              String(
                institute.child_institute_id
              ) ===
              String(
                questionData.institute_id
              )
          )?.name || "",
      }
      : null;

  const selectedSubscription =
    subscriptions.find(
      (subscription) =>
        String(subscription.id) ===
        String(questionData.subscription_id)
    ) || null;

  const selectedSubscriptionOption =
    selectedSubscription
      ? {
        value: selectedSubscription.id,
        label: selectedSubscription.name,
      }
      : null;

  const selectedDifficulty =
    difficultyOptions.find(
      (difficulty) =>
        String(difficulty.id) ===
        String(questionData.difficulty)
    ) || null;

  const selectedDifficultyOption =
    selectedDifficulty
      ? {
        value: selectedDifficulty.id,
        label: selectedDifficulty.name,
      }
      : null;

  return (
    <RootLayout title="Edit Coding Challenge">
      <div className="w-full px-4 py-6 bg-white">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
            <CustomSelect
              data={institutes}
              config={instituteConfig}
              label="Select Institute"
              value={selectedInstituteOption}
              defaultValue={selectedInstituteOption}
              onSelect={handleInstituteSelect}
              width="100%"
            />

            {!questionData.institute_id && (
              <p className="mt-3 inline-flex items-center text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                Please select an institute to edit challenge details.
              </p>
            )}

            {questionData.institute_id &&
              isPersonalSubscription && (
                <div>
                  <CustomSelect
                    data={subscriptions}
                    config={subscriptionConfig}
                    label="Subscription"
                    value={
                      selectedSubscriptionOption
                    }
                    defaultValue={
                      selectedSubscriptionOption
                    }
                    onSelect={(selected) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        subscription_id: selected
                          ? String(
                            selected.value ??
                            selected.id ??
                            ""
                          )
                          : "",
                      }))
                    }
                    width="100%"
                    isMulti={false}
                    isDisabled={
                      subscriptionsLoading
                    }
                  />

                  {subscriptionsLoading && (
                    <p className="mt-2 text-xs text-slate-500">
                      Loading subscriptions...
                    </p>
                  )}
                </div>
              )}
          </div>

          {questionData.institute_id ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
                  <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
                    Question Details
                  </h2>

                  <InputField
                    label="Question Title"
                    value={
                      questionData.question_title
                    }
                    onChange={(event) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        question_title:
                          event.target.value,
                      }))
                    }
                    placeholder="Enter question title"
                  />

                  <TextEditor
                    label="Question Text"
                    value={
                      questionData.questionText
                    }
                    onChange={(value) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        questionText: value,
                      }))
                    }
                  />

                  <InputField
                    label="Description"
                    isTextarea
                    value={questionData.description}
                    onChange={(event) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        description:
                          event.target.value,
                      }))
                    }
                  />

                  <InputField
                    label="Marks per test case"
                    value={questionData.marks}
                    onChange={(event) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        marks: event.target.value,
                      }))
                    }
                  />

                  <div className="flex items-center pt-2">
                    <input
                      type="checkbox"
                      id="practice-checkbox"
                      checked={
                        questionData.isPracticeQuestion
                      }
                      onChange={(event) =>
                        setQuestionData((prev) => ({
                          ...prev,
                          isPracticeQuestion:
                            event.target.checked,
                        }))
                      }
                      className="h-4 w-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
                    />

                    <label
                      htmlFor="practice-checkbox"
                      className="ml-2 text-sm text-slate-700"
                    >
                      Mark as practice challenge
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-800">
                      Tags
                    </label>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {questionData.tags.map(
                        (tag, index) => (
                          <div
                            key={`${tag}-${index}`}
                            className="bg-slate-100 text-slate-700 px-2 py-1 rounded-full flex items-center gap-1 text-xs"
                          >
                            {tag}

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteTag(
                                  index
                                )
                              }
                              className="text-slate-500 hover:text-red-500"
                            >
                              <FaRegTrashAlt
                                size={12}
                              />
                            </button>
                          </div>
                        )
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 mt-2">
                      <input
                        type="text"
                        value={newTag}
                        onChange={(event) =>
                          setNewTag(
                            event.target.value
                          )
                        }
                        placeholder="Add new tag"
                        className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter"
                          ) {
                            event.preventDefault();
                            handleAddTag();
                          }
                        }}
                      />

                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="bg-sky-600 text-white px-3 py-2 rounded-md flex items-center gap-1 text-sm font-medium hover:bg-sky-700"
                      >
                        <FiPlus />
                        Add
                      </button>
                    </div>
                  </div>

                  <CustomSelect
                    label="Code Question Type"
                    data={
                      codingQuestionTypeOptions
                    }
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    value={
                      questionData.code_question_types
                    }
                    defaultValue={
                      questionData.code_question_types
                    }
                    onSelect={(selected) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        code_question_types:
                          selected || null,
                      }))
                    }
                    width="100%"
                  />
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
                  <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
                    Configuration
                  </h2>

                  <CustomSelect
                    label="Difficulty"
                    data={difficultyOptions}
                    config={difficultyConfig}
                    value={
                      selectedDifficultyOption
                    }
                    defaultValue={
                      selectedDifficultyOption
                    }
                    onSelect={
                      handleDifficultySelect
                    }
                    width="100%"
                    isMulti={false}
                  />

                  {difficultyOptions.length ===
                    0 && (
                      <p className="text-xs text-amber-600">
                        No difficulty options were
                        returned by the API.
                      </p>
                    )}

                  <CustomSelect
                    label="Languages"
                    isMulti
                    data={languageOptions}
                    config={{
                      key: "value",
                      label: "label",
                    }}
                    value={questionData.languages}
                    defaultValue={
                      questionData.languages
                    }
                    onSelect={(selected) => {
                      const selectedLanguages =
                        selected || [];

                      setQuestionData((prev) => ({
                        ...prev,
                        languages:
                          selectedLanguages,
                      }));

                      const newTemplates = {
                        ...languageTemplates,
                      };

                      selectedLanguages.forEach(
                        (language) => {
                          if (
                            !Object.prototype.hasOwnProperty.call(
                              newTemplates,
                              language.value
                            )
                          ) {
                            newTemplates[
                              language.value
                            ] = "";
                          }
                        }
                      );

                      Object.keys(
                        newTemplates
                      ).forEach((languageKey) => {
                        const isStillSelected =
                          selectedLanguages.some(
                            (language) =>
                              language.value ===
                              languageKey
                          );

                        if (!isStillSelected) {
                          delete newTemplates[
                            languageKey
                          ];
                        }
                      });

                      setLanguageTemplates(
                        newTemplates
                      );
                    }}
                    width="100%"
                  />

                  {questionData.languages.length >
                    0 && (
                      <div className="pt-2 space-y-4">
                        <h3 className="text-sm font-semibold text-slate-800">
                          Code Templates per Language
                        </h3>

                        {questionData.languages.map(
                          (language) => (
                            <div
                              key={language.value}
                              className="space-y-1"
                            >
                              <label className="block text-sm font-medium text-slate-700">
                                {language.label}
                              </label>

                              <textarea
                                className="w-full border border-slate-300 rounded-md p-2 font-mono text-sm h-40 resize-none focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                                value={
                                  languageTemplates[
                                  language.value
                                  ] || ""
                                }
                                onChange={(
                                  event
                                ) =>
                                  setLanguageTemplates(
                                    (prev) => ({
                                      ...prev,
                                      [language.value]:
                                        event.target
                                          .value,
                                    })
                                  )
                                }
                                placeholder={`Enter template for ${language.label}`}
                              />
                            </div>
                          )
                        )}
                      </div>
                    )}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 mt-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 uppercase tracking-wide">
                      Test Cases (
                      {
                        questionData.testCases
                          .length
                      }
                      /10)
                    </label>

                    <p className="text-xs text-slate-500 mt-1">
                      Provide at least two test
                      cases. Maximum 10 allowed.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddTestCase}
                    className="text-sm font-medium text-sky-700 border border-sky-600 px-3 py-2 rounded-md flex items-center gap-1 hover:bg-sky-600 hover:text-white"
                  >
                    <FiPlus />
                    Add Test Case
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {questionData.testCases.map(
                    (testCase, index) => (
                      <div
                        key={index}
                        className="p-3 border border-slate-200 rounded-lg bg-slate-50 space-y-2"
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-sm text-slate-800">
                            Test Case {index + 1}
                          </h4>

                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700"
                            onClick={() =>
                              handleDeleteTestCase(
                                index
                              )
                            }
                          >
                            <FaRegTrashAlt />
                          </button>
                        </div>

                        <InputField
                          label="Input"
                          isTextarea
                          value={testCase.input}
                          onChange={(event) =>
                            handleChangeTestCase(
                              index,
                              "input",
                              event.target.value
                            )
                          }
                        />

                        <InputField
                          label="Expected Output"
                          isTextarea
                          value={
                            testCase.expected_output
                          }
                          onChange={(event) =>
                            handleChangeTestCase(
                              index,
                              "expected_output",
                              event.target.value
                            )
                          }
                        />
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <div className="w-full md:w-auto">
                  <Button
                    label="Save Changes"
                    onClick={handleSubmit}
                    isLoading={submitLoading}
                  />
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </RootLayout>
  );
}