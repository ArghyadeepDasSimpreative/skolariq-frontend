// import { useEffect, useState } from "react";
// import Button from "../../../components/Button";
// import RootLayout from "../../../components/RootLayout";
// import CustomSelect from "../../../components/Select";
// import TextEditor from "../../../components/TextEditor";
// import InputField from "../../../components/InputField";
// import { createCodingQuestion, fetchCodingQuestionTypes } from "../../../api/question/questionApi";
// import { toast } from "react-toastify";
// import { useNavigate } from "react-router-dom";
// import { FiPlus } from "react-icons/fi";
// import { FaRegTrashAlt } from "react-icons/fa";
// import { fetchInstitutes } from "../../../api/institute/instituteApi";
// import { getAllCodingLanguages } from "../../../api/languages/languagesApi";
// import Spinner from "../../../components/Spinner";

// const CreateChallenges = () => {
//   const navigate = useNavigate();
//   const [questionData, setQuestionData] = useState({
//     institute_id: "",
//     questionText: "",
//     questionTitle: "", // <-- new field
//     difficulty: "",
//     description: "",
//     languages: [],
//     marks: "",
//     testCases: [{ input: "", expected_output: "" }, { input: "", expected_output: "" }],
//     tags: ["default"],
//     code_question_types: [],
//     isPracticeQuestion: false    // <-- Add this
//   });

//   const [newTag, setNewTag] = useState("");
//   const [languageTemplates, setLanguageTemplates] = useState({});
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [institutes, setInstitutes] = useState([]);
//   const [languageOptions, setLanguageOptions] = useState([]);
//   const [codingQuestionTypeOptions, setCodingQuestionTypeOptions] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const difficultyLevels = [
//     { label: "Easy", value: "easy" },
//     { label: "Medium", value: "medium" },
//     { label: "Hard", value: "hard" },
//   ];

//   const handleChangeTestCase = (index, field, value) => {
//     setQuestionData(prev => {
//       const updatedTestCases = [...prev.testCases];
//       updatedTestCases[index][field] = value;
//       return { ...prev, testCases: updatedTestCases };
//     });
//   };

//   const handleAddTestCase = () => {
//     setQuestionData(prev => {
//       if (prev.testCases.length >= 10) {
//         toast.warn("Maximum 10 test cases allowed");
//         return prev;
//       }
//       return { ...prev, testCases: [...prev.testCases, { input: "", expected_output: "" }] };
//     });
//   };

//   const deleteTestCase = index => {
//     setQuestionData(prev => {
//       if (prev.testCases.length <= 2) {
//         toast.error("At least two test cases required");
//         return prev;
//       }
//       const updatedTestCases = prev.testCases.filter((_, i) => i !== index);
//       return { ...prev, testCases: updatedTestCases };
//     });
//   };

//   const handleInstituteSelect = value => {
//     setQuestionData(prev => ({ ...prev, institute_id: value.value }));
//   };

//   const handleAddTag = () => {
//     const trimmed = newTag.trim();
//     if (!trimmed) return;
//     if (questionData.tags.includes(trimmed)) {
//       toast.warn("Tag already added");
//       return;
//     }
//     setQuestionData(prev => ({ ...prev, tags: [...prev.tags, trimmed] }));
//     setNewTag("");
//   };

//   const handleDeleteTag = index => {
//     setQuestionData(prev => {
//       if (prev.tags.length <= 1) {
//         toast.error("At least one tag is required");
//         return prev;
//       }
//       const updatedTags = prev.tags.filter((_, i) => i !== index);
//       return { ...prev, tags: updatedTags };
//     });
//   };

//   const fetchInitialData = async () => {
//     try {
//       setLoading(true);
//       const [instRes, langRes, codeTypeRes] = await Promise.all([
//         fetchInstitutes(),
//         getAllCodingLanguages(),
//         fetchCodingQuestionTypes(),
//       ]);

//       if (instRes.success) setInstitutes([{ child_institute_id: 0, name: "Global" }, ...instRes.data.rows]);
//       if (langRes.success) setLanguageOptions(langRes.data.rows.map(l => ({ label: l.language, value: l.language })));
//       if (codeTypeRes.status === "success") setCodingQuestionTypeOptions(codeTypeRes.data);
//     } catch (err) {
//       console.error(err);
//       toast.error("Error fetching initial data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { fetchInitialData(); }, []);

//   const handleSubmit = async () => {
//     setSubmitLoading(true);
//     const errors = [];

//     questionData.testCases.forEach((tc, idx) => {
//       if (!tc.input || !tc.expected_output) errors.push(`Test case ${idx + 1}: input/output cannot be empty`);
//     });

//     if (!questionData.tags.length) errors.push("At least one tag is required");

//     questionData.languages.forEach(lang => {
//       if (!languageTemplates[lang.value]?.trim()) errors.push(`Code template for ${lang.label} cannot be empty`);
//     });

//     if (errors.length) {
//       toast.error(errors.join("\n"));
//       setSubmitLoading(false);
//       return;
//     }

//     const payload = {
//       questionText: questionData.questionText,
//       questionTitle: questionData.questionTitle, // <-- new field included
//       difficulty: questionData.difficulty,
//       description: questionData.description,
//       language: questionData.languages.map(l => l.value).join(","),
//       inputType: "",
//       outputType: "",
//       marks: questionData.marks,
//       institute_id: questionData.institute_id,
//       code_template: JSON.stringify(questionData.languages.map(lang => ({
//         language: lang.value,
//         template: languageTemplates[lang.value]
//       }))),
//       testCases: questionData.testCases,
//       tags: questionData.tags.join(","),
//       codeQuestionTypeId: questionData.code_question_types.value,
//       is_practice_question: questionData.isPracticeQuestion  // <-- Add this line
//     };


//     try {
//       await createCodingQuestion(payload);
//       toast.success("Coding question created successfully");
//       // navigate("/admin/challenges");
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to create coding question");
//     } finally {
//       setSubmitLoading(false);
//     }
//   };

//   if (loading) return <RootLayout title="Create Challenges"><div className="flex h-[30vh] w-full items-center justify-center"><Spinner /></div></RootLayout>;

//   const instituteConfig = { key: "child_institute_id", label: "name" };

//   return (
//     <RootLayout title="Create Challenges">
//       <div className="w-full py-6 px-4">
//         <CustomSelect data={institutes} config={instituteConfig} label="Select an Institute" onSelect={handleInstituteSelect} />

//         {questionData.institute_id ? (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mt-4">
//               <div className="space-y-4">
//                 <InputField // <-- NEW FIELD
//                   label="Question Title"
//                   value={questionData.questionTitle}
//                   onChange={e => setQuestionData(prev => ({ ...prev, questionTitle: e.target.value }))}
//                   placeholder="Enter question title"
//                 />
//                 <TextEditor label="Question Text" value={questionData.questionText} onChange={val => setQuestionData(prev => ({ ...prev, questionText: val }))} />
//                 <InputField label="Description" isTextarea value={questionData.description} onChange={e => setQuestionData(prev => ({ ...prev, description: e.target.value }))} />
//                 <InputField label="Marks per test case" value={questionData.marks} type="number" onChange={e => setQuestionData(prev => ({ ...prev, marks: e.target.value }))} />

//                 {/* Tags */}
//                 <div className="space-y-2">
//                   <label className="block font-medium text-gray-700">Tags</label>
//                   <div className="flex gap-2 flex-wrap">
//                     {questionData.tags.map((tag, idx) => (
//                       <div key={idx} className="flex items-center bg-blue-100 px-2 py-1 rounded">
//                         <span className="text-sm">{tag}</span>
//                         <button type="button" onClick={() => handleDeleteTag(idx)} className="ml-1 text-red-500 hover:text-red-700 cursor-pointer">
//                           <FaRegTrashAlt />
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                   <div className="flex gap-2 mt-2">
//                     <input
//                       type="text"
//                       value={newTag}
//                       onChange={e => setNewTag(e.target.value)}
//                       placeholder="Add new tag"
//                       className="border border-gray-400 rounded px-2 py-1 flex-1"
//                       onKeyDown={e => { if (e.key === "Enter") handleAddTag(); }}
//                     />
//                     <button type="button" onClick={handleAddTag} className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">
//                       <FiPlus /> Add
//                     </button>
//                   </div>
//                 </div>

//                 {/* Practice Question Checkbox */}
//                 <div className="flex items-center py-2">
//                   <input
//                     type="checkbox"
//                     id="practice-checkbox"
//                     checked={questionData.isPracticeQuestion}
//                     onChange={e => setQuestionData(prev => ({ ...prev, isPracticeQuestion: e.target.checked }))}
//                     className="mr-2 h-5 w-5"
//                   />
//                   <label htmlFor="practice-checkbox" className="text-md font-medium text-gray-700">
//                     Practice Question?
//                   </label>
//                 </div>


//                 {/* Code Question Types Multi-Select */}
//                 <CustomSelect
//                   label="Code Question Types"
//                   data={codingQuestionTypeOptions}
//                   config={{ key: "id", label: "name" }}
//                   defaultValue={questionData.code_question_types}
//                   onSelect={selected => setQuestionData(prev => ({ ...prev, code_question_types: selected || [] }))
//                   }
//                 />
//               </div>

//               <div className="space-y-4">
//                 <CustomSelect
//                   label="Difficulty"
//                   data={difficultyLevels}
//                   config={{ key: "value", label: "label" }}
//                   defaultValue={difficultyLevels.find(d => d.value === questionData.difficulty)}
//                   onSelect={selected => setQuestionData(prev => ({ ...prev, difficulty: selected.value }))}
//                 />

//                 <CustomSelect
//                   label="Languages"
//                   isMulti
//                   data={languageOptions}
//                   config={{ key: "value", label: "label" }}
//                   defaultValue={questionData.languages}
//                   onSelect={selected => {
//                     setQuestionData(prev => ({ ...prev, languages: selected || [] }));
//                     const newTemplates = { ...languageTemplates };
//                     (selected || []).forEach(lang => { if (!newTemplates[lang.value]) newTemplates[lang.value] = ""; });
//                     Object.keys(newTemplates).forEach(key => { if (!selected?.find(l => l.value === key)) delete newTemplates[key]; });
//                     setLanguageTemplates(newTemplates);
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Language Templates */}
//             {questionData.languages.length > 0 && (
//               <div className="mt-4 space-y-4">
//                 <h3 className="font-semibold text-gray-800 mb-2">Code Templates per Language</h3>
//                 {questionData.languages.map((lang, idx) => (
//                   <div key={idx} className="space-y-1">
//                     <label className="block font-medium text-gray-700">{lang.label}</label>
//                     <textarea
//                       className="w-full h-40 p-2 border border-gray-300 rounded-md font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
//                       value={languageTemplates[lang.value]}
//                       onChange={e => setLanguageTemplates(prev => ({ ...prev, [lang.value]: e.target.value }))}
//                       placeholder={`Enter code template for ${lang.label}`}
//                     />
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* Test Cases */}
//             <div className="mt-6">
//               <div className="flex items-center justify-between mb-2">
//                 <label className="text-md font-semibold text-gray-800">Test Cases ({questionData.testCases.length}/10)</label>
//                 <button onClick={handleAddTestCase} className="flex items-center gap-2 text-md font-medium text-blue-600 border border-blue-600 px-4 py-2 rounded hover:bg-blue-600 hover:text-white transition-all duration-200 cursor-pointer">
//                   <FiPlus className="text-lg" /> Add Test Case
//                 </button>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                 {questionData.testCases.map((tc, idx) => (
//                   <div key={idx} className="p-3 border border-gray-400 rounded bg-slate-50 space-y-2">
//                     <div className="flex justify-between w-full">
//                       <h4 className="text-sm font-bold text-gray-700">Test Case {idx + 1}</h4>
//                       <button className="bg-red-500 text-white hover:bg-red-300 hover:text-red-500 transition-all duration-300 cursor-pointer px-1 py-2 rounded-sm" onClick={() => deleteTestCase(idx)}>
//                         <FaRegTrashAlt />
//                       </button>
//                     </div>
//                     <InputField label="Input" isTextarea value={tc.input} onChange={e => handleChangeTestCase(idx, "input", e.target.value)} />
//                     <InputField label="Expected Output" isTextarea value={tc.expected_output} onChange={e => handleChangeTestCase(idx, "expected_output", e.target.value)} />
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="mt-6">
//               <Button label="Submit" onClick={handleSubmit} isLoading={submitLoading} />
//             </div>
//           </>
//         ) : (
//           <p className="inline-block bg-slate-300 p-4 rounded-md text-md text-black">Please select an institute first.</p>
//         )}
//       </div>
//     </RootLayout>
//   );
// };

// export default CreateChallenges;

import { useEffect, useState } from "react";
import Button from "../../../components/Button";
import RootLayout from "../../../components/RootLayout";
import CustomSelect from "../../../components/Select";
import TextEditor from "../../../components/TextEditor";
import InputField from "../../../components/InputField";
import {
  createCodingQuestion,
  fetchCodingQuestionTypes,
} from "../../../api/question/questionApi";
import { getAllSubscriptions } from "../../../api/subscriptions/subscriptionApi";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import { FaRegTrashAlt } from "react-icons/fa";
import { fetchInstitutes } from "../../../api/institute/instituteApi";
import { getAllCodingLanguages } from "../../../api/languages/languagesApi";
import Spinner from "../../../components/Spinner";

const CreateChallenges = () => {
  const navigate = useNavigate();
  const [questionData, setQuestionData] = useState({
    institute_id: "",
    questionText: "",
    questionTitle: "",
    difficulty: "",
    description: "",
    languages: [],
    marks: "",
    testCases: [
      { input: "", expected_output: "" },
      { input: "", expected_output: "" },
    ],
    tags: ["default"],
    code_question_types: [],
    isPracticeQuestion: false,
    subscription_id: "", // selected subscription
  });

  const [newTag, setNewTag] = useState("");
  const [languageTemplates, setLanguageTemplates] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);
  const [institutes, setInstitutes] = useState([]);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [codingQuestionTypeOptions, setCodingQuestionTypeOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // subscription-related state
  const [subscriptions, setSubscriptions] = useState([]);
  const [isPersonalSubscription, setIsPersonalSubscription] = useState(false);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);

  const difficultyLevels = [
    { label: "Easy", value: "easy" },
    { label: "Medium", value: "medium" },
    { label: "Hard", value: "hard" },
  ];

  const handleChangeTestCase = (index, field, value) => {
    setQuestionData((prev) => {
      const updatedTestCases = [...prev.testCases];
      updatedTestCases[index][field] = value;
      return { ...prev, testCases: updatedTestCases };
    });
  };

  const handleAddTestCase = () => {
    setQuestionData((prev) => {
      if (prev.testCases.length >= 10) {
        toast.warn("Maximum 10 test cases allowed");
        return prev;
      }
      return {
        ...prev,
        testCases: [...prev.testCases, { input: "", expected_output: "" }],
      };
    });
  };

  const deleteTestCase = (index) => {
    setQuestionData((prev) => {
      if (prev.testCases.length <= 2) {
        toast.error("At least two test cases required");
        return prev;
      }
      const updatedTestCases = prev.testCases.filter((_, i) => i !== index);
      return { ...prev, testCases: updatedTestCases };
    });
  };

  // when institute changes, also resolve is_personal_subscription and fetch subscriptions if needed
  const handleInstituteSelect = async (value) => {
    const selectedId = value.value;
    setQuestionData((prev) => ({
      ...prev,
      institute_id: selectedId,
      subscription_id: "", // reset subscription selection when institute changes
    }));

    const selectedInstitute = institutes.find(
      (inst) => inst.child_institute_id === selectedId
    );

    const personalFlag = !!selectedInstitute?.is_personal_subscription;
    setIsPersonalSubscription(personalFlag);

    if (personalFlag) {
      try {
        setSubscriptionsLoading(true);
        const res = await getAllSubscriptions(selectedId);
        if (res.success) {
          // res.data is array like the sample you sent
          setSubscriptions(res.data || []);
        } else {
          setSubscriptions([]);
          toast.error("Failed to load subscriptions");
        }
      } catch (e) {
        console.error(e);
        setSubscriptions([]);
        toast.error("Error fetching subscriptions");
      } finally {
        setSubscriptionsLoading(false);
      }
    } else {
      setSubscriptions([]);
    }
  };

  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (questionData.tags.includes(trimmed)) {
      toast.warn("Tag already added");
      return;
    }
    setQuestionData((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
    setNewTag("");
  };

  const handleDeleteTag = (index) => {
    setQuestionData((prev) => {
      if (prev.tags.length <= 1) {
        toast.error("At least one tag is required");
        return prev;
      }
      const updatedTags = prev.tags.filter((_, i) => i !== index);
      return { ...prev, tags: updatedTags };
    });
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [instRes, langRes, codeTypeRes] = await Promise.all([
        fetchInstitutes(),
        getAllCodingLanguages(),
        fetchCodingQuestionTypes(),
      ]);

      if (instRes.success)
        setInstitutes([
          { child_institute_id: 0, name: "Global", is_personal_subscription: false },
          ...instRes.data.rows,
        ]);

      if (langRes.success)
        setLanguageOptions(
          langRes.data.rows.map((l) => ({
            label: l.language,
            value: l.language,
          }))
        );

      if (codeTypeRes.status === "success")
        setCodingQuestionTypeOptions(codeTypeRes.data);
    } catch (err) {
      console.error(err);
      toast.error("Error fetching initial data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleSubmit = async () => {
    setSubmitLoading(true);
    const errors = [];

    questionData.testCases.forEach((tc, idx) => {
      if (!tc.input || !tc.expected_output)
        errors.push(`Test case ${idx + 1}: input/output cannot be empty`);
    });

    if (!questionData.tags.length) errors.push("At least one tag is required");

    questionData.languages.forEach((lang) => {
      if (!languageTemplates[lang.value]?.trim())
        errors.push(`Code template for ${lang.label} cannot be empty`);
    });

    // if personal subscription is required, enforce selection
    if (isPersonalSubscription && !questionData.subscription_id) {
      errors.push("Please select a subscription");
    }

    if (errors.length) {
      toast.error(errors.join("\n"));
      setSubmitLoading(false);
      return;
    }

    const payload = {
      questionText: questionData.questionText,
      questionTitle: questionData.questionTitle,
      difficulty: questionData.difficulty,
      description: questionData.description,
      language: questionData.languages.map((l) => l.value).join(","),
      inputType: "",
      outputType: "",
      marks: questionData.marks,
      institute_id: questionData.institute_id,
      code_template: JSON.stringify(
        questionData.languages.map((lang) => ({
          language: lang.value,
          template: languageTemplates[lang.value],
        }))
      ),
      testCases: questionData.testCases,
      tags: questionData.tags.join(","),
      codeQuestionTypeId: questionData.code_question_types.value,
      is_practice_question: questionData.isPracticeQuestion,
    };

    // send subscription_id if present
    if (questionData.subscription_id) {
      payload.subscription_id = questionData.subscription_id;
    }

    try {
      await createCodingQuestion(payload);
      toast.success("Coding question created successfully");
      setTimeout(() => {
        navigate("/admin/challenges");
      }, 1000);
    } catch (err) {
      console.error(err);
      toast.error("Failed to create coding question");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading)
    return (
      <RootLayout title="Create Challenges">
        <div className="flex h-[30vh] w-full items-center justify-center bg-white">
          <Spinner />
        </div>
      </RootLayout>
    );

  const instituteConfig = { key: "child_institute_id", label: "name" };

  const selectedInstituteOption = questionData.institute_id
    ? {
      value: questionData.institute_id,
      label:
        institutes.find(
          (inst) => inst.child_institute_id === questionData.institute_id
        )?.name || "",
    }
    : null;

  // subscription select config + selected option
  const subscriptionConfig = { key: "id", label: "name" };

  const selectedSubscriptionOption = questionData.subscription_id
    ? {
      value: questionData.subscription_id,
      label:
        subscriptions.find((s) => s.id === Number(questionData.subscription_id))
          ?.name || "",
    }
    : null;

  return (
    <RootLayout title="Create Challenges">
      <div className="w-full px-4 py-6 bg-white">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                New Coding Challenge
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Configure metadata, templates, and test cases for a new coding
                question.
              </p>
            </div>
          </div>

          {/* Institute + (conditional) subscription selector */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
            <CustomSelect
              data={institutes}
              config={instituteConfig}
              label="Institute"
              onSelect={handleInstituteSelect}
              value={selectedInstituteOption}
              width="100%"
            />
            {!questionData.institute_id && (
              <p className="mt-3 inline-flex items-center text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                Please select an institute to configure challenge details.
              </p>
            )}

            {questionData.institute_id && isPersonalSubscription && (
              <div className="mt-4">
                <CustomSelect
                  data={subscriptions}
                  config={subscriptionConfig}
                  label="Subscription"
                  onSelect={(selected) =>
                    setQuestionData((prev) => ({
                      ...prev,
                      subscription_id: selected?.value || "",
                    }))
                  }
                  value={selectedSubscriptionOption}
                  width="100%"
                  isDisabled={subscriptionsLoading}
                />
                {subscriptionsLoading && (
                  <p className="mt-2 text-xs text-slate-500">
                    Loading subscriptions...
                  </p>
                )}
              </div>
            )}
          </div>

          {questionData.institute_id && (
            <>
              {/* Main layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left column */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-4">
                  <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
                    Question Details
                  </h2>

                  <InputField
                    label="Question Title"
                    value={questionData.questionTitle}
                    onChange={(e) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        questionTitle: e.target.value,
                      }))
                    }
                    placeholder="Enter question title"
                  />

                  <TextEditor
                    label="Question Text"
                    value={questionData.questionText}
                    onChange={(val) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        questionText: val,
                      }))
                    }
                  />

                  <InputField
                    label="Description / Notes"
                    isTextarea
                    value={questionData.description}
                    onChange={(e) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Optional description or constraints"
                  />

                  <InputField
                    label="Marks per test case"
                    value={questionData.marks}
                    type="number"
                    onChange={(e) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        marks: e.target.value,
                      }))
                    }
                  />

                  {/* Tags */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Tags
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {questionData.tags.map((tag, idx) => (
                        <div
                          key={idx}
                          className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-1 rounded-full text-xs"
                        >
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTag(idx)}
                            className="text-slate-500 hover:text-red-500"
                          >
                            <FaRegTrashAlt className="text-xs" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 mt-1">
                      <input
                        type="text"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Add new tag"
                        className="border border-slate-300 rounded-md px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-sky-600 text-white rounded-md text-sm font-medium hover:bg-sky-700 transition-colors"
                      >
                        <FiPlus className="text-sm" />
                        Add tag
                      </button>
                    </div>
                  </div>

                  {/* Practice checkbox */}
                  <div className="flex items-center pt-2">
                    <input
                      type="checkbox"
                      id="practice-checkbox"
                      checked={questionData.isPracticeQuestion}
                      onChange={(e) =>
                        setQuestionData((prev) => ({
                          ...prev,
                          isPracticeQuestion: e.target.checked,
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

                  {/* Code Question Type */}
                  <div className="pt-2">
                    <CustomSelect
                      label="Code Question Type"
                      data={codingQuestionTypeOptions}
                      config={{ key: "id", label: "name" }}
                      defaultValue={questionData.code_question_types}
                      onSelect={(selected) =>
                        setQuestionData((prev) => ({
                          ...prev,
                          code_question_types: selected || [],
                        }))
                      }
                      width="100%"
                    />
                  </div>
                </div>

                {/* Right column */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 shadow-sm space-y-5">
                  <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
                    Configuration
                  </h2>

                  <CustomSelect
                    label="Difficulty"
                    data={difficultyLevels}
                    config={{ key: "value", label: "label" }}
                    defaultValue={difficultyLevels.find(
                      (d) => d.value === questionData.difficulty
                    )}
                    onSelect={(selected) =>
                      setQuestionData((prev) => ({
                        ...prev,
                        difficulty: selected.value,
                      }))
                    }
                    width="100%"
                  />

                  <CustomSelect
                    label="Languages"
                    isMulti
                    data={languageOptions}
                    config={{ key: "value", label: "label" }}
                    defaultValue={questionData.languages}
                    onSelect={(selected) => {
                      setQuestionData((prev) => ({
                        ...prev,
                        languages: selected || [],
                      }));
                      const newTemplates = { ...languageTemplates };
                      (selected || []).forEach((lang) => {
                        if (!newTemplates[lang.value]) newTemplates[lang.value] = "";
                      });
                      Object.keys(newTemplates).forEach((key) => {
                        if (!selected?.find((l) => l.value === key)) {
                          delete newTemplates[key];
                        }
                      });
                      setLanguageTemplates(newTemplates);
                    }}
                    width="100%"
                  />

                  {questionData.languages.length > 0 && (
                    <div className="pt-2 space-y-4">
                      <h3 className="text-sm font-semibold text-slate-800">
                        Code Templates per Language
                      </h3>
                      {questionData.languages.map((lang, idx) => (
                        <div key={idx} className="space-y-1">
                          <label className="block text-sm font-medium text-slate-700">
                            {lang.label}
                          </label>
                          <textarea
                            className="w-full h-40 p-2 border border-slate-300 rounded-md font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                            value={languageTemplates[lang.value]}
                            onChange={(e) =>
                              setLanguageTemplates((prev) => ({
                                ...prev,
                                [lang.value]: e.target.value,
                              }))
                            }
                            placeholder={`Enter starter template for ${lang.label}`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Test cases */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 md:p-6 mt-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
                      Test Cases
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Provide at least two test cases. Maximum 10 allowed.
                    </p>
                  </div>
                  <button
                    onClick={handleAddTestCase}
                    className="inline-flex items-center gap-2 text-sm font-medium text-sky-700 border border-sky-600 px-3 py-2 rounded-md hover:bg-sky-600 hover:text-white transition-colors"
                  >
                    <FiPlus className="text-base" />
                    Add test case ({questionData.testCases.length}/10)
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {questionData.testCases.map((tc, idx) => (
                    <div
                      key={idx}
                      className="p-3 border border-slate-200 rounded-lg bg-slate-50 space-y-2"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-semibold text-slate-800">
                          Test Case {idx + 1}
                        </h4>
                        <button
                          type="button"
                          className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 text-xs"
                          onClick={() => deleteTestCase(idx)}
                        >
                          <FaRegTrashAlt />
                        </button>
                      </div>
                      <InputField
                        label="Input"
                        isTextarea
                        value={tc.input}
                        onChange={(e) =>
                          handleChangeTestCase(idx, "input", e.target.value)
                        }
                      />
                      <InputField
                        label="Expected Output"
                        isTextarea
                        value={tc.expected_output}
                        onChange={(e) =>
                          handleChangeTestCase(
                            idx,
                            "expected_output",
                            e.target.value
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end mt-6">
                <div className="w-full md:w-auto">
                  <Button
                    label="Create Challenge"
                    onClick={handleSubmit}
                    isLoading={submitLoading}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </RootLayout>
  );
};

export default CreateChallenges;

