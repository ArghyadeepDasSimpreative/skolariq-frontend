// import React, { useEffect, useState } from 'react';
// import Button from '../../../components/Button';
// import InputField from '../../../components/InputField';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import CustomSelect from '../../../components/Select';
// import Spinner from '../../../components/Spinner';
// import { toast } from 'react-toastify';
// import { createQuestion, fetchCodingQuestions } from '../../../api/question/questionApi';
// import { useNavigate } from 'react-router-dom';
// import { FaRegTrashAlt } from "react-icons/fa";
// import { fetchLevel } from '../../../api/level/levelApi';
// import MultiLevelSubjectSelect from '../../../components/MultiLevelSubjectSelect';
// import RootLayout from '../../../components/RootLayout';
// import TextEditor from '../../../components/TextEditor';
// import { FiMinimize2 } from "react-icons/fi";
// import { IoMdExpand } from "react-icons/io";
// import MediaUploader from '../../../components/MediaUploader';
// import ModalComponent from '../../../components/Modal';
// import MediaGallery from '../../../components/MediaGallery';
// import { getMediaFilesByType } from '../../../api/media/mediaApi';
// import { BeatLoader } from "react-spinners";
// import CodeQuestionViewr from '../../../components/CodeQuestionViewer';

// const CreateQuestions = () => {
//   const [questions, setQuestions] = useState([{
//     question_text: '',
//     question_type: '',
//     question_title: "",
//     difficulty: '',
//     marks: '',
//     options: ['', ''],
//     correct_answer: '',
//     answer_explanation_text: '',
//     minimised: false,
//     negative_marks: "",
//     weightage: "",
//     tags: [""],
//     question_context_type: "",
//     child_questions: [
//       {
//         child_question_text: "",
//         child_question_type: "", // "MCQ", "fill", or "multiple_correct"
//         // child_question_explanation_text: "",
//         child_question_options: ["", ""], // for MCQ and multiple correct types
//         child_question_correct_answer: "",
//         child_question_marks: "",
//         child_question_weightage: "",
//         child_question_negative_marks: "",
//         child_question_explanation_text: "",
//       }
//     ],
//     test_cases: [{
//       input: "",
//       output: "",
//     },
//     {
//       input: "",
//       output: "",
//     }]
//   }]);
//   const [error, setError] = useState('');
//   const [institutes, setInstitutes] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedInstitute, setSelectedInstitute] = useState(null);
//   const [levelTree, setLevelTree] = useState([]);
//   const [submitDisabled, setSubmitDisabled] = useState(false);
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [selectedLevels, setSelectedLevels] = useState({});
//   const [galleryModal, setGalleryModal] = useState(false);
//   const [mediaFiles, setMediaFiles] = useState([]);
//   const [videoGalleryLoading, setVideoGalleryLoading] = useState(false);
//   const [audioGalleryLoading, setAudioGalleryLoading] = useState(false);
//   const [codingQuestions, setCodingQuestions] = useState([]);
//   const [selectedCodingQuestions, setSelectedCodingQuestions] = useState([]);
//   const [tempCodingQuestionId, setTempCodingQuestionId] = useState(null);

//   const navigate = useNavigate();

//   const contextTypes = [
//     {
//       id: 1, label: "Image", value: "image"
//     },
//     { id: 2, label: "Video", value: "video" },
//     {
//       id: 3, label: "Textual", value: "textual"
//     }
//   ]
//   const [codeQuestionsModalOpen, setCodeQuestionsModalOpen] = useState(false)

//   const questionTypes = [
//     { label: "MCQ", value: "MCQ" },
//     { label: "Fill in the blanks", value: "fill" },
//     { label: "Multiple correct option", value: "multiple_correct" },
//     { label: "Grouped Question", value: "grouped" }
//   ]

//   const contextTypeConfig = { label: "label", key: "value" }

//   const config = { label: 'name', key: 'child_institute_id' };

//   const fetchInitialData = async () => {
//     try {
//       setLoading(true);
//       const [instituteResponse, levelResponse, codingQuestionsResponse] = await Promise.all([
//         fetchInstitutes(),
//         fetchLevel(),
//         fetchCodingQuestions()
//       ]);

//       if (instituteResponse.success) {
//         setInstitutes([{ child_institute_id: 0, name: "Global" }, ...instituteResponse.data.rows]);
//       }
//       if (levelResponse.success) {
//         setLevelTree(levelResponse.data.tree);
//       }
//       if (codingQuestionsResponse.success) {
//         console.log(codingQuestionsResponse);
//         setCodingQuestions(codingQuestionsResponse.data.rows);
//       }
//     } catch (err) {
//       setError(err.message);
//       console.error('Error fetching initial data:', err);
//     } finally {
//       setLoading(false);
//     }
//   };


//   const handleChange = (index, field, value) => {
//     setQuestions(prevQuestions =>
//       prevQuestions.map((q, i) =>
//         i === index
//           ? {
//             ...q,
//             [field]: value,
//           }
//           : q
//       )
//     );
//   };


//   const addOption = (questionIndex) => {
//     const updatedQuestions = [...questions];
//     updatedQuestions[questionIndex].options.push('');
//     setQuestions(updatedQuestions);
//   };

//   const handleOptionChange = (questionIndex, optionIndex, value) => {
//     setQuestions(prevQuestions => {
//       return prevQuestions.map((q, i) => {
//         console.log("hihihihi", q)
//         if (i !== questionIndex) return q;

//         const updatedOptions = [...q.options];
//         updatedOptions[optionIndex] = value;

//         return {
//           ...q,
//           options: updatedOptions
//         };
//       });
//     });
//   };

//   const addQuestion = () => {
//     setQuestions([
//       ...questions,
//       {
//         question_text: '',
//         question_type: '',
//         question_title: "",
//         difficulty: '',
//         marks: '',
//         options: ['', ''],
//         correct_answer: '',
//         answer_explanation_text: '',
//         weightage: "",
//         negative_marks: "",
//         order_id: 1,
//         tags: [""],
//         question_context_type: "",
//         child_questions: [
//           {
//             child_question_text: "",
//             child_question_type: "", // "MCQ", "fill", or "multiple_correct"
//             // child_question_explanation_text: "",
//             child_question_options: ["", ""], // for MCQ and multiple correct types
//             child_question_correct_answer: "",
//             child_question_marks: "",
//             child_question_weightage: "",
//             child_question_negative_marks: "",
//             child_question_explanation_text: "",
//           }
//         ]
//       },
//     ]);
//     toast.info(`One new question added. Total question number is ${questions.length + 1}`);
//   };

//   const addChildQuestion = (index) => {
//     setQuestions(prevQuestions =>
//       prevQuestions.map((q, i) => {
//         if (i !== index) return q;

//         const newChild = {
//           child_question_text: "",
//           child_question_type: "",
//           // child_question_explanation_text: "",
//           child_question_options: ["", ""],
//           child_question_correct_answer: "",
//           child_question_marks: "",
//           child_question_weightage: ""
//         };

//         return {
//           ...q,
//           child_questions: [...q.child_questions, newChild]
//         };
//       })
//     );
//     toast.success("New sub question added under question " + (index + 1));
//   };

//   const deleteOption = (questionIndex, optionIndex) => {
//     console.log(optionIndex)
//     setQuestions(prevQuestions =>
//       prevQuestions.map((question, qIndex) => {
//         if (qIndex === questionIndex) {
//           const updatedOptions = question.options.filter((_, idx) => idx !== optionIndex);
//           return {
//             ...question,
//             options: updatedOptions,
//           };
//         }
//         return question;
//       })
//     );
//   };

//   const handleCorrectAnswerChange = (qIndex, selectedOption) => {
//     setQuestions(prev => {
//       const updated = [...prev];
//       updated[qIndex].correct_answer = selectedOption;
//       return updated;
//     });
//   };

//   const handleMultiCorrectChange = (qIndex, option, isChecked) => {
//     setQuestions(prev => {
//       const updated = [...prev];
//       const existing = Array.isArray(updated[qIndex].correct_answer)
//         ? [...updated[qIndex].correct_answer]
//         : [];

//       if (isChecked) {
//         updated[qIndex].correct_answer = [...new Set([...existing, option])];
//       } else {
//         updated[qIndex].correct_answer = existing.filter(item => item !== option);
//       }

//       return updated;
//     });
//   };

//   const deleteQuestionFromList = (indexToDelete) => {
//     setQuestions(prevQuestions =>
//       prevQuestions.filter((_, index) => index !== indexToDelete)
//     );
//   };

//   const deleteChildQuestion = (questionIndex, childIndex) => {
//     setQuestions(prevQuestions =>
//       prevQuestions.map((q, i) => {
//         if (i !== questionIndex) return q;

//         const updatedChildren = q.child_questions.filter((_, ci) => ci !== childIndex);

//         return {
//           ...q,
//           child_questions: updatedChildren
//         };
//       })
//     );
//   };

//   const handleChildQuestionChange = (questionIndex, childIndex, field, value) => {
//     console.log("enerting not allowed", field)
//     setQuestions(prevQuestions =>
//       prevQuestions.map((q, i) => {
//         if (i !== questionIndex) return q;

//         else {
//           const updatedChildQuestions = q.child_questions.map((child, ci) => {
//             if (ci !== childIndex) return child;
//             else {
//               return {
//                 ...child,
//                 [field]: value
//               };
//             }
//           });

//           return {
//             ...q,
//             child_questions: updatedChildQuestions
//           };
//         } s
//       })
//     );
//   };

//   const addOptionToChildQuestion = (questionIndex, childIndex) => {
//     setQuestions((prevQuestions) => {
//       return prevQuestions.map((q, i) => {
//         if (i !== questionIndex) return q;

//         const updatedChildQuestions = q.child_questions.map((child, ci) => {
//           if (ci !== childIndex) return child;

//           return {
//             ...child,
//             child_question_options: [...child.child_question_options, ""]
//           };
//         });

//         return {
//           ...q,
//           child_questions: updatedChildQuestions
//         };
//       });
//     });
//   };


//   const handleChildMultiCorrectChange = (questionIndex, childIndex, optionValue, isChecked) => {
//     setQuestions((prevQuestions) => {
//       const updatedQuestions = [...prevQuestions];
//       const childQuestion = updatedQuestions[questionIndex].child_questions[childIndex];

//       // Ensure correct_answer is an array
//       if (!Array.isArray(childQuestion.child_question_correct_answer)) {
//         childQuestion.child_question_correct_answer = [];
//       }

//       if (isChecked) {
//         console.log("questionIndex", questionIndex, "childIndex", childIndex, "optionValue", optionValue, "checked", isChecked)
//         if (!childQuestion.child_question_correct_answer.includes(optionValue)) {
//           childQuestion.child_question_correct_answer = [
//             ...childQuestion.child_question_correct_answer,
//             optionValue
//           ];
//         }
//       } else {
//         childQuestion.child_question_correct_answer = childQuestion.child_question_correct_answer.filter(
//           (opt) => opt !== optionValue
//         );
//       }

//       updatedQuestions[questionIndex].child_questions[childIndex] = childQuestion;
//       return updatedQuestions;
//     });
//   };

//   const handleChildOptionChange = (questionIndex, childIndex, optionIndex, newValue) => {
//     setQuestions((prevQuestions) => {
//       const updatedQuestions = [...prevQuestions];
//       const childQuestion = updatedQuestions[questionIndex].child_questions[childIndex];

//       // Make sure the options array exists
//       if (!Array.isArray(childQuestion.child_question_options)) {
//         childQuestion.child_question_options = [];
//       }

//       childQuestion.child_question_options[optionIndex] = newValue;

//       // Update the state
//       updatedQuestions[questionIndex].child_questions[childIndex] = childQuestion;
//       return updatedQuestions;
//     });
//   };

//   const handleChildCorrectAnswerChange = (questionIndex, childIndex, selectedOption) => {
//     setQuestions((prevQuestions) => {
//       const updatedQuestions = [...prevQuestions];
//       updatedQuestions[questionIndex].child_questions[childIndex].child_question_correct_answer = selectedOption;
//       return updatedQuestions;
//     });
//   };

//   const deleteChildOption = (index, childIndex, optIndex) => {
//     setQuestions(prevQuestions => {
//       const updatedQuestions = [...prevQuestions];
//       const childOptions = updatedQuestions[index].child_questions[childIndex].child_question_options;

//       // Remove the option at the specified index
//       childOptions.splice(optIndex, 1);

//       // Also update the correct answer if it becomes invalid
//       const correctAnswer = updatedQuestions[index].child_questions[childIndex].child_question_correct_answer;
//       if (Array.isArray(correctAnswer)) {
//         updatedQuestions[index].child_questions[childIndex].child_question_correct_answer = correctAnswer.filter(opt => opt !== childOptions[optIndex]);
//       } else if (correctAnswer === childOptions[optIndex]) {
//         updatedQuestions[index].child_questions[childIndex].child_question_correct_answer = "";
//       }

//       return updatedQuestions;
//     });
//   };

//   const handleTagChange = (index, tagIndex, value) => {
//     setQuestions(prev => {
//       const updated = [...prev];
//       if (!updated[index].tags) updated[index].tags = [];
//       updated[index].tags[tagIndex] = value;

//       return updated;
//     });
//   };


//   const handleAddTag = (index) => {
//     setQuestions(prev => {
//       const updated = [...prev];
//       const question = { ...updated[index] };

//       if (!Array.isArray(question.tags)) {
//         question.tags = [];
//       }

//       question.tags = [...question.tags, ''];
//       updated[index] = question;
//       return updated;
//     });
//   };

//   const handleDeleteTag = (index, tagIndex) => {
//     setQuestions(prev => {
//       const updated = [...prev];
//       const question = { ...updated[index] };

//       console.log("updated is ", updated, " and questio is ", question, " and tagIndex is ", tagIndex);

//       if (Array.isArray(question.tags)) {
//         console.log("tags is array")
//         question.tags = question.tags.filter((_, i) => i !== tagIndex);
//       }

//       updated[index] = question;
//       console.log("after deletion the updated is ", updated)
//       return updated;
//     });
//   }

//   const validateAll = () => {
//     if (selectedInstitute.length < 1) {
//       toast.error("Please select an institute");
//       return false;
//     }

//     if (Object.keys(selectedLevels).length <= 0) {
//       toast.error("Please select level");
//       return false;
//     }

//     console.log("questions are ", questions)

//     for (let i = 0; i < questions.length; i++) {

//       const q = questions[i];
//       console.log("question group is ", q)

//       let baseFields;

//       if (q.question_type === "grouped") {
//         baseFields = ['question_text', "question_title", 'question_type', 'difficulty', 'question_context_type', 'tags'];
//       }
//       else if (q.question_type == "code") {
//         baseFields = ['question_type', 'difficulty', 'marks', 'question_context_type', 'tags'];
//       }
//       else baseFields = ['question_text', "question_title", 'question_type', 'difficulty', 'marks', 'question_context_type', 'tags'];

//       for (const key of baseFields) {
//         if (!q[key] || q[key].toString().trim() === '') {
//           toast.error(`Missing value for '${key}' in question ${i + 1}`);
//           return false;
//         }
//       }

//       if (q.question_type !== 'grouped' && q.question_type !== 'code') {
//         if (!q.correct_answer || q.correct_answer.toString().trim() === '') {
//           toast.error(`Missing correct answer in question ${i + 1}`);
//           return false;
//         }

//         if ((q.question_type === 'MCQ' || q.question_type === 'multiple_correct')) {
//           if (!q.options || q.options.length < 2 || q.options.some(opt => opt.trim() === '')) {
//             toast.error(`Question ${i + 1} must have at least two non-empty options.`);
//             return false;
//           }
//         }
//       } else {
//         if (q.question_type == "grouped") {
//           // Grouped question - validate sub questions
//           if (!q.child_questions || q.child_questions.length === 0) {
//             toast.error(`Question ${i + 1} must have at least one sub question.`);
//             return false;
//           }

//           for (let j = 0; j < q.child_questions.length; j++) {
//             const child = q.child_questions[j];
//             const childFields = [
//               'child_question_text',
//               'child_question_type',
//               'child_question_marks',
//               'child_question_weightage',
//               'child_question_negative_marks',
//               'child_question_explanation_text'
//             ];

//             for (const field of childFields) {
//               if (!child[field] || child[field].toString().trim() === '') {
//                 toast.error(`Missing '${field}' in sub question ${j + 1} of question ${i + 1}`);
//                 return false;
//               }
//             }

//             // Validate options and correct answer if type requires it
//             if (child.child_question_type === 'MCQ' || child.child_question_type === 'multiple_correct') {
//               if (!child.child_question_options || child.child_question_options.length < 2 || child.child_question_options.some(opt => opt.trim() === '')) {
//                 toast.error(`sub question ${j + 1} of question ${i + 1} must have at least two non-empty options.`);
//                 return false;
//               }

//               if (!child.child_question_correct_answer || child.child_question_correct_answer.length === 0) {
//                 toast.error(`Missing correct answer in sub question ${j + 1} of question ${i + 1}`);
//                 return false;
//               }
//             }
//           }
//         }

//       }
//     }

//     return true;
//   };


//   // const handleSubmit = async (e) => {
//   //   try {
//   //     e.preventDefault();
//   //     setSubmitDisabled(true);
//   //     setSubmitLoading(true);

//   //     if (!validateAll()) return;

//   //     const user_id = JSON.parse(localStorage.getItem("userData")).user_id;

//   //     const formattedQuestions = questions.map((q, idx) => {
//   //       return {
//   //         question_text: q.question_text,
//   //         question_type: q.question_type,
//   //         question_title: q.question_title,
//   //         difficulty: q.difficulty,
//   //         code_question_id: q.question_type == "code" ? q.code_question_id : null,
//   //         question_context_type: q.question_context_type,
//   //         tag: q.tags.length > 1 ? q.tags.join(",") : q.tags[0],
//   //         marks: q.question_type == "grouped" ? null : parseFloat(q.marks || 0),
//   //         weightage: q.question_type == "grouped" ? null : parseFloat(q.weightage || 0),
//   //         negative_marks: q.question_type == "grouped" ? null : parseFloat(q.negative_marks || 0),
//   //         flag: false,
//   //         order_number: idx + 1,
//   //         answers: (q.question_type == "MCQ" || q.question_type == "multiple_correct") ? q.options : null,
//   //         correct_answer: Array.isArray(q.correct_answer) ? q.correct_answer : [q.correct_answer],
//   //         answer_explanation_text: q.answer_explanation_text,
//   //         answer_explanation_image: "",
//   //         child_questions: q.question_type == "grouped" ? q.child_questions.map(question => ({
//   //           question_text: question.child_question_text,
//   //           question_type: question.child_question_type,
//   //           marks: parseFloat(question.child_question_marks || 0),
//   //           weightage: parseFloat(question.child_question_weightage || 0),
//   //           negative_marks: parseFloat(question.child_question_negative_marks || 0),
//   //           explanation_text: question.child_question_explanation_text,
//   //           answers: question.child_question_options,
//   //           correct_answer: Array.isArray(question.child_question_correct_answer) ? question.child_question_correct_answer : [question.child_question_correct_answer],
//   //           answer_explanation_text: question.child_question_explanation_text,
//   //         })
//   //         )
//   //           :
//   //           null
//   //       };
//   //     });

//   //     const payload = {
//   //       user_id,
//   //       institute_ids: selectedInstitute.map(institute => institute.value),
//   //       levels: selectedLevels,
//   //       questions: formattedQuestions
//   //     };

//   //     console.log("Final Payload:", payload);
//   //     const response = await createQuestion(payload);
//   //     if (response.success) {
//   //       toast.success("Questions created successfully.");
//   //       setTimeout(() => navigate("/admin/questions"), 1000);
//   //     }
//   //   } catch (err) {
//   //     console.error(err);
//   //     toast.error("Question creation failed.");
//   //   } finally {
//   //     setSubmitDisabled(false);
//   //     setSubmitLoading(false);
//   //   }
//   // };

//   const handleSubmit = async (e) => {
//     try {
//       e.preventDefault();
//       setSubmitDisabled(true);
//       setSubmitLoading(true);

//       if (!validateAll()) {
//         setSubmitDisabled(false);
//         setSubmitLoading(false);
//         return;
//       }

//       const user_id = JSON.parse(localStorage.getItem("userData")).user_id;

//       // ---- VALIDATION FOR EACH QUESTION (INCLUDING GROUPED CHILD QUESTIONS) ----
//       const allErrors = [];

//       questions.forEach((q, qIndex) => {
//         const qNumber = qIndex + 1;
//         const missing = [];

//         if (!q.question_text || String(q.question_text).trim() === "") {
//           missing.push("Question text");
//         }
//         if (!q.question_type || String(q.question_type).trim() === "") {
//           missing.push("Question type");
//         }
//         if (!q.question_title || String(q.question_title).trim() === "") {
//           missing.push("Question title");
//         }
//         if (!q.difficulty || String(q.difficulty).trim() === "") {
//           missing.push("Difficulty");
//         }
//         if (!q.tags || !Array.isArray(q.tags) || q.tags.length === 0) {
//           missing.push("Tag");
//         }

//         if (q.question_type !== "grouped") {
//           if (q.marks === "" || q.marks === null || Number.isNaN(Number(q.marks))) {
//             missing.push("Marks");
//           }
//           if (
//             q.weightage === "" ||
//             q.weightage === null ||
//             Number.isNaN(Number(q.weightage))
//           ) {
//             missing.push("Weightage");
//           }
//           if (
//             q.negative_marks === "" ||
//             q.negative_marks === null ||
//             Number.isNaN(Number(q.negative_marks))
//           ) {
//             missing.push("Negative marks");
//           }
//         }

//         const type = (q.question_type || "").toLowerCase();
//         if (
//           (type === "mcq" || type === "multiple_correct") &&
//           (!Array.isArray(q.options) || q.options.length === 0)
//         ) {
//           missing.push("Options");
//         }

//         const mainCorrect = q.correct_answer;
//         const hasCorrect =
//           Array.isArray(mainCorrect)
//             ? mainCorrect.length > 0
//             : !!(mainCorrect || "").toString().trim();
//         if (!hasCorrect) {
//           missing.push("Correct answer");
//         }

//         if (!q.answer_explanation_text || String(q.answer_explanation_text).trim() === "") {
//           missing.push("Explanation");
//         }

//         if (missing.length > 0) {
//           allErrors.push(
//             `Question ${qNumber}: ${missing.join(", ")} ${missing.length > 1 ? "are" : "is"
//             } required.`
//           );
//         }

//         // Child questions if grouped
//         if (q.question_type === "grouped" && Array.isArray(q.child_questions)) {
//           q.child_questions.forEach((child, cIndex) => {
//             const childMissing = [];
//             const label = `Question ${qNumber} – Sub-question ${cIndex + 1}`;

//             if (
//               !child.child_question_text ||
//               String(child.child_question_text).trim() === ""
//             ) {
//               childMissing.push("Question text");
//             }

//             if (
//               !child.child_question_type ||
//               String(child.child_question_type).trim() === ""
//             ) {
//               childMissing.push("Question type");
//             }

//             const childType = (child.child_question_type || "").toLowerCase();
//             if (
//               (childType === "mcq" || childType === "multiple_correct") &&
//               (!Array.isArray(child.child_question_options) ||
//                 child.child_question_options.length === 0)
//             ) {
//               childMissing.push("Options");
//             }

//             const childCorrect = child.child_question_correct_answer;
//             const hasChildCorrect =
//               Array.isArray(childCorrect)
//                 ? childCorrect.length > 0
//                 : !!(childCorrect || "").toString().trim();
//             if (!hasChildCorrect) {
//               childMissing.push("Correct answer");
//             }

//             if (
//               child.child_question_marks === "" ||
//               child.child_question_marks === null ||
//               Number.isNaN(Number(child.child_question_marks))
//             ) {
//               childMissing.push("Marks");
//             }

//             if (
//               child.child_question_negative_marks === "" ||
//               child.child_question_negative_marks === null ||
//               Number.isNaN(Number(child.child_question_negative_marks))
//             ) {
//               childMissing.push("Negative marks");
//             }

//             if (
//               child.child_question_weightage === "" ||
//               child.child_question_weightage === null ||
//               Number.isNaN(Number(child.child_question_weightage))
//             ) {
//               childMissing.push("Weightage");
//             }

//             if (
//               !child.child_question_explanation_text ||
//               String(child.child_question_explanation_text).trim() === ""
//             ) {
//               childMissing.push("Explanation");
//             }

//             if (childMissing.length > 0) {
//               allErrors.push(
//                 `${label}: ${childMissing.join(", ")} ${childMissing.length > 1 ? "are" : "is"
//                 } required.`
//               );
//             }
//           });
//         }
//       });

//       if (allErrors.length > 0) {
//         toast.error(allErrors.join(" "));
//         setSubmitDisabled(false);
//         setSubmitLoading(false);
//         return;
//       }

//       // ---- BUILD PAYLOAD AFTER VALIDATION PASSES ----
//       const formattedQuestions = questions.map((q, idx) => {
//         return {
//           question_text: q.question_text,
//           question_type: q.question_type,
//           question_title: q.question_title,
//           difficulty: q.difficulty,
//           code_question_id: q.question_type == "code" ? q.code_question_id : null,
//           question_context_type: q.question_context_type,
//           tag: q.tags.length > 1 ? q.tags.join(",") : q.tags[0],
//           marks: q.question_type == "grouped" ? null : parseFloat(q.marks || 0),
//           weightage: q.question_type == "grouped" ? null : parseFloat(q.weightage || 0),
//           negative_marks:
//             q.question_type == "grouped" ? null : parseFloat(q.negative_marks || 0),
//           flag: false,
//           order_number: idx + 1,
//           answers:
//             q.question_type == "MCQ" || q.question_type == "multiple_correct"
//               ? q.options
//               : null,
//           correct_answer: Array.isArray(q.correct_answer)
//             ? q.correct_answer
//             : [q.correct_answer],
//           answer_explanation_text: q.answer_explanation_text,
//           answer_explanation_image: "",
//           child_questions:
//             q.question_type == "grouped"
//               ? q.child_questions.map((question) => ({
//                 question_text: question.child_question_text,
//                 question_type: question.child_question_type,
//                 marks: parseFloat(question.child_question_marks || 0),
//                 weightage: parseFloat(question.child_question_weightage || 0),
//                 negative_marks: parseFloat(
//                   question.child_question_negative_marks || 0
//                 ),
//                 explanation_text: question.child_question_explanation_text,
//                 answers: question.child_question_options,
//                 correct_answer: Array.isArray(
//                   question.child_question_correct_answer
//                 )
//                   ? question.child_question_correct_answer
//                   : [question.child_question_correct_answer],
//                 answer_explanation_text: question.child_question_explanation_text,
//               }))
//               : null,
//         };
//       });

//       const payload = {
//         user_id,
//         institute_ids: selectedInstitute.map((institute) => institute.value),
//         levels: selectedLevels,
//         questions: formattedQuestions,
//       };

//       console.log("Final Payload:", payload);
//       const response = await createQuestion(payload);
//       if (response.success) {
//         toast.success("Questions created successfully.");
//         setTimeout(() => navigate("/admin/questions"), 1000);
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Question creation failed.");
//     } finally {
//       setSubmitDisabled(false);
//       setSubmitLoading(false);
//     }
//   };


//   const handleInstituteSelect = (institute) => {
//     console.log("institute is ", institute)
//     setSelectedInstitute(institute);
//   };

//   const openMediaGallery = async (param) => {
//     try {
//       if (param == 2) {
//         setAudioGalleryLoading(true);
//       }
//       else {
//         setVideoGalleryLoading(true);
//       }
//       const response = await getMediaFilesByType(param);
//       setMediaFiles(response.result);
//     }
//     catch (err) {

//     }
//     finally {
//       setGalleryModal(true);
//       setAudioGalleryLoading(false);
//       setVideoGalleryLoading(false);
//     }
//   }

//   const handleAddTestCase = (questionIndex) => {
//     setQuestions(prevQuestions => {
//       const updatedQuestions = [...prevQuestions];
//       console.log(updatedQuestions[questionIndex])
//       updatedQuestions[questionIndex].test_cases.push({
//         input: "",
//         output: ""
//       });
//       return (updatedQuestions);
//     });
//   };

//   const getCodingQuestionWithId = (questionId) => {
//     let questionFound = selectedCodingQuestions.find(question => question.questionId == questionId);
//     return questionFound;
//   }

//   useEffect(() => {
//     fetchInitialData();
//   }, []);


//   useEffect(() => {
//     const isInvalid = questions.some(question => {
//       const {
//         question_text,
//         question_title,
//         question_type,
//         difficulty,
//         marks,
//         options,
//         correct_answer,
//         // answer_explanation_text,
//         negative_marks,
//         weightage,
//         tags,
//         question_context_type,
//         child_questions
//       } = question;

//       // Check main question fields (always)
//       if (
//         !question_text ||
//         !question_type ||
//         !question_title ||
//         !difficulty ||
//         !marks ||
//         !Array.isArray(options) || options.some(opt => !opt) ||
//         !correct_answer ||
//         // !answer_explanation_text ||
//         !negative_marks ||
//         !weightage ||
//         !question_context_type ||
//         !Array.isArray(tags) || tags.some(tag => !tag)
//       ) {
//         return true;
//       }

//       // Only validate child_questions if grouped
//       if (question_type === "grouped") {
//         return child_questions.some(child => {
//           const {
//             child_question_text,
//             child_question_type,
//             child_question_options,
//             child_question_correct_answer,
//             child_question_marks,
//             child_question_weightage,
//             child_question_negative_marks,
//             child_question_explanation_text
//           } = child;

//           return (
//             !child_question_text ||
//             !child_question_type ||
//             !Array.isArray(child_question_options) || child_question_options.some(opt => !opt) ||
//             !child_question_correct_answer ||
//             !child_question_marks ||
//             !child_question_weightage ||
//             !child_question_negative_marks ||
//             !child_question_explanation_text
//           );
//         });
//       }

//       return false;
//     });

//     setSubmitDisabled(isInvalid);
//   }, [questions]);

//   const showCodeQuestions = (questionId) => {
//     setCodeQuestionsModalOpen(true);
//     setTempCodingQuestionId(questionId);
//   }

//   const handleCodingQuestionselect = (selectedCodingQuestion, questionIndex) => {
//     setQuestions(prevQuestions => {
//       const updatedQuestions = [...prevQuestions];

//       if (updatedQuestions[questionIndex]) {
//         updatedQuestions[questionIndex] = {
//           ...updatedQuestions[questionIndex],
//           question_text: selectedCodingQuestion.question,
//           code_question_id: selectedCodingQuestion.id,
//         };
//       }

//       return updatedQuestions;
//     });

//     setCodeQuestionsModalOpen(false);
//   };

//   const getSelectedInstitutelabels = () => {
//     return selectedInstitute.map(institute => institute.label).join(", ")
//   }

//   console.log("questionssssssssssss ", questions)
//   return (

//     <RootLayout title={"Create Questions"}>
//       {loading ? (
//         <div role="status" className="flex items-center justify-center col-span-full py-10">
//           <Spinner />
//         </div>
//       ) : (
//         <>
//           <ModalComponent isOpen={galleryModal} onClose={() => setGalleryModal(false)}>
//             <MediaGallery files={mediaFiles} onClose={() => setGalleryModal(false)} />
//           </ModalComponent>
//           <ModalComponent isOpen={codeQuestionsModalOpen} onClose={() => setCodeQuestionsModalOpen(false)}>
//             <CodeQuestionViewr questions={codingQuestions} onConfirm={(question) => handleCodingQuestionselect(question, tempCodingQuestionId)} />
//           </ModalComponent>
//           <div className="flex items-start justify-between">
//             <div className="flex flex-col justify-between gap-3 items-start">
//               <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} isMulti value={selectedInstitute} />
//               {selectedInstitute && (
//                 <div className='flex flex-col gap-2 items-start my-2'>
//                   <span className='text-sm'>Adding questions for</span>
//                   <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
//                     {getSelectedInstitutelabels()}
//                   </span>
//                 </div>
//               )}
//               {
//                 <div className='flex flex-wrap gap-4'>
//                   <MultiLevelSubjectSelect levelTree={levelTree} onChange={setSelectedLevels} />
//                 </div>
//               }
//             </div>

//             <Button label="Add More Question" onClick={addQuestion} className="ml-auto" variant="primary" />

//           </div>
//           <form onSubmit={handleSubmit} className="mt-4 space-y-8">
//             {questions.map((q, index) => (
//               <div key={index} className="border border-orange-600 rounded-md p-4 shadow-sm space-y-4 bg-orange-100">
//                 <div className='flex justify-between w-full items-center'>
//                   <h3 className="font-semibold text-lg">Question {index + 1}</h3>
//                   <div className='flex justify-between items-center gap-2'>
//                     <button type='button' className={` flex justify-between items-center ${questions.length > 1 ? "bg-red-500 text-red-200 hover:bg-red-200 hover:text-red-500 cursor-pointer" : "bg-gray-500 text-gray-200 cursor-not-allowed"}  transition-all duration-200 rounded-sm px-2 py-1 gap-2`} onClick={() => deleteQuestionFromList(index)}>
//                       <FaRegTrashAlt />
//                       <span>Delete</span>
//                     </button>
//                     <button type='button' className={`cursor-pointer flex justify-between items-center ${q.minimised ? "bg-blue-500 text-blue-200 hover:bg-blue-200 hover:text-blue-500 cursor-pointer" : "bg-orange-500 text-orange-200 hover:bg-orange-200 hover:text-orange-500"}  transition-all duration-200 rounded-sm px-2 py-1 gap-2`} onClick={() => { handleChange(index, "minimised", !q.minimised) }}>
//                       {q.minimised ? <IoMdExpand /> : <FiMinimize2 />}
//                       <span>{q.minimised ? "Expand" : "Minimize"}</span>
//                     </button>
//                   </div>
//                 </div>


//                 {
//                   q.minimised ? <div className='mt-3 inline-flex justify-center items-center gap-2 bg-orange-200 text-white px-3 py-1 rounded-md text-sm mx-auto'>
//                     <span className='text-lg'>Question is minimized</span>
//                     <FiMinimize2 className='text-2xl' />
//                   </div> :
//                     <>
//                       <TextEditor label={"Question Title"} value={q.question_title}
//                         onChange={(val) => handleChange(index, "question_title", val)}
//                       />
//                       {q.question_type != "code" ? <TextEditor
//                         label="Question Text"
//                         value={q.question_text}
//                         onChange={(val) => handleChange(index, 'question_text', val)}
//                       />
//                         :
//                         <p className='p-2 bg-white rounded-md border border-slate-300 inline-block mb-4'>
//                           {
//                             q.question_text ? q.question_text : "Please select a coding question to see it"
//                           }
//                         </p>
//                       }
//                       <div className='flex flex-col gap-2'>
//                         <MediaUploader type="video" onUploadSuccess={(file) => openMediaGallery(3)} label={"Attach Video"} />
//                         <button type='button' className='bg-slate-100 w-[180px] text-sm border border-slate-400 cursor-pointer rounded-md py-2 px-2' onClick={() => openMediaGallery(3)}>{videoGalleryLoading ? <BeatLoader size={8} /> : "Choose from library"} </button>
//                       </div>
//                       <div className='flex flex-col gap-2'>
//                         <MediaUploader type='audio' onUploadSuccess={file => openMediaGallery(2)} label={"Attach Audio"} />
//                         <button type='button' className='bg-slate-100 w-[180px] text-sm border border-slate-400 cursor-pointer rounded-md py-2 px-2' onClick={() => openMediaGallery(2)}>{audioGalleryLoading ? <BeatLoader size={8} /> : "Choose from library"}</button>
//                       </div>
//                       <CustomSelect
//                         data={questionTypes}
//                         config={{ label: 'label', key: 'value' }}
//                         label="Question Type"
//                         value={q.question_type ? { label: q.question_type, value: q.question_type } : null}
//                         onSelect={(val) => handleChange(index, 'question_type', val.value)}
//                       />
//                       {/* {
//                   !q.question_type ? <span className="mb-5">Please selecet questoin type</span>
//                     :
//                     q.question_type == "MCQ" ? <span className="mb-5">Please select one option to proceed</span>
//                       :
//                       q.question_type == "multiple_correct" ? <span className="mb-5">Please select the option(s) to proceed</span>
//                         :
//                         <span className="mb-5">Please fill the correct answer</span>
//                 } */}
//                       {
//                         q.question_type == "code" && (
//                           <Button onClick={() => showCodeQuestions(index)} label={"Show Code Questions"} />
//                         )
//                       }
//                       < CustomSelect
//                         data={[{ label: "Easy", value: "Easy" }, { label: "Medium", value: "Medium" }, { label: "Hard", value: "Hard" }]}
//                         config={{ label: 'label', key: 'value' }}
//                         label="Difficulty"
//                         value={q.difficulty ? { label: q.difficulty, value: q.difficulty } : null}
//                         onSelect={(val) => handleChange(index, 'difficulty', val.value)}
//                       />

//                       <CustomSelect data={contextTypes}
//                         config={contextTypeConfig}
//                         label={"Please select the context type"}
//                         onSelect={(val) => handleChange(index, 'question_context_type', val.value)}
//                       />
//                       {
//                         !q.question_type && <p className='bg-orange-300 p-4 rounded-md text-md max-w-[40vw] my-3'>Please select the question type to see the option(s)</p>
//                       }

//                       {(q.question_type === 'MCQ' || q.question_type === "multiple_correct") && (
//                         <>
//                           <div className='grid grid-cols-2 gap-10'>
//                             {q.options.map((opt, optIndex) => {
//                               const isSelected =
//                                 q.question_type === "MCQ"
//                                   ? q.correct_answer === opt
//                                   : Array.isArray(q.correct_answer) && q.correct_answer.includes(opt);

//                               return (
//                                 <div key={optIndex} className='flex gap-5 justify-start items-center'>
//                                   <TextEditor
//                                     label={`Option ${optIndex + 1}`}
//                                     value={opt}
//                                     onChange={(val) => handleOptionChange(index, optIndex, val)}
//                                   />

//                                   {/* Tooltip Wrapper */}
//                                   <div className="relative group">
//                                     <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
//                                       Select as correct answer
//                                     </div>

//                                     {q.question_type === "MCQ" ? (
//                                       <input
//                                         type="radio"
//                                         name={`correct_option_${index}`}
//                                         value={opt}
//                                         checked={q.correct_answer === opt}
//                                         onChange={() => handleCorrectAnswerChange(index, opt)}
//                                         className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
//                                       />
//                                     ) : (
//                                       <input
//                                         type="checkbox"
//                                         name={`correct_option_${index}_${optIndex}`}
//                                         value={opt}
//                                         checked={Array.isArray(q.correct_answer) && q.correct_answer.includes(opt)}
//                                         onChange={(e) => handleMultiCorrectChange(index, opt, e.target.checked)}
//                                         className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
//                                       />
//                                     )}
//                                   </div>

//                                   <FaRegTrashAlt
//                                     className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${isSelected
//                                       ? "text-gray-400 bg-gray-200 cursor-not-allowed"
//                                       : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
//                                       }`}
//                                     onClick={() => {
//                                       if (!isSelected) deleteOption(index, optIndex);
//                                     }}
//                                   />
//                                 </div>
//                               );
//                             })}

//                           </div>
//                           <Button label="Add Option" type="button" onClick={() => addOption(index)} className="mt-2" />
//                         </>
//                       )}


//                       {
//                         (q.question_type == "fill") && (
//                           <TextEditor
//                             label="Correct Answer"
//                             value={q.correct_answer}
//                             onChange={(val) => handleChange(index, 'correct_answer', val)}

//                           />
//                         )
//                       }
//                       {
//                         q.question_type == "grouped" && (
//                           <div className='flex flex-col gap-6'>
//                             {
//                               q.child_questions?.map((childQ, childIndex) => (
//                                 <div key={childIndex} className='border border-orange-700 rounded-md p-8 shadow-sm space-y-4 bg-orange-300'>
//                                   <div className='flex justify-between w-full items-center'>
//                                     <h3 className="font-semibold text-sm">Sub question {childIndex + 1}</h3>
//                                     <button
//                                       type='button'
//                                       className={`flex justify-between items-center ${q.child_questions.length > 1
//                                         ? "bg-red-500 text-red-200 hover:bg-red-200 hover:text-red-500 cursor-pointer"
//                                         : "bg-gray-500 text-gray-200 cursor-not-allowed"} transition-all duration-200 rounded-sm px-2 py-1 gap-2`}
//                                       onClick={() => deleteChildQuestion(index, childIndex)}
//                                       disabled={q.child_questions.length <= 1}
//                                     >
//                                       <FaRegTrashAlt />
//                                       <span>Delete</span>
//                                     </button>
//                                   </div>

//                                   <TextEditor
//                                     label="Sub Question Text"
//                                     value={childQ.child_question_text}
//                                     onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_text', val)}
//                                   />

//                                   <CustomSelect
//                                     data={[
//                                       { label: "MCQ", value: "MCQ" },
//                                       { label: "Fill in the blanks", value: "fill" },
//                                       { label: "Multiple correct option", value: "multiple_correct" }
//                                     ]}
//                                     config={{ label: 'label', key: 'value' }}
//                                     label="Sub Question Type"
//                                     value={childQ.child_question_type ? { label: childQ.child_question_type, value: childQ.child_question_type } : null}
//                                     onSelect={(val) => handleChildQuestionChange(index, childIndex, 'child_question_type', val.value)}
//                                   />

//                                   {(childQ.child_question_type === 'MCQ' || childQ.child_question_type === "multiple_correct") && (
//                                     <>
//                                       {childQ.child_question_options.map((opt, optIndex) => {
//                                         const isSelected =
//                                           childQ.child_question_type === "MCQ"
//                                             ? childQ.child_question_correct_answer === opt
//                                             : Array.isArray(childQ.child_question_correct_answer) && childQ.child_question_correct_answer.includes(opt);

//                                         return (
//                                           <div key={optIndex} className='flex gap-5 justify-start items-center'>
//                                             <TextEditor
//                                               label={`Option ${optIndex + 1}`}
//                                               value={opt}
//                                               onChange={(val) => handleChildOptionChange(index, childIndex, optIndex, val)}
//                                             />

//                                             <div className="relative group">
//                                               <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
//                                                 Select as correct answer
//                                               </div>

//                                               {childQ.child_question_type === "MCQ" ? (
//                                                 <input
//                                                   type="radio"
//                                                   name={`correct_option_${index}_${childIndex}`}
//                                                   value={opt}
//                                                   checked={childQ.child_question_correct_answer === opt}
//                                                   onChange={() => handleChildCorrectAnswerChange(index, childIndex, opt)}
//                                                   className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
//                                                 />
//                                               ) : (
//                                                 <input
//                                                   type="checkbox"
//                                                   name={`correct_option_${index}_${childIndex}_${optIndex}`}
//                                                   value={opt}
//                                                   checked={Array.isArray(childQ.child_question_correct_answer) && childQ.child_question_correct_answer.includes(opt)}
//                                                   onChange={(e) => handleChildMultiCorrectChange(index, childIndex, opt, e.target.checked)}
//                                                   className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
//                                                 />
//                                               )}
//                                             </div>

//                                             <FaRegTrashAlt
//                                               className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${isSelected
//                                                 ? "text-gray-400 bg-gray-200 cursor-not-allowed"
//                                                 : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
//                                                 }`}
//                                               onClick={() => {
//                                                 if (!isSelected) deleteChildOption(index, childIndex, optIndex);
//                                               }}
//                                             />
//                                           </div>
//                                         );
//                                       })}
//                                       <Button label="Add Option" type="button" onClick={() => addOptionToChildQuestion(index, childIndex)} className="mt-2" />
//                                     </>
//                                   )}

//                                   {childQ.child_question_type === "fill" && (
//                                     <TextEditor
//                                       label="Correct Answer for the sub question"
//                                       value={childQ.child_question_correct_answer}
//                                       onChange={(val) =>
//                                         handleChildCorrectAnswerChange(index, childIndex, "child_question_correct_answer", val)
//                                       }
//                                     />
//                                   )}


//                                   {/* <TextEditor
//                                     label="Sub question Explanation Text"
//                                     value={childQ.child_question_explanation_text}
//                                     onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_explanation_text', val)}
//                                   /> */}

//                                   <InputField
//                                     label="Sub Question Marks"
//                                     name="child_question_marks"
//                                     type="number"
//                                     value={childQ.child_question_marks}
//                                     onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_marks', e.target.value)}
//                                   />

//                                   <InputField
//                                     label="Sub Question Weightage"
//                                     type="number"
//                                     name="child_question_weightage"
//                                     value={childQ.child_question_weightage}
//                                     onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_weightage', e.target.value)}
//                                   />

//                                   <InputField
//                                     label="Sub Question Negative Marks"
//                                     type="number"
//                                     name="child_question_negative_marks"
//                                     value={childQ.child_question_negative_marks}
//                                     onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_negative_marks', e.target.value)}
//                                   />
//                                   <TextEditor
//                                     label="Sub Question Exaplanation Text"
//                                     value={childQ.child_question_explanation_text}
//                                     onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_explanation_text', val)}
//                                   />
//                                 </div>

//                               ))
//                             }
//                           </div>
//                         )

//                       }
//                       {
//                         q.question_type == "grouped" && <Button label="Add Sub Question" type="button" onClick={() => addChildQuestion(index)} className="mt-2" />
//                       }


//                       <TextEditor
//                         label="Answer Explanation Text"
//                         value={q.answer_explanation_text}
//                         onChange={(val) => handleChange(index, 'answer_explanation_text', val)}
//                       />
//                       {
//                         q.question_type == "grouped" ? <span className="my-8 text-lg font-semibold">Grouped question's marks are only for the sub questions.</span> :
//                           <>
//                             <InputField label="Marks" name="marks" type="number" value={q.marks} onChange={(e) => handleChange(index, 'marks', e.target.value)} />
//                             <InputField label="Weightage" type="number" name="weightage" value={q.weightage} onChange={(e) => handleChange(index, 'weightage', e.target.value)} />
//                             <InputField label="Negative Marks" type="number" name="negative_marks" value={q.negative_marks} onChange={(e) => handleChange(index, 'negative_marks', e.target.value)} />
//                           </>
//                       }
//                       <div className='"flex flex-col justify-between gap-2 items-start my-2'>
//                         <div className="flex justify-between items-center">
//                           <p className=''>Add tags</p>

//                         </div>
//                         <div className='grid grid-cols-3 gap-5 mb-4'>
//                           {
//                             q.tags.map((tag, tagIndex) =>
//                               <div className='flex justify-start items-center gap-4'>
//                                 <InputField label={`Tag ${tagIndex + 1}`} type='text' name="tags" value={tag} onChange={(e) => handleTagChange(index, tagIndex, e.target.value)} />
//                                 <FaRegTrashAlt
//                                   className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${q.tags.length < 2
//                                     ? "text-gray-400 bg-gray-200 cursor-not-allowed"
//                                     : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
//                                     }`}
//                                   onClick={() => {
//                                     console.log("tagIndex is ", tagIndex, " and q.tags.length is ", q.tags.length)
//                                     if (q.tags.length > 1) {
//                                       handleDeleteTag(index, tagIndex);
//                                     }
//                                   }}
//                                 />
//                               </div>)
//                           }
//                         </div>
//                         <Button label={"Add new tag"} type='button' variant='text' onClick={() => handleAddTag(index)} className="text-sm" />
//                       </div>

//                     </>
//                 }


//                 {/* <InputField label="Question Order" type='number' name="order_id" value={q.order_id} onChange={(e) => handleChange(index, 'order_id', e.target.value)} /> */}

//               </div>
//             ))}
//             {error && <p className="text-red-600 font-semibold text-sm mt-2 text-center">{error}</p>}
//             <div className="text-right">
//               <Button type="submit" label="Submit All Questions" isLoading={submitLoading} variant="primary" />

//             </div>
//           </form>
//         </>
//       )
//       }
//     </RootLayout >
//   );
// };

// export default CreateQuestions;

import React, { useEffect, useState } from 'react';
import Button from '../../../components/Button';
import InputField from '../../../components/InputField';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import CustomSelect from '../../../components/Select';
import Spinner from '../../../components/Spinner';
import { toast } from 'react-toastify';
import { createQuestion, fetchCodingQuestions } from '../../../api/question/questionApi';
import { useNavigate } from 'react-router-dom';
import { FaRegTrashAlt } from "react-icons/fa";
import { fetchLevel } from '../../../api/level/levelApi';
import MultiLevelSubjectSelect from '../../../components/MultiLevelSubjectSelect';
import RootLayout from '../../../components/RootLayout';
import TextEditor from '../../../components/TextEditor';
import { FiMinimize2 } from "react-icons/fi";
import { IoMdExpand } from "react-icons/io";
import MediaUploader from '../../../components/MediaUploader';
import ModalComponent from '../../../components/Modal';
import MediaGallery from '../../../components/MediaGallery';
import { getMediaFilesByType } from '../../../api/media/mediaApi';
import { BeatLoader } from "react-spinners";
import CodeQuestionViewr from '../../../components/CodeQuestionViewer';
import { MdOutlineAddCircleOutline } from "react-icons/md";
import { HiOutlineTag } from "react-icons/hi";
import { BsCodeSquare } from "react-icons/bs";
import { RiQuestionLine } from "react-icons/ri";
import { TbListCheck } from "react-icons/tb";

const CreateQuestions = () => {
  const [questions, setQuestions] = useState([{
    question_text: '',
    question_type: '',
    question_title: "",
    difficulty: '',
    marks: '',
    options: ['', ''],
    correct_answer: '',
    answer_explanation_text: '',
    minimised: false,
    negative_marks: "",
    weightage: "",
    tags: [""],
    question_context_type: "",
    child_questions: [
      {
        child_question_text: "",
        child_question_type: "",
        child_question_options: ["", ""],
        child_question_correct_answer: "",
        child_question_marks: "",
        child_question_weightage: "",
        child_question_negative_marks: "",
        child_question_explanation_text: "",
      }
    ],
    test_cases: [{
      input: "",
      output: "",
    },
    {
      input: "",
      output: "",
    }]
  }]);
  const [error, setError] = useState('');
  const [institutes, setInstitutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInstitute, setSelectedInstitute] = useState(null);
  const [levelTree, setLevelTree] = useState([]);
  const [submitDisabled, setSubmitDisabled] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [selectedLevels, setSelectedLevels] = useState({});
  const [galleryModal, setGalleryModal] = useState(false);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [videoGalleryLoading, setVideoGalleryLoading] = useState(false);
  const [audioGalleryLoading, setAudioGalleryLoading] = useState(false);
  const [codingQuestions, setCodingQuestions] = useState([]);
  const [selectedCodingQuestions, setSelectedCodingQuestions] = useState([]);
  const [tempCodingQuestionId, setTempCodingQuestionId] = useState(null);

  const navigate = useNavigate();

  const contextTypes = [
    { id: 1, label: "Image", value: "image" },
    { id: 2, label: "Video", value: "video" },
    { id: 3, label: "Textual", value: "textual" }
  ];
  const [codeQuestionsModalOpen, setCodeQuestionsModalOpen] = useState(false);

  const questionTypes = [
    { label: "MCQ", value: "MCQ" },
    { label: "Fill in the blanks", value: "fill" },
    { label: "Multiple correct option", value: "multiple_correct" },
    { label: "Grouped Question", value: "grouped" }
  ];

  const contextTypeConfig = { label: "label", key: "value" };
  const config = { label: 'name', key: 'child_institute_id' };

  // ─── Gate logic ───────────────────────────────────────────────────────────────
  // selectedLevels is an object; we require at least 2 keys (level-1 and level-2)
  const hasInstitute = selectedInstitute && selectedInstitute.length > 0;
  const hasRequiredLevels = Object.keys(selectedLevels).length >= 2;
  const canShowQuestions = hasInstitute && hasRequiredLevels;
  // ──────────────────────────────────────────────────────────────────────────────

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [instituteResponse, levelResponse, codingQuestionsResponse] = await Promise.all([
        fetchInstitutes(),
        fetchLevel(),
        fetchCodingQuestions()
      ]);

      if (instituteResponse.success) {
        setInstitutes([{ child_institute_id: 0, name: "Global" }, ...instituteResponse.data.rows]);
      }
      if (levelResponse.success) {
        setLevelTree(levelResponse.data.tree);
      }
      if (codingQuestionsResponse.success) {
        console.log(codingQuestionsResponse);
        setCodingQuestions(codingQuestionsResponse.data.rows);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (index, field, value) => {
    setQuestions(prevQuestions =>
      prevQuestions.map((q, i) =>
        i === index ? { ...q, [field]: value } : q
      )
    );
  };

  const addOption = (questionIndex) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options.push('');
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setQuestions(prevQuestions => {
      return prevQuestions.map((q, i) => {
        console.log("hihihihi", q);
        if (i !== questionIndex) return q;
        const updatedOptions = [...q.options];
        updatedOptions[optionIndex] = value;
        return { ...q, options: updatedOptions };
      });
    });
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text: '',
        question_type: '',
        question_title: "",
        difficulty: '',
        marks: '',
        options: ['', ''],
        correct_answer: '',
        answer_explanation_text: '',
        weightage: "",
        negative_marks: "",
        order_id: 1,
        tags: [""],
        question_context_type: "",
        child_questions: [
          {
            child_question_text: "",
            child_question_type: "",
            child_question_options: ["", ""],
            child_question_correct_answer: "",
            child_question_marks: "",
            child_question_weightage: "",
            child_question_negative_marks: "",
            child_question_explanation_text: "",
          }
        ]
      },
    ]);
    toast.info(`One new question added. Total question number is ${questions.length + 1}`);
  };

  const addChildQuestion = (index) => {
    setQuestions(prevQuestions =>
      prevQuestions.map((q, i) => {
        if (i !== index) return q;
        const newChild = {
          child_question_text: "",
          child_question_type: "",
          child_question_options: ["", ""],
          child_question_correct_answer: "",
          child_question_marks: "",
          child_question_weightage: ""
        };
        return { ...q, child_questions: [...q.child_questions, newChild] };
      })
    );
    toast.success("New sub question added under question " + (index + 1));
  };

  const deleteOption = (questionIndex, optionIndex) => {
    console.log(optionIndex);
    setQuestions(prevQuestions =>
      prevQuestions.map((question, qIndex) => {
        if (qIndex === questionIndex) {
          const updatedOptions = question.options.filter((_, idx) => idx !== optionIndex);
          return { ...question, options: updatedOptions };
        }
        return question;
      })
    );
  };

  const handleCorrectAnswerChange = (qIndex, selectedOption) => {
    setQuestions(prev => {
      const updated = [...prev];
      updated[qIndex].correct_answer = selectedOption;
      return updated;
    });
  };

  const handleMultiCorrectChange = (qIndex, option, isChecked) => {
    setQuestions(prev => {
      const updated = [...prev];
      const existing = Array.isArray(updated[qIndex].correct_answer)
        ? [...updated[qIndex].correct_answer]
        : [];
      if (isChecked) {
        updated[qIndex].correct_answer = [...new Set([...existing, option])];
      } else {
        updated[qIndex].correct_answer = existing.filter(item => item !== option);
      }
      return updated;
    });
  };

  const deleteQuestionFromList = (indexToDelete) => {
    setQuestions(prevQuestions =>
      prevQuestions.filter((_, index) => index !== indexToDelete)
    );
  };

  const deleteChildQuestion = (questionIndex, childIndex) => {
    setQuestions(prevQuestions =>
      prevQuestions.map((q, i) => {
        if (i !== questionIndex) return q;
        const updatedChildren = q.child_questions.filter((_, ci) => ci !== childIndex);
        return { ...q, child_questions: updatedChildren };
      })
    );
  };

  const handleChildQuestionChange = (questionIndex, childIndex, field, value) => {
    console.log("enerting not allowed", field);
    setQuestions(prevQuestions =>
      prevQuestions.map((q, i) => {
        if (i !== questionIndex) return q;
        else {
          const updatedChildQuestions = q.child_questions.map((child, ci) => {
            if (ci !== childIndex) return child;
            else {
              return { ...child, [field]: value };
            }
          });
          return { ...q, child_questions: updatedChildQuestions };
        }
      })
    );
  };

  const addOptionToChildQuestion = (questionIndex, childIndex) => {
    setQuestions((prevQuestions) => {
      return prevQuestions.map((q, i) => {
        if (i !== questionIndex) return q;
        const updatedChildQuestions = q.child_questions.map((child, ci) => {
          if (ci !== childIndex) return child;
          return { ...child, child_question_options: [...child.child_question_options, ""] };
        });
        return { ...q, child_questions: updatedChildQuestions };
      });
    });
  };

  const handleChildMultiCorrectChange = (questionIndex, childIndex, optionValue, isChecked) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      const childQuestion = updatedQuestions[questionIndex].child_questions[childIndex];
      if (!Array.isArray(childQuestion.child_question_correct_answer)) {
        childQuestion.child_question_correct_answer = [];
      }
      if (isChecked) {
        console.log("questionIndex", questionIndex, "childIndex", childIndex, "optionValue", optionValue, "checked", isChecked);
        if (!childQuestion.child_question_correct_answer.includes(optionValue)) {
          childQuestion.child_question_correct_answer = [
            ...childQuestion.child_question_correct_answer,
            optionValue
          ];
        }
      } else {
        childQuestion.child_question_correct_answer = childQuestion.child_question_correct_answer.filter(
          (opt) => opt !== optionValue
        );
      }
      updatedQuestions[questionIndex].child_questions[childIndex] = childQuestion;
      return updatedQuestions;
    });
  };

  const handleChildOptionChange = (questionIndex, childIndex, optionIndex, newValue) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      const childQuestion = updatedQuestions[questionIndex].child_questions[childIndex];
      if (!Array.isArray(childQuestion.child_question_options)) {
        childQuestion.child_question_options = [];
      }
      childQuestion.child_question_options[optionIndex] = newValue;
      updatedQuestions[questionIndex].child_questions[childIndex] = childQuestion;
      return updatedQuestions;
    });
  };

  const handleChildCorrectAnswerChange = (questionIndex, childIndex, selectedOption) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      updatedQuestions[questionIndex].child_questions[childIndex].child_question_correct_answer = selectedOption;
      return updatedQuestions;
    });
  };

  const deleteChildOption = (index, childIndex, optIndex) => {
    setQuestions(prevQuestions => {
      const updatedQuestions = [...prevQuestions];
      const childOptions = updatedQuestions[index].child_questions[childIndex].child_question_options;
      childOptions.splice(optIndex, 1);
      const correctAnswer = updatedQuestions[index].child_questions[childIndex].child_question_correct_answer;
      if (Array.isArray(correctAnswer)) {
        updatedQuestions[index].child_questions[childIndex].child_question_correct_answer = correctAnswer.filter(opt => opt !== childOptions[optIndex]);
      } else if (correctAnswer === childOptions[optIndex]) {
        updatedQuestions[index].child_questions[childIndex].child_question_correct_answer = "";
      }
      return updatedQuestions;
    });
  };

  const handleTagChange = (index, tagIndex, value) => {
    setQuestions(prev => {
      const updated = [...prev];
      if (!updated[index].tags) updated[index].tags = [];
      updated[index].tags[tagIndex] = value;
      return updated;
    });
  };

  const handleAddTag = (index) => {
    setQuestions(prev => {
      const updated = [...prev];
      const question = { ...updated[index] };
      if (!Array.isArray(question.tags)) {
        question.tags = [];
      }
      question.tags = [...question.tags, ''];
      updated[index] = question;
      return updated;
    });
  };

  const handleDeleteTag = (index, tagIndex) => {
    setQuestions(prev => {
      const updated = [...prev];
      const question = { ...updated[index] };
      console.log("updated is ", updated, " and questio is ", question, " and tagIndex is ", tagIndex);
      if (Array.isArray(question.tags)) {
        console.log("tags is array");
        question.tags = question.tags.filter((_, i) => i !== tagIndex);
      }
      updated[index] = question;
      console.log("after deletion the updated is ", updated);
      return updated;
    });
  };

  const validateAll = () => {
    if (selectedInstitute.length < 1) {
      toast.error("Please select an institute");
      return false;
    }
    if (Object.keys(selectedLevels).length <= 0) {
      toast.error("Please select level");
      return false;
    }
    console.log("questions are ", questions);
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      console.log("question group is ", q);
      let baseFields;
      if (q.question_type === "grouped") {
        baseFields = ['question_text', "question_title", 'question_type', 'difficulty', 'question_context_type', 'tags'];
      } else if (q.question_type == "code") {
        baseFields = ['question_type', 'difficulty', 'marks', 'question_context_type', 'tags'];
      } else {
        baseFields = ['question_text', "question_title", 'question_type', 'difficulty', 'marks', 'question_context_type', 'tags'];
      }
      for (const key of baseFields) {
        if (!q[key] || q[key].toString().trim() === '') {
          toast.error(`Missing value for '${key}' in question ${i + 1}`);
          return false;
        }
      }
      if (q.question_type !== 'grouped' && q.question_type !== 'code') {
        if (!q.correct_answer || q.correct_answer.toString().trim() === '') {
          toast.error(`Missing correct answer in question ${i + 1}`);
          return false;
        }
        if ((q.question_type === 'MCQ' || q.question_type === 'multiple_correct')) {
          if (!q.options || q.options.length < 2 || q.options.some(opt => opt.trim() === '')) {
            toast.error(`Question ${i + 1} must have at least two non-empty options.`);
            return false;
          }
        }
      } else {
        if (q.question_type == "grouped") {
          if (!q.child_questions || q.child_questions.length === 0) {
            toast.error(`Question ${i + 1} must have at least one sub question.`);
            return false;
          }
          for (let j = 0; j < q.child_questions.length; j++) {
            const child = q.child_questions[j];
            const childFields = [
              'child_question_text',
              'child_question_type',
              'child_question_marks',
              'child_question_weightage',
              'child_question_negative_marks',
              'child_question_explanation_text'
            ];
            for (const field of childFields) {
              if (!child[field] || child[field].toString().trim() === '') {
                toast.error(`Missing '${field}' in sub question ${j + 1} of question ${i + 1}`);
                return false;
              }
            }
            if (child.child_question_type === 'MCQ' || child.child_question_type === 'multiple_correct') {
              if (!child.child_question_options || child.child_question_options.length < 2 || child.child_question_options.some(opt => opt.trim() === '')) {
                toast.error(`sub question ${j + 1} of question ${i + 1} must have at least two non-empty options.`);
                return false;
              }
              if (!child.child_question_correct_answer || child.child_question_correct_answer.length === 0) {
                toast.error(`Missing correct answer in sub question ${j + 1} of question ${i + 1}`);
                return false;
              }
            }
          }
        }
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      setSubmitDisabled(true);
      setSubmitLoading(true);

      if (!validateAll()) {
        setSubmitDisabled(false);
        setSubmitLoading(false);
        return;
      }

      const user_id = JSON.parse(localStorage.getItem("userData")).user_id;
      const allErrors = [];

      questions.forEach((q, qIndex) => {
        const qNumber = qIndex + 1;
        const missing = [];
        if (!q.question_text || String(q.question_text).trim() === "") missing.push("Question text");
        if (!q.question_type || String(q.question_type).trim() === "") missing.push("Question type");
        if (!q.question_title || String(q.question_title).trim() === "") missing.push("Question title");
        if (!q.difficulty || String(q.difficulty).trim() === "") missing.push("Difficulty");
        if (!q.tags || !Array.isArray(q.tags) || q.tags.length === 0) missing.push("Tag");
        if (q.question_type !== "grouped") {
          if (q.marks === "" || q.marks === null || Number.isNaN(Number(q.marks))) missing.push("Marks");
          if (q.weightage === "" || q.weightage === null || Number.isNaN(Number(q.weightage))) missing.push("Weightage");
          if (q.negative_marks === "" || q.negative_marks === null || Number.isNaN(Number(q.negative_marks))) missing.push("Negative marks");
        }
        const type = (q.question_type || "").toLowerCase();
        if ((type === "mcq" || type === "multiple_correct") && (!Array.isArray(q.options) || q.options.length === 0)) missing.push("Options");
        const mainCorrect = q.correct_answer;
        const hasCorrect = Array.isArray(mainCorrect) ? mainCorrect.length > 0 : !!(mainCorrect || "").toString().trim();
        if (!hasCorrect) missing.push("Correct answer");
        if (!q.answer_explanation_text || String(q.answer_explanation_text).trim() === "") missing.push("Explanation");
        if (missing.length > 0) {
          allErrors.push(`Question ${qNumber}: ${missing.join(", ")} ${missing.length > 1 ? "are" : "is"} required.`);
        }
        if (q.question_type === "grouped" && Array.isArray(q.child_questions)) {
          q.child_questions.forEach((child, cIndex) => {
            const childMissing = [];
            const label = `Question ${qNumber} – Sub-question ${cIndex + 1}`;
            if (!child.child_question_text || String(child.child_question_text).trim() === "") childMissing.push("Question text");
            if (!child.child_question_type || String(child.child_question_type).trim() === "") childMissing.push("Question type");
            const childType = (child.child_question_type || "").toLowerCase();
            if ((childType === "mcq" || childType === "multiple_correct") && (!Array.isArray(child.child_question_options) || child.child_question_options.length === 0)) childMissing.push("Options");
            const childCorrect = child.child_question_correct_answer;
            const hasChildCorrect = Array.isArray(childCorrect) ? childCorrect.length > 0 : !!(childCorrect || "").toString().trim();
            if (!hasChildCorrect) childMissing.push("Correct answer");
            if (child.child_question_marks === "" || child.child_question_marks === null || Number.isNaN(Number(child.child_question_marks))) childMissing.push("Marks");
            if (child.child_question_negative_marks === "" || child.child_question_negative_marks === null || Number.isNaN(Number(child.child_question_negative_marks))) childMissing.push("Negative marks");
            if (child.child_question_weightage === "" || child.child_question_weightage === null || Number.isNaN(Number(child.child_question_weightage))) childMissing.push("Weightage");
            if (!child.child_question_explanation_text || String(child.child_question_explanation_text).trim() === "") childMissing.push("Explanation");
            if (childMissing.length > 0) {
              allErrors.push(`${label}: ${childMissing.join(", ")} ${childMissing.length > 1 ? "are" : "is"} required.`);
            }
          });
        }
      });

      if (allErrors.length > 0) {
        toast.error(allErrors.join(" "));
        setSubmitDisabled(false);
        setSubmitLoading(false);
        return;
      }

      const formattedQuestions = questions.map((q, idx) => {
        return {
          question_text: q.question_text,
          question_type: q.question_type,
          question_title: q.question_title,
          difficulty: q.difficulty,
          code_question_id: q.question_type == "code" ? q.code_question_id : null,
          question_context_type: q.question_context_type,
          tag: q.tags.length > 1 ? q.tags.join(",") : q.tags[0],
          marks: q.question_type == "grouped" ? null : parseFloat(q.marks || 0),
          weightage: q.question_type == "grouped" ? null : parseFloat(q.weightage || 0),
          negative_marks: q.question_type == "grouped" ? null : parseFloat(q.negative_marks || 0),
          flag: false,
          order_number: idx + 1,
          answers: q.question_type == "MCQ" || q.question_type == "multiple_correct" ? q.options : null,
          correct_answer: Array.isArray(q.correct_answer) ? q.correct_answer : [q.correct_answer],
          answer_explanation_text: q.answer_explanation_text,
          answer_explanation_image: "",
          child_questions: q.question_type == "grouped"
            ? q.child_questions.map((question) => ({
              question_text: question.child_question_text,
              question_type: question.child_question_type,
              marks: parseFloat(question.child_question_marks || 0),
              weightage: parseFloat(question.child_question_weightage || 0),
              negative_marks: parseFloat(question.child_question_negative_marks || 0),
              explanation_text: question.child_question_explanation_text,
              answers: question.child_question_options,
              correct_answer: Array.isArray(question.child_question_correct_answer)
                ? question.child_question_correct_answer
                : [question.child_question_correct_answer],
              answer_explanation_text: question.child_question_explanation_text,
            }))
            : null,
        };
      });

      const payload = {
        user_id,
        institute_ids: selectedInstitute.map((institute) => institute.value),
        levels: selectedLevels,
        questions: formattedQuestions,
      };

      console.log("Final Payload:", payload);
      const response = await createQuestion(payload);
      if (response.success) {
        toast.success("Questions created successfully.");
        setTimeout(() => navigate("/admin/questions"), 1000);
      }
    } catch (err) {
      console.error(err);
      toast.error("Question creation failed.");
    } finally {
      setSubmitDisabled(false);
      setSubmitLoading(false);
    }
  };

  const handleInstituteSelect = (institute) => {
    console.log("institute is ", institute);
    setSelectedInstitute(institute);
  };

  const openMediaGallery = async (param) => {
    try {
      if (param == 2) {
        setAudioGalleryLoading(true);
      } else {
        setVideoGalleryLoading(true);
      }
      const response = await getMediaFilesByType(param);
      setMediaFiles(response.result);
    } catch (err) {
    } finally {
      setGalleryModal(true);
      setAudioGalleryLoading(false);
      setVideoGalleryLoading(false);
    }
  };

  const handleAddTestCase = (questionIndex) => {
    setQuestions(prevQuestions => {
      const updatedQuestions = [...prevQuestions];
      console.log(updatedQuestions[questionIndex]);
      updatedQuestions[questionIndex].test_cases.push({ input: "", output: "" });
      return updatedQuestions;
    });
  };

  const getCodingQuestionWithId = (questionId) => {
    let questionFound = selectedCodingQuestions.find(question => question.questionId == questionId);
    return questionFound;
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    const isInvalid = questions.some(question => {
      const {
        question_text, question_title, question_type, difficulty, marks,
        options, correct_answer, negative_marks, weightage, tags,
        question_context_type, child_questions
      } = question;

      if (
        !question_text || !question_type || !question_title || !difficulty || !marks ||
        !Array.isArray(options) || options.some(opt => !opt) || !correct_answer ||
        !negative_marks || !weightage || !question_context_type ||
        !Array.isArray(tags) || tags.some(tag => !tag)
      ) {
        return true;
      }

      if (question_type === "grouped") {
        return child_questions.some(child => {
          const {
            child_question_text, child_question_type, child_question_options,
            child_question_correct_answer, child_question_marks, child_question_weightage,
            child_question_negative_marks, child_question_explanation_text
          } = child;
          return (
            !child_question_text || !child_question_type ||
            !Array.isArray(child_question_options) || child_question_options.some(opt => !opt) ||
            !child_question_correct_answer || !child_question_marks || !child_question_weightage ||
            !child_question_negative_marks || !child_question_explanation_text
          );
        });
      }
      return false;
    });
    setSubmitDisabled(isInvalid);
  }, [questions]);

  const showCodeQuestions = (questionId) => {
    setCodeQuestionsModalOpen(true);
    setTempCodingQuestionId(questionId);
  };

  const handleCodingQuestionselect = (selectedCodingQuestion, questionIndex) => {
    setQuestions(prevQuestions => {
      const updatedQuestions = [...prevQuestions];
      if (updatedQuestions[questionIndex]) {
        updatedQuestions[questionIndex] = {
          ...updatedQuestions[questionIndex],
          question_text: selectedCodingQuestion.question,
          code_question_id: selectedCodingQuestion.id,
        };
      }
      return updatedQuestions;
    });
    setCodeQuestionsModalOpen(false);
  };

  const getSelectedInstitutelabels = () => {
    return selectedInstitute.map(institute => institute.label).join(", ");
  };

  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return { bg: '#dcfce7', text: '#166534', border: '#86efac' };
      case 'Medium': return { bg: '#fef9c3', text: '#854d0e', border: '#fde047' };
      case 'Hard': return { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' };
      default: return { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' };
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'MCQ': return <TbListCheck size={14} />;
      case 'fill': return <RiQuestionLine size={14} />;
      case 'multiple_correct': return <TbListCheck size={14} />;
      case 'grouped': return <MdOutlineAddCircleOutline size={14} />;
      case 'code': return <BsCodeSquare size={14} />;
      default: return <RiQuestionLine size={14} />;
    }
  };

  // Helper: derive what's still missing for the gate banner
  const getMissingSteps = () => {
    const steps = [];
    if (!hasInstitute) steps.push("select at least one institute");
    if (!hasRequiredLevels) {
      const levelsSelected = Object.keys(selectedLevels).length;
      if (levelsSelected === 0) steps.push("select Level 1 and Level 2");
      else if (levelsSelected === 1) steps.push("select Level 2");
    }
    return steps;
  };

  console.log("questionssssssssssss ", questions);

  return (
    <RootLayout title={"Create Questions"}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap');

        .cq-root * { box-sizing: border-box; }
        .cq-root { font-family: 'DM Sans', sans-serif; background: #f8f7f4; min-height: 100vh; }

        .cq-header-bar {
          background: #1a1a2e;
          padding: 20px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-radius: 16px;
          margin-bottom: 28px;
        }
        .cq-header-title {
          color: #fff;
          font-size: 22px;
          font-weight: 700;
          letter-spacing: -0.4px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .cq-header-title-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 16px;
        }
        .cq-badge-count {
          background: rgba(99,102,241,0.3);
          color: #a5b4fc;
          font-size: 12px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 20px;
          margin-left: 8px;
          font-family: 'DM Mono', monospace;
        }

        .cq-add-btn {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'DM Sans', sans-serif;
          transition: opacity 0.2s;
        }
        .cq-add-btn:hover { opacity: 0.88; }
        .cq-add-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .cq-config-panel {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 24px;
          margin-bottom: 28px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .cq-config-section-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #94a3b8;
          margin-bottom: 12px;
        }
        .cq-institute-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          padding: 5px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 500;
          margin-top: 10px;
        }

        /* ── Gate Banner ─────────────────────────────────────────── */
        .cq-gate-banner {
          background: white;
          border: 1.5px dashed #c7d2fe;
          border-radius: 16px;
          padding: 48px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 16px;
          margin-bottom: 24px;
        }
        .cq-gate-icon {
          width: 64px;
          height: 64px;
          border-radius: 18px;
          background: linear-gradient(135deg, #eef2ff, #f5f3ff);
          border: 1.5px solid #c7d2fe;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6366f1;
          font-size: 28px;
        }
        .cq-gate-title {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
          letter-spacing: -0.3px;
        }
        .cq-gate-desc {
          font-size: 14px;
          color: #64748b;
          max-width: 420px;
          line-height: 1.6;
        }
        .cq-gate-steps {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 4px;
        }
        .cq-gate-step {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 8px 16px;
          font-size: 13px;
          color: #475569;
          font-weight: 500;
        }
        .cq-gate-step-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #f59e0b;
          flex-shrink: 0;
        }
        .cq-gate-step.done .cq-gate-step-dot { background: #22c55e; }
        .cq-gate-step.done { color: #94a3b8; text-decoration: line-through; }
        /* ─────────────────────────────────────────────────────────── */

        .cq-question-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          margin-bottom: 20px;
          transition: box-shadow 0.2s;
        }
        .cq-question-card:hover { box-shadow: 0 4px 24px rgba(0,0,0,0.08); }

        .cq-question-header {
          background: linear-gradient(to right, #1a1a2e, #16213e);
          padding: 14px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .cq-question-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .cq-question-number {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 13px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
        }
        .cq-question-meta {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cq-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
        }
        .cq-pill-type {
          background: rgba(99,102,241,0.2);
          color: #a5b4fc;
        }
        .cq-pill-difficulty {
          font-size: 11px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 20px;
        }
        .cq-question-header-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .cq-icon-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
        }
        .cq-icon-btn-delete {
          background: rgba(239,68,68,0.15);
          color: #f87171;
        }
        .cq-icon-btn-delete:hover {
          background: rgba(239,68,68,0.3);
          color: #fca5a5;
        }
        .cq-icon-btn-delete:disabled {
          background: rgba(148,163,184,0.15);
          color: #64748b;
          cursor: not-allowed;
        }
        .cq-icon-btn-minimize {
          background: rgba(99,102,241,0.15);
          color: #a5b4fc;
        }
        .cq-icon-btn-minimize:hover {
          background: rgba(99,102,241,0.25);
        }
        .cq-icon-btn-expand {
          background: rgba(34,197,94,0.15);
          color: #86efac;
        }
        .cq-icon-btn-expand:hover {
          background: rgba(34,197,94,0.25);
        }

        .cq-question-body {
          padding: 24px;
        }
        .cq-minimized-notice {
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #94a3b8;
          font-size: 14px;
          background: #f8fafc;
        }

        .cq-section {
          margin-bottom: 20px;
        }
        .cq-section-title {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: #94a3b8;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .cq-divider {
          height: 1px;
          background: #f1f5f9;
          margin: 20px 0;
        }

        .cq-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .cq-three-col {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 16px;
        }

        .cq-media-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }
        .cq-gallery-btn {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          color: #475569;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .cq-gallery-btn:hover { background: #f1f5f9; border-color: #cbd5e1; }

        .cq-options-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-bottom: 12px;
        }
        .cq-option-row {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f8fafc;
          border-radius: 10px;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          position: relative;
          transition: border-color 0.15s;
        }
        .cq-option-row.selected {
          border-color: #6366f1;
          background: #eef2ff;
        }
        .cq-option-expand {
          flex: 1;
          min-width: 0;
        }
        .cq-radio-checkbox {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #6366f1;
          flex-shrink: 0;
        }
        .cq-delete-icon {
          cursor: pointer;
          color: #f87171;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          background: rgba(239,68,68,0.1);
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .cq-delete-icon:hover { background: rgba(239,68,68,0.25); }
        .cq-delete-icon.disabled { color: #cbd5e1; background: #f8fafc; cursor: not-allowed; }

        .cq-add-option-btn {
          background: #f8fafc;
          border: 1px dashed #cbd5e1;
          color: #6366f1;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
        }
        .cq-add-option-btn:hover { background: #eef2ff; border-color: #6366f1; }

        .cq-child-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 20px;
          margin-bottom: 16px;
          position: relative;
        }
        .cq-child-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .cq-child-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 700;
          color: #475569;
        }
        .cq-child-number {
          width: 24px;
          height: 24px;
          background: linear-gradient(135deg, #8b5cf6, #a78bfa);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 11px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
        }

        .cq-tags-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 12px;
          align-items: flex-end;
        }
        .cq-tag-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cq-add-tag-btn {
          background: none;
          border: 1px dashed #cbd5e1;
          color: #6366f1;
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
        }
        .cq-add-tag-btn:hover { background: #eef2ff; border-color: #6366f1; }

        .cq-code-preview {
          background: #1e293b;
          color: #94a3b8;
          padding: 14px 16px;
          border-radius: 10px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          line-height: 1.6;
          margin-bottom: 12px;
        }

        .cq-grouped-notice {
          background: linear-gradient(135deg, #eef2ff, #f5f3ff);
          border: 1px solid #c7d2fe;
          color: #4338ca;
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 8px 0;
        }

        .cq-marks-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px;
        }

        .cq-submit-bar {
          background: white;
          border-top: 1px solid #e2e8f0;
          padding: 20px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-radius: 16px;
          margin-top: 8px;
        }
        .cq-submit-info {
          font-size: 13px;
          color: #94a3b8;
        }
        .cq-submit-info strong { color: #475569; }
        .cq-submit-btn {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          border: none;
          padding: 12px 28px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'DM Sans', sans-serif;
          transition: opacity 0.2s;
          letter-spacing: -0.2px;
        }
        .cq-submit-btn:hover { opacity: 0.88; }
        .cq-submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .cq-error {
          color: #ef4444;
          font-size: 13px;
          font-weight: 500;
          text-align: center;
          padding: 12px;
          background: #fff1f2;
          border-radius: 8px;
          border: 1px solid #fecaca;
          margin: 12px 0;
        }

        .cq-tooltip-wrap { position: relative; display: inline-block; }
        .cq-tooltip {
          position: absolute;
          bottom: calc(100% + 6px);
          left: 50%;
          transform: translateX(-50%);
          background: #1e293b;
          color: #f1f5f9;
          font-size: 11px;
          padding: 5px 10px;
          border-radius: 6px;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.15s;
          z-index: 50;
        }
        .cq-tooltip-wrap:hover .cq-tooltip { opacity: 1; }

        .cq-add-subq-btn {
          background: linear-gradient(135deg, #8b5cf6, #a78bfa);
          color: white;
          border: none;
          padding: 9px 18px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: 'DM Sans', sans-serif;
          transition: opacity 0.15s;
          margin-top: 8px;
        }
        .cq-add-subq-btn:hover { opacity: 0.85; }

        @media (max-width: 768px) {
          .cq-config-panel { grid-template-columns: 1fr; }
          .cq-two-col { grid-template-columns: 1fr; }
          .cq-three-col { grid-template-columns: 1fr; }
          .cq-options-grid { grid-template-columns: 1fr; }
          .cq-marks-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="cq-root">
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
            <Spinner />
          </div>
        ) : (
          <>
            <ModalComponent isOpen={galleryModal} onClose={() => setGalleryModal(false)}>
              <MediaGallery files={mediaFiles} onClose={() => setGalleryModal(false)} />
            </ModalComponent>
            <ModalComponent isOpen={codeQuestionsModalOpen} onClose={() => setCodeQuestionsModalOpen(false)}>
              <CodeQuestionViewr
                questions={codingQuestions}
                onConfirm={(question) => handleCodingQuestionselect(question, tempCodingQuestionId)}
              />
            </ModalComponent>

            {/* Header Bar */}
            <div className="cq-header-bar">
              <div className="cq-header-title">
                <div className="cq-header-title-icon">
                  <RiQuestionLine size={18} />
                </div>
                Create Questions
                <span className="cq-badge-count">{questions.length}</span>
              </div>
              {/* Add Question button is disabled until gate is passed */}
              <button
                className="cq-add-btn"
                type="button"
                onClick={addQuestion}
                disabled={!canShowQuestions}
                title={!canShowQuestions ? "Complete institute and level selection first" : ""}
              >
                <MdOutlineAddCircleOutline size={18} />
                Add Question
              </button>
            </div>

            {/* Config Panel */}
            <div className="cq-config-panel">
              <div>
                <p className="cq-config-section-label">Institute</p>
                <CustomSelect
                  data={institutes}
                  config={config}
                  label={"Select an Institute"}
                  onSelect={handleInstituteSelect}
                  isMulti
                  value={selectedInstitute}
                />
                {selectedInstitute && selectedInstitute.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <p style={{ fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>SELECTED</p>
                    <span className="cq-institute-badge">
                      {getSelectedInstitutelabels()}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <p className="cq-config-section-label">Subject / Level</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <MultiLevelSubjectSelect levelTree={levelTree} onChange={setSelectedLevels} />
                </div>
              </div>
            </div>

            {/* ── Gate Banner — shown when institute/levels not yet selected ── */}
            {!canShowQuestions && (
              <div className="cq-gate-banner">
                <div className="cq-gate-icon">
                  <RiQuestionLine />
                </div>
                <p className="cq-gate-title">Complete setup to add questions</p>
                <p className="cq-gate-desc">
                  Please select an institute and at least the first two subject levels before you can create questions.
                </p>
                <div className="cq-gate-steps">
                  <div className={`cq-gate-step${hasInstitute ? ' done' : ''}`}>
                    <span className="cq-gate-step-dot" />
                    {hasInstitute ? "Institute selected ✓" : "Select at least one institute"}
                  </div>
                  <div className={`cq-gate-step${Object.keys(selectedLevels).length >= 1 ? ' done' : ''}`}>
                    <span className="cq-gate-step-dot" />
                    {Object.keys(selectedLevels).length >= 1 ? "Level 1 selected ✓" : "Select Level 1"}
                  </div>
                  <div className={`cq-gate-step${Object.keys(selectedLevels).length >= 2 ? ' done' : ''}`}>
                    <span className="cq-gate-step-dot" />
                    {Object.keys(selectedLevels).length >= 2 ? "Level 2 selected ✓" : "Select Level 2"}
                  </div>
                </div>
              </div>
            )}
            {/* ─────────────────────────────────────────────────────────────── */}

            {/* Questions Form — only rendered once gate is passed */}
            {canShowQuestions && (
              <form onSubmit={handleSubmit}>
                {questions.map((q, index) => {
                  const diffStyle = getDifficultyStyle(q.difficulty);
                  return (
                    <div key={index} className="cq-question-card">
                      {/* Question Card Header */}
                      <div className="cq-question-header">
                        <div className="cq-question-header-left">
                          <div className="cq-question-number">{index + 1}</div>
                          <div className="cq-question-meta">
                            {q.question_type && (
                              <span className="cq-pill cq-pill-type">
                                {getTypeIcon(q.question_type)}
                                {q.question_type}
                              </span>
                            )}
                            {q.difficulty && (
                              <span
                                className="cq-pill-difficulty"
                                style={{ background: diffStyle.bg, color: diffStyle.text, border: `1px solid ${diffStyle.border}` }}
                              >
                                {q.difficulty}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="cq-question-header-right">
                          <button
                            type="button"
                            className="cq-icon-btn cq-icon-btn-delete"
                            disabled={questions.length <= 1}
                            onClick={() => deleteQuestionFromList(index)}
                          >
                            <FaRegTrashAlt size={12} />
                            Delete
                          </button>
                          <button
                            type="button"
                            className={`cq-icon-btn ${q.minimised ? 'cq-icon-btn-expand' : 'cq-icon-btn-minimize'}`}
                            onClick={() => handleChange(index, "minimised", !q.minimised)}
                          >
                            {q.minimised ? <IoMdExpand size={14} /> : <FiMinimize2 size={14} />}
                            {q.minimised ? "Expand" : "Minimize"}
                          </button>
                        </div>
                      </div>

                      {/* Question Body */}
                      {q.minimised ? (
                        <div className="cq-minimized-notice">
                          <FiMinimize2 size={18} />
                          <span>Question {index + 1} is minimized — click <strong>Expand</strong> to edit</span>
                        </div>
                      ) : (
                        <div className="cq-question-body">

                          {/* Title & Text */}
                          <div className="cq-section">
                            <p className="cq-section-title">Question Content</p>
                            <TextEditor
                              label={"Question Title"}
                              value={q.question_title}
                              onChange={(val) => handleChange(index, "question_title", val)}
                            />
                          </div>

                          <div className="cq-section">
                            {q.question_type !== "code" ? (
                              <TextEditor
                                label="Question Text"
                                value={q.question_text}
                                onChange={(val) => handleChange(index, 'question_text', val)}
                              />
                            ) : (
                              <div className="cq-code-preview">
                                {q.question_text ? q.question_text : "No coding question selected — click 'Show Code Questions' below"}
                              </div>
                            )}
                          </div>

                          <div className="cq-divider" />

                          {/* Media */}
                          <div className="cq-section">
                            <p className="cq-section-title">Media Attachments</p>
                            <div className="cq-two-col">
                              <div>
                                <MediaUploader type="video" onUploadSuccess={(file) => openMediaGallery(3)} label={"Attach Video"} />
                                <div style={{ marginTop: 8 }}>
                                  <button type='button' className='cq-gallery-btn' onClick={() => openMediaGallery(3)}>
                                    {videoGalleryLoading ? <BeatLoader size={6} /> : "Choose from video library"}
                                  </button>
                                </div>
                              </div>
                              <div>
                                <MediaUploader type='audio' onUploadSuccess={file => openMediaGallery(2)} label={"Attach Audio"} />
                                <div style={{ marginTop: 8 }}>
                                  <button type='button' className='cq-gallery-btn' onClick={() => openMediaGallery(2)}>
                                    {audioGalleryLoading ? <BeatLoader size={6} /> : "Choose from audio library"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="cq-divider" />

                          {/* Type, Difficulty, Context */}
                          <div className="cq-section">
                            <p className="cq-section-title">Classification</p>
                            <div className="cq-three-col">
                              <CustomSelect
                                data={questionTypes}
                                config={{ label: 'label', key: 'value' }}
                                label="Question Type"
                                value={q.question_type ? { label: q.question_type, value: q.question_type } : null}
                                onSelect={(val) => handleChange(index, 'question_type', val.value)}
                              />
                              <CustomSelect
                                data={[{ label: "Easy", value: "Easy" }, { label: "Medium", value: "Medium" }, { label: "Hard", value: "Hard" }]}
                                config={{ label: 'label', key: 'value' }}
                                label="Difficulty"
                                value={q.difficulty ? { label: q.difficulty, value: q.difficulty } : null}
                                onSelect={(val) => handleChange(index, 'difficulty', val.value)}
                              />
                              <CustomSelect
                                data={contextTypes}
                                config={contextTypeConfig}
                                label={"Context Type"}
                                onSelect={(val) => handleChange(index, 'question_context_type', val.value)}
                              />
                            </div>
                          </div>

                          {/* Code Question Selector */}
                          {q.question_type === "code" && (
                            <div className="cq-section">
                              <button
                                type="button"
                                className="cq-icon-btn"
                                style={{ background: 'linear-gradient(135deg,#0f172a,#1e293b)', color: '#a5b4fc', padding: '10px 18px' }}
                                onClick={() => showCodeQuestions(index)}
                              >
                                <BsCodeSquare size={14} />
                                Select Coding Question
                              </button>
                            </div>
                          )}

                          {!q.question_type && (
                            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 16 }}>
                              Please select a question type to continue
                            </div>
                          )}

                          {/* MCQ / Multiple Correct Options */}
                          {(q.question_type === 'MCQ' || q.question_type === "multiple_correct") && (
                            <div className="cq-section">
                              <p className="cq-section-title">
                                <TbListCheck size={14} />
                                Answer Options
                                <span style={{ marginLeft: 4, fontSize: 10, color: '#6366f1', fontWeight: 400 }}>
                                  {q.question_type === 'MCQ' ? '(single answer)' : '(select all correct)'}
                                </span>
                              </p>
                              <div className="cq-options-grid">
                                {q.options.map((opt, optIndex) => {
                                  const isSelected = q.question_type === "MCQ"
                                    ? q.correct_answer === opt
                                    : Array.isArray(q.correct_answer) && q.correct_answer.includes(opt);
                                  return (
                                    <div key={optIndex} className={`cq-option-row${isSelected ? ' selected' : ''}`}>
                                      <div className="cq-option-expand">
                                        <TextEditor
                                          label={`Option ${optIndex + 1}`}
                                          value={opt}
                                          onChange={(val) => handleOptionChange(index, optIndex, val)}
                                        />
                                      </div>
                                      <div className="cq-tooltip-wrap">
                                        <span className="cq-tooltip">Mark as correct</span>
                                        {q.question_type === "MCQ" ? (
                                          <input
                                            type="radio"
                                            name={`correct_option_${index}`}
                                            value={opt}
                                            checked={q.correct_answer === opt}
                                            onChange={() => handleCorrectAnswerChange(index, opt)}
                                            className="cq-radio-checkbox"
                                          />
                                        ) : (
                                          <input
                                            type="checkbox"
                                            name={`correct_option_${index}_${optIndex}`}
                                            value={opt}
                                            checked={Array.isArray(q.correct_answer) && q.correct_answer.includes(opt)}
                                            onChange={(e) => handleMultiCorrectChange(index, opt, e.target.checked)}
                                            className="cq-radio-checkbox"
                                          />
                                        )}
                                      </div>
                                      <div
                                        className={`cq-delete-icon${isSelected ? ' disabled' : ''}`}
                                        onClick={() => { if (!isSelected) deleteOption(index, optIndex); }}
                                      >
                                        <FaRegTrashAlt size={13} />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              <button type="button" className="cq-add-option-btn" onClick={() => addOption(index)}>
                                <MdOutlineAddCircleOutline size={16} /> Add Option
                              </button>
                            </div>
                          )}

                          {/* Fill in the blanks */}
                          {q.question_type === "fill" && (
                            <div className="cq-section">
                              <p className="cq-section-title">Correct Answer</p>
                              <TextEditor
                                label="Correct Answer"
                                value={q.correct_answer}
                                onChange={(val) => handleChange(index, 'correct_answer', val)}
                              />
                            </div>
                          )}

                          {/* Grouped Sub-Questions */}
                          {q.question_type === "grouped" && (
                            <div className="cq-section">
                              <p className="cq-section-title">Sub-Questions</p>
                              {q.child_questions?.map((childQ, childIndex) => (
                                <div key={childIndex} className="cq-child-card">
                                  <div className="cq-child-header">
                                    <div className="cq-child-label">
                                      <div className="cq-child-number">{childIndex + 1}</div>
                                      Sub-question {childIndex + 1}
                                    </div>
                                    <button
                                      type='button'
                                      className="cq-icon-btn cq-icon-btn-delete"
                                      disabled={q.child_questions.length <= 1}
                                      onClick={() => deleteChildQuestion(index, childIndex)}
                                    >
                                      <FaRegTrashAlt size={12} /> Delete
                                    </button>
                                  </div>

                                  <TextEditor
                                    label="Sub Question Text"
                                    value={childQ.child_question_text}
                                    onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_text', val)}
                                  />

                                  <div style={{ marginTop: 14 }}>
                                    <CustomSelect
                                      data={[
                                        { label: "MCQ", value: "MCQ" },
                                        { label: "Fill in the blanks", value: "fill" },
                                        { label: "Multiple correct option", value: "multiple_correct" }
                                      ]}
                                      config={{ label: 'label', key: 'value' }}
                                      label="Sub Question Type"
                                      value={childQ.child_question_type ? { label: childQ.child_question_type, value: childQ.child_question_type } : null}
                                      onSelect={(val) => handleChildQuestionChange(index, childIndex, 'child_question_type', val.value)}
                                    />
                                  </div>

                                  {(childQ.child_question_type === 'MCQ' || childQ.child_question_type === "multiple_correct") && (
                                    <div style={{ marginTop: 14 }}>
                                      <p className="cq-section-title"><TbListCheck size={12} /> Options</p>
                                      <div className="cq-options-grid">
                                        {childQ.child_question_options.map((opt, optIndex) => {
                                          const isSelected = childQ.child_question_type === "MCQ"
                                            ? childQ.child_question_correct_answer === opt
                                            : Array.isArray(childQ.child_question_correct_answer) && childQ.child_question_correct_answer.includes(opt);
                                          return (
                                            <div key={optIndex} className={`cq-option-row${isSelected ? ' selected' : ''}`}>
                                              <div className="cq-option-expand">
                                                <TextEditor
                                                  label={`Option ${optIndex + 1}`}
                                                  value={opt}
                                                  onChange={(val) => handleChildOptionChange(index, childIndex, optIndex, val)}
                                                />
                                              </div>
                                              <div className="cq-tooltip-wrap">
                                                <span className="cq-tooltip">Mark as correct</span>
                                                {childQ.child_question_type === "MCQ" ? (
                                                  <input
                                                    type="radio"
                                                    name={`correct_option_${index}_${childIndex}`}
                                                    value={opt}
                                                    checked={childQ.child_question_correct_answer === opt}
                                                    onChange={() => handleChildCorrectAnswerChange(index, childIndex, opt)}
                                                    className="cq-radio-checkbox"
                                                  />
                                                ) : (
                                                  <input
                                                    type="checkbox"
                                                    name={`correct_option_${index}_${childIndex}_${optIndex}`}
                                                    value={opt}
                                                    checked={Array.isArray(childQ.child_question_correct_answer) && childQ.child_question_correct_answer.includes(opt)}
                                                    onChange={(e) => handleChildMultiCorrectChange(index, childIndex, opt, e.target.checked)}
                                                    className="cq-radio-checkbox"
                                                  />
                                                )}
                                              </div>
                                              <div
                                                className={`cq-delete-icon${isSelected ? ' disabled' : ''}`}
                                                onClick={() => { if (!isSelected) deleteChildOption(index, childIndex, optIndex); }}
                                              >
                                                <FaRegTrashAlt size={13} />
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                      <button type="button" className="cq-add-option-btn" onClick={() => addOptionToChildQuestion(index, childIndex)}>
                                        <MdOutlineAddCircleOutline size={16} /> Add Option
                                      </button>
                                    </div>
                                  )}

                                  {childQ.child_question_type === "fill" && (
                                    <div style={{ marginTop: 14 }}>
                                      <TextEditor
                                        label="Correct Answer for the sub question"
                                        value={childQ.child_question_correct_answer}
                                        onChange={(val) =>
                                          handleChildCorrectAnswerChange(index, childIndex, "child_question_correct_answer", val)
                                        }
                                      />
                                    </div>
                                  )}

                                  <div className="cq-marks-row" style={{ marginTop: 16 }}>
                                    <InputField
                                      label="Marks"
                                      name="child_question_marks"
                                      type="number"
                                      value={childQ.child_question_marks}
                                      onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_marks', e.target.value)}
                                    />
                                    <InputField
                                      label="Weightage"
                                      type="number"
                                      name="child_question_weightage"
                                      value={childQ.child_question_weightage}
                                      onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_weightage', e.target.value)}
                                    />
                                    <InputField
                                      label="Negative Marks"
                                      type="number"
                                      name="child_question_negative_marks"
                                      value={childQ.child_question_negative_marks}
                                      onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_negative_marks', e.target.value)}
                                    />
                                  </div>

                                  <div style={{ marginTop: 14 }}>
                                    <TextEditor
                                      label="Sub Question Explanation Text"
                                      value={childQ.child_question_explanation_text}
                                      onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_explanation_text', val)}
                                    />
                                  </div>
                                </div>
                              ))}
                              <button type="button" className="cq-add-subq-btn" onClick={() => addChildQuestion(index)}>
                                <MdOutlineAddCircleOutline size={16} /> Add Sub-Question
                              </button>
                            </div>
                          )}

                          <div className="cq-divider" />

                          {/* Explanation */}
                          <div className="cq-section">
                            <p className="cq-section-title">Answer Explanation</p>
                            <TextEditor
                              label="Answer Explanation Text"
                              value={q.answer_explanation_text}
                              onChange={(val) => handleChange(index, 'answer_explanation_text', val)}
                            />
                          </div>

                          {/* Marks */}
                          {q.question_type === "grouped" ? (
                            <div className="cq-grouped-notice">
                              <TbListCheck size={16} />
                              Marks for grouped questions are determined by individual sub-questions.
                            </div>
                          ) : (
                            <div className="cq-section">
                              <p className="cq-section-title">Scoring</p>
                              <div className="cq-marks-row">
                                <InputField label="Marks" name="marks" type="number" value={q.marks} onChange={(e) => handleChange(index, 'marks', e.target.value)} />
                                <InputField label="Weightage" type="number" name="weightage" value={q.weightage} onChange={(e) => handleChange(index, 'weightage', e.target.value)} />
                                <InputField label="Negative Marks" type="number" name="negative_marks" value={q.negative_marks} onChange={(e) => handleChange(index, 'negative_marks', e.target.value)} />
                              </div>
                            </div>
                          )}

                          <div className="cq-divider" />

                          {/* Tags */}
                          <div className="cq-section">
                            <p className="cq-section-title">
                              <HiOutlineTag size={14} /> Tags
                            </p>
                            <div className="cq-tags-wrap">
                              {q.tags.map((tag, tagIndex) => (
                                <div key={tagIndex} className="cq-tag-item">
                                  <InputField
                                    label={`Tag ${tagIndex + 1}`}
                                    type='text'
                                    name="tags"
                                    value={tag}
                                    onChange={(e) => handleTagChange(index, tagIndex, e.target.value)}
                                  />
                                  <div
                                    className={`cq-delete-icon${q.tags.length < 2 ? ' disabled' : ''}`}
                                    style={{ marginTop: 18 }}
                                    onClick={() => {
                                      // console.log("tagIndex is ", tagIndex, " and q.tags.length is ", q.tags.length);
                                      if (q.tags.length > 1) handleDeleteTag(index, tagIndex);
                                    }}
                                  >
                                    <FaRegTrashAlt size={13} />
                                  </div>
                                </div>
                              ))}
                            </div>
                            <button type='button' className="cq-add-tag-btn" onClick={() => handleAddTag(index)}>
                              <HiOutlineTag size={13} /> Add Tag
                            </button>
                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}

                {error && <div className="cq-error">{error}</div>}

                {/* Submit Bar */}
                <div className="cq-submit-bar">
                  <p className="cq-submit-info">
                    <strong>{questions.length}</strong> question{questions.length !== 1 ? 's' : ''} ready to submit
                  </p>
                  <button
                    type="submit"
                    className="cq-submit-btn"
                    disabled={submitLoading}
                  >
                    {submitLoading ? <BeatLoader size={8} color="#fff" /> : (
                      <>
                        <TbListCheck size={18} />
                        Submit All Questions
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </RootLayout>
  );
};

export default CreateQuestions;