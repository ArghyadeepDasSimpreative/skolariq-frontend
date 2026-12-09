import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom"
import { fetchInstitutes } from "../../../api/institute/instituteApi";
import { fetchLevel } from "../../../api/level/levelApi";
import { fetchCodingQuestions, getQuestionDetails, updateQuestion } from "../../../api/question/questionApi";
import Spinner from "../../../components/Spinner";
import CustomSelect from "../../../components/Select";
import MultiLevelSubjectSelect from "../../../components/MultiLevelSubjectSelect";
import Button from "../../../components/Button";
import InputField from "../../../components/InputField";
import { FaRegTrashAlt } from "react-icons/fa";
import RootLayout from "../../../components/RootLayout";
import { toast } from "react-toastify";
import TextEditor from "../../../components/TextEditor";
import MediaUploader from "../../../components/MediaUploader";
import ModalComponent from "../../../components/Modal";
import MediaGallery from "../../../components/MediaGallery";
import { getMediaFilesByType } from "../../../api/media/mediaApi";
import { BeatLoader } from "react-spinners";
import CodeQuestionViewer from "../../../components/CodeQuestionViewer";
import HtmlRenderer from "../../../components/HtmlRenderer";


const UpdateQuestionPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [institutes, setInstitutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [questionDetails, setQuestionDetails] = useState(null);
    const [selectedInstitutes, setSelectedInstitutes] = useState(null);
    const [levels, setLevels] = useState(null);
    const [selectedLevels, setSelectedLevels] = useState(null);
    const [levelTree, setLevelTree] = useState(null);
    const [error, setError] = useState(false);
    const [updateButtonDisabled, setUpdateButtonDisabled] = useState(false);
    const [videoGalleryLoading, setVideoGalleryLoading] = useState(false);
    const [audioGalleryLoading, setAudioGalleryLoading] = useState(false);
    const [mediaFiles, setMediaFiles] = useState([]);
    const [galleryModal, setGalleryModal] = useState(false);
    const [codingQuestions, setCodingQuestions] = useState([]);
    const [selectedCodingQuestion, setSelectedCodingQuestion] = useState(null);
    const [codeQuestionsModalOpen, setCodeQuestionsModalOpen] = useState(false)
    const [tempCodingQuestionId, setTempCodingQuestionId] = useState(null);

    const questionTypes = [
        { label: "MCQ", value: "MCQ" },
        { label: "Fill in the blanks", value: "fill" },
        { label: "Multiple correct option", value: "multiple_correct" },
        { label: "Grouped Question", value: "grouped" },
        {
            label: "Code", value: "code"
        }
    ]

    const config = { label: 'name', key: 'child_institute_id' };

    const childQuestionTypes = [
        { label: "MCQ", value: "MCQ" },
        { label: "Fill in the blanks", value: "fill" },
        { label: "Multiple correct option", value: "multiple_correct" }
    ]

    const difficultyTypes = [{ label: "Easy", value: "Easy" }, { label: "Medium", value: "Medium" }, { label: "Hard", value: "Hard" }]

    const contextTypes = [
        {
            id: 1, label: "Image", value: "image"
        },
        { id: 2, label: "Video", value: "video" },
        {
            id: 3, label: "Textual", value: "textual"
        }
    ]

    const contextTypeConfig = { label: "label", key: "value" }

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await getQuestionDetails(id);
            const data = response.data;

            let mappedQuestion;

            if (data.type === "grouped") {
                // Handle grouped question
                mappedQuestion = {
                    question_text: data.question_text ?? '',
                    question_title: data.question_title ?? '',
                    question_type: data.type ?? '',
                    difficulty: data.difficulty ?? '',

                    // ✅ FIXED — 0 will now stay 0
                    marks: data.marks ?? '',
                    negative_marks: data.negative_marks ?? '',
                    weightage: data.weightage ?? '',

                    options: ['', ''],
                    correct_answer: '',
                    answer_explanation_text: data.answers?.[0]?.answer_explanation_text ?? '',
                    minimised: false,

                    tag: data.tag
                        ? data.tag.split(',').map(tag => tag.trim()).filter(tag => tag)
                        : [],

                    question_context_type: data.question_context_type ?? '',

                    child_questions: (data.child_questions ?? []).map(child => {
                        const answers = child.answers?.[0] ?? {};

                        return {
                            question_id: child.question_id ?? "",
                            question_text: child.question_text ?? '',
                            question_type: child.type ?? '',
                            question_explanation_text: answers.answer_explanation_text ?? '',
                            question_options: answers.answer_text ?? ['', ''],

                            question_correct_answer:
                                child.type === 'multiple_correct'
                                    ? (answers.iscorrect ?? [])
                                    : (answers.iscorrect?.[0] ?? ''),

                            // ✅ FIXED — 0 will not disappear
                            question_marks: child.marks ?? '',
                            question_weightage: child.weightage ?? '',
                            question_negative_marks: child.negative_marks ?? ''
                        };
                    }),
                };

            } else {
                // console.log("non grouped question", data.tag)
                // Handle non-grouped question
                const answer = data.answers?.[0] || {};
                console.log("whole question is ", data)
                mappedQuestion = {
                    question_text: data.question_text || '',
                    question_title: data.question_title || '',
                    question_type: data.type || 'MCQ',
                    difficulty: data.difficulty || '',
                    marks: data.marks || '',
                    options: (data.type === 'fill' || data.type == "code") ? ['', ''] : answer.answer_text || ['', ''],
                    correct_answer:
                        data.type === 'multiple_correct'
                            ? answer.iscorrect || []
                            : (answer.iscorrect && answer.iscorrect[0]) || '',
                    answer_explanation_text: answer.answer_explanation_text || '',
                    minimised: false,
                    negative_marks: data.negative_marks,
                    weightage: data.weightage || '',
                    tag: data.tag ? data.tag.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
                    question_context_type: data.question_context_type || '',
                    child_questions: [
                        {
                            question_text: "",
                            question_type: "",
                            question_explanation_text: "",
                            question_options: ["", ""],
                            question_correct_answer: "",
                            question_marks: "",
                            question_weightage: ""
                        }
                    ]
                };
            }

            setQuestionDetails(mappedQuestion);

            setLevels({
                level1: data.level1,
                level2: data.level2,
                level3: data.level3,
                level4: data.level4
            });

            const instituteResponse = await fetchInstitutes();
            if (instituteResponse.success) {
                const allInstitutes = [{ child_institute_id: 0, name: 'Global' }, ...instituteResponse.data.rows];
                setInstitutes(allInstitutes);
                const matchedInstitute = allInstitutes.filter(i => {
                    return data.institute_ids.includes(i.child_institute_id)
                }
                );
                if (matchedInstitute) {
                    let mappedFormattedInstitutes = matchedInstitute.map(institute => ({ label: institute.name, value: institute.child_institute_id }));
                    // console.log("mapped formatted institutes ", mappedFormattedInstitutes)
                    setSelectedInstitutes(mappedFormattedInstitutes);
                }
            }

            // Fetch level tree
            const levelsResponse = await fetchLevel();
            setLevelTree(levelsResponse.data.tree);

            const questionsResposne = await fetchCodingQuestions();
            if (questionsResposne.success) {
                setCodingQuestions(questionsResposne.data.rows);
                // console.log("typpe of the question is ", data.type, " and the code question id is ", data.code_question_id);
                data.type == "code" && setSelectedCodingQuestion(questionsResposne.data.rows.find(question => question.id == data.code_question_id))
            }

        } catch (err) {
            console.error('Error fetching question data:', err);
        } finally {
            setLoading(false);
        }
    };

    // useState(function () {
    //     console.log("selecetd Institutes are ", selectedInstitutes)
    // }, [selectedInstitutes])

    const handleInstituteSelect = (institute) => {
        // console.log("institute is ", institute)
        setSelectedInstitutes(institute);
    };

    const handleChange = (field, value) => {
        setQuestionDetails(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    const addOption = () => {
        setQuestionDetails(prev => ({
            ...prev,
            options: [...(prev.options || []), '']
        }));
    };



    const handleOptionChange = (optionIndex, value) => {
        setQuestionDetails(prev => {
            const updated = { ...prev };
            updated.options[optionIndex] = value;
            return updated;
        });
    };

    const addChildQuestion = () => {
        const newChild = {
            question_text: "",
            question_type: "",
            question_explanation_text: "",
            question_options: ["", ""],
            question_correct_answer: "",
            question_marks: "",
            question_weightage: ""
        };

        setQuestionDetails(prevDetails => ({
            ...prevDetails,
            child_questions: [...(prevDetails.child_questions || []), newChild]
        }));

        toast.success("New Sub Question added");
    };


    const deleteOption = (optionIndex) => {
        // console.log(optionIndex);
        setQuestionDetails(prev => {
            const updated = { ...prev };
            updated.options = updated.options.filter((_, idx) => idx !== optionIndex);
            return updated;
        });
    };


    const handleCorrectAnswerChange = (selectedOption) => {
        setQuestionDetails(prev => {
            const updated = { ...prev };
            updated.correct_answer = selectedOption;
            return updated;
        });
    };


    const handleMultiCorrectChange = (option, isChecked) => {
        setQuestionDetails(prev => {
            const updated = { ...prev };
            const existing = Array.isArray(updated.correct_answer)
                ? [...updated.correct_answer]
                : [];

            if (isChecked) {
                updated.correct_answer = [...new Set([...existing, option])];
            } else {
                updated.correct_answer = existing.filter(item => item !== option);
            }

            return updated;
        });
    };


    const deleteChildQuestion = (childIndex) => {
        setQuestionDetails(prev => {
            const updated = { ...prev };
            updated.child_questions = (updated.child_questions || []).filter((_, ci) => ci !== childIndex);
            return updated;
        });
    };


    const handleChildQuestionChange = (childIndex, field, value) => {
        setQuestionDetails(prev => {
            const updated = { ...prev };
            const updatedChildQuestions = [...(updated.child_questions || [])];

            updatedChildQuestions[childIndex] = {
                ...updatedChildQuestions[childIndex],
                [field]: value
            };

            updated.child_questions = updatedChildQuestions;
            return updated;
        });
    };


    const addOptionToChildQuestion = (childIndex) => {
        setQuestionDetails((prev) => {
            const updated = { ...prev };
            const updatedChildQuestions = [...(updated.child_questions || [])];

            const child = { ...updatedChildQuestions[childIndex] };
            child.question_options = [...(child.question_options || []), ""];

            updatedChildQuestions[childIndex] = child;
            updated.child_questions = updatedChildQuestions;

            return updated;
        });
    };



    const handleChildMultiCorrectChange = (childIndex, optionValue, isChecked) => {
        setQuestionDetails((prev) => {
            const updated = { ...prev };

            // Ensure child_questions exists and get the specific Sub Question
            if (!Array.isArray(updated.child_questions)) {
                updated.child_questions = [];
            }

            const childQuestion = { ...updated.child_questions[childIndex] };

            // Ensure correct_answer is an array
            if (!Array.isArray(childQuestion.question_correct_answer)) {
                childQuestion.question_correct_answer = [];
            }

            if (isChecked) {
                if (!childQuestion.question_correct_answer.includes(optionValue)) {
                    childQuestion.question_correct_answer = [
                        ...childQuestion.question_correct_answer,
                        optionValue
                    ];
                }
            } else {
                childQuestion.question_correct_answer = childQuestion.question_correct_answer.filter(
                    (opt) => opt !== optionValue
                );
            }

            updated.child_questions[childIndex] = childQuestion;

            return updated;
        });
    };


    const handleChildOptionChange = (childIndex, optionIndex, newValue) => {
        setQuestionDetails((prev) => {
            const updated = { ...prev };

            if (!Array.isArray(updated.child_questions)) {
                updated.child_questions = [];
            }

            const childQuestion = { ...updated.child_questions[childIndex] };

            if (!Array.isArray(childQuestion.question_options)) {
                childQuestion.question_options = [];
            }

            childQuestion.question_options[optionIndex] = newValue;

            updated.child_questions[childIndex] = childQuestion;

            return updated;
        });
    };


    const handleChildCorrectAnswerChange = (childIndex, selectedOption) => {
        setQuestionDetails((prev) => {
            const updated = { ...prev };
            updated.child_questions[childIndex].question_correct_answer = selectedOption;
            return updated;
        });
    };

    const deleteChildOption = (childIndex, optIndex) => {
        setQuestionDetails(prev => {
            const updated = { ...prev };
            const child = { ...updated.child_questions[childIndex] };

            const optionToRemove = child.question_options[optIndex];

            // Remove the option
            const updatedOptions = [...child.question_options];
            updatedOptions.splice(optIndex, 1);

            // Handle correct answer cleanup
            let updatedCorrectAnswer = child.question_correct_answer;
            if (Array.isArray(updatedCorrectAnswer)) {
                updatedCorrectAnswer = updatedCorrectAnswer.filter(opt => opt !== optionToRemove);
            } else if (updatedCorrectAnswer === optionToRemove) {
                updatedCorrectAnswer = "";
            }

            // Update child
            updated.child_questions[childIndex] = {
                ...child,
                question_options: updatedOptions,
                question_correct_answer: updatedCorrectAnswer
            };

            return updated;
        });
    };


    const handleTagChange = (tagIndex, value) => {
        setQuestionDetails(prev => {
            const updatedtag = Array.isArray(prev.tag) ? [...prev.tag] : [];
            updatedtag[tagIndex] = value;

            return {
                ...prev,
                tag: updatedtag
            };
        });
    };

    const handleAddTag = () => {
        setQuestionDetails(prev => {
            const updatedtag = Array.isArray(prev.tag) ? [...prev.tag, ''] : [''];
            return {
                ...prev,
                tag: updatedtag
            };
        });
    };


    const handleDeleteTag = (tagIndex) => {
        setQuestionDetails(prev => {
            const updatedtag = Array.isArray(prev.tag)
                ? prev.tag.filter((_, i) => i !== tagIndex)
                : [];

            return {
                ...prev,
                tag: updatedtag
            };
        });
    };

    function validateTag() {
        if (!Array.isArray(questionDetails.tag) || questionDetails.tag.length === 0) {
            return false;
        }
        // console.log("tag is ", questionDetails.tag)
        const inValid = questionDetails.tag.some(tag => {
            // console.log("tag item is ", tag);
            return tag == "";
        }
        );

        if (inValid) {
            return false
        }
        else return true

    }

    // const updateQuestionWithAPI = async (e) => {
    //     try {
    //         e.preventDefault();
    //         setUpdateButtonDisabled(true);
    //         // if (!selectedLevels.level1 || !selectedLevels.level2) {
    //         //     toast.error("Please insert at least up to 2 levels.");
    //         //     return;
    //         // }
    //         console.log("questionDetails is ", questionDetails)
    //         if (questionDetails.question_type !== "grouped") {
    //             const missingFields = [];

    //             if (questionDetails.marks === "" || questionDetails.marks === null) {
    //                 missingFields.push("marks");
    //             }

    //             if (questionDetails.weightage === "" || questionDetails.weightage === null) {
    //                 missingFields.push("weightage");
    //             }

    //             if (questionDetails.negative_marks === "" || questionDetails.negative_marks === null) {
    //                 missingFields.push("negative_marks");
    //             }

    //             if (missingFields.length > 0) {
    //                 toast.error(`Missing required field(s): ${missingFields.join(", ")}`);
    //                 return;
    //             }
    //         }

    //         let answerMissing = questionDetails.question_typq == "grouped" && questionDetails.child_questions?.some((childQuestion) => {
    //             console.log("Sub Questions is ", childQuestion)
    //             return childQuestion.question_correct_answer === "" || childQuestion.question_correct_answer === null || childQuestion.question_correct_answer.length === 0;
    //         });

    //         if (answerMissing) {
    //             toast.error("Please fill all the Sub Question answers.");
    //             return;
    //         }
    //         if (!validateTag()) {
    //             toast.error("Please give proper tag value.");
    //             return;
    //         }


    //         let payload = {
    //             flag: 1,
    //             question_id: id,
    //             institute_ids: selectedInstitutes.map(institute => {
    //                 if (institute.value !== undefined && institute.value !== null) return institute.value;
    //                 if (institute.key !== undefined && institute.key !== null) return institute.key;
    //                 return null;
    //             }),
    //             code_question_id: questionDetails.question_type == "code" ? selectedCodingQuestion.id : null,
    //             ...questionDetails, answers: (questionDetails.question_type == "MCQ" || questionDetails.question_type == "multiple_correct") ? questionDetails.options : null, ...selectedLevels,
    //             marks: questionDetails.question_type == "grouped" ? null : questionDetails.marks || 0,
    //             negative_marks: questionDetails.question_type == "grouped" ? null : questionDetails.negative_marks || 0,
    //             weightage: questionDetails.question_type == "grouped" ? null : questionDetails.weightage || 0,
    //             // correct_answer: Array.isArray(questionDetails.correct_answer)
    //             //     ? questionDetails.correct_answer.join(', ')
    //             //     : questionDetails.correct_answer,
    //             correct_answer: (questionDetails.question_type == "MCQ" || questionDetails.question_type == "fill") ? [questionDetails.correct_answer] : questionDetails.correct_answer,
    //             tag: questionDetails.tag.join(','),
    //             options: null,
    //             user_id: JSON.parse(localStorage.getItem("userData")).user_id,
    //             child_questions: questionDetails.question_type === "grouped" ? questionDetails.child_questions.map(question => {
    //                 console.log("child queston details is ", question)
    //                 return (
    //                     {
    //                         question_id: question.question_id,
    //                         question_text: question.question_text,
    //                         question_type: question.question_type,
    //                         answers: question.question_options,
    //                         correct_answer: Array.isArray(question.question_correct_answer) ? question.question_correct_answer : [question.question_correct_answer],
    //                         answer_explanation_text: question.question_explanation_text,
    //                         marks: question.question_marks,
    //                         negative_marks: question.question_negative_marks,
    //                         weightage: question.question_weightage
    //                     }
    //                 )
    //             }
    //             ) : null
    //         }
    //         console.log("payload is ", payload)
    //         const response = await updateQuestion(payload);
    //         if (response.success) {
    //             toast.success("Question updated successfully.")
    //             setTimeout(function () {
    //                 navigate("/admin/questions")
    //             }, 1000)
    //         }
    //     }
    //     catch (err) {
    //         console.log(err);
    //         toast.error(err.message)
    //     }
    //     finally {
    //         setUpdateButtonDisabled(false);
    //     }
    // }

    const updateQuestionWithAPI = async (e) => {
        try {
            e.preventDefault();
            setUpdateButtonDisabled(true);

            // console.log("questionDetails is ", questionDetails);

            // 1) Simple (non-grouped) question-level required fields
            if (questionDetails.question_type !== "grouped") {
                const missingFields = [];

                if (questionDetails.marks === "" || questionDetails.marks === null) {
                    missingFields.push("Marks");
                }

                if (questionDetails.weightage === "" || questionDetails.weightage === null) {
                    missingFields.push("Weightage");
                }

                if (questionDetails.negative_marks === "" || questionDetails.negative_marks === null) {
                    missingFields.push("Negative marks");
                }

                if (missingFields.length > 0) {
                    toast.error(
                        `Missing required field${missingFields.length > 1 ? "s" : ""}: ${missingFields.join(
                            ", "
                        )}.`
                    );
                    return;
                }
            }

            if (questionDetails.child_questions && questionDetails.child_questions.length > 0 && questionDetails.question_type === "grouped") {
                // console.log("bnmbnmbnm")
                const childErrors = [];

                questionDetails.child_questions.forEach((childQuestion, index) => {
                    const missing = [];

                    if (
                        !childQuestion.question_text ||
                        String(childQuestion.question_text).trim() === ""
                    ) {
                        missing.push("Question text");
                    }

                    if (
                        !childQuestion.question_type ||
                        String(childQuestion.question_type).trim() === ""
                    ) {
                        missing.push("Question type");
                    }

                    const type = (childQuestion.question_type || "").toLowerCase();
                    if (
                        (type === "mcq" || type === "multiple_correct") &&
                        (!Array.isArray(childQuestion.question_options) ||
                            childQuestion.question_options.length === 0)
                    ) {
                        missing.push("Options");
                    }

                    const correct = childQuestion.question_correct_answer;
                    const hasCorrect =
                        Array.isArray(correct) ? correct.length > 0 : !!(correct || "").toString().trim();
                    if (!hasCorrect) {
                        missing.push("Correct answer");
                    }

                    if (
                        childQuestion.question_marks === "" ||
                        childQuestion.question_marks === null ||
                        Number.isNaN(Number(childQuestion.question_marks))
                    ) {
                        missing.push("Marks");
                    }

                    if (
                        childQuestion.question_negative_marks === "" ||
                        childQuestion.question_negative_marks === null ||
                        Number.isNaN(Number(childQuestion.question_negative_marks))
                    ) {
                        missing.push("Negative marks");
                    }

                    if (
                        childQuestion.question_weightage === "" ||
                        childQuestion.question_weightage === null ||
                        Number.isNaN(Number(childQuestion.question_weightage))
                    ) {
                        missing.push("Weightage");
                    }

                    if (
                        !childQuestion.question_explanation_text ||
                        String(childQuestion.question_explanation_text).trim() === ""
                    ) {
                        missing.push("Explanation");
                    }

                    if (missing.length > 0) {
                        childErrors.push(
                            `Sub-question ${index + 1}: ${missing.join(", ")} ${missing.length > 1 ? "are" : "is"
                            } required.`
                        );
                    }
                });

                if (childErrors.length > 0) {
                    toast.error(childErrors.join(" "));
                    return;
                }
            }


            let answerMissing =
                questionDetails.question_type === "grouped" &&
                questionDetails.child_questions?.some((childQuestion) => {
                    // console.log("Sub Questions is ", childQuestion);
                    return (
                        childQuestion.question_correct_answer === "" ||
                        childQuestion.question_correct_answer === null ||
                        childQuestion.question_correct_answer.length === 0
                    );
                });

            if (answerMissing) {
                toast.error("Please fill all the Sub Question answers.");
                return;
            }

            if (!validateTag()) {
                toast.error("Please give proper tag value.");
                return;
            }

            const payload = {
                flag: 1,
                question_id: id,
                institute_ids: selectedInstitutes.map((institute) => {
                    if (institute.value !== undefined && institute.value !== null) return institute.value;
                    if (institute.key !== undefined && institute.key !== null) return institute.key;
                    return null;
                }),
                code_question_id:
                    questionDetails.question_type === "code" ? selectedCodingQuestion.id : null,
                ...questionDetails,
                answers:
                    questionDetails.question_type === "MCQ" ||
                        questionDetails.question_type === "multiple_correct"
                        ? questionDetails.options
                        : null,
                ...selectedLevels,
                marks: questionDetails.question_type === "grouped" ? null : questionDetails.marks || 0,
                negative_marks:
                    questionDetails.question_type === "grouped" ? null : questionDetails.negative_marks || 0,
                weightage:
                    questionDetails.question_type === "grouped" ? null : questionDetails.weightage || 0,
                correct_answer:
                    questionDetails.question_type === "MCQ" || questionDetails.question_type === "fill"
                        ? [questionDetails.correct_answer]
                        : questionDetails.correct_answer,
                tag: questionDetails.tag.join(","),
                options: null,
                user_id: JSON.parse(localStorage.getItem("userData")).user_id,
                child_questions:
                    questionDetails.question_type === "grouped"
                        ? questionDetails.child_questions.map((question) => {
                            console.log("child queston details is ", question);
                            return {
                                question_id: question.question_id,
                                question_text: question.question_text,
                                question_type: question.question_type,
                                answers: question.question_options,
                                correct_answer: Array.isArray(question.question_correct_answer)
                                    ? question.question_correct_answer
                                    : [question.question_correct_answer],
                                answer_explanation_text: question.question_explanation_text,
                                marks: question.question_marks,
                                negative_marks: question.question_negative_marks,
                                weightage: question.question_weightage,
                            };
                        })
                        : null,
            };

            console.log("payload is ", payload);
            const response = await updateQuestion(payload);
            if (response.success) {
                toast.success("Question updated successfully.");
                setTimeout(function () {
                    navigate("/admin/questions");
                }, 1000);
            }
        } catch (err) {
            console.log(err);
            toast.error(err.message);
        } finally {
            setUpdateButtonDisabled(false);
        }
    };


    const openMediaGallery = async (param) => {
        try {
            if (param == 2) {
                setAudioGalleryLoading(true);
            }
            else {
                setVideoGalleryLoading(true);
            }
            const response = await getMediaFilesByType(param);
            setMediaFiles(response.result);
        }
        catch (err) {

        }
        finally {
            setGalleryModal(true);
            setAudioGalleryLoading(false);
            setVideoGalleryLoading(false);
        }
    }

    const hanldeCodingQuestionselect = (id) => {
        console.log("ID of selected question si s ", id, " and coding questins are ", codingQuestions)
        setSelectedCodingQuestion(codingQuestions?.find(question => question.id == id))
        setCodeQuestionsModalOpen(false);
    }

    const showCodeQuestions = () => {
        setCodeQuestionsModalOpen(true);
        setTempCodingQuestionId(questionId);
    }

    const handleCodingQuestionselect = (selectedCodingQuestion) => {
        setQuestionDetails(prevDetails => ({
            ...prevDetails,
            question_text: selectedCodingQuestion.question,
            code_question_id: selectedCodingQuestion.id,
        }));

        setCodeQuestionsModalOpen(false);
    };

    const getSelectedInstituteslabels = () => {
        console.log("question details is ", questionDetails.institutes)
        return selectedInstitutes.map(institute => institute.label).join(", ")
    }


    useEffect(function () {
        fetchData();
    }, [])

    return (
        <RootLayout title={`Update Question #${id}`}>
            {loading ? (
                <div role="status" className="flex items-center justify-center col-span-full py-10">
                    <Spinner />
                </div>
            ) : (
                <>
                    <ModalComponent isOpen={galleryModal} onClose={() => setGalleryModal(false)}>
                        <MediaGallery files={mediaFiles} onClose={() => setGalleryModal(false)} />
                    </ModalComponent>
                    <ModalComponent isOpen={codeQuestionsModalOpen} onClose={() => setCodeQuestionsModalOpen(false)}>
                        <CodeQuestionViewer questions={codingQuestions} onConfirm={(question) => handleCodingQuestionselect(question)} />
                    </ModalComponent>
                    <div className="flex items-start justify-between">
                        <div className="flex flex-col w-full justify-between gap-3 items-start">
                            {/* <CustomSelect data={institutes} config={config} label={"Select an Institute"} width='400px' onSelect={handleInstituteSelect} defaultValue={selectedInstitutes} /> */}
                            <div className="flex flex-col justify-between gap-3 items-start">
                                <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} isMulti defaultValue={selectedInstitutes} />
                                {selectedInstitutes && (
                                    <div className='flex flex-col gap-2 items-start my-2'>
                                        <span className='text-sm'>Adding questions for</span>
                                        <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
                                            {selectedInstitutes.length > 0 ? getSelectedInstituteslabels() : "None"}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {levelTree && <div className='flex flex-wrap gap-4'>
                                <MultiLevelSubjectSelect levelTree={levelTree} onChange={setSelectedLevels} defaultLevels={levels} />
                            </div>
                            }

                            <form onSubmit={updateQuestionWithAPI} className="mt-4 space-y-8">

                                <div className="border border-orange-600 rounded-md p-4 shadow-sm space-y-4 bg-orange-100">
                                    <div className='flex justify-between w-full items-center'>
                                        <h3 className="font-semibold text-lg">Question Details</h3>

                                    </div>

                                    <TextEditor label={"Question Title"} value={questionDetails.question_title}
                                        onChange={(val) => handleChange("question_title", val)}
                                    />
                                    {questionDetails.question_type != "code" ? <TextEditor
                                        label="Question Text"
                                        value={questionDetails.question_text}
                                        onChange={(val) => handleChange('question_text', val)}
                                    />
                                        :
                                        <p className='p-2 bg-white rounded-md border border-slate-300 inline-block mb-4'>
                                            {
                                                questionDetails.question_text ? <HtmlRenderer html={questionDetails.question_text} /> : "Please select a coding question to see it"
                                            }
                                        </p>
                                    }

                                    <div className='flex flex-col gap-2'>
                                        <MediaUploader type="video" onUploadSuccess={(file) => openMediaGallery(3)} label={"Attach Video"} />
                                        <button type='button' className='bg-slate-100 w-[180px] text-sm border border-slate-400 cursor-pointer rounded-md py-2 px-2' onClick={() => openMediaGallery(3)}>{videoGalleryLoading ? <BeatLoader size={8} /> : "Choose from library"} </button>
                                    </div>
                                    <div className='flex flex-col gap-2'>
                                        <MediaUploader type='audio' onUploadSuccess={file => openMediaGallery(2)} label={"Attach Audio"} />
                                        <button type='button' className='bg-slate-100 w-[180px] text-sm border border-slate-400 cursor-pointer rounded-md py-2 px-2' onClick={() => openMediaGallery(2)}>{audioGalleryLoading ? <BeatLoader size={8} /> : "Choose from library"}</button>
                                    </div>
                                    <CustomSelect
                                        data={questionTypes}
                                        defaultValue={questionDetails.question_type ? { value: questionDetails.question_type, label: questionTypes.find(type => type.value == questionDetails.question_type)?.label } : null}
                                        config={{ label: 'label', key: 'value' }}
                                        label="Question Type"
                                        value={questionDetails.question_type ? { label: questionDetails.question_type, value: questionDetails.question_type } : null}
                                        onSelect={(val) => handleChange('question_type', val.value)}
                                    />
                                    {
                                        questionDetails.question_type == "code" && (
                                            <Button onClick={showCodeQuestions} label={"Show Code Questions"} />
                                        )
                                    }
                                    {/* {
                                              !questionDetails.question_type ? <span className="mb-5">Please selecet questoin type</span>
                                                :
                                                questionDetails.question_type == "MCQ" ? <span className="mb-5">Please select one option to proceed</span>
                                                  :
                                                  questionDetails.question_type == "multiple_correct" ? <span className="mb-5">Please select the option(s) to proceed</span>
                                                    :
                                                    <span className="mb-5">Please fill the correct answer</span>
                                            } */}
                                    <CustomSelect
                                        data={difficultyTypes}
                                        config={{ label: 'label', key: 'value' }}
                                        label="Difficulty"
                                        defaultValue={questionDetails.difficulty ? { label: difficultyTypes.find(difficulty => difficulty.value == questionDetails.difficulty).label, value: questionDetails.difficulty } : null}
                                        value={questionDetails.difficulty ? { label: questionDetails.difficulty, value: questionDetails.difficulty } : null}
                                        onSelect={(val) => handleChange('difficulty', val.value)}
                                    />

                                    <CustomSelect data={contextTypes}
                                        defaultValue={questionDetails.question_context_type ? { value: questionDetails.question_context_type, label: contextTypes.find(type => type.value == questionDetails.question_context_type).label } : null}
                                        config={contextTypeConfig}
                                        label={"Please select the context type"}
                                        onSelect={(val) => handleChange('question_context_type', val.value)}
                                    />



                                    {
                                        !questionDetails.question_type && <p className='bg-orange-200 p-4 rounded-md text-md max-w-[40vw] my-3'>Please select the question type to see the option(s)</p>
                                    }

                                    {(questionDetails.question_type === 'MCQ' || questionDetails.question_type === "multiple_correct") && (
                                        <>
                                            <div className='grid grid-cols-2 gap-10'>
                                                {questionDetails.options.map((opt, optIndex) => {
                                                    const isSelected =
                                                        questionDetails.question_type === "MCQ"
                                                            ? questionDetails.correct_answer === opt
                                                            : Array.isArray(questionDetails.correct_answer) && questionDetails.correct_answer.includes(opt);

                                                    return (
                                                        <div key={optIndex} className='flex gap-5 justify-start items-center'>
                                                            <TextEditor
                                                                label={`Option ${optIndex + 1}`}
                                                                value={opt}
                                                                onChange={(val) => handleOptionChange(optIndex, val)}
                                                            />

                                                            {/* Tooltip Wrapper */}
                                                            <div className="relative group">
                                                                <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
                                                                    Select as correct answer
                                                                </div>

                                                                {questionDetails.question_type === "MCQ" ? (
                                                                    <input
                                                                        type="radio"
                                                                        name={`correct_option`}
                                                                        value={opt}
                                                                        checked={questionDetails.correct_answer === opt}
                                                                        onChange={() => handleCorrectAnswerChange(opt)}
                                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                                                    />
                                                                ) : (
                                                                    <input
                                                                        type="checkbox"
                                                                        name={`correct_option_${optIndex}`}
                                                                        value={opt}
                                                                        checked={Array.isArray(questionDetails.correct_answer) && questionDetails.correct_answer.includes(opt)}
                                                                        onChange={(e) => handleMultiCorrectChange(opt, e.target.checked)}
                                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                                                    />
                                                                )}
                                                            </div>

                                                            <FaRegTrashAlt
                                                                className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${isSelected
                                                                    ? "text-gray-400 bg-gray-200 cursor-not-allowed"
                                                                    : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
                                                                    }`}
                                                                onClick={() => {
                                                                    if (!isSelected) deleteOption(optIndex);
                                                                }}
                                                            />
                                                        </div>
                                                    );
                                                })}

                                            </div>
                                            <Button label="Add Option" type="button" onClick={() => addOption()} className="mt-2" />
                                        </>
                                    )}


                                    {
                                        (questionDetails.question_type == "fill") && (
                                            <TextEditor
                                                label="Correct Answer"
                                                value={questionDetails?.correct_answer}
                                                onChange={(val) => handleChange('correct_answer', val)}

                                            />
                                        )
                                    }

                                    {
                                        questionDetails.question_type == "grouped" && (
                                            <div className='flex flex-col gap-6'>
                                                {
                                                    questionDetails.child_questions?.map((childQ, childIndex) => (
                                                        <div key={childIndex} className='border border-orange-700 rounded-md p-8 shadow-sm space-y-4 bg-orange-300'>
                                                            <div className='flex justify-between w-full items-center'>
                                                                <h3 className="font-semibold text-lg">Sub Question {childQ.question_id}</h3>
                                                                <button
                                                                    type='button'
                                                                    className={`flex justify-between items-center ${questionDetails.child_questions.length > 1
                                                                        ? "bg-red-500 text-red-200 hover:bg-red-200 hover:text-red-500 cursor-pointer"
                                                                        : "bg-gray-500 text-gray-200 cursor-not-allowed"} transition-all duration-200 rounded-sm px-2 py-1 gap-2`}
                                                                    onClick={() => deleteChildQuestion(childIndex)}
                                                                    disabled={questionDetails.child_questions.length <= 1}
                                                                >
                                                                    <FaRegTrashAlt />
                                                                    <span>Delete</span>
                                                                </button>
                                                            </div>

                                                            <TextEditor
                                                                label="Sub Question Text"
                                                                value={childQ.question_text}
                                                                onChange={(val) => handleChildQuestionChange(childIndex, 'question_text', val)}
                                                            />

                                                            <CustomSelect
                                                                data={childQuestionTypes}
                                                                config={{ label: 'label', key: 'value' }}
                                                                label="Sub Question Type"
                                                                defaultValue={childQ.question_type ? { value: childQ.question_type, label: questionTypes.find(type => type.value == childQ.question_type)?.label } : null}
                                                                value={childQ.question_type ? { label: childQ.question_type, value: childQ.question_type } : null}
                                                                onSelect={(val) => handleChildQuestionChange(childIndex, 'question_type', val.value)}
                                                            />

                                                            {(childQ.question_type === 'MCQ' || childQ.question_type === "multiple_correct") && (
                                                                <>
                                                                    {childQ.question_options.map((opt, optIndex) => {
                                                                        const isSelected =
                                                                            childQ.question_type === "MCQ"
                                                                                ? childQ.question_correct_answer === opt
                                                                                : Array.isArray(childQ.question_correct_answer) && childQ.question_correct_answer.includes(opt);

                                                                        return (
                                                                            <div key={optIndex} className='flex gap-5 justify-start items-center'>
                                                                                <TextEditor
                                                                                    label={`Option ${optIndex + 1}`}
                                                                                    value={opt}
                                                                                    onChange={(val) => handleChildOptionChange(childIndex, optIndex, val)}
                                                                                />

                                                                                <div className="relative group">
                                                                                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
                                                                                        Select as correct answer
                                                                                    </div>

                                                                                    {childQ.question_type === "MCQ" ? (
                                                                                        <input
                                                                                            type="radio"
                                                                                            name={`correct_option_${childIndex}`}
                                                                                            value={opt}
                                                                                            checked={childQ.question_correct_answer === opt}
                                                                                            onChange={() => handleChildCorrectAnswerChange(childIndex, opt)}
                                                                                            className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                                                                        />
                                                                                    ) : (
                                                                                        <input
                                                                                            type="checkbox"
                                                                                            name={`correct_option_${childIndex}_${optIndex}`}
                                                                                            value={opt}
                                                                                            checked={Array.isArray(childQ.question_correct_answer) && childQ.question_correct_answer.includes(opt)}
                                                                                            onChange={(e) => handleChildMultiCorrectChange(childIndex, opt, e.target.checked)}
                                                                                            className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                                                                        />
                                                                                    )}
                                                                                </div>

                                                                                <FaRegTrashAlt
                                                                                    className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${isSelected
                                                                                        ? "text-gray-400 bg-gray-200 cursor-not-allowed"
                                                                                        : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
                                                                                        }`}
                                                                                    onClick={() => {
                                                                                        if (!isSelected) deleteChildOption(childIndex, optIndex);
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                        );
                                                                    })}
                                                                    <Button label="Add Option" type="button" onClick={() => addOptionToChildQuestion(childIndex)} className="mt-2" />
                                                                </>
                                                            )}

                                                            {childQ.question_type === "fill" && (
                                                                <TextEditor
                                                                    label="Correct Answer for the Sub Question"
                                                                    value={childQ.question_correct_answer}
                                                                    onChange={(val) =>
                                                                        handleChildCorrectAnswerChange(childIndex, "question_correct_answer", val)
                                                                    }
                                                                />
                                                            )}


                                                            <TextEditor
                                                                label="Sub Question Explanation Text"
                                                                value={childQ.question_explanation_text}
                                                                onChange={(val) => handleChildQuestionChange(childIndex, 'question_explanation_text', val)}
                                                            />

                                                            <InputField
                                                                label="Sub Question Marks"
                                                                name="question_marks"
                                                                type="number"
                                                                value={childQ.question_marks}
                                                                onChange={(e) => handleChildQuestionChange(childIndex, 'question_marks', e.target.value)}
                                                            />

                                                            <InputField
                                                                label="Sub Question Weightage"
                                                                type="number"
                                                                name="question_weightage"
                                                                value={childQ.question_weightage}
                                                                onChange={(e) => handleChildQuestionChange(childIndex, 'question_weightage', e.target.value)}
                                                            />

                                                            <InputField
                                                                label="Sub Question Negative Marks"
                                                                type="number"
                                                                name="question_negative_marks"
                                                                value={childQ.question_negative_marks}
                                                                onChange={(e) => handleChildQuestionChange(childIndex, 'question_negative_marks', e.target.value)}
                                                            />
                                                        </div>

                                                    ))
                                                }
                                            </div>
                                        )

                                    }

                                    {
                                        questionDetails.question_type == "grouped" && <Button label="Add Sub Question" type="button" onClick={() => addChildQuestion()} className="mt-2" />
                                    }


                                    <TextEditor
                                        label="Answer Explanation Text"
                                        value={questionDetails.answer_explanation_text}
                                        onChange={(val) => handleChange('answer_explanation_text', val)}
                                    />

                                    {
                                        questionDetails.question_type == "grouped" ? <span className="my-8 text-lg font-semibold">Grouped question's marks are only for the sub questions.</span> :
                                            <>
                                                <InputField label="Marks" name="marks" type="number" value={questionDetails.marks} onChange={(e) => handleChange('marks', e.target.value)} />
                                                <InputField label="Weightage" type="number" name="weightage" value={questionDetails.weightage} onChange={(e) => handleChange('weightage', e.target.value)} />
                                                {
                                                    console.log("negative marks is ", questionDetails)
                                                }
                                                <InputField label="Negative Marks" type="number" name="negative_marks" value={questionDetails.negative_marks} onChange={(e) => handleChange('negative_marks', e.target.value)} />
                                            </>
                                    }
                                    <div className='"flex flex-col justify-between gap-2 items-start my-2'>
                                        <div className="flex justify-between items-center">
                                            <p className=''>Add tag</p>

                                        </div>
                                        <div className='grid grid-cols-3 gap-5 mb-4'>
                                            {
                                                questionDetails.tag?.map((tag, tagIndex) =>
                                                    <div className='flex justify-start items-center gap-4'>
                                                        <InputField label={`Tag ${tagIndex + 1}`} type='text' name="tag" value={tag} onChange={(e) => handleTagChange(tagIndex, e.target.value)} />
                                                        <FaRegTrashAlt
                                                            className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${questionDetails.tag.length < 2
                                                                ? "text-gray-400 bg-gray-200 cursor-not-allowed"
                                                                : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
                                                                }`}
                                                            onClick={() => {
                                                                console.log("tagIndex is ", tagIndex, " and questionDetails.tag.length is ", questionDetails.tag.length)
                                                                if (questionDetails.tag.length > 1) {
                                                                    handleDeleteTag(tagIndex);
                                                                }
                                                            }}
                                                        />
                                                    </div>)
                                            }
                                        </div>
                                        <Button label={"Add new tag"} type='button' variant='text' onClick={() => handleAddTag()} className="text-sm" />
                                    </div>
                                    {/* <InputField label="Question Order" type='number' name="order_id" value={questionDetails.order_id} onChange={(e) => handleChange( 'order_id', e.target.value)} /> */}

                                </div>

                                {error && <p className="text-red-600 font-semibold text-sm mt-2 text-center">{error}</p>}
                                <div className="text-right">
                                    <Button type="submit" label="Update" isLoading={updateButtonDisabled} variant="primary" />

                                </div>
                            </form>

                        </div>
                    </div>
                </>
            )
            }
        </RootLayout>


    )
}

export default UpdateQuestionPage